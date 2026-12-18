import { describe, expect, it } from 'vitest';
import {
  createGame,
  isFree,
  orderProgress,
  tap,
  type GameState,
  type Kind,
  type Level,
  type Tile,
} from './rules';
import { level1 } from './level1';

/** 一排互不遮挡的平盘,只用来隔离测试槽位和订单规则 */
function flatGame(
  spec: [string, Kind][],
  orders: { kind: Kind; need: number }[] = [],
): GameState {
  const tiles: Tile[] = spec.map(([id, kind], i) => ({
    id,
    kind,
    x: 6 + i * 6,
    y: 50,
    blocks: [],
  }));
  const level: Level = {
    id: 99,
    name: '测试盘',
    traySize: 5,
    board: { width: 100, height: 106 },
    orders,
    tiles,
  };
  return createGame(level);
}

function play(state: GameState, ids: string[]): GameState {
  let cur = state;
  for (const id of ids) {
    const next = tap(cur, id);
    expect(next.accepted, `应能点击 ${id}`).toBe(true);
    cur = next.state;
  }
  return cur;
}

/** 深度优先找一条通关路线,用来证明固定盘可解 */
function solve(state: GameState, seen = new Set<string>()): string[] | null {
  if (state.status === 'won') return [];
  if (state.status === 'lost') return null;
  const key = [
    state.tiles.map((t) => t.id).sort().join(','),
    state.tray.map((t) => t.kind).sort().join(','),
    state.orders.map((o) => o.done).join(','),
  ].join('|');
  if (seen.has(key)) return null;
  seen.add(key);
  for (const tile of state.tiles) {
    if (!isFree(state.tiles, tile.id)) continue;
    const next = tap(state, tile.id);
    if (!next.accepted) continue;
    const rest = solve(next.state, seen);
    if (rest) return [tile.id, ...rest];
  }
  return null;
}

describe('遮挡', () => {
  it('被压住的盘不能点,压它的盘拿走后才逐层解锁', () => {
    const game = createGame(level1);
    expect(tap(game, 'u').accepted).toBe(false); // 被 C1 压着
    expect(tap(game, 'a').accepted).toBe(false); // 被 u 和 C1 压着
    expect(game.moves).toBe(0);

    const one = play(game, ['C1']);
    expect(isFree(one.tiles, 'u')).toBe(true);
    expect(isFree(one.tiles, 'a')).toBe(false);

    const two = play(one, ['u']);
    expect(isFree(two.tiles, 'a')).toBe(true);
    expect(tap(two, 'a').accepted).toBe(true);
  });

  it('开局只有三块盖盘和没被盖住的中层盘能点', () => {
    const game = createGame(level1);
    const free = game.tiles.filter((t) => isFree(game.tiles, t.id));
    expect(free.map((t) => t.id).sort()).toEqual(
      ['C1', 'C2', 'C3', 'q', 's', 'v'].sort(),
    );
  });
});

describe('订单食材直接下锅', () => {
  it('点到订单还要的食材,订单 -1,不占暂存位', () => {
    const game = flatGame(
      [
        ['h1', 'shrimp'],
        ['h2', 'shrimp'],
        ['h3', 'shrimp'],
        ['h4', 'shrimp'],
      ],
      [{ kind: 'shrimp', need: 4 }],
    );
    const one = tap(game, 'h1');
    expect(one.drop?.id).toBe('h1');
    expect(one.clear).toBeNull();
    expect(one.state.orders[0]?.done).toBe(1);
    expect(one.state.tray).toHaveLength(0);
    expect(orderProgress(one.state.orders)).toEqual({ done: 1, total: 4 });

    const three = play(one.state, ['h2', 'h3']);
    expect(three.orders[0]?.done).toBe(3);
    expect(three.tray).toHaveLength(0);
    expect(three.clears).toHaveLength(0);
    expect(three.status).toBe('playing');

    const full = play(three, ['h4']);
    expect(full.orders[0]?.done).toBe(4);
    expect(full.status).toBe('won');
  });

  it('订单拿齐后再点同种食材,只进暂存位、不再记单', () => {
    const game = flatGame(
      [
        ['s1', 'sausage'],
        ['s2', 'sausage'],
        ['a', 'fish'],
      ],
      [
        { kind: 'sausage', need: 1 },
        { kind: 'shrimp', need: 1 },
      ],
    );
    const one = play(game, ['s1']);
    expect(one.orders[0]?.done).toBe(1);
    expect(one.status).toBe('playing');

    const two = play(one, ['s2']);
    expect(two.orders[0]?.done).toBe(1);
    expect(two.tray.map((t) => t.id)).toEqual(['s2']);

    const three = play(two, ['a']);
    expect(three.orders.map((o) => o.done)).toEqual([1, 0]);
    expect(three.tray.map((t) => t.id)).toEqual(['s2', 'a']);
  });
});

describe('暂存位', () => {
  it('非订单食材不满三件时留在槽里,满三件一起下锅', () => {
    const game = flatGame([
      ['f1', 'fish'],
      ['f2', 'fish'],
      ['f3', 'fish'],
    ]);
    const two = play(game, ['f1', 'f2']);
    expect(two.tray).toHaveLength(2);
    expect(two.clears).toHaveLength(0);

    const three = play(two, ['f3']);
    expect(two.tray).toHaveLength(2); // 原状态不被改动
    expect(three.tray).toHaveLength(0);
    expect(three.clears).toHaveLength(1);
    expect(three.moves).toBe(3);
  });

  it('最后一格正好凑成三件时先消除,不判输', () => {
    const game = flatGame(
      [
        ['f1', 'fish'],
        ['f2', 'fish'],
        ['a', 'luncheon'],
        ['b', 'chicken'],
        ['f3', 'fish'],
      ],
      [{ kind: 'shrimp', need: 1 }],
    );
    const before = play(game, ['f1', 'f2', 'a', 'b']);
    expect(before.tray).toHaveLength(4);

    const after = play(before, ['f3']);
    expect(after.tray.map((t) => t.id)).toEqual(['a', 'b']);
    expect(after.status).toBe('playing');
  });

  it('订单没拿齐且槽位被不同食材占满时判输,之后不能再点', () => {
    const game = flatGame(
      [
        ['a', 'fish'],
        ['b', 'fishcake'],
        ['c', 'chicken'],
        ['d', 'luncheon'],
        ['e', 'lettuce'],
        ['h1', 'shrimp'],
      ],
      [{ kind: 'shrimp', need: 1 }],
    );
    const lost = play(game, ['a', 'b', 'c', 'd', 'e']);
    expect(lost.status).toBe('lost');
    expect(lost.moves).toBe(5);
    expect(tap(lost, 'h1').accepted).toBe(false);
  });

  it('订单全部拿齐即通关,即使棋盘和暂存位里还有食材', () => {
    const game = flatGame(
      [
        ['a', 'fish'],
        ['h1', 'shrimp'],
        ['h2', 'shrimp'],
      ],
      [{ kind: 'shrimp', need: 2 }],
    );
    const won = play(game, ['a', 'h1', 'h2']);
    expect(won.status).toBe('won');
    expect(won.tray.map((t) => t.id)).toEqual(['a']);
    expect(won.tiles).toHaveLength(0);
    expect(tap(won, 'a').accepted).toBe(false);
  });
});

describe('第一关固定盘', () => {
  it('九种食材各三件,共 27 盘', () => {
    const counts = new Map<string, number>();
    for (const t of level1.tiles) {
      counts.set(t.kind, (counts.get(t.kind) ?? 0) + 1);
    }
    expect(counts.size).toBe(9);
    expect([...counts.values()].every((n) => n === 3)).toBe(true);
    expect(level1.tiles).toHaveLength(27);
  });

  it('存在一条通关路线,照着点能赢', () => {
    const game = createGame(level1);
    const route = solve(game);
    expect(route, '固定盘应可解').not.toBeNull();
    const won = play(game, route!);
    expect(won.status).toBe('won');
    expect(won.orders.every((o) => o.done === o.need)).toBe(true);
  });

  it('乱拿五种不同食材会把槽位占满而输掉', () => {
    const lost = play(createGame(level1), [
      'C1', 'C2', 'C3', 'x', 'e', 'f', 'q', 't',
    ]);
    expect(lost.status).toBe('lost');
  });

  it('重新开局回到初始状态', () => {
    const game = createGame(level1);
    expect(createGame(level1)).toEqual(game);
    expect(play(game, ['C1']).moves).toBe(1);
    expect(game.moves).toBe(0);
  });
});
