import { MEGA_LIST } from '../data/megaCatalog.js';
import { brickWall, createCanvas, ditherRect, drawGroundShadow, flipCanvasX, INK, pixelGlow, pixelLine, px, shadedBox, shadedSphere, } from './PixelArt.js';
const TILE = 32;
function registerSym(map, key, frames) {
    map.set(key, frames);
    map.set(`${key}_r1`, frames.map(flipCanvasX));
    map.set(`${key}_r3`, frames.map(flipCanvasX));
}
function registerRot(map, key, horiz, vert) {
    map.set(key, horiz);
    map.set(`${key}_r2`, horiz.map(flipCanvasX));
    map.set(`${key}_r1`, vert);
    map.set(`${key}_r3`, vert.map(flipCanvasX));
}
/**
 * Draws realistic twin-rail Roller Coaster Track with wooden/steel crossties (sleepers)
 * so every coaster reads unmistakably like a real coaster track!
 */
export function drawCoasterTrack(ctx, pts, opts) {
    const outline = opts.outline ?? '#1e1624';
    const count = opts.closed ? pts.length : pts.length - 1;
    const w = opts.width ?? 6;
    // 1. Dark spine backing
    for (let i = 0; i < count; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, outline, w);
    }
    // 2. Perpendicular crossties (sleepers) for unmistakable coaster track look!
    for (let i = 0; i < count; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.max(1, Math.hypot(dx, dy));
        const nx = (-dy / len) * (w * 0.55);
        const ny = (dx / len) * (w * 0.55);
        const mx = (p1.x + p2.x) * 0.5;
        const my = (p1.y + p2.y) * 0.5;
        pixelLine(ctx, mx - nx, my - ny, mx + nx, my + ny, opts.tie, 2);
    }
    // 3. Twin parallel metallic rails + specular top highlight
    for (let i = 0; i < count; i++) {
        const p1 = pts[i];
        const p2 = pts[(i + 1) % pts.length];
        pixelLine(ctx, p1.x, p1.y - 1, p2.x, p2.y - 1, opts.rail, 2);
        pixelLine(ctx, p1.x, p1.y + 1, p2.x, p2.y + 1, opts.rail, 2);
        pixelLine(ctx, p1.x, p1.y - 2, p2.x, p2.y - 2, opts.railHi, 1);
    }
}
export const FLOOR_PALETTES = {
    path_marble: { border: '#6e7385', curb: '#cfd4e3', fill: '#f0f2f7', accent: '#dfe4f0', speck: '#ffffff', style: 'tile' },
    path_wood: { border: '#4a2e1d', curb: '#8c5a38', fill: '#c78c58', accent: '#a86f3e', speck: '#e6b885', style: 'plank' },
    path_sakura: { border: '#5c4e59', curb: '#a694a1', fill: '#ded5d8', accent: '#c9bcc1', speck: '#ffadc9', style: 'petal' },
    path_sand: { border: '#8c693a', curb: '#cfa463', fill: '#f0d499', accent: '#e0bf7e', speck: '#fff5d4', style: 'sand' },
    path_brick: { border: '#3d1c1b', curb: '#8c4438', fill: '#c45c4c', accent: '#a34438', speck: '#e89680', style: 'brick' },
    path_neon: { border: '#14172b', curb: '#4ef0ff', fill: '#222845', accent: '#2f375e', speck: '#ff5983', style: 'neon' },
    path_aqua: { border: '#1b5075', curb: '#64d2f0', fill: '#35a6cc', accent: '#2691b8', speck: '#c2fbff', style: 'aqua' },
    path_gold: { border: '#5c3c14', curb: '#ffe169', fill: '#e0ab43', accent: '#c9902e', speck: '#fff7bd', style: 'gold' },
};
export function buildAllFloorTiles(floorTiles) {
    for (const [typeKey, pal] of Object.entries(FLOOR_PALETTES)) {
        const tiles = [];
        for (let mask = 0; mask < 16; mask++) {
            const [c, ctx] = createCanvas(TILE, TILE);
            const n = (mask & 1) !== 0;
            const e = (mask & 2) !== 0;
            const s = (mask & 4) !== 0;
            const w = (mask & 8) !== 0;
            // Subtle grass rim only where edge isn't connected
            const x0 = w ? 0 : 2;
            const y0 = n ? 0 : 2;
            const x1 = e ? TILE : TILE - 2;
            const y1 = s ? TILE : TILE - 2;
            px(ctx, x0, y0, x1 - x0, y1 - y0, pal.border);
            px(ctx, w ? 0 : 3, n ? 0 : 3, (e ? TILE : TILE - 3) - (w ? 0 : 3), (s ? TILE : TILE - 3) - (n ? 0 : 3), pal.curb);
            px(ctx, w ? 0 : 4, n ? 0 : 4, (e ? TILE : TILE - 4) - (w ? 0 : 4), (s ? TILE : TILE - 4) - (n ? 0 : 4), pal.fill);
            if (pal.style === 'plank') {
                for (let py = 6; py < TILE - 4; py += 6)
                    px(ctx, 4, py, TILE - 8, 1, pal.accent);
                for (let py = 8; py < TILE - 4; py += 6)
                    px(ctx, 6 + (py % 10), py, 10, 1, pal.speck);
            }
            else if (pal.style === 'brick') {
                for (let py = 5; py < TILE - 4; py += 6) {
                    px(ctx, 4, py, TILE - 8, 1, pal.border);
                    const off = (Math.floor(py / 6) % 2) * 5;
                    for (let bx = 6 + off; bx < TILE - 4; bx += 10)
                        px(ctx, bx, py + 1, 1, 5, pal.border);
                }
                px(ctx, 8, 8, 6, 2, pal.speck);
                px(ctx, 18, 20, 6, 2, pal.speck);
            }
            else if (pal.style === 'tile' || pal.style === 'aqua' || pal.style === 'gold') {
                px(ctx, 15, 4, 1, TILE - 8, pal.accent);
                px(ctx, 4, 15, TILE - 8, 1, pal.accent);
                px(ctx, 6, 6, 4, 2, pal.speck);
                px(ctx, 19, 19, 5, 2, pal.speck);
            }
            else if (pal.style === 'petal') {
                ditherRect(ctx, 6, 6, 20, 20, pal.accent);
                px(ctx, 8, 9, 2, 2, '#ffadc9');
                px(ctx, 21, 12, 2, 2, '#ffd6e8');
                px(ctx, 13, 22, 2, 2, '#ff8cb3');
                px(ctx, 23, 23, 2, 2, '#ffadc9');
            }
            else if (pal.style === 'sand') {
                ditherRect(ctx, 5, 10, 22, 5, pal.accent);
                px(ctx, 9, 7, 4, 1, pal.speck);
                px(ctx, 18, 21, 5, 1, pal.speck);
            }
            else if (pal.style === 'neon') {
                px(ctx, 6, 15, 20, 1, pal.curb);
                px(ctx, 15, 6, 1, 20, pal.speck);
                px(ctx, 14, 14, 3, 3, '#ffffff');
            }
            tiles.push(c);
        }
        floorTiles.set(typeKey, tiles);
    }
}
export function buildMegaSprites(buildings) {
    const newRides = MEGA_LIST.filter((d) => d.category === 'ride');
    const newDecors = MEGA_LIST.filter((d) => d.category === 'decor');
    const themePal = {
        classic: { main: '#d94b54', hi: '#ff969e', lo: '#7a2232', accent: '#ffe169', track: '#4aa8e0', trackHi: '#c2f2ff', tie: '#8c5a38', base: '#d9c6a3' },
        thai: { main: '#e04f5a', hi: '#ffa3ab', lo: '#7a1c2e', accent: '#f5c542', track: '#f5c542', trackHi: '#fff7bd', tie: '#7a3e24', base: '#c9a675' },
        japan: { main: '#f28eb2', hi: '#ffe0ee', lo: '#963c67', accent: '#ffffff', track: '#e03b48', trackHi: '#ff9ea8', tie: '#5c3c2e', base: '#dcd4d8' },
        europe: { main: '#429de0', hi: '#a8e3ff', lo: '#1e4b82', accent: '#ffe169', track: '#dbe6f2', trackHi: '#ffffff', tie: '#5c6a80', base: '#e3e8f0' },
        usa: { main: '#ff7b29', hi: '#ffd4a3', lo: '#8c3512', accent: '#4ef0ff', track: '#ff5978', trackHi: '#ffc2d1', tie: '#2d3345', base: '#c2cad6' },
        egypt: { main: '#e0ab38', hi: '#fff4a8', lo: '#825514', accent: '#3de8d4', track: '#f5c542', trackHi: '#ffffff', tie: '#6e451e', base: '#ebd094' },
        water: { main: '#24b2e0', hi: '#b5fbff', lo: '#14588a', accent: '#ff9f43', track: '#35d1ed', trackHi: '#ffffff', tie: '#166e8f', base: '#d8eef5' },
    };
    for (let idx = 0; idx < newRides.length; idx++) {
        const def = newRides[idx];
        const pal = themePal[def.theme];
        const t = def.type;
        if (t === 'looping_star' ||
            t === 'timber_wolf' ||
            t === 'hyperion_coaster' ||
            t === 'dive_coaster' ||
            t === 'inverted_raptor' ||
            t === 'mine_train' ||
            t === 'monorail_express' ||
            t === 'gondola_skyway' ||
            t === 'alps_toboggan' ||
            t === 'wild_west_train' ||
            t === 'aqua_loop') {
            buildCoasterVariant(buildings, def.type, def.width, def.height, pal, idx);
        }
        else if (t === 'flying_dutchman' ||
            t === 'lantern_boat' ||
            t === 'floating_market_ride' ||
            t === 'viking_longship' ||
            t === 'pharaoh_rapid' ||
            t === 'nile_cruise' ||
            t === 'lazy_lagoon' ||
            t === 'coral_sub' ||
            t === 'pirate_splash') {
            buildWaterRideVariant(buildings, def.type, def.width, def.height, pal, idx);
        }
        else if (t === 'sky_diver' ||
            t === 'kaiju_drop' ||
            t === 'eiffel_gyro' ||
            t === 'obelisk_drop' ||
            t === 'space_shuttle') {
            buildTowerRideVariant(buildings, def.type, def.width, def.height, pal, idx);
        }
        else if (t === 'neon_wheel' || t === 'sakura_swing' || t === 'oasis_carousel' || t === 'thai_elephant_parade') {
            buildWheelOrSpinVariant(buildings, def.type, def.width, def.height, pal, idx);
        }
        else if (t === 'tsunami_bowl' || t === 'penguin_slide' || t === 'surfing_sim') {
            buildPoolSlideVariant(buildings, def.type, def.width, def.height, pal, idx);
        }
        else {
            buildShowOrArenaVariant(buildings, def.type, def.width, def.height, pal, idx);
        }
    }
    // Build all 20 unique Stardew-style decorations
    for (let idx = 0; idx < newDecors.length; idx++) {
        const def = newDecors[idx];
        buildDecorSprite(buildings, def.type, themePal[def.theme], idx);
    }
}
function buildCoasterVariant(buildings, type, tw, th, pal, seed) {
    const isWood = type === 'timber_wolf' || type === 'mine_train' || type === 'wild_west_train';
    const isWater = type === 'aqua_loop';
    const hasLoop = type === 'looping_star' || type === 'hyperion_coaster' || type === 'dive_coaster' || type === 'aqua_loop';
    const isSkyway = type === 'monorail_express' || type === 'gondola_skyway';
    const make = (vert) => {
        const w = (vert ? th : tw) * TILE;
        const h = (vert ? tw : th) * TILE + (tw >= 5 ? 46 : 34);
        const frames = [];
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 12;
        const rx = Math.floor(w * 0.41);
        const ry = Math.floor((h - 46) * 0.34);
        const total = 28;
        const pts = [];
        for (let i = 0; i < total; i++) {
            const a = (i / total) * Math.PI * 2;
            const waves = isSkyway ? 0 : Math.sin(a) < 0 ? Math.abs(Math.sin(a * (seed % 2 === 0 ? 3 : 2))) * (tw >= 5 ? 26 : 18) + 10 : 0;
            pts.push({
                x: Math.round(cx + Math.cos(a) * rx),
                y: Math.round(cy + Math.sin(a) * ry - waves),
            });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 9, rx + 6, 10);
            // Ground pad (water basin for aqua_loop, warm meadow/gravel for others)
            if (isWater) {
                shadedBox(ctx, 5, h - 34, w - 10, 26, '#1ea8e0', '#9ef7ff', '#10497a');
                ditherRect(ctx, 9, h - 30, w - 18, 18, '#1782b8');
            }
            else if (type === 'alps_toboggan') {
                shadedBox(ctx, 6, h - 32, w - 12, 24, '#e6f2fa', '#ffffff', '#94b2cc');
            }
            else {
                shadedBox(ctx, 6, h - 28, w - 12, 20, pal.base, '#fff7e6', '#755c42');
            }
            // Realistic Wooden Lattice or Steel Pillar Supports!
            for (let i = 0; i < total; i += isWood ? 1 : 2) {
                const pt = pts[i];
                const ch = Math.max(4, h - 12 - pt.y);
                if (isWood) {
                    px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#6e4526');
                    px(ctx, pt.x, pt.y + 2, 1, ch, '#d49a62');
                    for (let hy = pt.y + 6; hy < h - 12; hy += 6)
                        px(ctx, pt.x - 3, hy, 6, 1, '#a8703e');
                }
                else {
                    px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#3a4257');
                    px(ctx, pt.x, pt.y + 2, 1, ch, '#9cb0cc');
                }
            }
            // Draw bold realistic twin-rail roller coaster track with crossties!
            drawCoasterTrack(ctx, pts, {
                rail: isWood ? '#d49248' : pal.track,
                railHi: isWood ? '#ffe0a8' : pal.trackHi,
                tie: isWood ? '#593319' : pal.tie,
                closed: true,
                width: tw >= 5 ? 7 : 6,
            });
            // Dramatic 360° Vertical Loop!
            if (hasLoop) {
                const lx = cx + (seed % 2 === 0 ? -12 : 12);
                const ly = cy - 18;
                const lr = tw >= 5 ? 18 : 15;
                const loopPts = [];
                for (let i = 0; i < 20; i++) {
                    const la = (i / 20) * Math.PI * 2;
                    loopPts.push({ x: Math.round(lx + Math.cos(la) * lr), y: Math.round(ly + Math.sin(la) * lr) });
                }
                drawCoasterTrack(ctx, loopPts, {
                    rail: pal.accent,
                    railHi: '#ffffff',
                    tie: '#2d2336',
                    closed: true,
                    width: 5,
                });
            }
            // Cozy Stardew-style Boarding Station House
            shadedBox(ctx, cx - 18, h - 24, 36, 14, '#c7a475', '#fff0cc', '#634424');
            shadedBox(ctx, cx - 20, h - 30, 40, 7, pal.main, pal.hi, pal.lo);
            // Animated REAL Multi-Car Train / Steam Locomotive / Coaster with Seated Passengers!
            const isSteam = type === 'mine_train' || type === 'wild_west_train' || type === 'timber_wolf';
            const isExpress = type === 'monorail_express' || type === 'gondola_skyway';
            const cars = tw >= 5 ? 6 : 5;
            const head = (f * 4) % total;
            const riderCols = ['#ff5983', '#ffe169', '#52b788', '#4ef0ff', '#ff9f43'];
            for (let car = cars - 1; car >= 0; car--) {
                const pt = pts[(head - car + total) % total];
                const nextPt = pts[(head - car + 1 + total) % total];
                const facingRight = nextPt.x >= pt.x;
                const carY = type === 'inverted_raptor' ? pt.y + 4 : pt.y - 8;
                // Visible steel wheels/bogies touching the rails!
                px(ctx, pt.x - 4, carY + 7, 2, 2, '#191624');
                px(ctx, pt.x + 2, carY + 7, 2, 2, '#191624');
                if (car === 0 && isSteam) {
                    // Real Classic Steam Locomotive with boiler, red cowcatcher, brass headlamp & animated steam puffs!
                    shadedBox(ctx, pt.x - 6, carY - 1, 13, 8, '#2b2838', '#68627a', '#14121c');
                    px(ctx, pt.x + (facingRight ? 5 : -8), carY + 4, 3, 3, '#d93848'); // red cowcatcher
                    px(ctx, pt.x + (facingRight ? -5 : 1), carY - 5, 5, 4, '#c93842'); // cab roof
                    px(ctx, pt.x + (facingRight ? 3 : -4), carY - 5, 2, 4, '#453e52'); // smokestack
                    pixelGlow(ctx, pt.x + (facingRight ? 6 : -6), carY + 1, '#ffffff', '#ffe169', 2); // brass headlamp
                    // Drifting animated white pixel steam clouds!
                    const drift = facingRight ? -3 : 3;
                    px(ctx, pt.x + drift, carY - 9 - (f % 2), 4, 3, 'rgba(255,255,255,0.85)');
                    px(ctx, pt.x + drift * 2, carY - 13 - (f % 3), 5, 3, 'rgba(255,255,255,0.5)');
                }
                else if (isExpress) {
                    // Sleek Aerodynamic Express Train with tinted windows, racing stripe & LED headlight!
                    shadedBox(ctx, pt.x - 6, carY, 12, 7, '#f2f6fc', '#ffffff', '#8fa2bd');
                    px(ctx, pt.x - 5, carY + 4, 10, 2, pal.main); // livery stripe
                    px(ctx, pt.x - 4, carY + 1, 3, 2, '#5ce6ff'); // panoramic windows
                    px(ctx, pt.x + 1, carY + 1, 3, 2, '#5ce6ff');
                    if (car === 0)
                        pixelGlow(ctx, pt.x + (facingRight ? 6 : -6), carY + 3, '#ffffff', '#4ef0ff', 2);
                }
                else {
                    // Detailed Roller Coaster Car with safety bar & happy seated pixel passengers waving hands!
                    shadedBox(ctx, pt.x - 6, carY, 12, 7, car === 0 ? pal.accent : car % 2 === 0 ? pal.main : '#f5f8fc', '#ffffff', '#241830');
                    px(ctx, pt.x - 4, carY + 3, 8, 2, '#1e1930'); // cockpit stripe
                    // Tiny visible passenger heads & waving hands!
                    const rCol = riderCols[(car + seed) % riderCols.length];
                    px(ctx, pt.x - 3, carY - 3, 3, 3, rCol);
                    px(ctx, pt.x - 3, carY - 5, 2, 2, '#ffd9b8');
                    px(ctx, pt.x + 1, carY - 3, 3, 3, riderCols[(car + seed + 2) % riderCols.length]);
                    px(ctx, pt.x + 1, carY - 5, 2, 2, '#f5c7a3');
                    if (car === 0 && f % 2 === 0) {
                        px(ctx, pt.x - 4, carY - 6, 1, 2, '#ffd9b8'); // arms up!
                        px(ctx, pt.x + 4, carY - 6, 1, 2, '#f5c7a3');
                    }
                }
            }
            frames.push(c);
        }
        return frames;
    };
    registerRot(buildings, type, make(false), make(true));
}
function buildWaterRideVariant(buildings, type, tw, th, pal, seed) {
    const make = (vert) => {
        const w = (vert ? th : tw) * TILE;
        const h = (vert ? tw : th) * TILE + 18;
        const frames = [];
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 4;
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 8, w / 2 - 5, 7);
            // Lush Stardew Valley layered crystal water + sandy shoreline + river boulders!
            shadedBox(ctx, 2, 8, w - 4, h - 14, pal.base, '#fff7e6', '#6e5842');
            shadedBox(ctx, 5, 11, w - 10, h - 20, '#d9b56e', '#fae5aa', '#8c693a'); // wet sand bank
            shadedBox(ctx, 7, 13, w - 14, h - 24, '#24a8d9', '#a3f7ff', '#10497a');
            ditherRect(ctx, 9, 15, w - 18, h - 28, '#177cb8');
            ditherRect(ctx, 13, 19, w - 26, h - 36, '#136094'); // deep crystal center
            // Animated white foam shoreline + sunlit Stardew water diamond sparkles!
            for (let i = 0; i < 6; i++) {
                const rx = 11 + ((i * 17 + f * 5) % Math.max(12, w - 28));
                const ry = 17 + (i % 3) * 10;
                px(ctx, rx, ry, 8, 1, '#c7fcff');
                if ((i + f) % 2 === 0)
                    px(ctx, rx + 2, ry - 1, 2, 1, '#ffffff');
            }
            // Cute lily pads + pink lotus flowers on calm water edges
            shadedSphere(ctx, 14, h - 19, 4, '#9cf086', '#4aa858', '#1e5434', '#1e5434');
            px(ctx, 13, h - 20, 2, 2, '#ff8cb3');
            shadedSphere(ctx, w - 15, 20, 4, '#9cf086', '#4aa858', '#1e5434', '#1e5434');
            // Animated Boat / Rapids Raft / Submarine with V-shaped Foamy Wake & Passengers!
            const angle = (f / 6) * Math.PI * 2;
            const bx = Math.round(cx + Math.cos(angle) * (vert ? 10 : 21));
            const by = Math.round(cy + Math.sin(angle) * (vert ? 18 : 8));
            const prevAngle = angle - 0.55;
            const wx = Math.round(cx + Math.cos(prevAngle) * (vert ? 10 : 21));
            const wy = Math.round(cy + Math.sin(prevAngle) * (vert ? 18 : 8));
            // V-shaped white foamy water wake trailing behind the boat!
            pixelLine(ctx, bx, by, wx, wy, 'rgba(255,255,255,0.75)', 3);
            pixelLine(ctx, bx, by + 2, wx - 2, wy + 2, 'rgba(180,248,255,0.6)', 2);
            if (type === 'pharaoh_rapid') {
                // Real Circular River-Rapids Raft with seated passengers & splash!
                shadedSphere(ctx, bx, by, 9, '#ff9f43', '#d95b2b', '#6e2314');
                shadedSphere(ctx, bx, by, 5, '#473026', '#2b1b14', '#191624');
                px(ctx, bx - 3, by - 3, 2, 2, '#ffd9b8'); // passenger 1
                px(ctx, bx + 1, by - 3, 2, 2, '#ff5983'); // passenger 2
                px(ctx, bx - 1, by + 1, 2, 2, '#ffe169'); // passenger 3
            }
            else {
                const hullCol = type === 'coral_sub' ? '#ffe169' : '#9c5a2e';
                shadedBox(ctx, bx - 13, by - 5, 26, 9, hullCol, '#fff0b3', '#4a2210');
                // Seated tiny passengers enjoying the boat ride!
                px(ctx, bx - 6, by - 8, 3, 3, '#ff5983');
                px(ctx, bx - 6, by - 10, 2, 2, '#ffd9b8');
                px(ctx, bx + 2, by - 8, 3, 3, '#4ef0ff');
                px(ctx, bx + 2, by - 10, 2, 2, '#f5c7a3');
                if (type === 'flying_dutchman' || type === 'viking_longship' || type === 'pirate_splash') {
                    px(ctx, bx - 1, by - 20, 2, 16, '#5c341d');
                    shadedBox(ctx, bx - 6, by - 17, 13, 9, '#fff6df', '#ffffff', '#a89ba6');
                    px(ctx, bx + 1, by - 22, 6, 3, '#e03b48'); // pennant flag
                }
                else if (type === 'lantern_boat') {
                    pixelGlow(ctx, bx - 8, by - 8, '#ffffff', '#ffe169', 2);
                    pixelGlow(ctx, bx + 8, by - 8, '#ffffff', '#ff9f43', 2);
                }
                else if (type === 'coral_sub') {
                    px(ctx, bx - 3, by - 9, 6, 4, '#ffe169');
                    px(ctx, bx - 8, by - 2, 3, 3, '#4ef0ff');
                    px(ctx, bx + 4, by - 2, 3, 3, '#4ef0ff');
                }
            }
            // Center / theme landmark so EVERY water ride silhouette looks totally unique!
            if (type === 'floating_market_ride') {
                // Colorful Thai market umbrellas & fruit stalls along the canal edge!
                for (const [ux, col] of [[12, '#e03b48'], [w - 14, '#f5c542']]) {
                    shadedBox(ctx, ux - 4, 12, 8, 8, '#8c5a38', '#d9a46c', '#4a2e1d');
                    shadedSphere(ctx, ux, 11, 7, '#ffffff', col, '#3d1d1c');
                }
                shadedBox(ctx, cx - 10, 6, 20, 9, '#d93848', '#ff8590', '#631424');
            }
            else if (type === 'lantern_boat') {
                // Glowing golden Yi Peng lanterns floating on the water & sky!
                for (const [lx, ly] of [[18, 22], [w - 18, 26], [cx, 16], [cx - 14, h - 18], [cx + 16, h - 20]]) {
                    pixelGlow(ctx, lx, ly - (f % 2), '#ffffff', '#ffe169', 3);
                }
            }
            else if (type === 'nile_cruise') {
                // Twin Egyptian golden palm obelisks flanking the Nile!
                shadedBox(ctx, 10, 6, 7, 16, '#e6b85c', '#fff4b3', '#7a521e');
                shadedBox(ctx, w - 17, 6, 7, 16, '#e6b85c', '#fff4b3', '#7a521e');
                px(ctx, 11, 3, 5, 4, '#ffe169');
                px(ctx, w - 16, 3, 5, 4, '#ffe169');
            }
            else if (type === 'lazy_lagoon') {
                // Lush palm island centerpiece + striped beach umbrella!
                shadedSphere(ctx, cx, cy, 11, '#fae5aa', '#e0bd75', '#8c693a');
                px(ctx, cx - 1, cy - 15, 3, 15, '#7a4b26');
                shadedSphere(ctx, cx, cy - 16, 7, '#9cf086', '#45a356', '#1e5434');
            }
            else if (type === 'pharaoh_rapid') {
                // Carved sandstone waterfall arch & rushing rapids!
                shadedBox(ctx, cx - 16, 4, 32, 16, '#d4a652', '#fff0b3', '#6e471e');
                px(ctx, cx - 8, 12, 16, 12, '#6ef5ff');
                px(ctx, cx - 5, 12 + (f % 3), 10, 10, '#ffffff');
            }
            else if (type === 'coral_sub') {
                // Vibrant coral reef dome & bubbling diving bell!
                shadedSphere(ctx, 16, 14, 7, '#ffb3c9', '#ff5983', '#8c1d4c');
                shadedSphere(ctx, w - 16, 15, 6, '#b5fbff', '#4ef0ff', '#14588a');
                pixelGlow(ctx, cx, 14, '#ffffff', '#7bf1a8', 2);
            }
            else if (type === 'flying_dutchman' || type === 'viking_longship' || type === 'pirate_splash') {
                // Timber fortress dock & skull/dragon cannon arch
                shadedBox(ctx, cx - 14, 5, 28, 11, '#754629', '#c98e59', '#3d1e0e');
                pixelGlow(ctx, cx - 10, 7, '#ffffff', '#ff9f43', 2);
                pixelGlow(ctx, cx + 10, 7, '#ffffff', '#ff9f43', 2);
            }
            else if (seed % 2 === 0) {
                shadedBox(ctx, cx - 11, 7, 22, 11, pal.main, pal.hi, pal.lo);
                pixelGlow(ctx, cx, 12, '#ffffff', pal.accent, 1);
            }
            frames.push(c);
        }
        return frames;
    };
    registerRot(buildings, type, make(false), make(true));
}
function buildTowerRideVariant(buildings, type, tw, th, pal, _seed) {
    const w = tw * TILE;
    const h = th * TILE + 54;
    const frames = [];
    const cx = Math.floor(w / 2);
    const ys = [h - 32, h - 50, h - 68, h - 84, h - 90, h - 42];
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, w / 2 - 5, 8);
        shadedBox(ctx, 6, h - 24, w - 12, 16, pal.base, '#fff7e6', '#5e4c3a');
        if (type === 'space_shuttle') {
            // Launchpad gantry + soaring white NASA shuttle!
            shadedBox(ctx, 14, 24, 10, h - 44, '#d94b54', '#ff878f', '#6e192c');
            const lift = f * 6;
            const sy = h - 64 - lift;
            shadedBox(ctx, cx - 6, sy, 20, 38, '#f0f5fa', '#ffffff', '#8fa2bd');
            px(ctx, cx - 2, sy - 8, 12, 10, '#f0f5fa');
            px(ctx, cx + 1, sy - 11, 6, 4, '#242b3d');
            pixelGlow(ctx, cx + 4, sy + 42, '#ffffff', '#ff9f43', 4);
        }
        else {
            // Steel lattice tower spine
            shadedBox(ctx, cx - 8, 18, 16, h - 38, pal.main, pal.hi, pal.lo);
            for (let ty = 22; ty < h - 24; ty += 8) {
                px(ctx, cx - 6, ty, 12, 3, '#242b3d');
                pixelLine(ctx, cx - 6, ty, cx + 5, ty + 2, '#fff5dc', 1);
            }
            pixelGlow(ctx, cx, 12, '#ffffff', pal.accent, 3);
            // Dropping ring gondola
            const gy = ys[f];
            shadedBox(ctx, cx - 18, gy, 36, 10, pal.accent, '#ffffff', '#3d243b');
            for (let sx = cx - 14; sx <= cx + 10; sx += 6)
                px(ctx, sx, gy + 2, 4, 6, pal.main);
        }
        frames.push(c);
    }
    registerSym(buildings, type, frames);
}
function buildWheelOrSpinVariant(buildings, type, tw, th, pal, _seed) {
    const w = tw * TILE;
    const h = th * TILE + 26;
    const frames = [];
    const cx = Math.floor(w / 2);
    const cy = Math.floor(h / 2) + 2;
    const rad = Math.min(w, h) * 0.35;
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, w / 2 - 5, 8);
        if (type === 'neon_wheel') {
            shadedBox(ctx, 8, h - 22, w - 16, 14, '#24283d', '#5c668f', '#121424');
            pixelLine(ctx, cx, cy, cx - 28, h - 16, '#dbe6f2', 3);
            pixelLine(ctx, cx, cy, cx + 28, h - 16, '#dbe6f2', 3);
            const neon = ['#ff477e', '#4ef0ff', '#ffe169', '#7bf1a8'];
            for (let i = 0; i < 10; i++) {
                const a = (i / 10) * Math.PI * 2 + (f * Math.PI) / 15;
                const gx = Math.round(cx + Math.cos(a) * rad);
                const gy = Math.round(cy + Math.sin(a) * rad);
                pixelLine(ctx, cx, cy, gx, gy, '#596680', 1);
                pixelGlow(ctx, gx, gy, '#ffffff', neon[(i + f) % neon.length], 2);
                shadedBox(ctx, gx - 4, gy + 2, 8, 7, neon[(i + f) % neon.length], '#ffffff', '#191624');
            }
            pixelGlow(ctx, cx, cy, '#ffffff', '#ffe169', 3);
        }
        else {
            shadedSphere(ctx, cx, cy + 8, rad, pal.base, '#e8d5b3', '#7a5c3a');
            const count = 6;
            for (let i = 0; i < count; i++) {
                const a = (i / count) * Math.PI * 2 + (f * Math.PI) / 3;
                const gx = Math.round(cx + Math.cos(a) * (rad * 0.72));
                const gy = Math.round(cy + 6 + Math.sin(a) * (rad * 0.45));
                shadedBox(ctx, gx - 5, gy - 5, 10, 9, i % 2 === 0 ? pal.main : pal.accent, '#ffffff', pal.lo);
            }
            shadedSphere(ctx, cx, cy - 2, 10, pal.hi, pal.main, pal.lo);
            pixelGlow(ctx, cx, cy - 4, '#ffffff', pal.accent, 2);
        }
        frames.push(c);
    }
    registerSym(buildings, type, frames);
}
function buildPoolSlideVariant(buildings, type, tw, th, pal, _seed) {
    const w = tw * TILE;
    const h = th * TILE + 24;
    const frames = [];
    const cx = Math.floor(w / 2);
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 8, w / 2 - 4, 8);
        shadedBox(ctx, 3, h - 38, w - 6, 30, '#e6eef5', '#ffffff', '#8a9bb5');
        shadedBox(ctx, 7, h - 34, w - 14, 22, '#22b2e0', '#a3f7ff', '#125080');
        if (type === 'tsunami_bowl') {
            // Giant striped tornado bowl funnel!
            shadedSphere(ctx, cx, h - 42, 26, '#ff969e', '#ff477e', '#821436');
            shadedSphere(ctx, cx, h - 44, 18, '#ffe69e', '#f5c542', '#945d14');
            shadedSphere(ctx, cx, h - 46, 9, '#22b2e0', '#14588a', '#0a2d4d');
            const a = (f / 6) * Math.PI * 2;
            px(ctx, cx + Math.cos(a) * 14, h - 46 + Math.sin(a) * 10, 4, 4, '#ffffff');
        }
        else if (type === 'penguin_slide') {
            // Cute icy snow mound + blue ice slide!
            shadedSphere(ctx, cx - 10, h - 38, 16, '#ffffff', '#d4ebfa', '#7aa4c4');
            pixelLine(ctx, cx - 4, h - 48, cx + 18, h - 22, '#4ef0ff', 7);
            pixelLine(ctx, cx - 4, h - 48, cx + 18, h - 22, '#ffffff', 2);
            const px0 = cx - 2 + f * 3;
            const py0 = h - 46 + f * 4;
            px(ctx, px0, py0, 4, 5, '#191624');
            px(ctx, px0 + 1, py0 + 1, 2, 3, '#ffffff');
        }
        else {
            // Surfing wave simulator ramp
            for (let i = 0; i < 4; i++) {
                px(ctx, 10, h - 30 + i * 4, w - 20, 2, (i + f) % 2 === 0 ? '#ffffff' : '#9ef7ff');
            }
            shadedBox(ctx, cx - 6, h - 26 + (f % 2) * 2, 12, 4, '#ffe169', '#ffffff', '#a66b14');
        }
        frames.push(c);
    }
    registerSym(buildings, type, frames);
}
function buildShowOrArenaVariant(buildings, type, tw, th, pal, _seed) {
    const make = (vert) => {
        const w = (vert ? th : tw) * TILE;
        const h = (vert ? tw : th) * TILE + 20;
        const frames = [];
        const cx = Math.floor(w / 2);
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 8, w / 2 - 4, 8);
            if (type === 'colosseum_chariot' || type === 'monster_truck' || type === 'hollywood_stunt') {
                shadedBox(ctx, 4, 14, w - 8, h - 22, pal.base, '#fff7e6', '#6e5232');
                shadedSphere(ctx, cx, h / 2 + 4, Math.min(w, h) * 0.3, '#8c694a', '#b88c63', '#523824');
                const a = (f / 4) * Math.PI * 2;
                const rx = Math.round(cx + Math.cos(a) * 18);
                const ry = Math.round(h / 2 + 4 + Math.sin(a) * 10);
                shadedBox(ctx, rx - 6, ry - 4, 12, 8, pal.main, pal.hi, pal.lo);
                pixelGlow(ctx, cx, 18, '#ffffff', pal.accent, 2);
            }
            else {
                brickWall(ctx, 6, 22, w - 12, h - 30, pal.main, pal.hi, pal.lo);
                shadedBox(ctx, cx - 12, h - 30, 24, 22, '#1e1930', '#4f436e', '#0d0a17');
                shadedBox(ctx, 4, 12, w - 8, 12, pal.accent, '#ffffff', '#6e5214');
                pixelGlow(ctx, cx, 18, '#ffffff', f % 2 === 0 ? '#4ef0ff' : '#ffe169', 2);
                pixelGlow(ctx, cx - 16, 18, '#ffffff', pal.main, 1);
                pixelGlow(ctx, cx + 16, 18, '#ffffff', pal.main, 1);
            }
            frames.push(c);
        }
        return frames;
    };
    registerRot(buildings, type, make(false), make(true));
}
function buildDecorSprite(buildings, type, pal, _seed) {
    const frames = [];
    const animated = type === 'jp_lantern' || type === 'giant_tiki' || type === 'jukebox_prop' || type === 'palm_oasis';
    const count = animated ? 4 : 1;
    for (let f = 0; f < count; f++) {
        const [c, ctx] = createCanvas(TILE, TILE + 18);
        drawGroundShadow(ctx, 16, 44, 11, 4);
        if (type === 'jp_lantern') {
            shadedBox(ctx, 11, 34, 10, 10, '#8f99a3', '#d4dce6', '#4a525c');
            shadedBox(ctx, 10, 24, 12, 10, '#a3aeb8', '#e6eef5', '#525b66');
            pixelGlow(ctx, 16, 29, '#ffffff', f % 2 === 0 ? '#ffe169' : '#ff9f43', 3);
            shadedBox(ctx, 6, 19, 20, 6, '#75828c', '#c7d2db', '#3d464d');
        }
        else if (type === 'sakura_arch' || type === 'rose_arch') {
            px(ctx, 5, 16, 4, 28, '#6e4226');
            px(ctx, 23, 16, 4, 28, '#6e4226');
            const leaf = type === 'sakura_arch' ? '#f58cb6' : '#e03b48';
            const hi = type === 'sakura_arch' ? '#ffe0ee' : '#ff9ea8';
            shadedSphere(ctx, 10, 16, 7, hi, leaf, '#6e283b');
            shadedSphere(ctx, 22, 16, 7, hi, leaf, '#6e283b');
            shadedSphere(ctx, 16, 12, 7, hi, leaf, '#6e283b');
        }
        else if (type === 'moss_rock') {
            shadedSphere(ctx, 14, 36, 9, '#b8c4c9', '#7d8a91', '#424c52');
            shadedSphere(ctx, 20, 39, 6, '#96c975', '#5c9e44', '#2d5928');
            px(ctx, 9, 30, 8, 3, '#7be06b');
        }
        else if (type === 'bamboo_fence') {
            for (const bx of [6, 12, 18, 24]) {
                shadedBox(ctx, bx, 14, 4, 30, '#5ea84f', '#a8f092', '#26542a');
                px(ctx, bx, 24, 4, 1, '#d9f7b8');
            }
            px(ctx, 4, 28, 24, 3, '#8c5a38');
        }
        else if (type === 'thai_garuda' || type === 'golden_anubis' || type === 'marble_statue') {
            const isMarble = type === 'marble_statue';
            shadedBox(ctx, 8, 34, 16, 10, isMarble ? '#cfd4e3' : '#b88324', '#ffffff', isMarble ? '#6e758a' : '#5c3c0e');
            shadedBox(ctx, 11, 18, 10, 17, isMarble ? '#f0f2f7' : '#f5c542', '#ffffff', isMarble ? '#8c94ab' : '#966214');
            shadedSphere(ctx, 16, 14, 5, '#ffffff', isMarble ? '#e6ebf5' : '#ffe169', isMarble ? '#7a8299' : '#8c5d14');
            if (!isMarble)
                pixelGlow(ctx, 16, 12, '#ffffff', '#ffe169', 1);
        }
        else if (type === 'golden_lotus' || type === 'palm_oasis') {
            shadedSphere(ctx, 16, 36, 12, '#e6d2a3', type === 'golden_lotus' ? '#d9a441' : '#8cf0ff', '#1b6d94');
            if (type === 'golden_lotus') {
                shadedSphere(ctx, 16, 34, 6, '#ffe0ee', '#ff6fa3', '#8c1d4c');
            }
            else {
                px(ctx, 12, 20, 2, 16, '#8c5a38');
                shadedSphere(ctx, 13, 19, 6, '#9cf086', '#45a356', '#1e5434');
            }
        }
        else if (type === 'cafe_table') {
            px(ctx, 15, 22, 2, 22, '#6e4526');
            shadedBox(ctx, 8, 32, 16, 4, '#fff6df', '#ffffff', '#a6937e');
            shadedSphere(ctx, 16, 19, 9, '#ffffff', '#e03b48', '#7a1929');
        }
        else if (type === 'topiary_swan') {
            shadedBox(ctx, 9, 36, 14, 8, '#d9d2c5', '#ffffff', '#7d756b');
            shadedSphere(ctx, 16, 29, 7, '#8ae878', '#459e4c', '#1c4d28');
            px(ctx, 19, 17, 3, 10, '#459e4c');
            px(ctx, 21, 16, 4, 3, '#75cc68');
        }
        else if (type === 'phone_booth') {
            shadedBox(ctx, 9, 14, 14, 30, '#d92b3a', '#ff8590', '#6e0e1d');
            px(ctx, 11, 18, 10, 14, '#7de0f5');
            px(ctx, 12, 19, 3, 5, '#ffffff');
        }
        else if (type === 'jukebox_prop') {
            shadedBox(ctx, 8, 18, 16, 26, '#ff477e', '#ffb3c9', '#751232');
            pixelGlow(ctx, 16, 24, '#ffffff', f % 2 === 0 ? '#4ef0ff' : '#ffe169', 3);
            shadedBox(ctx, 11, 32, 10, 8, '#ffe169', '#ffffff', '#8c5d14');
        }
        else if (type === 'cowboy_wagon') {
            shadedBox(ctx, 5, 28, 22, 10, '#a66838', '#e6a870', '#4d2a12');
            shadedSphere(ctx, 16, 24, 10, '#fff7e6', '#e6dcc8', '#8c7e6a');
            shadedSphere(ctx, 10, 39, 4, '#6e4526', '#4a2b14', INK);
            shadedSphere(ctx, 22, 39, 4, '#6e4526', '#4a2b14', INK);
        }
        else if (type === 'rocket_model') {
            shadedBox(ctx, 11, 18, 10, 22, '#f0f5fa', '#ffffff', '#8fa2bd');
            px(ctx, 13, 10, 6, 8, '#e03b48');
            px(ctx, 8, 36, 4, 8, '#e03b48');
            px(ctx, 20, 36, 4, 8, '#e03b48');
        }
        else if (type === 'lifeguard_chair') {
            px(ctx, 10, 28, 2, 16, '#ffffff');
            px(ctx, 20, 28, 2, 16, '#ffffff');
            shadedBox(ctx, 9, 20, 14, 9, '#e03b48', '#ff8590', '#6e192c');
            px(ctx, 11, 14, 10, 4, '#ffffff');
        }
        else if (type === 'surfboard_rack') {
            px(ctx, 6, 38, 20, 6, '#8c5a38');
            shadedBox(ctx, 8, 14, 5, 26, '#4ef0ff', '#c2fbff', '#166e8f');
            shadedBox(ctx, 14, 12, 5, 28, '#ff5983', '#ffc2d1', '#8c1d3d');
            shadedBox(ctx, 20, 16, 5, 24, '#ffe169', '#ffffff', '#8c6214');
        }
        else if (type === 'giant_tiki') {
            shadedBox(ctx, 10, 14, 12, 30, '#8f562e', '#d49059', '#42220f');
            px(ctx, 12, 20, 3, 3, '#ffe169');
            px(ctx, 17, 20, 3, 3, '#ffe169');
            px(ctx, 12, 28, 8, 3, '#ff5983');
            pixelGlow(ctx, 16, 10, '#ffffff', f % 2 === 0 ? '#ff9f43' : '#ffe169', 2);
        }
        else {
            // coral_statue or fallback
            shadedBox(ctx, 8, 36, 16, 8, '#cfd4e3', '#ffffff', '#6d758a');
            shadedSphere(ctx, 13, 28, 6, '#ffb3c9', pal.main, pal.lo);
            shadedSphere(ctx, 19, 26, 6, '#b5fbff', '#4ef0ff', '#14588a');
            px(ctx, 15, 20, 3, 3, '#ffe169');
        }
        frames.push(c);
    }
    registerSym(buildings, type, frames);
}
