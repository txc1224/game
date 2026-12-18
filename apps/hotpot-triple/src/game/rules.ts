export type Kind =
  | 'sausage'
  | 'shrimp'
  | 'lettuce'
  | 'mushroom'
  | 'fish'
  | 'luncheon'
  | 'chicken'
  | 'fishcake'
  | 'squid';

export const KINDS: Kind[] = [
  'sausage',
  'shrimp',
  'lettuce',
  'mushroom',
  'fish',
  'luncheon',
  'chicken',
  'fishcake',
  'squid',
];

export const KIND_LABEL: Record<Kind, string> = {
  sausage: '香肠',
  shrimp: '虾',
  lettuce: '生菜',
  mushroom: '香菇',
  fish: '鱼',
  luncheon: '午餐肉',
  chicken: '鸡腿',
  fishcake: '鱼糕',
  squid: '鱿鱼',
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
  /** 订单要几件 */
  need: number;
  /** 已经拿到几件 */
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

/** 暂存位里凑成的三件,一起下锅 */
export interface Clear {
  kind: Kind;
  tiles: Tile[];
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
    if (t.blocks.includes(id)) {
      best = Math.max(best, layerDepth(allTiles, t.id) + 1);
    }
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
  /** 这一回合直接下锅的订单食材;没有时为 null */
  drop: Tile | null;
}

/**
 * 点一下食材:
 * 1. 订单还要的食材:直接下锅,订单数量 -1,不占暂存位。
 * 2. 其他食材:进暂存位;同种满三件一起下锅腾出位置。
 * 3. 订单全部拿齐即通关;没拿齐而且暂存位被占满才判输。
 */
export function tap(state: GameState, id: string): TapResult {
  const rejected: TapResult = {
    state,
    accepted: false,
    clear: null,
    drop: null,
  };
  if (state.status !== 'playing') return rejected;
  const tile = state.tiles.find((t) => t.id === id);
  if (!tile || !isFree(state.tiles, id)) return rejected;

  const tiles = state.tiles.filter((t) => t.id !== id);

  const order = state.orders.find(
    (o) => o.kind === tile.kind && o.done < o.need,
  );
  if (order) {
    const orders = state.orders.map((o) =>
      o === order ? { ...o, done: o.done + 1 } : o,
    );
    return {
      state: {
        level: state.level,
        tiles,
        tray: state.tray,
        orders,
        status: orders.every((o) => o.done >= o.need) ? 'won' : 'playing',
        moves: state.moves + 1,
        clears: state.clears,
      },
      accepted: true,
      clear: null,
      drop: tile,
    };
  }

  const held = [...state.tray, tile];
  const same = held.filter((t) => t.kind === tile.kind);
  let tray = held;
  let clear: Clear | null = null;
  if (same.length >= 3) {
    const matched = same.slice(0, 3);
    const matchedIds = new Set(matched.map((t) => t.id));
    tray = held.filter((t) => !matchedIds.has(t.id));
    clear = { kind: tile.kind, tiles: matched };
  }

  const status: Status =
    tray.length >= state.level.traySize ? 'lost' : 'playing';

  return {
    state: {
      level: state.level,
      tiles,
      tray,
      orders: state.orders,
      status,
      moves: state.moves + 1,
      clears: clear ? [...state.clears, clear] : state.clears,
    },
    accepted: true,
    clear,
    drop: null,
  };
}

export function orderProgress(orders: Order[]): { done: number; total: number } {
  return {
    done: orders.reduce((sum, o) => sum + o.done, 0),
    total: orders.reduce((sum, o) => sum + o.need, 0),
  };
}
