import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createGame,
  isFree,
  KIND_LABEL,
  layerDepth,
  maxDepth,
  orderProgress,
  tap,
  type Clear,
} from './game/rules';
import { level1 } from './game/level1';
import { Hotpot, Ingredient } from './components/Ingredients';

const FLASH_MS = 480;
const SPLASH_MS = 520;

export default function App() {
  const [game, setGame] = useState(() => createGame(level1));
  const [flash, setFlash] = useState<(Clear & { nonce: number }) | null>(null);
  const [splash, setSplash] = useState(0);
  const nonce = useRef(0);

  const freeIds = useMemo(
    () => new Set(game.tiles.filter((t) => isFree(game.tiles, t.id)).map((t) => t.id)),
    [game.tiles],
  );
  // 被压得越少,盘越靠上:画得越大、阴影越重、盖住下面的盘
  const liftOf = useMemo(() => {
    const deepest = maxDepth(game.level.tiles);
    const map = new Map<string, number>();
    for (const tile of game.level.tiles) {
      map.set(tile.id, deepest - layerDepth(game.level.tiles, tile.id));
    }
    return map;
  }, [game.level]);

  const onTile = useCallback(
    (id: string) => {
      const result = tap(game, id);
      if (!result.accepted) return;
      setGame(result.state);
      if (result.clear) {
        nonce.current += 1;
        setFlash({ ...result.clear, nonce: nonce.current });
        setSplash((n) => n + 1);
      }
    },
    [game],
  );

  const restart = useCallback(() => {
    setGame(createGame(level1));
    setFlash(null);
  }, []);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), FLASH_MS);
    return () => window.clearTimeout(timer);
  }, [flash]);

  const splashing = splash > 0;
  useEffect(() => {
    if (!splash) return;
    const timer = window.setTimeout(() => setSplash(0), SPLASH_MS);
    return () => window.clearTimeout(timer);
  }, [splash]);

  const progress = orderProgress(game.orders);
  const percent = Math.floor((progress.done / progress.total) * 100);
  const { board, traySize } = game.level;
  const traySlots = Array.from({ length: traySize }, (_, i) => game.tray[i]);

  return (
    <div className="app">
      <header className="hud">
        <div className="hud__title">
          <span className="hud__level">第 {game.level.id} 关</span>
          <div
            className="hud__bar"
            role="progressbar"
            aria-label="订单进度"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <span className="hud__fill" style={{ width: `${percent}%` }} />
            <span className="hud__percent">{percent}%</span>
          </div>
        </div>
      </header>

      <section className="counter" aria-label="锅与订单">
        {game.orders.map((order, i) => (
          <div key={order.kind}>
            <div className={`order order--${i === 0 ? 'left' : 'right'}`}>
              <Ingredient kind={order.kind} />
              <span className="order__count">×{order.need - order.done}</span>
            </div>
            {i === 0 && (
              <Hotpot className={`pot${splashing ? ' pot--splash' : ''}`} />
            )}
          </div>
        ))}
      </section>

      <section className="tray" aria-label="暂存位">
        {traySlots.map((tile, i) =>
          tile ? (
            <span key={tile.id} className="slot slot--filled">
              <span className="slot__food slot__food--in">
                <Ingredient kind={tile.kind} />
              </span>
            </span>
          ) : (
            <span key={`empty-${i}`} className="slot" />
          ),
        )}
        {flash &&
          flash.tiles.map((tile, i) => (
            <span
              key={`${flash.nonce}-${tile.id}`}
              className="slot slot--flash"
              style={{ ['--i' as string]: game.tray.length + i }}
            >
              <span className="slot__food slot__food--out">
                <Ingredient kind={tile.kind} />
              </span>
            </span>
          ))}
      </section>

      <main
        className="board"
        style={{ aspectRatio: `${board.width} / ${board.height}` }}
      >
        {game.tiles.map((tile) => {
          const free = freeIds.has(tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              className={`tile${free ? '' : ' tile--blocked'}`}
              data-lift={liftOf.get(tile.id) ?? 0}
              style={{
                left: `${(tile.x / board.width) * 100}%`,
                top: `${(tile.y / board.height) * 100}%`,
                width: `${((tile.size ?? 26) / board.width) * 100}%`,
                zIndex: (liftOf.get(tile.id) ?? 0) + 1,
                ['--s' as string]: 1 + (liftOf.get(tile.id) ?? 0) * 0.06,
              }}
              aria-label={KIND_LABEL[tile.kind]}
              aria-disabled={!free || game.status !== 'playing'}
              onClick={() => onTile(tile.id)}
            >
              <span className="tile__plate">
                <Ingredient kind={tile.kind} />
              </span>
            </button>
          );
        })}

        {game.status !== 'playing' && (
          <div className="result" role="dialog" aria-live="polite">
            <div className="result__card">
              <Hotpot className="result__pot" />
              <h2>{game.status === 'won' ? '开锅,订单齐了' : '暂存位满了'}</h2>
              <p>
                {game.status === 'won'
                  ? `两张订单全部下锅,用了 ${game.moves} 步`
                  : `还差 ${progress.total - progress.done} 份食材没下锅`}
              </p>
              <button type="button" className="result__button" onClick={restart}>
                {game.status === 'won' ? '再来一局' : '重新开局'}
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="dock">
        <button type="button" className="action" onClick={restart}>
          <span className="action__disc" aria-hidden="true">
            ↻
          </span>
          <span>重新开局</span>
        </button>
      </footer>
    </div>
  );
}
