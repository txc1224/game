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
  type Order,
} from './game/rules';
import { level1 } from './game/level1';
import { Food, Hotpot } from './components/Ingredients';

const FLASH_MS = 520;
const FLY_MS = 480;
const SPLASH_MS = 560;

/** 一样食材从棋盘飞进锅里的动画 */
interface Fly {
  nonce: number;
  kind: Order['kind'];
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export default function App() {
  const [game, setGame] = useState(() => createGame(level1));
  const [flash, setFlash] = useState<
    (Clear & { nonce: number; slots: number[] }) | null
  >(null);
  const [fly, setFly] = useState<Fly | null>(null);
  const [splash, setSplash] = useState(0);
  const nonce = useRef(0);
  const potRef = useRef<HTMLDivElement>(null);

  const freeIds = useMemo(
    () =>
      new Set(
        game.tiles.filter((t) => isFree(game.tiles, t.id)).map((t) => t.id),
      ),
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

  const bouncePot = useCallback(() => {
    nonce.current += 1;
    setSplash((n) => n + 1);
    return nonce.current;
  }, []);

  const onTile = useCallback(
    (id: string, from: DOMRect) => {
      const result = tap(game, id);
      if (!result.accepted) return;
      setGame(result.state);

      if (result.drop) {
        // 订单食材:从盘子的位置飞到锅心
        const pot = potRef.current?.getBoundingClientRect();
        const x = from.left + from.width / 2;
        const y = from.top + from.height / 2;
        setFly({
          nonce: bouncePot(),
          kind: result.drop.kind,
          x,
          y,
          dx: pot ? pot.left + pot.width / 2 - x : 0,
          dy: pot ? pot.top + pot.height / 2 - y : -200,
        });
      }

      if (result.clear) {
        // 三件下锅:在原来占的槽位上往上飞
        const slots = result.clear.tiles.map(
          (t) => game.tray.findIndex((held) => held.id === t.id),
        );
        setFlash({ ...result.clear, nonce: bouncePot(), slots });
      }
    },
    [game, bouncePot],
  );

  const restart = useCallback(() => {
    setGame(createGame(level1));
    setFlash(null);
    setFly(null);
  }, []);

  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(null), FLASH_MS);
    return () => window.clearTimeout(timer);
  }, [flash]);

  useEffect(() => {
    if (!fly) return;
    const timer = window.setTimeout(() => setFly(null), FLY_MS);
    return () => window.clearTimeout(timer);
  }, [fly]);

  useEffect(() => {
    if (!splash) return;
    const timer = window.setTimeout(() => setSplash(0), SPLASH_MS);
    return () => window.clearTimeout(timer);
  }, [splash]);

  const progress = orderProgress(game.orders);
  const percent = Math.floor((progress.done / progress.total) * 100);
  const { board, traySize } = game.level;
  const traySlots = Array.from({ length: traySize }, (_, i) => game.tray[i]);
  const [firstOrder, secondOrder] = game.orders;
  const ended = game.status !== 'playing';

  const orderCard = (order: Order | undefined, side: 'left' | 'right') =>
    order && (
      <div className={`order order--${side}`}>
        <Food kind={order.kind} className="order__food" />
        <span key={order.done} className="order__count">
          ×{order.need - order.done}
        </span>
      </div>
    );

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
        {orderCard(firstOrder, 'left')}
        <div className="counter__pot" ref={potRef}>
          <Hotpot />
        </div>
        {orderCard(secondOrder, 'right')}
      </section>

      <section className="tray" aria-label="暂存位">
        {traySlots.map((tile, i) =>
          tile ? (
            <span key={tile.id} className="slot slot--filled">
              <Food kind={tile.kind} className="slot__food slot__food--in" />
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
              style={{ ['--i' as string]: flash.slots[i] ?? i }}
            >
              <Food kind={tile.kind} className="slot__food slot__food--out" />
            </span>
          ))}
      </section>

      <main
        className={`board${splash ? ' board--splash' : ''}`}
        style={{ aspectRatio: `${board.width} / ${board.height}` }}
      >
        {game.tiles.map((tile) => {
          const free = freeIds.has(tile.id);
          const lift = liftOf.get(tile.id) ?? 0;
          const size = tile.size ?? 26;
          return (
            <button
              key={tile.id}
              type="button"
              className={`tile${free ? '' : ' tile--blocked'}`}
              data-lift={lift}
              aria-label={KIND_LABEL[tile.kind]}
              aria-disabled={!free || ended}
              onClick={(e) => onTile(tile.id, e.currentTarget.getBoundingClientRect())}
              style={{
                left: `${(tile.x / board.width) * 100}%`,
                top: `${(tile.y / board.height) * 100}%`,
                width: `${(size / board.width) * 100}%`,
                zIndex: lift + 1,
                ['--lift' as string]: lift,
              }}
            >
              <span className="tile__plate" />
              <Food
                kind={tile.kind}
                className="tile__food"
                style={{ fontSize: `${size * 0.62}cqw` }}
              />
            </button>
          );
        })}

        {ended && (
          <div className="result" role="dialog" aria-live="polite">
            <div className="result__card">
              <Hotpot className="result__pot" />
              <h2>{game.status === 'won' ? '开锅,订单齐了' : '暂存位满了'}</h2>
              <p>
                {game.status === 'won'
                  ? `两张订单全部拿齐,用了 ${game.moves} 步`
                  : `还差 ${progress.total - progress.done} 份食材没拿齐`}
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

      {fly && (
        <span
          key={fly.nonce}
          className="fly"
          style={
            {
              left: fly.x,
              top: fly.y,
              '--dx': `${fly.dx}px`,
              '--dy': `${fly.dy}px`,
            } as React.CSSProperties
          }
        >
          <Food kind={fly.kind} className="fly__food" />
        </span>
      )}
    </div>
  );
}
