import { ENTRANCE_GATE_TILE } from './Grid.js';
const DIRS = [
    { x: 0, y: 1 },
    { x: 1, y: 0 },
    { x: 0, y: -1 },
    { x: -1, y: 0 },
];
function tileKey(x, y, width) {
    return y * width + x;
}
/**
 * Computes the set of all walkable tiles reachable from the Entrance Gate Tile.
 */
export function computeReachableFromEntrance(grid, allowQueue = false) {
    const reachable = new Set();
    const start = ENTRANCE_GATE_TILE;
    if (!grid.isWalkable(start.x, start.y, allowQueue)) {
        return reachable;
    }
    const queue = [start];
    reachable.add(tileKey(start.x, start.y, grid.width));
    let head = 0;
    while (head < queue.length) {
        const cur = queue[head++];
        for (const d of DIRS) {
            const nx = cur.x + d.x;
            const ny = cur.y + d.y;
            if (!grid.isWalkable(nx, ny, allowQueue))
                continue;
            const k = tileKey(nx, ny, grid.width);
            if (reachable.has(k))
                continue;
            reachable.add(k);
            queue.push({ x: nx, y: ny });
        }
    }
    return reachable;
}
/**
 * Finds shortest path between two tiles strictly on walkable tiles (BFS).
 */
export function findPath(grid, start, goal, allowQueue = false) {
    if (start.x === goal.x && start.y === goal.y) {
        return [];
    }
    if (!grid.isWalkable(goal.x, goal.y, allowQueue)) {
        return null;
    }
    const w = grid.width;
    const total = w * grid.height;
    const visited = new Uint8Array(total);
    const parent = new Int32Array(total).fill(-1);
    const startKey = tileKey(start.x, start.y, w);
    const goalKey = tileKey(goal.x, goal.y, w);
    const queue = [startKey];
    visited[startKey] = 1;
    let head = 0;
    let found = false;
    while (head < queue.length) {
        const curKey = queue[head++];
        if (curKey === goalKey) {
            found = true;
            break;
        }
        const cx = curKey % w;
        const cy = (curKey / w) | 0;
        for (const d of DIRS) {
            const nx = cx + d.x;
            const ny = cy + d.y;
            if (!grid.isWalkable(nx, ny, allowQueue))
                continue;
            const nk = tileKey(nx, ny, w);
            if (visited[nk])
                continue;
            visited[nk] = 1;
            parent[nk] = curKey;
            queue.push(nk);
        }
    }
    if (!found)
        return null;
    const path = [];
    let cur = goalKey;
    while (cur !== startKey && cur !== -1) {
        path.push({ x: cur % w, y: (cur / w) | 0 });
        cur = parent[cur];
    }
    path.reverse();
    return path;
}
/**
 * Finds the shortest path from `start` to ANY of the given `goals`.
 */
export function findPathToAny(grid, start, goals, allowQueue = false) {
    if (goals.length === 0)
        return null;
    const w = grid.width;
    const goalSet = new Set();
    for (const g of goals) {
        if (grid.isWalkable(g.x, g.y, allowQueue)) {
            goalSet.add(tileKey(g.x, g.y, w));
        }
    }
    if (goalSet.size === 0)
        return null;
    const startKey = tileKey(start.x, start.y, w);
    if (goalSet.has(startKey)) {
        return [];
    }
    const total = w * grid.height;
    const visited = new Uint8Array(total);
    const parent = new Int32Array(total).fill(-1);
    const queue = [startKey];
    visited[startKey] = 1;
    let head = 0;
    let reachedKey = -1;
    while (head < queue.length) {
        const curKey = queue[head++];
        if (goalSet.has(curKey)) {
            reachedKey = curKey;
            break;
        }
        const cx = curKey % w;
        const cy = (curKey / w) | 0;
        for (const d of DIRS) {
            const nx = cx + d.x;
            const ny = cy + d.y;
            if (!grid.isWalkable(nx, ny, allowQueue))
                continue;
            const nk = tileKey(nx, ny, w);
            if (visited[nk])
                continue;
            visited[nk] = 1;
            parent[nk] = curKey;
            queue.push(nk);
        }
    }
    if (reachedKey === -1)
        return null;
    const path = [];
    let cur = reachedKey;
    while (cur !== startKey && cur !== -1) {
        path.push({ x: cur % w, y: (cur / w) | 0 });
        cur = parent[cur];
    }
    path.reverse();
    return path;
}
/**
 * Finds the nearest reachable walkable tile from a given coordinate.
 */
export function findNearestReachableTile(grid, reachable, fromX, fromY) {
    let best = null;
    let bestDist = Infinity;
    for (const key of reachable) {
        const tx = key % grid.width;
        const ty = (key / grid.width) | 0;
        const dx = tx + 0.5 - fromX;
        const dy = ty + 0.5 - fromY;
        const dist = dx * dx + dy * dy;
        if (dist < bestDist) {
            bestDist = dist;
            best = { x: tx, y: ty };
        }
    }
    return best;
}
