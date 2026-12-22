import { CATALOG, getRotatedSize, isPathFloorType, LAND_PLOT_LIST, LAND_PLOTS } from '../data/catalog.js';
import { BuildingInstance, BuildingType, GridPoint, LandPlotId, Rotation } from '../types.js';

export const GRID_WIDTH = 32;
export const GRID_HEIGHT = 24;
export const ENTRANCE_X = 14;
export const ENTRANCE_Y = 0;
export const ENTRANCE_GATE_TILE: GridPoint = { x: 15, y: 2 };

export interface RideQueueInfo {
  queueTiles: GridPoint[]; // index 0 = closest to ride, last = tail/entry
  entryPathTiles: GridPoint[]; // regular path tiles touching the queue chain
}

export class ParkGrid {
  readonly width = GRID_WIDTH;
  readonly height = GRID_HEIGHT;
  private cells: (string | null)[];
  readonly buildings = new Map<string, BuildingInstance>();
  readonly unlockedPlots = new Set<LandPlotId>();
  private nextId = 1;

  constructor() {
    this.cells = new Array(this.width * this.height).fill(null);
  }

  clear(): void {
    this.cells.fill(null);
    this.buildings.clear();
    this.unlockedPlots.clear();
    this.nextId = 1;
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  /**
   * Returns the LandPlotId if (x, y) is inside a currently locked expansion plot, else null.
   */
  getLockedPlotAt(x: number, y: number): LandPlotId | null {
    if (!this.inBounds(x, y)) return null;
    for (const plot of LAND_PLOT_LIST) {
      if (
        x >= plot.x &&
        x < plot.x + plot.width &&
        y >= plot.y &&
        y < plot.y + plot.height
      ) {
        return this.unlockedPlots.has(plot.id) ? null : plot.id;
      }
    }
    return null;
  }

  isTileUnlocked(x: number, y: number): boolean {
    if (!this.inBounds(x, y)) return false;
    return this.getLockedPlotAt(x, y) === null;
  }

  unlockPlot(plotId: LandPlotId): boolean {
    if (!LAND_PLOTS[plotId] || this.unlockedPlots.has(plotId)) return false;
    this.unlockedPlots.add(plotId);
    return true;
  }

  tileKey(x: number, y: number): number {
    return y * this.width + x;
  }

  keyToPoint(key: number): GridPoint {
    return { x: key % this.width, y: (key / this.width) | 0 };
  }

  getBuildingIdAt(x: number, y: number): string | null {
    if (!this.inBounds(x, y)) return null;
    return this.cells[this.tileKey(x, y)];
  }

  getBuildingAt(x: number, y: number): BuildingInstance | null {
    const id = this.getBuildingIdAt(x, y);
    return id ? this.buildings.get(id) ?? null : null;
  }

  isRegularPath(x: number, y: number): boolean {
    if (!this.inBounds(x, y)) return false;
    const b = this.getBuildingAt(x, y);
    return b !== null && isPathFloorType(b.type);
  }

  isQueueTile(x: number, y: number): boolean {
    if (!this.inBounds(x, y)) return false;
    const b = this.getBuildingAt(x, y);
    return b !== null && b.type === 'queue';
  }

  isWalkable(x: number, y: number, allowQueue = true): boolean {
    if (!this.inBounds(x, y)) return false;
    const b = this.getBuildingAt(x, y);
    if (!b) return false;
    if (isPathFloorType(b.type)) return true;
    if (b.type === 'queue') return allowQueue;
    return false;
  }

  canPlace(
    type: BuildingType,
    x: number,
    y: number,
    rotation: Rotation = 0,
    ignoreBuildingId?: string
  ): boolean {
    const { width, height } = getRotatedSize(type, rotation);
    if (x < 0 || y < 0 || x + width > this.width || y + height > this.height) {
      return false;
    }

    // Check land unlock + occupancy
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        const cx = x + dx;
        const cy = y + dy;
        if (type !== 'entrance' && !this.isTileUnlocked(cx, cy)) {
          return false;
        }
        if (!isPathFloorType(type) && type !== 'entrance') {
          if (cx === ENTRANCE_GATE_TILE.x && cy === ENTRANCE_GATE_TILE.y) {
            return false;
          }
        }
        const occ = this.getBuildingIdAt(cx, cy);
        if (occ !== null && occ !== ignoreBuildingId) {
          return false;
        }
      }
    }
    return true;
  }

  placeBuilding(
    type: BuildingType,
    x: number,
    y: number,
    options?: {
      rotation?: Rotation;
      level?: 1 | 2 | 3;
      forcedId?: string;
      price?: number;
      condition?: number;
      broken?: boolean;
      totalRevenue?: number;
      totalVisits?: number;
    }
  ): BuildingInstance | null {
    const rotation: Rotation = options?.rotation ?? 0;
    if (!this.canPlace(type, x, y, rotation)) return null;

    const def = CATALOG[type];
    const { width, height } = getRotatedSize(type, rotation);
    const id = options?.forcedId ?? `b_${this.nextId++}`;

    const match = /^b_(\d+)$/.exec(id);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n >= this.nextId) this.nextId = n + 1;
    }

    const instance: BuildingInstance = {
      id,
      type,
      x,
      y,
      width,
      height,
      rotation,
      level: options?.level ?? 1,
      price: options?.price ?? def.ticketPrice,
      condition: options?.condition ?? 100,
      broken: options?.broken ?? false,
      occupants: [],
      queueGuestIds: [],
      totalRevenue: options?.totalRevenue ?? 0,
      totalVisits: options?.totalVisits ?? 0,
      animOffset: Math.random() * 10,
      ridePhase: 'boarding',
      rideSpeed: 0,
      rideAnimTime: 0,
      boardingTimer: 0,
      playerRiding: false,
      boostTimer: 0,
    };

    this.buildings.set(id, instance);
    for (let dy = 0; dy < height; dy++) {
      for (let dx = 0; dx < width; dx++) {
        this.cells[this.tileKey(x + dx, y + dy)] = id;
      }
    }
    return instance;
  }

  removeBuilding(id: string): BuildingInstance | null {
    const b = this.buildings.get(id);
    if (!b) return null;
    for (let dy = 0; dy < b.height; dy++) {
      for (let dx = 0; dx < b.width; dx++) {
        const cx = b.x + dx;
        const cy = b.y + dy;
        if (this.inBounds(cx, cy) && this.cells[this.tileKey(cx, cy)] === id) {
          this.cells[this.tileKey(cx, cy)] = null;
        }
      }
    }
    this.buildings.delete(id);
    return b;
  }

  moveBuilding(id: string, newX: number, newY: number, newRotation?: Rotation): boolean {
    const b = this.buildings.get(id);
    if (!b) return false;
    if (!CATALOG[b.type].movable) return false;
    const rot: Rotation = newRotation ?? b.rotation;
    if (!this.canPlace(b.type, newX, newY, rot, id)) return false;

    for (let dy = 0; dy < b.height; dy++) {
      for (let dx = 0; dx < b.width; dx++) {
        this.cells[this.tileKey(b.x + dx, b.y + dy)] = null;
      }
    }

    const { width, height } = getRotatedSize(b.type, rot);
    b.x = newX;
    b.y = newY;
    b.width = width;
    b.height = height;
    b.rotation = rot;

    for (let dy = 0; dy < b.height; dy++) {
      for (let dx = 0; dx < b.width; dx++) {
        this.cells[this.tileKey(b.x + dx, b.y + dy)] = id;
      }
    }
    return true;
  }

  getAdjacentTilesMatching(b: BuildingInstance, pred: (x: number, y: number) => boolean): GridPoint[] {
    const result: GridPoint[] = [];
    const seen = new Set<number>();

    const tryAdd = (tx: number, ty: number) => {
      if (!pred(tx, ty)) return;
      const key = this.tileKey(tx, ty);
      if (seen.has(key)) return;
      seen.add(key);
      result.push({ x: tx, y: ty });
    };

    for (let dx = 0; dx < b.width; dx++) tryAdd(b.x + dx, b.y + b.height);
    for (let dy = 0; dy < b.height; dy++) {
      tryAdd(b.x - 1, b.y + dy);
      tryAdd(b.x + b.width, b.y + dy);
    }
    for (let dx = 0; dx < b.width; dx++) tryAdd(b.x + dx, b.y - 1);
    return result;
  }

  getAdjacentPathTiles(b: BuildingInstance): GridPoint[] {
    return this.getAdjacentTilesMatching(b, (x, y) => this.isRegularPath(x, y));
  }

  getAdjacentQueueTiles(b: BuildingInstance): GridPoint[] {
    return this.getAdjacentTilesMatching(b, (x, y) => this.isQueueTile(x, y));
  }

  getAdjacentWalkableTiles(b: BuildingInstance): GridPoint[] {
    return this.getAdjacentTilesMatching(b, (x, y) => this.isWalkable(x, y, true));
  }

  computeQueueLineForRide(ride: BuildingInstance, reachableRegularPaths: Set<number>): RideQueueInfo {
    const directQueues = this.getAdjacentQueueTiles(ride);
    if (directQueues.length === 0) {
      return { queueTiles: [], entryPathTiles: [] };
    }

    const dirs: GridPoint[] = [
      { x: 0, y: 1 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
      { x: -1, y: 0 },
    ];

    const visited = new Set<number>();
    const ordered: GridPoint[] = [];
    const bfs: GridPoint[] = [];

    for (const q of directQueues) {
      const k = this.tileKey(q.x, q.y);
      if (!visited.has(k)) {
        visited.add(k);
        bfs.push(q);
      }
    }

    let head = 0;
    while (head < bfs.length) {
      const cur = bfs[head++];
      ordered.push(cur);
      for (const d of dirs) {
        const nx = cur.x + d.x;
        const ny = cur.y + d.y;
        if (!this.isQueueTile(nx, ny)) continue;
        const nk = this.tileKey(nx, ny);
        if (visited.has(nk)) continue;
        visited.add(nk);
        bfs.push({ x: nx, y: ny });
      }
    }

    const entryPathTiles: GridPoint[] = [];
    const seenPaths = new Set<number>();
    for (let i = ordered.length - 1; i >= 0; i--) {
      const qt = ordered[i];
      for (const d of dirs) {
        const px = qt.x + d.x;
        const py = qt.y + d.y;
        if (!this.isRegularPath(px, py)) continue;
        const pk = this.tileKey(px, py);
        if (!reachableRegularPaths.has(pk) || seenPaths.has(pk)) continue;
        seenPaths.add(pk);
        entryPathTiles.push({ x: px, y: py });
      }
    }

    return { queueTiles: ordered, entryPathTiles };
  }

  getPathMask(x: number, y: number): number {
    let mask = 0;
    const isConn = (nx: number, ny: number) => {
      if (this.isWalkable(nx, ny, true)) return true;
      if (x === ENTRANCE_GATE_TILE.x && y === ENTRANCE_GATE_TILE.y && nx === x && ny === y - 1) {
        return true;
      }
      return false;
    };
    if (isConn(x, y - 1)) mask |= 1;
    if (isConn(x + 1, y)) mask |= 2;
    if (isConn(x, y + 1)) mask |= 4;
    if (isConn(x - 1, y)) mask |= 8;
    return mask;
  }

  getQueueMask(x: number, y: number): number {
    let mask = 0;
    const isConn = (nx: number, ny: number) => {
      if (!this.inBounds(nx, ny)) return false;
      const b = this.getBuildingAt(nx, ny);
      if (!b) return false;
      return b.type === 'queue' || isPathFloorType(b.type) || CATALOG[b.type].category === 'ride';
    };
    if (isConn(x, y - 1)) mask |= 1;
    if (isConn(x + 1, y)) mask |= 2;
    if (isConn(x, y + 1)) mask |= 4;
    if (isConn(x - 1, y)) mask |= 8;
    return mask;
  }
}
