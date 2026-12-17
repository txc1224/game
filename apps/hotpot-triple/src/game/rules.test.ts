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

describe('槽位与三配', () => {
  it('不满三件时留在槽里,满三件一起下锅', () => {
    const game = flatGame([
      ['s1', 'sausage'],
      ['s2', 'sausage'],
      ['s3', 'sausage'],
    ]);
    const two = play(game, ['s1', 's2']);
    expect(two.tray).toHaveLength(2);
    expect(two.clears).toHaveLength(0);

    const three = play(two, ['s3']);
    expect(three.tray).toHaveLength(0);
    expect(three.clears).toHaveLength(1);
    expect(three.moves).toBe(3);
  });

  it('订单按件数记进度,其他食材只消除不计单,订单满了不再重复记', () => {
    const game = flatGame(
      [
        ['s1', 'sausage'],
        ['s2', 'sausage'],
        ['s3', 'sausage'],
        ['s4', 'sausage'],
        ['s5', 'sausage'],
        ['s6', 'sausage'],
        ['h1', 'shrimp'],
        ['h2', 'shrimp'],
        ['h3', 'shrimp'],
        ['h4', 'shrimp'],
        ['h5', 'shrimp'],
        ['h6', 'shrimp'],
        ['t1', 'tofu'],
        ['t2', 'tofu'],
        ['t3', 'tofu'],
      ],
      [
        { kind: 'sausage', need: 3 },
        { kind: 'shrimp', need: 6 },
      ],
    );
    const after = play(game, [
      's1', 's2', 's3', 'h1', 'h2', 'h3', 't1', 't2', 't3',
    ]);
    expect(after.orders.map((o) => o.done)).toEqual([3, 3]);
    expect(after.clears.map((c) => c.forOrder)).toEqual([true, true, false]);
    expect(orderProgress(after.orders)).toEqual({ done: 6, total: 9 });
    expect(after.status).toBe('playing');

    // 订单已经满了,同种食材再下锅只消除、不重复计单
    const extra = play(after, ['s4', 's5', 's6']);
    expect(extra.orders.map((o) => o.done)).toEqual([3, 3]);
    expect(extra.clears.at(-1)?.forOrder).toBe(false);
  });

  it('最后一格正好凑成三件时先消除,不判输', () => {
    const game = flatGame(
      [
        ['s1', 'sausage'],
        ['s2', 'sausage'],
        ['s3', 'sausage'],
        ['a', 'fish'],
        ['b', 'tofu'],
      ],
      [{ kind: 'sausage', need: 6 }],
    );
    const before = play(game, ['s1', 's2', 'a', 'b']);
    expect(before.tray).toHaveLength(4);

    const after = play(before, ['s3']);
    expect(after.tray.map((t) => t.id)).toEqual(['a', 'b']);
    expect(after.status).toBe('playing');
  });

  it('订单没做完且槽位被不同食材占满时判输,之后不能再点', () => {
    const game = flatGame(
      [
        ['s1', 'sausage'],
        ['a', 'fish'],
        ['b', 'tofu'],
        ['c', 'chicken'],
        ['d', 'luncheon'],
        ['s2', 'sausage'],
        ['s3', 'sausage'],
      ],
      [{ kind: 'sausage', need: 3 }],
    );
    const lost = play(game, ['s1', 'a', 'b', 'c', 'd']);
    expect(lost.status).toBe('lost');
    expect(tap(lost, 's2').accepted).toBe(false);
    expect(lost.moves).toBe(5);
  });

  it('订单全部做完即通关,即使棋盘上还剩食材', () => {
    const game = flatGame(
      [
        ['s1', 'sausage'],
        ['s2', 'sausage'],
        ['s3', 'sausage'],
        ['a', 'fish'],
      ],
      [{ kind: 'sausage', need: 3 }],
    );
    const won = play(game, ['s1', 's2', 's3']);
    expect(won.status).toBe('won');
    expect(won.tiles).toHaveLength(1);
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
    expect(won.clears.every((c) => c.tiles.length === 3)).toBe(true);
  });

  it('乱拿五种不同食材会把槽位占满而输掉', () => {
    const lost = play(createGame(level1), [
      'C1', 'C2', 'C3', 'x', 'e', 'v', 'q', 't',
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
