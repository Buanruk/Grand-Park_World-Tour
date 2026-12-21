import { brickWall, createCanvas, ditherRect, drawGroundShadow, flipCanvasX, INK, pixelGlow, pixelLine, px, shadedBox, shadedSphere, } from './PixelArt.js';
const TILE = 32;
export function buildExtraWorldSprites(buildings) {
    buildDragonCoaster(buildings);
    buildMegaCoaster(buildings);
    buildWaterSlide(buildings);
    buildWavePool(buildings);
    buildLazyRiver(buildings);
    buildCoconutBar(buildings);
    buildPalmTree(buildings);
    buildBeachUmbrella(buildings);
    buildDuckPond(buildings);
    buildClockTower(buildings);
    buildArchLights(buildings);
}
/**
 * MEDIUM COASTER: Classic RCT Red Steel Double-Loop Coaster over Blue Lake (4x3 & 3x4, 8 frames)
 * Directly inspired by the iconic crimson double-looping coaster over water in RollerCoaster Tycoon!
 */
function buildDragonCoaster(buildings) {
    const makeDragon = (vertical) => {
        const w = vertical ? TILE * 3 : TILE * 4;
        const h = vertical ? TILE * 4 + 30 : TILE * 3 + 32;
        const frames = [];
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 8;
        const rx = vertical ? 35 : 52;
        const ry = vertical ? 46 : 27;
        const trackPts = [];
        const total = 24;
        for (let i = 0; i < total; i++) {
            const t = (i / total) * Math.PI * 2;
            const hill = Math.sin(t) < 0 ? Math.sin(t) * (ry + 16) : Math.sin(t) * ry;
            trackPts.push({ x: Math.round(cx + Math.cos(t) * rx), y: Math.round(cy + hill) });
        }
        for (let f = 0; f < 8; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 10, rx + 6, 11);
            // Shimmering Blue Park Lake underneath the loops (classic RCT look!)
            shadedBox(ctx, 8, h - 54, w - 16, 42, '#2486b8', '#75d8ff', '#144b73', '#2e5942');
            ditherRect(ctx, 12, h - 48, w - 24, 28, '#1d6e9c');
            // Dark steel tubular support columns anchored in the lake
            for (let i = 0; i < total; i += 2) {
                const pt = trackPts[i];
                const ch = Math.max(4, h - 14 - pt.y);
                px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#1f1c29');
                px(ctx, pt.x, pt.y + 2, 1, ch, '#59536b');
            }
            // Deep Crimson Steel Track with subtle highlights
            for (let i = 0; i < total; i++) {
                const p1 = trackPts[i];
                const p2 = trackPts[(i + 1) % total];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, '#2e0e16', 5);
            }
            for (let i = 0; i < total; i++) {
                const p1 = trackPts[i];
                const p2 = trackPts[(i + 1) % total];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#b82532', 3);
                pixelLine(ctx, p1.x, p1.y - 1, p2.x, p2.y - 1, '#ff737d', 1);
            }
            // TWIN Dramatic 360° Red Steel Vertical Loops!
            const loopCenters = vertical
                ? [{ x: cx, y: cy - 22 }, { x: cx, y: cy + 8 }]
                : [{ x: cx - 18, y: cy - 18 }, { x: cx + 18, y: cy - 14 }];
            for (const lc of loopCenters) {
                const loopR = 17;
                for (let i = 0; i < 36; i++) {
                    const a = (i / 36) * Math.PI * 2;
                    const lx = Math.round(lc.x + Math.cos(a) * loopR);
                    const ly = Math.round(lc.y + Math.sin(a) * loopR);
                    px(ctx, lx - 2, ly - 2, 5, 5, '#2e0e16');
                    px(ctx, lx - 1, ly - 1, 3, 3, '#c92a38');
                    px(ctx, lx, ly - 1, 1, 1, '#ff8590');
                }
            }
            // Wooden RCT Station Platform
            shadedBox(ctx, cx - 22, h - 25, 44, 15, '#c7a475', '#fff0cc', '#634424');
            shadedBox(ctx, cx - 24, h - 31, 48, 7, '#a82832', '#ff737d', '#4a0e16');
            // 5-Car Sleek Red/Silver Looping Coaster Train!
            const head = (f * 3) % total;
            for (let car = 4; car >= 0; car--) {
                const pt = trackPts[(head - car + total) % total];
                shadedBox(ctx, pt.x - 5, pt.y - 7, 10, 7, car === 0 ? '#ffffff' : '#e03542', '#ffffff', '#471422');
                px(ctx, pt.x - 3, pt.y - 5, 6, 2, '#1e1930');
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeDragon(false);
    const vert = makeDragon(true);
    buildings.set('dragon_coaster', horiz);
    buildings.set('dragon_coaster_r2', horiz.map(flipCanvasX));
    buildings.set('dragon_coaster_r1', vert);
    buildings.set('dragon_coaster_r3', vert.map(flipCanvasX));
}
/**
 * LARGE COASTER: Classic RCT Giant White-Lattice Wooden Coaster (5x3 & 3x5, 8 frames)
 * Directly inspired by the iconic towering white-painted wooden coaster with 3 huge camelback hills & crimson rails!
 */
function buildMegaCoaster(buildings) {
    const makeMega = (vertical) => {
        const w = vertical ? TILE * 3 : TILE * 5;
        const h = vertical ? TILE * 5 + 38 : TILE * 3 + 48;
        const frames = [];
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 14;
        const rx = vertical ? 37 : 68;
        const ry = vertical ? 58 : 26;
        const total = 32;
        const trackPts = [];
        for (let i = 0; i < total; i++) {
            const t = (i / total) * Math.PI * 2;
            const x = Math.round(cx + Math.cos(t) * rx);
            // 3 Classic Undulating Camelback Hills along the upper half!
            const camel = Math.sin(t) < 0 ? Math.abs(Math.sin(t * 3)) * 28 + 16 : 0;
            const y = Math.round(cy + Math.sin(t) * ry - camel);
            trackPts.push({ x, y });
        }
        for (let f = 0; f < 8; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 10, rx + 8, 12);
            // Iconic Dense WHITE WOODEN LATTICE TRESTLE WALL under every hill!
            for (let i = 0; i < total; i++) {
                const pt = trackPts[i];
                const baseY = h - 14;
                const ch = Math.max(4, baseY - pt.y);
                // Vertical white timber posts
                px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#8c99ad');
                px(ctx, pt.x, pt.y + 2, 1, ch, '#f5f8fc');
                // Horizontal white cross-beams every 6px to create the unmistakable RCT wooden lattice!
                for (let hy = pt.y + 6; hy < baseY; hy += 6) {
                    px(ctx, pt.x - 3, hy, 6, 1, '#dbe6f2');
                    px(ctx, pt.x - 3, hy + 1, 6, 1, '#758299');
                }
            }
            // Crimson-Red Classic Wooden Coaster Track Rails & White Catwalk Handrail!
            for (let i = 0; i < total; i++) {
                const p1 = trackPts[i];
                const p2 = trackPts[(i + 1) % total];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, '#3d151b', 6);
            }
            for (let i = 0; i < total; i++) {
                const p1 = trackPts[i];
                const p2 = trackPts[(i + 1) % total];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#c9323d', 4);
                pixelLine(ctx, p1.x, p1.y - 2, p2.x, p2.y - 2, '#ffffff', 1); // white handrail
            }
            // Grand Classic Wooden Station House
            shadedBox(ctx, cx - 28, h - 26, 56, 16, '#d9b484', '#fff0cc', '#755332');
            shadedBox(ctx, cx - 30, h - 33, 60, 8, '#b82c36', '#ff7a85', '#521119');
            for (let lx = cx - 22; lx <= cx + 22; lx += 11) {
                pixelGlow(ctx, lx, h - 29, '#ffffff', '#ffe169', 1);
            }
            // 6-Car Classic Wooden Coaster Train!
            const head = (f * 4) % total;
            for (let car = 5; car >= 0; car--) {
                const pt = trackPts[(head - car + total) % total];
                shadedBox(ctx, pt.x - 5, pt.y - 7, 10, 7, car === 0 ? '#f5c542' : car % 2 === 0 ? '#e03b48' : '#3680c9', '#ffffff', '#2b192e');
                px(ctx, pt.x - 3, pt.y - 5, 6, 2, '#241b2e');
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeMega(false);
    const vert = makeMega(true);
    buildings.set('mega_coaster', horiz);
    buildings.set('mega_coaster_r2', horiz.map(flipCanvasX));
    buildings.set('mega_coaster_r1', vert);
    buildings.set('mega_coaster_r3', vert.map(flipCanvasX));
}
/**
 * WATER PARK 1: Rainbow Spiral Water Slide (3x2 & 2x3, 6 frames)
 */
function buildWaterSlide(buildings) {
    const makeSlide = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 22 : TILE * 2 + 28;
        const frames = [];
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, w / 2, h - 9, w / 2 - 6, 8);
            // Crisp tiled water-park pool deck + stainless steel pool ladder!
            shadedBox(ctx, 3, h - 28, w - 6, 22, '#e8eef5', '#ffffff', '#8fa0bd');
            shadedBox(ctx, 6, h - 25, w - 12, 16, '#24b4e0', '#9ef7ff', '#14588a');
            ditherRect(ctx, 8, h - 18, w - 16, 7, '#1b8ec4');
            // Stainless steel pool ladder on right edge
            px(ctx, w - 12, h - 27, 2, 10, '#dbe6f2');
            px(ctx, w - 8, h - 27, 2, 10, '#dbe6f2');
            px(ctx, w - 12, h - 23, 6, 1, '#ffffff');
            px(ctx, w - 12, h - 20, 6, 1, '#ffffff');
            // Animated white water splash & ripple rings!
            const spX = vertical ? w / 2 + 4 : w - 26;
            const spY = h - 17;
            shadedSphere(ctx, spX, spY, 6 + (f % 3), '#ffffff', '#b5f7ff', '#32c8e8', '#ffffff');
            // Wooden tropical slide tower on left
            const tx = vertical ? 10 : 12;
            shadedBox(ctx, tx, 14, 18, h - 32, '#bd7e42', '#f2be85', '#5c3419');
            for (let sy = 20; sy < h - 22; sy += 6) {
                px(ctx, tx + 3, sy, 12, 2, '#6e3d1e'); // stairs
            }
            // Thatched palm sun canopy at top of slide tower
            shadedBox(ctx, tx - 4, 7, 26, 8, '#e6b24c', '#fff0a6', '#8c5d1c');
            // Spiraling rainbow waterslide chute curving down into splash pool!
            const slideCols = ['#ff5978', '#ff9f43', '#ffe169', '#4ef0ff'];
            const steps = 22;
            for (let i = 0; i <= steps; i++) {
                const p = i / steps;
                const sx = Math.round(tx + 16 + p * (spX - tx - 16) + Math.sin(p * Math.PI * 3) * 8);
                const sy = Math.round(16 + p * (spY - 16));
                const col = slideCols[Math.floor((i + f) / 3) % slideCols.length];
                px(ctx, sx - 4, sy - 3, 9, 7, INK);
                px(ctx, sx - 3, sy - 2, 7, 5, col);
                px(ctx, sx - 2, sy - 2, 5, 2, '#ffffff'); // flowing water sheen!
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeSlide(false);
    const vert = makeSlide(true);
    buildings.set('water_slide', horiz);
    buildings.set('water_slide_r2', horiz.map(flipCanvasX));
    buildings.set('water_slide_r1', vert);
    buildings.set('water_slide_r3', vert.map(flipCanvasX));
}
/**
 * WATER PARK 2: Giant Wave Pool (3x3, 6 frames)
 */
function buildWavePool(buildings) {
    const w = TILE * 3;
    const h = TILE * 3 + 12;
    const frames = [];
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, w / 2, h - 8, 44, 10);
        // Crisp white-and-blue tiled Water Park Pool Deck + Pool Ladders + Beach Lounger!
        shadedBox(ctx, 2, 12, w - 4, h - 20, '#e8eef5', '#ffffff', '#8fa0bd');
        // Subtle tile grid on deck
        for (let tx = 6; tx < w - 6; tx += 8)
            px(ctx, tx, 14, 1, h - 24, 'rgba(140, 160, 190, 0.35)');
        // Layered shallow-to-deep crystal turquoise wave pool
        shadedBox(ctx, 8, 22, w - 16, h - 36, '#22b2e6', '#a3f7ff', '#14528a');
        ditherRect(ctx, 10, 24, w - 20, 18, '#177fc2');
        // Stainless steel ladders on left & right pool walls
        px(ctx, 7, 46, 4, 2, '#ffffff');
        px(ctx, 7, 50, 4, 2, '#ffffff');
        px(ctx, w - 11, 46, 4, 2, '#ffffff');
        px(ctx, w - 11, 50, 4, 2, '#ffffff');
        // Animated rolling white-crested waves sweeping downward!
        const waveY1 = 28 + ((f * 7) % 44);
        const waveY2 = 28 + (((f * 7) + 22) % 44);
        for (const wy of [waveY1, waveY2]) {
            px(ctx, 12, wy, w - 24, 3, '#a8f4ff');
            px(ctx, 14, wy, w - 28, 1, '#ffffff');
        }
        // Floating colorful swim rings bobbing on the waves!
        const bob1 = Math.round(Math.sin((f / 6) * Math.PI * 2) * 2);
        const bob2 = -bob1;
        shadedSphere(ctx, 30, 56 + bob1, 6, '#ffb3cf', '#ff5983', '#8c1d3d');
        px(ctx, 28, 54 + bob1, 4, 4, '#28a8e0'); // hole
        shadedSphere(ctx, 64, 46 + bob2, 6, '#fff7bd', '#f5c542', '#945d14');
        px(ctx, 62, 44 + bob2, 4, 4, '#28a8e0');
        // Wave machine arch & lifeguard umbrella at top edge
        shadedBox(ctx, 28, 8, 40, 14, '#e04252', '#ff8794', '#6e192c');
        px(ctx, 34, 12, 28, 6, '#4ef0ff');
        pixelGlow(ctx, 48, 15, '#ffffff', '#4ef0ff', 2);
        frames.push(c);
    }
    buildings.set('wave_pool', frames);
    buildings.set('wave_pool_r1', frames.map(flipCanvasX));
    buildings.set('wave_pool_r3', frames.map(flipCanvasX));
}
/**
 * WATER PARK 3: Tropical Lazy River (3x2 & 2x3, 6 frames)
 */
function buildLazyRiver(buildings) {
    const makeRiver = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 8 : TILE * 2 + 10;
        const frames = [];
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 2;
        const ringPts = [];
        for (let i = 0; i < 18; i++) {
            const t = (i / 18) * Math.PI * 2;
            ringPts.push({
                x: Math.round(cx + Math.cos(t) * (vertical ? 18 : 34)),
                y: Math.round(cy + Math.sin(t) * (vertical ? 32 : 17)),
            });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            // Stone river edge & glowing turquoise loop channel
            shadedBox(ctx, 3, 6, w - 6, h - 12, '#d9c6a3', '#fff5de', '#7a6249');
            shadedBox(ctx, 7, 10, w - 14, h - 20, '#32bfe0', '#9ef7ff', '#1b6d94');
            // Mini sandy tropical palm island in the center!
            shadedBox(ctx, cx - (vertical ? 9 : 19), cy - (vertical ? 17 : 8), vertical ? 18 : 38, vertical ? 34 : 16, '#f0d499', '#fff4d4', '#a68249');
            // Cute center palm tree
            px(ctx, cx - 1, cy - 12, 3, 12, '#8c5a38');
            shadedSphere(ctx, cx, cy - 13, 6, '#8ae889', '#45a356', '#1e5434');
            // 3 Drifting inflatable swim tubes!
            const tubeCols = ['#ff5983', '#ffe169', '#a67cff'];
            for (let k = 0; k < 3; k++) {
                const pt = ringPts[(f * 3 + k * 6) % ringPts.length];
                shadedSphere(ctx, pt.x, pt.y, 4, '#ffffff', tubeCols[k], '#3d243b');
                px(ctx, pt.x - 1, pt.y - 1, 2, 2, '#32bfe0');
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeRiver(false);
    const vert = makeRiver(true);
    buildings.set('lazy_river', horiz);
    buildings.set('lazy_river_r2', horiz.map(flipCanvasX));
    buildings.set('lazy_river_r1', vert);
    buildings.set('lazy_river_r3', vert.map(flipCanvasX));
}
/**
 * WATER PARK SHOP: Tiki Coconut Bar (1x1)
 */
function buildCoconutBar(buildings) {
    const [c, ctx] = createCanvas(TILE, TILE + 12);
    drawGroundShadow(ctx, 16, 38, 13, 4);
    shadedBox(ctx, 4, 21, 24, 19, '#bd7e42', '#f0b97a', '#633a1d');
    shadedBox(ctx, 6, 25, 20, 7, '#28b8e0', '#9ef7ff', '#165882');
    // Thatched tropical straw roof
    shadedBox(ctx, 2, 12, 28, 9, '#e6b24c', '#fff0a6', '#8c5d1c');
    ditherRect(ctx, 4, 16, 24, 4, '#b87d28');
    // Giant green coconut drink with pink straw on top!
    shadedSphere(ctx, 16, 8, 5, '#8ae889', '#48a85c', '#1e5434');
    px(ctx, 18, 2, 2, 5, '#ff5983');
    buildings.set('coconut_bar', [c]);
    buildings.set('coconut_bar_r1', [flipCanvasX(c)]);
    buildings.set('coconut_bar_r3', [flipCanvasX(c)]);
}
/**
 * DECOR 1: Tropical Palm Tree (1x1)
 */
function buildPalmTree(buildings) {
    const [c, ctx] = createCanvas(TILE, TILE + 16);
    drawGroundShadow(ctx, 16, 42, 11, 4);
    // Curved trunk
    for (let i = 0; i < 24; i++) {
        const tx = 14 + Math.round(Math.sin(i * 0.14) * 3);
        const ty = 42 - i;
        px(ctx, tx - 1, ty, 5, 1, INK);
        px(ctx, tx, ty, 3, 1, i % 3 === 0 ? '#8f5a38' : '#bd8252');
    }
    // Coconuts
    shadedSphere(ctx, 15, 20, 2, '#b87642', '#7a451c', '#3d1e0e');
    shadedSphere(ctx, 19, 20, 2, '#b87642', '#7a451c', '#3d1e0e');
    // Lush palm fronds arching outward
    shadedSphere(ctx, 10, 14, 6, '#9cf086', '#4aa858', '#1e5434');
    shadedSphere(ctx, 23, 14, 6, '#9cf086', '#4aa858', '#1e5434');
    shadedSphere(ctx, 16, 10, 6, '#b8ff9e', '#5cc264', '#26663d');
    buildings.set('palm_tree', [c]);
}
/**
 * DECOR 2: Beach Umbrella & Lounger (1x1)
 */
function buildBeachUmbrella(buildings) {
    const [c, ctx] = createCanvas(TILE, TILE + 8);
    drawGroundShadow(ctx, 16, 34, 12, 4);
    // Golden sand patch
    shadedSphere(ctx, 16, 31, 11, '#fff4d4', '#f0d499', '#bd965c', '#bd965c');
    // Wooden beach lounger + blue towel
    shadedBox(ctx, 5, 24, 22, 8, '#bd7e42', '#f0b97a', '#633a1d');
    px(ctx, 7, 25, 16, 5, '#4aa8e0');
    px(ctx, 8, 26, 4, 3, '#ffffff'); // pillow
    // Umbrella pole + bright striped beach parasol
    px(ctx, 15, 12, 2, 16, '#5c3c24');
    shadedSphere(ctx, 16, 11, 9, '#ff8590', '#e04252', '#751c2c');
    px(ctx, 13, 3, 6, 15, '#fff6df');
    px(ctx, 7, 13, 18, 8, 'rgba(0,0,0,0)');
    buildings.set('beach_umbrella', [c]);
    buildings.set('beach_umbrella_r1', [flipCanvasX(c)]);
    buildings.set('beach_umbrella_r3', [flipCanvasX(c)]);
}
/**
 * DECOR 3: Animated Duck Pond (2x2, 4 frames)
 */
function buildDuckPond(buildings) {
    const w = TILE * 2;
    const h = TILE * 2 + 4;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        const cx = w / 2;
        const cy = h / 2 + 2;
        // Stone & moss pond rim
        shadedSphere(ctx, cx, cy, 26, '#b8b0c4', '#7d758c', '#453e54');
        shadedSphere(ctx, cx, cy, 22, '#8cf0ff', '#32a8d9', '#195482', '#195482');
        // Lily pads + pink lotus
        shadedSphere(ctx, cx - 10, cy + 7, 5, '#8ae889', '#459e50', '#1e5434', '#1e5434');
        px(ctx, cx - 11, cy + 5, 3, 3, '#ff8cb3');
        shadedSphere(ctx, cx + 11, cy - 8, 4, '#8ae889', '#459e50', '#1e5434', '#1e5434');
        // 2 Cute animated yellow ducks paddling!
        const a1 = (f / 4) * Math.PI * 2;
        const d1x = Math.round(cx + Math.cos(a1) * 9);
        const d1y = Math.round(cy + Math.sin(a1) * 7);
        shadedBox(ctx, d1x - 4, d1y - 2, 8, 5, '#ffe169', '#ffffff', '#b88318');
        px(ctx, d1x + 3, d1y - 1, 2, 2, '#ff8c42'); // beak
        const a2 = a1 + Math.PI;
        const d2x = Math.round(cx + Math.cos(a2) * 8);
        const d2y = Math.round(cy + Math.sin(a2) * 6);
        shadedBox(ctx, d2x - 3, d2y - 2, 7, 5, '#ffe169', '#ffffff', '#b88318');
        px(ctx, d2x - 4, d2y - 1, 2, 2, '#ff8c42');
        frames.push(c);
    }
    buildings.set('duck_pond', frames);
}
/**
 * DECOR 4: European Illuminated Clock Tower (1x1, tall 32x66)
 */
function buildClockTower(buildings) {
    const [c, ctx] = createCanvas(TILE, TILE + 34);
    drawGroundShadow(ctx, 16, 60, 12, 4);
    brickWall(ctx, 7, 24, 18, 38, '#d4b483', '#fae4be', '#7a5c3d');
    // Ornate clock housing with glowing illuminated face!
    shadedBox(ctx, 5, 14, 22, 16, '#e0c292', '#fff4d4', '#7a5c3d');
    shadedSphere(ctx, 16, 22, 6, '#ffffff', '#fff7cc', '#c7b8c9');
    pixelGlow(ctx, 16, 22, '#ffffff', '#ffe169', 2);
    // Clock hands
    px(ctx, 16, 18, 1, 4, INK);
    px(ctx, 16, 22, 3, 1, INK);
    // Steep gothic teal-slate spire
    for (let r = 0; r < 14; r++) {
        const hw = Math.floor(1 + r * 0.78);
        px(ctx, 16 - hw, 2 + r, hw, 1, '#4aa8b8');
        px(ctx, 16, 2 + r, hw, 1, '#265c6e');
    }
    px(ctx, 15, 0, 2, 4, '#ffe169');
    buildings.set('clock_tower', [c]);
}
/**
 * DECOR 5: Thai Temple-Fair Neon Light Archway (1x1, 3 frames)
 */
function buildArchLights(buildings) {
    const frames = [];
    const neon = ['#ff5983', '#ffe169', '#4ef0ff', '#7bf1a8', '#c77dff'];
    for (let f = 0; f < 3; f++) {
        const [c, ctx] = createCanvas(TILE, TILE + 14);
        drawGroundShadow(ctx, 16, 40, 13, 4);
        shadedBox(ctx, 4, 14, 4, 26, '#3b4459', '#7784a3', '#1c202e');
        shadedBox(ctx, 24, 14, 4, 26, '#3b4459', '#7784a3', '#1c202e');
        // Curved rainbow neon arch with animated chasing bulbs!
        for (let i = 0; i <= 8; i++) {
            const a = Math.PI + (i / 8) * Math.PI;
            const ax = Math.round(16 + Math.cos(a) * 10);
            const ay = Math.round(16 + Math.sin(a) * 10);
            const col = neon[(i + f) % neon.length];
            pixelGlow(ctx, ax, ay, '#ffffff', col, 2);
        }
        frames.push(c);
    }
    buildings.set('arch_lights', frames);
    buildings.set('arch_lights_r1', frames.map(flipCanvasX));
    buildings.set('arch_lights_r3', frames.map(flipCanvasX));
}
