import { brickWall, createCanvas, ditherRect, drawGroundShadow, flipCanvasX, INK, pixelGlow, pixelLine, px, shadedBox, shadedSphere, stripedAwning, } from './PixelArt.js';
const TILE = 32;
function registerSymmetric(map, key, frames) {
    map.set(key, frames);
    map.set(`${key}_r1`, frames.map(flipCanvasX));
    map.set(`${key}_r3`, frames.map(flipCanvasX));
}
export function buildWorldRidesPack(buildings) {
    buildBumperCars(buildings);
    buildSwingCarousel(buildings);
    buildGoKarts(buildings);
    buildMiniGolf(buildings);
    buildCinema4D(buildings);
    buildLongtailBoat(buildings);
    buildTukTukRally(buildings);
    buildThaiPuppet(buildings);
    buildNinjaMaze(buildings);
    buildSumoRing(buildings);
    buildOnsenSpa(buildings);
    buildCastleTour(buildings);
    buildVeniceGondola(buildings);
    buildEiffelView(buildings);
    buildSpaceRocket(buildings);
    buildRodeoBull(buildings);
    buildUfoSpinner(buildings);
    buildMagicCarpet(buildings);
    buildCamelSafari(buildings);
    buildAquaCoaster(buildings);
}
// 1. BUMPER CARS (2x2, 4 frames)
function buildBumperCars(b) {
    const w = TILE * 2, h = TILE * 2 + 12;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, 32, h - 9, 28, 8);
        shadedBox(ctx, 4, 24, 56, 42, '#30364a', '#596385', '#191c29');
        ditherRect(ctx, 8, 28, 48, 34, '#3e4661');
        // 3 Neon bumper cars zooming around
        const p1 = (f * 5) % 24;
        shadedBox(ctx, 12 + p1, 34, 12, 8, '#ff5978', '#ffa3b5', '#7a1c30');
        shadedBox(ctx, 38 - p1, 46, 12, 8, '#4ef0ff', '#c2fbff', '#1c6382');
        shadedBox(ctx, 26, 38 + (f % 2) * 4, 11, 8, '#ffe169', '#ffffff', '#8f5d14');
        // Overhead neon marquee roof
        stripedAwning(ctx, 3, 14, 58, 10, '#7b4ce0', '#c4a3ff', '#4ef0ff', '#2a7894', 6);
        for (let x = 8; x < 58; x += 10)
            pixelGlow(ctx, x, 19, '#ffffff', (x + f) % 2 === 0 ? '#ffe169' : '#ff5983', 1);
        frames.push(c);
    }
    registerSymmetric(b, 'bumper_cars', frames);
}
// 2. SWING CAROUSEL / WAVE SWINGER (2x2, 4 frames)
function buildSwingCarousel(b) {
    const w = TILE * 2, h = TILE * 2 + 20;
    const frames = [];
    const cx = 32;
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, 28, 8);
        shadedBox(ctx, 10, h - 18, 44, 10, '#c7b8c9', '#ffffff', '#635c75');
        shadedBox(ctx, cx - 5, 22, 10, 46, '#4aa8e0', '#a3e8ff', '#1e4e82');
        // Flying chairs dangling outward from tilted canopy
        const cols = ['#ff5983', '#ffe169', '#7bf1a8', '#ff9f43'];
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + (f * Math.PI) / 4;
            const sx = Math.round(cx + Math.cos(a) * 23);
            const sy = Math.round(48 + Math.sin(a) * 6);
            pixelLine(ctx, cx + Math.cos(a) * 14, 24, sx, sy, '#dbe6f2', 1);
            shadedBox(ctx, sx - 3, sy, 7, 6, cols[i], '#ffffff', '#3d243b');
        }
        // Ornate umbrella canopy
        for (let r = 0; r < 14; r++) {
            const hw = Math.floor(4 + r * 1.6);
            px(ctx, cx - hw, 10 + r, hw * 2, 1, r % 2 === 0 ? '#4aa8e0' : '#ffe169');
        }
        pixelGlow(ctx, cx, 8, '#ffffff', '#ffe169', 2);
        frames.push(c);
    }
    registerSymmetric(b, 'swing_carousel', frames);
}
// 3. REALISTIC 8-BIT GO-KARTS GRAND PRIX TRACK (3x2 & 2x3, 6 frames)
function buildGoKarts(b) {
    const make = (vert) => {
        const w = vert ? TILE * 2 : TILE * 3;
        const h = vert ? TILE * 3 + 12 : TILE * 2 + 12;
        const frames = [];
        const cx = Math.floor(w / 2), cy = Math.floor(h / 2) + 3;
        const pts = [];
        for (let i = 0; i < 18; i++) {
            const t = (i / 18) * Math.PI * 2;
            pts.push({ x: Math.round(cx + Math.cos(t) * (vert ? 18 : 35)), y: Math.round(cy + Math.sin(t) * (vert ? 33 : 18)) });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 7, w / 2 - 4, 6);
            // Tire-barrier perimeter & dark asphalt racing circuit
            shadedBox(ctx, 2, 6, w - 4, h - 12, '#353b4a', '#5d6780', '#181b24');
            // Red/White F1 racing curbs around corners!
            for (let rx = 6; rx < w - 8; rx += 6) {
                px(ctx, rx, 7, 3, 2, '#e03b48');
                px(ctx, rx + 3, 7, 3, 2, '#ffffff');
                px(ctx, rx, h - 9, 3, 2, '#e03b48');
                px(ctx, rx + 3, h - 9, 3, 2, '#ffffff');
            }
            // Lush green infield with pit-stop garage awning
            const iw = vert ? 18 : 38;
            const ih = vert ? 34 : 16;
            shadedBox(ctx, cx - iw / 2, cy - ih / 2, iw, ih, '#56a856', '#8ae889', '#2b5e36');
            shadedBox(ctx, cx - 8, cy - 5, 16, 10, '#d94b54', '#ff878f', '#6e192c');
            px(ctx, cx - 6, cy - 3, 12, 2, '#ffffff');
            // Checkered start/finish gantry arch!
            ditherRect(ctx, cx - 3, h - 19, 6, 10, '#ffffff', '#191624');
            px(ctx, cx - 4, h - 22, 8, 3, '#e03b48');
            // 3 Racing Go-Karts with helmets & wheels!
            const kCols = ['#ff5978', '#ffe169', '#4ef0ff'];
            for (let k = 0; k < 3; k++) {
                const pt = pts[(f * 3 + k * 6) % pts.length];
                shadedBox(ctx, pt.x - 5, pt.y - 3, 10, 7, kCols[k], '#ffffff', '#291c2e');
                px(ctx, pt.x - 1, pt.y - 5, 3, 3, '#ffffff'); // racing helmet
            }
            frames.push(c);
        }
        return frames;
    };
    const hF = make(false), vF = make(true);
    b.set('go_karts', hF);
    b.set('go_karts_r2', hF.map(flipCanvasX));
    b.set('go_karts_r1', vF);
    b.set('go_karts_r3', vF.map(flipCanvasX));
}
// 4. MINI GOLF (2x2, 4 frames)
function buildMiniGolf(b) {
    const w = TILE * 2, h = TILE * 2 + 12;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        shadedBox(ctx, 4, 16, 56, 52, '#58bd60', '#96f08e', '#28663a');
        shadedBox(ctx, 10, 42, 44, 18, '#7ad976', '#b8ffad', '#3b8244');
        // Putting cup & red flag
        px(ctx, 46, 50, 4, 3, INK);
        px(ctx, 47, 36, 2, 15, '#ffffff');
        px(ctx, 49, 36, 7, 5, '#e04252');
        // Mini Dutch Windmill obstacle with spinning blades!
        brickWall(ctx, 16, 24, 16, 20, '#d96b52', '#ffad99', '#6e282d');
        const a = (f * Math.PI) / 4;
        for (let i = 0; i < 4; i++) {
            const ang = a + (i * Math.PI) / 2;
            pixelLine(ctx, 24, 30, 24 + Math.cos(ang) * 10, 30 + Math.sin(ang) * 10, '#fff6df', 2);
        }
        // Rolling white golf ball
        px(ctx, 18 + f * 7, 51, 3, 3, '#ffffff');
        frames.push(c);
    }
    registerSymmetric(b, 'mini_golf', frames);
}
// 5. CINEMA 4D (2x2, 4 frames)
function buildCinema4D(b) {
    const w = TILE * 2, h = TILE * 2 + 16;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, 32, h - 8, 29, 8);
        brickWall(ctx, 5, 22, 54, 48, '#54386e', '#8560a8', '#251738');
        // Red velvet entrance doors + carpet
        shadedBox(ctx, 22, 48, 20, 22, '#241830', '#4f3a66', '#120b1a');
        shadedBox(ctx, 24, 64, 16, 7, '#d93848', '#ff8590', '#6e192c');
        // Retro glowing "4D" Marquee Signboard!
        shadedBox(ctx, 7, 10, 50, 16, '#e6a825', '#fff7bd', '#7a4510');
        shadedBox(ctx, 11, 13, 42, 10, '#1e1930', '#3d345c', '#120e1f');
        px(ctx, 22, 15, 2, 6, '#4ef0ff');
        px(ctx, 24, 17, 4, 2, '#4ef0ff');
        px(ctx, 27, 15, 2, 6, '#4ef0ff'); // 4
        px(ctx, 33, 15, 2, 6, '#ff5983');
        px(ctx, 35, 15, 4, 2, '#ff5983');
        px(ctx, 38, 16, 2, 4, '#ff5983');
        px(ctx, 35, 19, 4, 2, '#ff5983'); // D
        for (let x = 9; x <= 55; x += 6)
            pixelGlow(ctx, x, 11, '#ffffff', (x + f) % 2 === 0 ? '#ffe169' : '#4ef0ff', 1);
        frames.push(c);
    }
    registerSymmetric(b, 'cinema_4d', frames);
}
// 6. REALISTIC 8-BIT THAI FLOATING MARKET LONGTAIL BOAT (3x2 & 2x3, 6 frames)
function buildLongtailBoat(b) {
    const make = (vert) => {
        const w = vert ? TILE * 2 : TILE * 3;
        const h = vert ? TILE * 3 + 12 : TILE * 2 + 12;
        const frames = [];
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, w / 2, h - 7, w / 2 - 4, 6);
            // Teak-wood canal boardwalk & emerald-blue river canal
            shadedBox(ctx, 2, 8, w - 4, h - 14, '#8c5a38', '#cf9563', '#422418');
            shadedBox(ctx, 6, 12, w - 12, h - 22, '#2296bd', '#8cf0ff', '#124a6e');
            ditherRect(ctx, 8, 16, w - 16, h - 30, '#1b7ea6');
            // Wooden Thai sala pier roof at top-left
            shadedBox(ctx, 8, 4, 24, 10, '#b8323e', '#ff8590', '#5c121e');
            px(ctx, 10, 14, 2, 6, '#5c3419');
            px(ctx, 28, 14, 2, 6, '#5c3419');
            // Animated wooden Thai longtail boat with colorful silk ribbons & passengers!
            const bx = vert ? Math.floor(w / 2) : 18 + ((f * 10) % 52);
            const by = vert ? 22 + ((f * 10) % 52) : Math.floor(h / 2) + 4;
            shadedBox(ctx, bx - 12, by - 4, 24, 9, '#a65c2e', '#e6a063', '#4a2210');
            px(ctx, bx - 5, by - 6, 4, 3, '#ffdbac'); // passenger 1
            px(ctx, bx + 1, by - 6, 4, 3, '#ffe169'); // passenger 2
            px(ctx, bx + 10, by - 8, 3, 6, '#ff5978'); // colorful silk prow ribbons!
            px(ctx, bx + 12, by - 7, 3, 5, '#ffe169');
            px(ctx, bx - 17, by, 6, 2, '#ffffff'); // foamy wake
            px(ctx, bx - 15, by + 3, 4, 1, '#b8f8ff');
            frames.push(c);
        }
        return frames;
    };
    const hF = make(false), vF = make(true);
    b.set('longtail_boat', hF);
    b.set('longtail_boat_r2', hF.map(flipCanvasX));
    b.set('longtail_boat_r1', vF);
    b.set('longtail_boat_r3', vF.map(flipCanvasX));
}
// 7. TUK TUK RALLY (3x2 & 2x3, 6 frames)
function buildTukTukRally(b) {
    const make = (vert) => {
        const w = vert ? TILE * 2 : TILE * 3;
        const h = vert ? TILE * 3 + 8 : TILE * 2 + 8;
        const frames = [];
        const cx = w / 2, cy = h / 2 + 2;
        const pts = [];
        for (let i = 0; i < 18; i++) {
            const t = (i / 18) * Math.PI * 2;
            pts.push({ x: Math.round(cx + Math.cos(t) * (vert ? 18 : 34)), y: Math.round(cy + Math.sin(t) * (vert ? 32 : 17)) });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            shadedBox(ctx, 3, 6, w - 6, h - 12, '#3d4259', '#6e7699', '#1c1e2e');
            shadedBox(ctx, cx - (vert ? 8 : 18), cy - (vert ? 16 : 7), vert ? 16 : 36, vert ? 32 : 14, '#d9a46c', '#ffe4b8', '#7a522c');
            // 3 Neon Blue/Yellow Thai Tuk-Tuks!
            for (let k = 0; k < 3; k++) {
                const pt = pts[(f * 3 + k * 6) % pts.length];
                shadedBox(ctx, pt.x - 5, pt.y - 4, 10, 8, '#2864d4', '#75b8ff', '#142c66');
                px(ctx, pt.x - 4, pt.y - 4, 8, 3, '#ffe169'); // yellow canopy
                pixelGlow(ctx, pt.x + 4, pt.y, '#ffffff', '#4ef0ff', 1);
            }
            frames.push(c);
        }
        return frames;
    };
    const hF = make(false), vF = make(true);
    b.set('tuk_tuk_rally', hF);
    b.set('tuk_tuk_rally_r2', hF.map(flipCanvasX));
    b.set('tuk_tuk_rally_r1', vF);
    b.set('tuk_tuk_rally_r3', vF.map(flipCanvasX));
}
// 8. THAI PUPPET THEATER (2x2, 4 frames)
function buildThaiPuppet(b) {
    const w = TILE * 2, h = TILE * 2 + 16;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, 32, h - 8, 28, 8);
        shadedBox(ctx, 6, 28, 52, 42, '#9e2634', '#e05866', '#4a0e1b');
        // Illuminated golden stage curtain & dancing puppet silhouette
        shadedBox(ctx, 14, 38, 36, 26, '#ffe69e', '#ffffff', '#b88332');
        const px0 = 29 + (f % 2) * 3;
        shadedBox(ctx, px0, 44, 6, 14, '#e6a825', '#fff7bd', '#7a4510');
        px(ctx, px0 + 1, 40, 4, 4, '#ff5983'); // chada crown
        // Golden Thai gable roof
        for (let r = 0; r < 15; r++) {
            const hw = Math.floor(6 + r * 1.8);
            px(ctx, 32 - hw, 14 + r, hw * 2, 1, r % 2 === 0 ? '#c93842' : '#f5c542');
        }
        px(ctx, 31, 4, 2, 11, '#ffe169');
        frames.push(c);
    }
    registerSymmetric(b, 'thai_puppet', frames);
}
// 9. NINJA MAZE (2x2, 3 frames)
function buildNinjaMaze(b) {
    const w = TILE * 2, h = TILE * 2 + 10;
    const frames = [];
    for (let f = 0; f < 3; f++) {
        const [c, ctx] = createCanvas(w, h);
        shadedBox(ctx, 4, 14, 56, 54, '#c7a475', '#f2d9b3', '#6e5232');
        // Bamboo/Shoji maze walls
        shadedBox(ctx, 8, 18, 48, 6, '#3b4a63', '#687e9e', '#1c2333');
        shadedBox(ctx, 8, 32, 30, 6, '#3b4a63', '#687e9e', '#1c2333');
        shadedBox(ctx, 26, 46, 30, 6, '#3b4a63', '#687e9e', '#1c2333');
        // Spinning silver shuriken emblem at entrance!
        const sx = 32, sy = 21;
        px(ctx, sx - 4, sy - 1, 9, 3, '#dbe6f2');
        px(ctx, sx - 1, sy - 4, 3, 9, '#dbe6f2');
        if (f % 2 === 0)
            pixelGlow(ctx, sx, sy, '#ffffff', '#4ef0ff', 1);
        frames.push(c);
    }
    registerSymmetric(b, 'ninja_maze', frames);
}
// 10. SUMO RING SHOW (2x2, 4 frames)
function buildSumoRing(b) {
    const w = TILE * 2, h = TILE * 2 + 14;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, 32, h - 8, 28, 8);
        shadedBox(ctx, 6, 32, 52, 36, '#d9b882', '#fff0c2', '#7a5c36');
        shadedSphere(ctx, 32, 50, 15, '#fff4d4', '#e8cfa0', '#a68754', '#b87d32');
        // Two cute Sumo wrestlers facing off!
        const sep = f % 2 === 0 ? 5 : 3;
        shadedSphere(ctx, 32 - sep, 49, 5, '#ffd9b8', '#f0b88c', '#9e6646');
        px(ctx, 32 - sep - 3, 50, 6, 3, '#2d52a8'); // blue mawashi
        shadedSphere(ctx, 32 + sep, 49, 5, '#ffd9b8', '#f0b88c', '#9e6646');
        px(ctx, 32 + sep - 3, 50, 6, 3, '#d93848'); // red mawashi
        // Suspended Shinto shrine canopy roof
        for (let r = 0; r < 14; r++) {
            const hw = Math.floor(8 + r * 1.6);
            px(ctx, 32 - hw, 12 + r, hw * 2, 1, r < 3 ? '#f5c542' : '#4a3d59');
        }
        frames.push(c);
    }
    registerSymmetric(b, 'sumo_ring', frames);
}
// 11. ONSEN HOT SPRING SPA (2x2, 4 frames)
function buildOnsenSpa(b) {
    const w = TILE * 2, h = TILE * 2 + 10;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        shadedBox(ctx, 4, 16, 56, 52, '#7d758c', '#b8b0c4', '#3d374a');
        shadedSphere(ctx, 32, 44, 21, '#b5fbff', '#52c8e8', '#226c94', '#4a4359');
        // Bamboo water spout & sakura branch
        shadedBox(ctx, 10, 28, 12, 5, '#68b85c', '#a8f092', '#2b5e30');
        shadedSphere(ctx, 50, 24, 7, '#ffd9e8', '#f28eb2', '#943c67');
        // Rising pixel steam clouds!
        for (let i = 0; i < 3; i++) {
            const sy = 42 - ((f * 4 + i * 7) % 18);
            px(ctx, 20 + i * 11, sy, 4, 3, 'rgba(255,255,255,0.75)');
        }
        frames.push(c);
    }
    registerSymmetric(b, 'onsen_spa', frames);
}
// 12. FAIRYTALE CASTLE (3x3, 4 frames)
function buildCastleTour(b) {
    const w = TILE * 3, h = TILE * 3 + 34;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, 48, h - 10, 44, 10);
        // Grand white-marble fairytale fortress walls
        brickWall(ctx, 10, 56, 76, 60, '#ebe6f2', '#ffffff', '#9e95b0');
        // Side turrets & Tall Central Spire
        shadedBox(ctx, 12, 34, 18, 44, '#e3ddf0', '#ffffff', '#8f85a6');
        shadedBox(ctx, 66, 34, 18, 44, '#e3ddf0', '#ffffff', '#8f85a6');
        shadedBox(ctx, 36, 22, 24, 58, '#f2eef7', '#ffffff', '#948aad');
        // Royal Blue conical roofs + fluttering golden pennants!
        const drawSpire = (cx, topY, baseH) => {
            for (let r = 0; r < baseH; r++) {
                const hw = Math.floor(1 + r * 0.6);
                px(ctx, cx - hw, topY + r, hw, 1, '#4aa8f0');
                px(ctx, cx, topY + r, hw, 1, '#24589c');
            }
            px(ctx, cx, topY - 5, 1, 6, '#ffe169');
            px(ctx, cx + 1, topY - 5 + (f % 2), 6, 3, '#ff5983');
        };
        drawSpire(21, 18, 17);
        drawSpire(75, 18, 17);
        drawSpire(48, 6, 18);
        // Grand arched drawbridge gateway + glowing rose window!
        shadedBox(ctx, 36, 86, 24, 30, '#6e452b', '#b88252', '#361e12');
        pixelGlow(ctx, 48, 46, '#ffffff', '#ffe169', 3);
        frames.push(c);
    }
    registerSymmetric(b, 'castle_tour', frames);
}
// 13. REALISTIC 8-BIT VENICE CANAL GONDOLA (3x2 & 2x3, 6 frames)
function buildVeniceGondola(b) {
    const make = (vert) => {
        const w = vert ? TILE * 2 : TILE * 3;
        const h = vert ? TILE * 3 + 14 : TILE * 2 + 16;
        const frames = [];
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, w / 2, h - 7, w / 2 - 4, 6);
            // Warm Venetian limestone quay + sparkling turquoise Grand Canal
            shadedBox(ctx, 2, 10, w - 4, h - 16, '#e3d3b8', '#fff5de', '#8c765c');
            shadedBox(ctx, 6, 14, w - 12, h - 24, '#2492c9', '#8cf0ff', '#144870');
            ditherRect(ctx, 8, 18, w - 16, h - 32, '#1d7db0');
            // Colorful Venetian Palazzo facades along the upper quay!
            shadedBox(ctx, 8, 3, 20, 12, '#e07a5f', '#ffb39e', '#823b2c');
            px(ctx, 12, 6, 4, 5, '#2b2438');
            px(ctx, 20, 6, 4, 5, '#2b2438');
            shadedBox(ctx, w - 28, 3, 20, 12, '#f2cc6b', '#fff5bd', '#946d24');
            px(ctx, w - 24, 6, 4, 5, '#2b2438');
            px(ctx, w - 16, 6, 4, 5, '#2b2438');
            // Striped mooring poles (Pali da Casada)
            px(ctx, 10, 14, 2, 8, '#e03b48');
            px(ctx, 10, 16, 2, 2, '#ffffff');
            px(ctx, w - 12, 14, 2, 8, '#2468d4');
            px(ctx, w - 12, 16, 2, 2, '#ffffff');
            // Gliding sleek black Venetian gondola with gondolier
            const gx = vert ? Math.floor(w / 2) : 18 + ((f * 10) % 52);
            const gy = vert ? 22 + ((f * 10) % 52) : Math.floor(h / 2) + 6;
            shadedBox(ctx, gx - 10, gy - 3, 20, 6, '#241e2e', '#524766', '#110d17');
            px(ctx, gx - 2, gy - 6, 4, 4, '#ff5978');
            px(ctx, gx + 6, gy - 8, 3, 5, '#ffffff'); // gondolier
            // Romantic stone Rialto arched bridge in center
            shadedBox(ctx, Math.floor(w / 2) - 11, Math.floor(h / 2) - 10, 22, 12, '#f2e8da', '#ffffff', '#8c7e70');
            px(ctx, Math.floor(w / 2) - 7, Math.floor(h / 2) - 4, 14, 6, '#1b6d94');
            pixelGlow(ctx, Math.floor(w / 2), Math.floor(h / 2) - 12, '#ffffff', '#ffe169', 1);
            frames.push(c);
        }
        return frames;
    };
    const hF = make(false), vF = make(true);
    b.set('venice_gondola', hF);
    b.set('venice_gondola_r2', hF.map(flipCanvasX));
    b.set('venice_gondola_r1', vF);
    b.set('venice_gondola_r3', vF.map(flipCanvasX));
}
// 14. EIFFEL TOWER VIEW (2x2, tall 64x118, 4 frames)
function buildEiffelView(b) {
    const w = TILE * 2, h = TILE * 2 + 54;
    const frames = [];
    const cx = 32;
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, 27, 8);
        // Golden wrought-iron Eiffel Tower silhouette!
        for (let row = 0; row < 96; row++) {
            const p = row / 96;
            const hw = Math.floor(2 + Math.pow(p, 1.8) * 24);
            const y = 14 + row;
            if (row > 68) {
                // Arched legs at bottom
                const gap = Math.floor((row - 68) * 0.45);
                px(ctx, cx - hw, y, Math.max(3, hw - gap), 1, '#c99342');
                px(ctx, cx + gap, y, Math.max(3, hw - gap), 1, '#8c5d23');
            }
            else {
                px(ctx, cx - hw, y, hw, 1, row % 4 === 0 ? '#ffe169' : '#d49d46');
                px(ctx, cx, y, hw, 1, row % 4 === 0 ? '#bd822c' : '#8f5e24');
            }
        }
        // Two observation decks
        shadedBox(ctx, cx - 16, 72, 32, 5, '#e6b24c', '#fff7bd', '#7a4510');
        shadedBox(ctx, cx - 10, 44, 20, 5, '#e6b24c', '#fff7bd', '#7a4510');
        // Rising glass elevator & sparkling top beacon!
        const ey = 74 - f * 10;
        shadedBox(ctx, cx - 3, ey, 6, 6, '#4ef0ff', '#ffffff', '#1b6685');
        pixelGlow(ctx, cx, 11, '#ffffff', f % 2 === 0 ? '#ffe169' : '#4ef0ff', 3);
        frames.push(c);
    }
    registerSymmetric(b, 'eiffel_view', frames);
}
// 15. SPACE ROCKET SPINNER (2x2, 6 frames)
function buildSpaceRocket(b) {
    const w = TILE * 2, h = TILE * 2 + 22;
    const frames = [];
    const cx = 32;
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, 28, 8);
        shadedBox(ctx, 10, h - 18, 44, 10, '#3a4661', '#6e80a6', '#191f2e');
        shadedBox(ctx, cx - 6, 16, 12, 54, '#dbe6f2', '#ffffff', '#7587a3');
        pixelGlow(ctx, cx, 12, '#ffffff', '#4ef0ff', 3);
        for (let i = 0; i < 3; i++) {
            const a = (i * Math.PI * 2) / 3 + (f * Math.PI) / 3;
            const rx = Math.round(cx + Math.cos(a) * 21);
            const ry = Math.round(38 + Math.sin(a) * 10);
            pixelLine(ctx, cx, 24, rx, ry, '#8fa0bd', 2);
            shadedBox(ctx, rx - 5, ry - 3, 10, 7, '#f0f5fa', '#ffffff', '#6d7f9c');
            px(ctx, rx + 3, ry - 2, 3, 5, '#e04252'); // rocket nose
            pixelGlow(ctx, rx - 6, ry, '#ffffff', '#4ef0ff', 1); // cyan thruster!
        }
        frames.push(c);
    }
    registerSymmetric(b, 'space_rocket', frames);
}
// 16. RODEO BULL (2x2, 4 frames — crisp 2D 8-bit inflatable ring + detailed brown bull with red saddle!)
function buildRodeoBull(b) {
    const w = TILE * 2, h = TILE * 2 + 12;
    const frames = [];
    const cx = 32;
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 10, 28, 9);
        // Cushioned pale-sage circular inflatable ring (matching reference image!)
        shadedSphere(ctx, cx, 48, 26, '#e6edd8', '#cfd9be', '#8c9982', '#5c6654');
        shadedSphere(ctx, cx, 46, 20, '#d8e2c8', '#c3cfb2', '#9aa88c', '#7a876f');
        // Front entry doorway notch in the inflatable ring
        shadedBox(ctx, cx - 7, 63, 14, 9, '#b3bf9e', '#dce6cc', '#6e7a64', '#5c6654');
        // Glossy Bright Red Hydraulic Center Pedestal
        shadedBox(ctx, cx - 6, 44, 12, 11, '#e62e3d', '#ff8590', '#871422');
        px(ctx, cx - 3, 46, 3, 5, '#ff9ea8');
        // Detailed Rocking Mechanical Brown Bull with horns, eye, tail & bright red saddle!
        const rockY = f === 1 ? -3 : f === 3 ? 2 : 0;
        const by = 27 + rockY;
        // Bull body
        shadedBox(ctx, cx - 12, by, 24, 15, '#b85a32', '#e08252', '#6b2c18', '#471a0e');
        // Subtle dither fur texture
        ditherRect(ctx, cx - 10, by + 3, 20, 9, '#a34a26');
        // Bull head & snout on left + dark horns + eye
        shadedBox(ctx, cx - 20, by - 2, 10, 11, '#c46339', '#eb8d5e', '#75321a', '#471a0e');
        shadedBox(ctx, cx - 22, by + 5, 6, 5, '#7a351c', '#a34e2e', '#3d160b'); // muzzle
        px(ctx, cx - 17, by + 2, 2, 2, '#24120c'); // eye
        px(ctx, cx - 19, by - 6, 2, 5, '#471a0e'); // left horn
        px(ctx, cx - 15, by - 5, 2, 4, '#5c2414'); // right horn
        // Swishing tail on right
        px(ctx, cx + 12, by + 3, 3, 2, '#5c2414');
        px(ctx, cx + 14, by + 5 + (f % 2), 2, 7, '#471a0e');
        // Glossy Bright Red Saddle on top!
        shadedBox(ctx, cx - 5, by - 1, 11, 7, '#e62236', '#ff8594', '#7a0f1e', '#590b16');
        px(ctx, cx - 3, by + 1, 7, 2, '#ff6b7d');
        frames.push(c);
    }
    registerSymmetric(b, 'rodeo_bull', frames);
}
// 17. UFO SPINNER (2x2, 4 frames)
function buildUfoSpinner(b) {
    const w = TILE * 2, h = TILE * 2 + 18;
    const frames = [];
    const cx = 32;
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, 26, 8);
        // Glowing green tractor beam underneath!
        ditherRect(ctx, 20, 48, 24, 24, '#64f596');
        const bob = Math.round(Math.sin((f / 4) * Math.PI * 2) * 4);
        const uy = 38 + bob;
        // Metallic UFO saucer disc + glass dome
        shadedBox(ctx, 8, uy, 48, 12, '#7d8fa8', '#dbe6f2', '#343e52');
        shadedSphere(ctx, cx, uy - 2, 11, '#b5fbff', '#4ef0ff', '#1e7a94');
        // Chasing neon alien lights around rim!
        for (let x = 12; x <= 52; x += 8) {
            pixelGlow(ctx, x, uy + 6, '#ffffff', (x + f * 4) % 16 === 0 ? '#7bf1a8' : '#ff5983', 2);
        }
        frames.push(c);
    }
    registerSymmetric(b, 'ufo_spinner', frames);
}
// 18. MAGIC CARPET (2x2, 6 frames)
function buildMagicCarpet(b) {
    const w = TILE * 2, h = TILE * 2 + 24;
    const frames = [];
    const cx = 32;
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, 26, 8);
        shadedBox(ctx, 8, h - 18, 48, 10, '#deb868', '#fae29e', '#8c622b');
        const lift = Math.round(Math.sin((f / 6) * Math.PI * 2) * 18);
        const cy = 44 + lift;
        // Twin golden pendulum arms
        pixelLine(ctx, 16, h - 16, 16, cy, '#f5c542', 2);
        pixelLine(ctx, 48, h - 16, 48, cy, '#f5c542', 2);
        // Ornate purple-and-gold Flying Magic Carpet!
        shadedBox(ctx, 10, cy - 5, 44, 12, '#7b3eb8', '#c78cff', '#3b1763');
        px(ctx, 14, cy - 3, 36, 8, '#f5c542');
        px(ctx, 17, cy - 1, 30, 4, '#d93848');
        pixelGlow(ctx, cx, cy, '#ffffff', '#ffe169', 2);
        frames.push(c);
    }
    registerSymmetric(b, 'magic_carpet', frames);
}
// 19. REALISTIC 8-BIT DESERT OASIS CAMEL SAFARI (3x2 & 2x3, 6 frames)
function buildCamelSafari(b) {
    const make = (vert) => {
        const w = vert ? TILE * 2 : TILE * 3;
        const h = vert ? TILE * 3 + 12 : TILE * 2 + 12;
        const frames = [];
        const cx = Math.floor(w / 2), cy = Math.floor(h / 2) + 3;
        const pts = [];
        for (let i = 0; i < 18; i++) {
            const t = (i / 18) * Math.PI * 2;
            pts.push({ x: Math.round(cx + Math.cos(t) * (vert ? 18 : 34)), y: Math.round(cy + Math.sin(t) * (vert ? 32 : 17)) });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 7, w / 2 - 4, 6);
            // Warm sculpted golden sand dunes + wooden corral border
            shadedBox(ctx, 2, 6, w - 4, h - 12, '#e6be6c', '#fff0b8', '#966d32');
            ditherRect(ctx, 6, 10, w - 12, h - 20, '#d9ad59');
            // Lush turquoise desert oasis + date palm tree + Berber tent!
            shadedSphere(ctx, cx, cy + 2, vert ? 10 : 12, '#9ef7ff', '#26b4d9', '#145880', '#145880');
            px(ctx, cx - 7, cy - 11, 2, 12, '#7a4b26');
            shadedSphere(ctx, cx - 6, cy - 12, 5, '#9cf086', '#45a356', '#1e5434');
            // Striped Berber safari tent at top-right
            shadedBox(ctx, w - 24, 8, 16, 10, '#c93848', '#ff8590', '#631424');
            px(ctx, w - 20, 8, 4, 10, '#fff4d4');
            // 3 Walking Desert Camels with humps, riders & red/gold blankets!
            for (let k = 0; k < 3; k++) {
                const pt = pts[(f * 3 + k * 6) % pts.length];
                shadedBox(ctx, pt.x - 5, pt.y - 4, 10, 7, '#d49a52', '#ffd194', '#7a4b1e');
                px(ctx, pt.x - 2, pt.y - 6, 4, 4, '#d93848'); // saddle blanket + hump
                px(ctx, pt.x - 1, pt.y - 8, 2, 2, '#ffffff'); // rider turban
                px(ctx, pt.x + 4, pt.y - 7, 3, 5, '#d49a52'); // neck/head
            }
            frames.push(c);
        }
        return frames;
    };
    const hF = make(false), vF = make(true);
    b.set('camel_safari', hF);
    b.set('camel_safari_r2', hF.map(flipCanvasX));
    b.set('camel_safari_r1', vF);
    b.set('camel_safari_r3', vF.map(flipCanvasX));
}
// 20. REALISTIC STARDEW-STYLE LOG FLUME (4x2 & 2x4, 8 frames)
function buildAquaCoaster(b) {
    const make = (vert) => {
        const w = vert ? TILE * 2 : TILE * 4;
        const h = vert ? TILE * 4 + 28 : TILE * 2 + 34;
        const frames = [];
        const total = 24;
        const pts = [];
        for (let i = 0; i < total; i++) {
            const t = (i / total) * Math.PI * 2;
            const x = Math.round(w / 2 + Math.cos(t) * (vert ? 20 : 54));
            const hill = Math.sin(t) < 0 ? Math.sin(t) * (vert ? 50 : 30) : Math.sin(t) * (vert ? 38 : 13);
            pts.push({ x, y: Math.round(h / 2 + 6 + hill) });
        }
        for (let f = 0; f < 8; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, w / 2, h - 8, w / 2 - 4, 8);
            // Layered Stardew Valley Splashdown Lagoon + Sandy Edge + Boulders & Ferns!
            shadedBox(ctx, 3, h - 34, w - 6, 26, '#d9b56e', '#fae5aa', '#755332');
            shadedBox(ctx, 6, h - 31, w - 12, 20, '#22b2e0', '#a3f7ff', '#104c75');
            ditherRect(ctx, 8, h - 25, w - 16, 12, '#177fb8');
            for (let i = 0; i < 5; i++) {
                px(ctx, 10 + ((i * 22 + f * 4) % Math.max(10, w - 26)), h - 27 + (i % 3) * 5, 7, 1, '#ffffff');
            }
            // Lush moss rocks & ferns on corners
            shadedSphere(ctx, 10, h - 34, 5, '#9cf086', '#4aa858', '#1e5434');
            shadedSphere(ctx, w - 11, h - 34, 5, '#9cf086', '#4aa858', '#1e5434');
            // Sturdy Cross-Braced Timber Trestle Supports under elevated flume
            for (let i = 0; i < total; i += 2) {
                const pt = pts[i];
                const ch = Math.max(4, h - 14 - pt.y);
                px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#593419');
                px(ctx, pt.x, pt.y + 2, 1, ch, '#c98e59');
                if (ch > 18)
                    px(ctx, pt.x - 3, pt.y + Math.floor(ch / 2), 7, 1, '#8c5a38');
            }
            // Wide Carved Wooden Flume Trough filled with Rushing Foamy Turquoise Water!
            for (let i = 0; i < total; i++) {
                const p1 = pts[i], p2 = pts[(i + 1) % total];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, '#3d2210', 9);
            }
            for (let i = 0; i < total; i++) {
                const p1 = pts[i], p2 = pts[(i + 1) % total];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#1d94bd', 6);
                pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, (i + f) % 3 === 0 ? '#ffffff' : '#9ef7ff', 2);
            }
            // 3 Real Carved Hollow-Log Boats carrying happy passengers + massive splash plumes!
            const head = (f * 3) % total;
            const riderCols = ['#ff5983', '#ffe169', '#52b788'];
            for (let boat = 0; boat < 3; boat++) {
                const pt = pts[(head + boat * 8) % total];
                shadedBox(ctx, pt.x - 8, pt.y - 5, 16, 7, '#8c4b27', '#e09a5c', '#3d1d0c');
                // Visible seated passengers inside the log boat!
                px(ctx, pt.x - 4, pt.y - 8, 3, 3, riderCols[boat]);
                px(ctx, pt.x - 4, pt.y - 10, 2, 2, '#ffd9b8');
                px(ctx, pt.x + 1, pt.y - 8, 3, 3, riderCols[(boat + 1) % 3]);
                px(ctx, pt.x + 1, pt.y - 10, 2, 2, '#f5c7a3');
                // Dramatic foaming white splash plumes when dropping into the basin!
                if (pt.y > h - 38) {
                    shadedSphere(ctx, pt.x - 7, pt.y + 1, 4 + (f % 2), '#ffffff', '#c7fcff', '#28b8e0', '#ffffff');
                    shadedSphere(ctx, pt.x + 7, pt.y + 1, 4 + ((f + 1) % 2), '#ffffff', '#c7fcff', '#28b8e0', '#ffffff');
                }
            }
            frames.push(c);
        }
        return frames;
    };
    const hF = make(false), vF = make(true);
    b.set('aqua_coaster', hF);
    b.set('aqua_coaster_r2', hF.map(flipCanvasX));
    b.set('aqua_coaster_r1', vF);
    b.set('aqua_coaster_r3', vF.map(flipCanvasX));
}
