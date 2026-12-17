export type Kind =
  | 'sausage'
  | 'shrimp'
  | 'lettuce'
  | 'mushroom'
  | 'fish'
  | 'luncheon'
  | 'chicken'
  | 'tofu'
  | 'duckblood';

export const KINDS: Kind[] = [
  'sausage',
  'shrimp',
  'lettuce',
  'mushroom',
  'fish',
  'luncheon',
  'chicken',
  'tofu',
  'duckblood',
];

export const KIND_LABEL: Record<Kind, string> = {
  sausage: '香肠',
  shrimp: '虾',
  lettuce: '生菜',
  mushroom: '香菇',
  fish: '鱼片',
  luncheon: '午餐肉',
  chicken: '鸡腿',
  tofu: '豆腐',
  duckblood: '鸭血',
};

/** 一盘食材。x、y 是盘心在棋盘坐标系里的位置;blocks 是它压住的下层食材 id。 */
export interface Tile {
  id: string;
  kind: Kind;
  x: number;
  y: number;
  blocks: string[];
  /** 盘宽(棋盘坐标单位),不填按标准盘 26 */
  size?: number;
}

export interface Order {
  kind: Kind;
  /** 订单要几件,恒为 3 的倍数 */
  need: number;
  /** 已经下锅几件 */
  done: number;
}

export interface Level {
  id: number;
  name: string;
  traySize: number;
  /** 棋盘坐标系的宽高,用来换算成百分比定位 */
  board: { width: number; height: number };
  orders: { kind: Kind; need: number }[];
  tiles: Tile[];
}

export type Status = 'playing' | 'won' | 'lost';

export interface Clear {
  kind: Kind;
  tiles: Tile[];
  forOrder: boolean;
}

export interface GameState {
  level: Level;
  tiles: Tile[];
  tray: Tile[];
  orders: Order[];
  status: Status;
  moves: number;
  clears: Clear[];
}

export function createGame(level: Level): GameState {
  return {
    level,
    tiles: level.tiles,
    tray: [],
    orders: level.orders.map((o) => ({ ...o, done: 0 })),
    status: 'playing',
    moves: 0,
    clears: [],
  };
}

/** 没有任何还在棋盘上的食材压着它,才可以点。 */
export function isFree(tiles: Tile[], id: string): boolean {
  return !tiles.some((t) => t.blocks.includes(id));
}

/** 一盘食材被几层压着:0 是最上层,可以直接点;数字越大埋得越深。只看关卡布局。 */
export function layerDepth(allTiles: Tile[], id: string): number {
  let best = 0;
  for (const t of allTiles) {
    if (t.blocks.includes(id)) best = Math.max(best, layerDepth(allTiles, t.id) + 1);
  }
  return best;
}

/** 关卡里埋得最深的盘被压了几层 */
export function maxDepth(allTiles: Tile[]): number {
  return Math.max(0, ...allTiles.map((t) => layerDepth(allTiles, t.id)));
}

export interface TapResult {
  state: GameState;
  accepted: boolean;
  /** 这一回合凑成的三件,没凑成时为 null */
  clear: Clear | null;
}

/**
 * 点一下食材:进槽,同类满三件先消除,再判断输赢。
 * 订单全部做完算赢;没做完而且槽位已满才算输。
 */
export function tap(state: GameState, id: string): TapResult {
  if (state.status !== 'playing') return { state, accepted: false, clear: null };
  const tile = state.tiles.find((t) => t.id === id);
  if (!tile || !isFree(state.tiles, id)) {
    return { state, accepted: false, clear: null };
  }

  const tiles = state.tiles.filter((t) => t.id !== id);
  const tray = [...state.tray, tile];
  const same = tray.filter((t) => t.kind === tile.kind);
  if (same.length < 3) {
    return {
      state: {
        ...state,
        tiles,
        tray,
        status: tray.length >= state.level.traySize ? 'lost' : 'playing',
        moves: state.moves + 1,
      },
      accepted: true,
      clear: null,
    };
  }

  const matched = same.slice(0, 3);
  const matchedIds = new Set(matched.map((t) => t.id));
  const nextTray = tray.filter((t) => !matchedIds.has(t.id));

  // 订单按件数计,一次下锅记三件
  let forOrder = false;
  const orders = state.orders.map((o) => {
    if (!forOrder && o.kind === tile.kind && o.done < o.need) {
      forOrder = true;
      return { ...o, done: o.done + matched.length };
    }
    return o;
  });

  const won = orders.every((o) => o.done >= o.need);
  const status: Status = won
    ? 'won'
    : nextTray.length >= state.level.traySize
      ? 'lost'
      : 'playing';

  const clear: Clear = { kind: tile.kind, tiles: matched, forOrder };
  return {
    state: {
      level: state.level,
      tiles,
      tray: nextTray,
      orders,
      status,
      moves: state.moves + 1,
      clears: [...state.clears, clear],
    },
    accepted: true,
    clear,
  };
}

export function orderProgress(orders: Order[]): { done: number; total: number } {
  return {
    done: orders.reduce((sum, o) => sum + o.done, 0),
    total: orders.reduce((sum, o) => sum + o.need, 0),
  };
}
