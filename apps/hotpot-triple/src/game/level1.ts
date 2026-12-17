import type { Kind, Level, Tile } from './rules';

/** 下层盘:横竖对齐的 4×4 网格 */
const base = (id: string, kind: Kind, x: number, y: number): Tile => ({
  id,
  kind,
  x,
  y,
  blocks: [],
});

/** 中层盘:架在同一行相邻的两个下层盘上 */
const mid = (
  id: string,
  kind: Kind,
  x: number,
  y: number,
  blocks: [string, string],
): Tile => ({ id, kind, x, y, blocks });

/** 最上层的盖盘:压住它下面的几个盘 */
const cap = (
  id: string,
  kind: Kind,
  x: number,
  y: number,
  blocks: string[],
): Tile => ({ id, kind, x, y, blocks, size: 24 });

export const level1: Level = {
  id: 1,
  name: '小火起步',
  traySize: 5,
  board: { width: 100, height: 106 },
  orders: [
    { kind: 'sausage', need: 3 },
    { kind: 'shrimp', need: 3 },
  ],
  tiles: [
    base('a', 'sausage', 14, 14),
    base('b', 'fish', 38, 14),
    base('c', 'shrimp', 62, 14),
    base('d', 'lettuce', 86, 14),
    base('e', 'fish', 14, 40),
    base('f', 'tofu', 38, 40),
    base('g', 'luncheon', 62, 40),
    base('h', 'chicken', 86, 40),
    base('i', 'sausage', 14, 66),
    base('j', 'lettuce', 38, 66),
    base('k', 'shrimp', 62, 66),
    base('l', 'tofu', 86, 66),
    base('m', 'luncheon', 14, 92),
    base('n', 'tofu', 38, 92),
    base('o', 'mushroom', 62, 92),
    base('p', 'chicken', 86, 92),

    mid('u', 'sausage', 26, 14, ['a', 'b']),
    mid('v', 'shrimp', 74, 14, ['c', 'd']),
    mid('x', 'mushroom', 26, 40, ['e', 'f']),
    mid('y', 'mushroom', 74, 40, ['g', 'h']),
    mid('q', 'luncheon', 26, 66, ['i', 'j']),
    mid('r', 'chicken', 74, 66, ['k', 'l']),
    mid('s', 'fish', 26, 92, ['m', 'n']),
    mid('t', 'lettuce', 74, 92, ['o', 'p']),

    cap('C1', 'duckblood', 14, 27, ['a', 'u', 'e', 'x']),
    cap('C2', 'duckblood', 86, 53, ['h', 'l', 'y', 'r']),
    cap('C3', 'duckblood', 86, 79, ['l', 'p', 'r', 't']),
  ],
};
