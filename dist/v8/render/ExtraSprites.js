import { brickWall, createCanvas, ditherRect, drawGroundShadow, flipCanvasX, INK, pixelGlow, pixelLine, px, shadedBox, shadedSphere, } from './PixelArt.js';
const TILE = 32;
export function buildExtraWorldSprites(buildings) {
    buildDragonCoaster(buildings);
    buildMegaCoaster(buildings);
    buildBoomerangCoaster(buildings);
    buildWaterSlide(buildings);
    buildWavePool(buildings);
    buildLazyRiver(buildings);
    buildCoconutBar(buildings);
    buildPalmTree(buildings);
    buildBeachUmbrella(buildings);
    buildDuckPond(buildings);
    buildClockTower(buildings);
    buildArchLights(buildings);
    buildNewDecorPack(buildings);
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
 * WATER PARK 1: Realistic 8-bit Twin Spiral Water Slide Complex (3x2 & 2x3, 6 frames)
 * Steel switchback stair tower, thatched top deck, dual curved 3D waterslide tubes (blue spiral + yellow speed chute),
 * deep tiled splash pool with underwater caustics, lifeguard umbrella, steel ladder & animated riders splashing down!
 */
function buildWaterSlide(buildings) {
    const makeSlide = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 38 : TILE * 2 + 44;
        const frames = [];
        // Smooth spiral spline for main blue tube slide
        const tx = vertical ? 10 : 12;
        const towerTopY = 20;
        const spX = vertical ? w - 18 : w - 24;
        const spY = h - 20;
        const bluePts = [];
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
            const p = i / steps;
            const sx = Math.round(tx + 18 + p * (spX - tx - 18) + Math.sin(p * Math.PI * 2.5) * (vertical ? 9 : 13));
            const sy = Math.round(towerTopY + 4 + p * (spY - towerTopY - 4) + Math.cos(p * Math.PI * 2.5) * 3);
            bluePts.push({ x: sx, y: sy });
        }
        // Secondary orange-yellow speed slide curving from mid-tower into pool
        const yellowPts = [];
        for (let i = 0; i <= 18; i++) {
            const p = i / 18;
            const sx = Math.round(tx + 14 + p * (spX - 18 - tx - 12));
            const sy = Math.round(towerTopY + 18 + Math.pow(p, 1.35) * (spY - towerTopY - 16));
            yellowPts.push({ x: sx, y: sy });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, w / 2, h - 8, w / 2 - 4, 8);
            // 1. Recessed 3D Tiled Pool Deck + Deep Crystal Water Pool
            shadedBox(ctx, 2, h - 38, w - 4, 32, '#e2e9f2', '#ffffff', '#7e90ad');
            // Subtle ceramic deck tiles
            for (let gx = 6; gx < w - 6; gx += 8)
                px(ctx, gx, h - 36, 1, 28, '#cbd6e6');
            // Deep pool wall + gradient water
            shadedBox(ctx, 6, h - 33, w - 12, 23, '#179cd4', '#8cefff', '#0e4775');
            px(ctx, 7, h - 32, w - 14, 3, '#105c94'); // recessed tile inner lip
            ditherRect(ctx, 8, h - 25, w - 16, 12, '#1e82bd');
            // Animated water caustics shimmer
            for (let i = 0; i < 4; i++) {
                const wx = 12 + ((i * 17 + f * 4) % Math.max(12, w - 32));
                const wy = h - 28 + (i % 3) * 5;
                px(ctx, wx, wy, 7, 1, '#a8f8ff');
            }
            // Stainless steel pool ladder on right wall
            px(ctx, w - 11, h - 35, 2, 12, '#dbe6f2');
            px(ctx, w - 7, h - 35, 2, 12, '#dbe6f2');
            px(ctx, w - 11, h - 31, 6, 1, '#ffffff');
            px(ctx, w - 11, h - 27, 6, 1, '#ffffff');
            // Mini striped lifeguard umbrella on front-left deck
            px(ctx, 11, h - 22, 2, 10, '#6e472b');
            shadedSphere(ctx, 12, h - 23, 6, '#ffffff', '#e03b48', '#751929');
            px(ctx, 10, h - 26, 4, 5, '#ffffff');
            // 2. Realistic Steel Lattice Switchback Stair Tower
            const tw = 22;
            const th = h - 36 - towerTopY;
            // Steel frame outer posts
            shadedBox(ctx, tx, towerTopY, 3, th, '#6a7a94', '#b8c7db', '#2c3445');
            shadedBox(ctx, tx + tw - 3, towerTopY, 3, th, '#6a7a94', '#b8c7db', '#2c3445');
            // Switchback wooden staircases + handrails inside tower!
            for (let sy = towerTopY + 6; sy < h - 40; sy += 10) {
                const dir = Math.floor((sy - towerTopY) / 10) % 2 === 0;
                if (dir) {
                    pixelLine(ctx, tx + 3, sy, tx + tw - 4, sy + 6, '#5c3419', 3);
                    pixelLine(ctx, tx + 3, sy, tx + tw - 4, sy + 6, '#d99a5b', 1);
                    pixelLine(ctx, tx + 3, sy - 3, tx + tw - 4, sy + 3, '#dbe6f2', 1); // handrail
                }
                else {
                    pixelLine(ctx, tx + tw - 4, sy, tx + 3, sy + 6, '#5c3419', 3);
                    pixelLine(ctx, tx + tw - 4, sy, tx + 3, sy + 6, '#d99a5b', 1);
                    pixelLine(ctx, tx + tw - 4, sy - 3, tx + 3, sy + 3, '#dbe6f2', 1);
                }
            }
            // Top wooden launch deck + tropical tiki canopy roof
            shadedBox(ctx, tx - 3, towerTopY - 2, tw + 6, 6, '#bd7e42', '#f2be85', '#5c3419');
            for (let r = 0; r < 9; r++) {
                const hw = Math.floor(4 + r * 1.45);
                px(ctx, tx + Math.floor(tw / 2) - hw, towerTopY - 12 + r, hw * 2, 1, r % 2 === 0 ? '#e6a832' : '#c98622');
            }
            px(ctx, tx + Math.floor(tw / 2) - 1, towerTopY - 14, 2, 3, '#fff0a6');
            // 3. Steel Support Columns under both slides!
            for (let i = 5; i < bluePts.length - 3; i += 6) {
                const pt = bluePts[i];
                const ch = Math.max(4, h - 32 - pt.y);
                px(ctx, pt.x - 1, pt.y + 3, 3, ch, '#384357');
                px(ctx, pt.x, pt.y + 3, 1, ch, '#a6b8d1');
            }
            // 4. Secondary Yellow-Orange Speed Slide (back layer)
            for (let i = 0; i < yellowPts.length - 1; i++) {
                const p1 = yellowPts[i], p2 = yellowPts[i + 1];
                pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, INK, 7);
            }
            for (let i = 0; i < yellowPts.length - 1; i++) {
                const p1 = yellowPts[i], p2 = yellowPts[i + 1];
                pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, '#f59e2d', 5);
                pixelLine(ctx, p1.x, p1.y - 1, p2.x, p2.y - 1, '#fff08a', 2);
                if ((i + f) % 3 === 0)
                    px(ctx, p1.x, p1.y, 2, 1, '#b8f8ff'); // rushing water
            }
            // 5. Primary Giant Cobalt-Blue & Cyan Spiral Tube Slide (smooth 3D tubular shading!)
            for (let i = 0; i < bluePts.length - 1; i++) {
                const p1 = bluePts[i], p2 = bluePts[i + 1];
                pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, '#122645', 10);
            }
            for (let i = 0; i < bluePts.length - 1; i++) {
                const p1 = bluePts[i], p2 = bluePts[i + 1];
                pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, '#228be6', 8);
                pixelLine(ctx, p1.x, p1.y - 2, p2.x, p2.y - 2, '#66d9ff', 3);
                // Glossy white water stream + tube seam rings every 4 segments
                if ((i + f) % 4 === 0) {
                    px(ctx, p1.x - 2, p1.y - 2, 4, 4, '#ffffff');
                }
                else {
                    px(ctx, p1.x, p1.y - 1, 2, 1, '#d4fbff');
                }
            }
            // 6. Tiny animated swimmer sliding down the blue chute!
            const riderPt = bluePts[(f * 4 + 3) % (bluePts.length - 2)];
            px(ctx, riderPt.x - 2, riderPt.y - 4, 4, 4, '#ff5983'); // swim ring/suit
            px(ctx, riderPt.x - 1, riderPt.y - 6, 3, 3, '#ffdbac'); // head
            // 7. Dynamic foamy white splashdown plumes in the pool!
            const splR = 5 + (f % 3);
            shadedSphere(ctx, spX, spY, splR, '#ffffff', '#d4fbff', '#3bc9f5', '#ffffff');
            px(ctx, spX - splR - 2, spY - 2 - (f % 2), 2, 2, '#ffffff');
            px(ctx, spX + splR + 1, spY - 3 + (f % 2), 2, 2, '#ffffff');
            // Secondary yellow slide splash
            const yEnd = yellowPts[yellowPts.length - 1];
            shadedSphere(ctx, yEnd.x, yEnd.y, 4 + ((f + 1) % 2), '#ffffff', '#b8f8ff', '#28b8e0', '#ffffff');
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
 * WATER PARK 2: Realistic 8-bit Resort Wave Pool with Waterfall Grotto (3x3, 6 frames)
 */
function buildWavePool(buildings) {
    const w = TILE * 3;
    const h = TILE * 3 + 22;
    const frames = [];
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, w / 2, h - 8, 44, 10);
        // Resort Stone & Ceramic Pool Deck
        shadedBox(ctx, 2, 16, w - 4, h - 24, '#e6ecf5', '#ffffff', '#8a9bb5');
        for (let tx = 8; tx < w - 8; tx += 10)
            px(ctx, tx, 18, 1, h - 28, '#ced8e8');
        // Deep-to-shallow 3D Crystal Wave Pool
        shadedBox(ctx, 8, 28, w - 16, h - 42, '#1ea8e0', '#9ef7ff', '#10497a');
        px(ctx, 9, 29, w - 18, 3, '#0e528a'); // recessed inner wall
        ditherRect(ctx, 10, 32, w - 20, 20, '#1472b5');
        ditherRect(ctx, 10, h - 24, w - 20, 9, '#56d8f5'); // shallow beach entry
        // Stainless steel pool ladders
        for (const lx of [7, w - 11]) {
            px(ctx, lx, 52, 4, 2, '#ffffff');
            px(ctx, lx, 56, 4, 2, '#ffffff');
            px(ctx, lx, 60, 4, 2, '#ffffff');
        }
        // Rocky Tropical Wave-Maker Grotto + Foaming Waterfall at Top!
        shadedBox(ctx, 18, 8, 60, 22, '#736c7a', '#a8a0b0', '#3d3745');
        shadedSphere(ctx, 24, 14, 9, '#a69eb0', '#6e6778', '#383340');
        shadedSphere(ctx, 72, 14, 9, '#a69eb0', '#6e6778', '#383340');
        // Tropical foliage on grotto top
        shadedSphere(ctx, 22, 8, 6, '#8ae889', '#45a356', '#1e5434');
        shadedSphere(ctx, 74, 8, 6, '#8ae889', '#45a356', '#1e5434');
        // Animated waterfall curtains pouring into wave pool
        for (const wx of [34, 48, 62]) {
            px(ctx, wx - 4, 16, 8, 15, '#5ce6ff');
            px(ctx, wx - 2, 16 + (f % 3), 4, 12, '#ffffff');
            shadedSphere(ctx, wx, 30, 4 + (f % 2), '#ffffff', '#b8f8ff', '#32bfe0', '#ffffff');
        }
        // Animated rolling white-crested waves sweeping toward shallow beach!
        const waveY1 = 36 + ((f * 7) % 42);
        const waveY2 = 36 + (((f * 7) + 21) % 42);
        for (const wy of [waveY1, waveY2]) {
            px(ctx, 11, wy, w - 22, 4, '#7ce8ff');
            px(ctx, 13, wy, w - 26, 2, '#ffffff');
        }
        // 3 Floating colorful swim rings with tiny pixel swimmers!
        const bob1 = Math.round(Math.sin((f / 6) * Math.PI * 2) * 2);
        const bob2 = -bob1;
        for (const [rx, ry, col] of [
            [28, 60 + bob1, '#ff5983'],
            [50, 50 + bob2, '#ffe169'],
            [68, 64 + bob1, '#7bf1a8'],
        ]) {
            shadedSphere(ctx, rx, ry, 6, '#ffffff', col, '#3d243b');
            px(ctx, rx - 2, ry - 2, 4, 4, '#1ea8e0');
            px(ctx, rx - 1, ry - 4, 3, 3, '#ffdbac'); // swimmer head
        }
        // Resort striped umbrellas on bottom corners
        shadedSphere(ctx, 9, h - 14, 6, '#ffffff', '#e03b48', '#6e192c');
        shadedSphere(ctx, w - 9, h - 14, 6, '#ffffff', '#228be6', '#123e75');
        frames.push(c);
    }
    buildings.set('wave_pool', frames);
    buildings.set('wave_pool_r1', frames.map(flipCanvasX));
    buildings.set('wave_pool_r3', frames.map(flipCanvasX));
}
/**
 * WATER PARK 3: Realistic 8-bit Tropical Lazy River with Timber Footbridge (3x2 & 2x3, 6 frames)
 */
function buildLazyRiver(buildings) {
    const makeRiver = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 12 : TILE * 2 + 14;
        const frames = [];
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 3;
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
            // Natural cobble-stone river embankment + lush turquoise channel
            shadedBox(ctx, 2, 6, w - 4, h - 12, '#cbb692', '#fff4d9', '#6e573e');
            shadedBox(ctx, 6, 10, w - 12, h - 20, '#22b2e0', '#9ef7ff', '#125a82');
            ditherRect(ctx, 8, 12, w - 16, h - 24, '#1b94c4');
            // Animated current streaks
            for (let i = 0; i < 6; i++) {
                const pt = ringPts[(i * 3 + f) % ringPts.length];
                px(ctx, pt.x - 2, pt.y, 4, 1, '#c2fbff');
            }
            // Lush tropical sandy center island with waterfall boulder + twin palms
            const iw = vertical ? 20 : 40;
            const ih = vertical ? 36 : 18;
            shadedBox(ctx, cx - iw / 2, cy - ih / 2, iw, ih, '#ebd094', '#fff5d4', '#9e7a44');
            ditherRect(ctx, cx - iw / 2 + 2, cy - ih / 2 + 2, iw - 4, ih - 4, '#67b249');
            // Twin mini palm trees
            px(ctx, cx - 5, cy - 12, 2, 12, '#8c5a38');
            shadedSphere(ctx, cx - 4, cy - 13, 5, '#9cf086', '#45a356', '#1e5434');
            px(ctx, cx + 4, cy - 10, 2, 10, '#8c5a38');
            shadedSphere(ctx, cx + 5, cy - 11, 5, '#9cf086', '#45a356', '#1e5434');
            // 3 Drifting riders in colorful inflatable tubes!
            const tubeCols = ['#ff5983', '#ffe169', '#a67cff'];
            for (let k = 0; k < 3; k++) {
                const pt = ringPts[(f * 3 + k * 6) % ringPts.length];
                shadedSphere(ctx, pt.x, pt.y, 4, '#ffffff', tubeCols[k], '#3d243b');
                px(ctx, pt.x - 1, pt.y - 3, 2, 2, '#ffdbac');
            }
            // Arched wooden footbridge spanning the front channel!
            shadedBox(ctx, cx - 7, h - 18, 14, 12, '#a86b3a', '#e8b37c', '#4d2a15');
            for (let py = h - 16; py < h - 8; py += 3)
                px(ctx, cx - 6, py, 12, 1, '#5c3419');
            px(ctx, cx - 7, h - 18, 2, 12, '#f5d2a4');
            px(ctx, cx + 5, h - 18, 2, 12, '#f5d2a4');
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
/**
 * BOOMERANG SHUTTLE COASTER (5x2 & 2x5, 12 frames — Forward & Reverse Shuttle!)
 * Iconic Vekoma Boomerang: twin towering 45° lift spikes on both ends, central Cobra Roll + 360° Vertical Loop,
 * electric turquoise/magenta tubular steel track, dense steel supports, boarding station & 5-car shuttle train!
 */
function buildBoomerangCoaster(buildings) {
    const makeBoomerang = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 5;
        const h = vertical ? TILE * 5 + 42 : TILE * 2 + 54;
        const frames = [];
        const cx = Math.floor(w / 2);
        const baseY = h - 18;
        // Build path from Left Spike Peak -> Station -> Vertical Loop -> Cobra Roll -> Right Spike Peak!
        const pathPts = [];
        if (!vertical) {
            // 1. Left towering 45° lift spike (top-left down to station)
            for (let i = 0; i <= 7; i++) {
                const p = i / 7;
                pathPts.push({ x: Math.round(12 + p * 30), y: Math.round(14 + p * (baseY - 22)) });
            }
            // 2. Vertical 360° Loop at cx - 22
            const lcx = cx - 20, lcy = baseY - 24, lr = 16;
            for (let i = 0; i <= 10; i++) {
                const a = Math.PI * 0.5 - (i / 10) * Math.PI * 2;
                pathPts.push({ x: Math.round(lcx + Math.cos(a) * lr), y: Math.round(lcy + Math.sin(a) * lr) });
            }
            // 3. Cobra Roll (twin swooping heartline loops) at cx + 18
            const ccx = cx + 18, ccy = baseY - 26;
            for (let i = 0; i <= 10; i++) {
                const p = i / 10;
                const a = Math.PI - p * Math.PI;
                pathPts.push({
                    x: Math.round(ccx - 16 + p * 32),
                    y: Math.round(ccy - Math.sin(a) * 20 + Math.sin(p * Math.PI * 2) * 7),
                });
            }
            // 4. Right towering 45° return spike (up to top-right!)
            for (let i = 0; i <= 7; i++) {
                const p = i / 7;
                pathPts.push({ x: Math.round(w - 42 + p * 30), y: Math.round(baseY - 8 - p * (baseY - 22)) });
            }
        }
        else {
            // Vertical orientation (2x5)
            for (let i = 0; i <= 18; i++) {
                const p = i / 18;
                const y = Math.round(18 + p * (h - 36));
                const x = Math.round(cx + Math.sin(p * Math.PI * 3) * 18);
                pathPts.push({ x, y });
            }
        }
        const total = pathPts.length;
        for (let f = 0; f < 12; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 8, w / 2 - 4, 8);
            // Concrete coaster plaza & safety fences
            shadedBox(ctx, 4, h - 22, w - 8, 16, '#c7ccd9', '#ffffff', '#6d758a');
            ditherRect(ctx, 8, h - 19, w - 16, 10, '#aeb6c7');
            // Dense White/Silver Steel Support Columns & Diagonal Braces under spikes & inversions!
            for (let i = 0; i < total; i += 2) {
                const pt = pathPts[i];
                const ch = Math.max(4, h - 12 - pt.y);
                px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#596680');
                px(ctx, pt.x, pt.y + 2, 1, ch, '#eef4fc');
                if (ch > 24 && i % 4 === 0) {
                    px(ctx, pt.x - 4, pt.y + Math.floor(ch / 2), 9, 1, '#dbe6f2');
                }
            }
            // Iconic Electric Cyan & Neon-Coral Boomerang Tubular Steel Track!
            for (let i = 0; i < total - 1; i++) {
                const p1 = pathPts[i], p2 = pathPts[i + 1];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, '#17233b', 5);
            }
            for (let i = 0; i < total - 1; i++) {
                const p1 = pathPts[i], p2 = pathPts[i + 1];
                const isInversion = i >= 7 && i <= total - 8;
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, isInversion ? '#ff477e' : '#18b8d9', 3);
                pixelLine(ctx, p1.x, p1.y - 1, p2.x, p2.y - 1, isInversion ? '#ffb3c9' : '#a8f8ff', 1);
            }
            // Twin Beacon Lights on the Left & Right Spike Summits!
            const pStart = pathPts[0];
            const pEnd = pathPts[total - 1];
            pixelGlow(ctx, pStart.x, pStart.y - 3, '#ffffff', f % 2 === 0 ? '#4ef0ff' : '#ff477e', 2);
            pixelGlow(ctx, pEnd.x, pEnd.y - 3, '#ffffff', f % 2 === 1 ? '#4ef0ff' : '#ff477e', 2);
            // Modern Sleek Boarding Station Canopy
            shadedBox(ctx, cx - 18, h - 24, 36, 14, '#dbe6f2', '#ffffff', '#6d7f99');
            shadedBox(ctx, cx - 20, h - 29, 40, 6, '#ff477e', '#ffa3be', '#7a1438');
            // 5-Car Shuttle Train — shoots FORWARD (frames 0..5) then ROCKETS BACKWARD (frames 6..11)!
            const progress = f < 6 ? f / 5 : (11 - f) / 5;
            const headIdx = Math.round(progress * (total - 1));
            const dir = f < 6 ? 1 : -1;
            for (let car = 4; car >= 0; car--) {
                const idx = Math.max(0, Math.min(total - 1, headIdx - car * dir));
                const pt = pathPts[idx];
                shadedBox(ctx, pt.x - 5, pt.y - 7, 10, 7, car === 0 ? '#ffe169' : car % 2 === 0 ? '#18b8d9' : '#ff477e', '#ffffff', '#241830');
                px(ctx, pt.x - 3, pt.y - 5, 6, 2, '#1a1529');
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeBoomerang(false);
    const vert = makeBoomerang(true);
    buildings.set('boomerang_coaster', horiz);
    buildings.set('boomerang_coaster_r2', horiz.map(flipCanvasX));
    buildings.set('boomerang_coaster_r1', vert);
    buildings.set('boomerang_coaster_r3', vert.map(flipCanvasX));
}
/**
 * 8 NEW REALISTIC 8-BIT DECORATIONS PACK
 */
function buildNewDecorPack(buildings) {
    // 1. Golden Grand Park Globe Monument (1x1, 4 frames rotating continents)
    {
        const frames = [];
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(TILE, TILE + 18);
            drawGroundShadow(ctx, 16, 44, 13, 4);
            // Marble fountain base & pedestal
            shadedBox(ctx, 4, 34, 24, 10, '#e3e8f0', '#ffffff', '#7e8ba3');
            shadedBox(ctx, 7, 36, 18, 4, '#24b4e0', '#a3f7ff', '#14588a');
            shadedBox(ctx, 11, 24, 10, 12, '#d9b468', '#fff4bd', '#7a521e');
            // Revolving Earth Globe with golden equatorial ring
            shadedSphere(ctx, 16, 15, 10, '#75d8ff', '#2486d4', '#123e75');
            // Rotating emerald continents
            const cx1 = 10 + ((f * 4) % 12);
            px(ctx, cx1, 11, 6, 5, '#5cc264');
            px(ctx, 16 - ((f * 3) % 8), 17, 5, 4, '#7be078');
            px(ctx, 5, 15, 22, 2, '#ffe169'); // golden ring
            pixelGlow(ctx, 16, 4, '#ffffff', '#ffe169', 1);
            frames.push(c);
        }
        buildings.set('statue_globe', frames);
    }
    // 2. European Sculpted Topiary Hedge (1x1)
    {
        const [c, ctx] = createCanvas(TILE, TILE + 12);
        drawGroundShadow(ctx, 16, 38, 12, 4);
        shadedBox(ctx, 5, 28, 22, 10, '#d9d2c5', '#ffffff', '#7d756b');
        shadedBox(ctx, 6, 16, 20, 14, '#3d8f44', '#75cc68', '#1c4d28');
        ditherRect(ctx, 8, 18, 16, 10, '#2e7337');
        shadedSphere(ctx, 16, 12, 7, '#8ae878', '#459e4c', '#1c4d28');
        px(ctx, 15, 3, 2, 3, '#ffe169');
        buildings.set('hedge_maze', [c]);
    }
    // 3. Festive Balloon Arch & Cluster (1x1, 4 frames bobbing)
    {
        const frames = [];
        const cols = ['#ff5983', '#ffe169', '#4ef0ff', '#a67cff', '#7bf1a8'];
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(TILE, TILE + 18);
            drawGroundShadow(ctx, 16, 44, 10, 4);
            shadedBox(ctx, 10, 34, 12, 10, '#d94b54', '#ff878f', '#6e192c');
            const bob = f % 2 === 0 ? 0 : -1;
            for (let i = 0; i < 5; i++) {
                const bx = 8 + i * 4;
                const by = 12 + (i % 2) * 5 + bob;
                pixelLine(ctx, 16, 34, bx, by + 3, '#dbe6f2', 1);
                shadedSphere(ctx, bx, by, 4, '#ffffff', cols[i], '#3d243b');
            }
            frames.push(c);
        }
        buildings.set('balloon_stand', frames);
        buildings.set('balloon_stand_r1', frames.map(flipCanvasX));
        buildings.set('balloon_stand_r3', frames.map(flipCanvasX));
    }
    // 4. Festival Flag Pole (1x1, 4 frames waving)
    {
        const frames = [];
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(TILE, TILE + 24);
            drawGroundShadow(ctx, 16, 50, 9, 4);
            shadedBox(ctx, 10, 44, 12, 6, '#b8b0c4', '#ffffff', '#635c75');
            px(ctx, 15, 6, 2, 38, '#dbe6f2');
            px(ctx, 14, 3, 4, 4, '#ffe169'); // golden finial
            // Waving royal pennant
            for (let dx = 0; dx < 13; dx++) {
                const wave = Math.round(Math.sin((dx + f * 2) * 0.7) * 1.5);
                px(ctx, 17 + dx, 8 + wave, 1, 9 - Math.floor(dx / 3), dx % 4 < 2 ? '#e03b48' : '#ffe169');
            }
            frames.push(c);
        }
        buildings.set('banner_flag', frames);
        buildings.set('banner_flag_r1', frames.map(flipCanvasX));
        buildings.set('banner_flag_r3', frames.map(flipCanvasX));
    }
    // 5. Japanese Zen Koi Pond (1x1, 4 frames)
    {
        const frames = [];
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(TILE, TILE + 6);
            shadedSphere(ctx, 16, 21, 14, '#a69eb0', '#736c7a', '#3d3745');
            shadedSphere(ctx, 16, 21, 11, '#8cf0ff', '#2296bd', '#124a6e', '#124a6e');
            // Bamboo spout
            shadedBox(ctx, 4, 10, 9, 4, '#68b85c', '#a8f092', '#2b5e30');
            px(ctx, 12, 13, 2, 5, '#c2fbff');
            // Swimming orange & white Koi fish
            const a = (f / 4) * Math.PI * 2;
            const kx = Math.round(16 + Math.cos(a) * 5);
            const ky = Math.round(21 + Math.sin(a) * 4);
            px(ctx, kx - 1, ky - 1, 4, 2, '#ff6b35');
            px(ctx, Math.round(16 - Math.cos(a) * 5), Math.round(21 - Math.sin(a) * 4), 3, 2, '#ffffff');
            frames.push(c);
        }
        buildings.set('koi_pond', frames);
        buildings.set('koi_pond_r1', frames.map(flipCanvasX));
        buildings.set('koi_pond_r3', frames.map(flipCanvasX));
    }
    // 6. Tropical Waterfall Rock (1x1, 4 frames)
    {
        const frames = [];
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(TILE, TILE + 14);
            drawGroundShadow(ctx, 16, 40, 13, 4);
            shadedBox(ctx, 4, 30, 24, 10, '#22a8d4', '#9ef7ff', '#124d75');
            shadedSphere(ctx, 16, 22, 11, '#a69eb0', '#736c7a', '#383340');
            shadedSphere(ctx, 12, 13, 6, '#8ae889', '#45a356', '#1e5434');
            shadedSphere(ctx, 21, 14, 5, '#8ae889', '#45a356', '#1e5434');
            // Cascading waterfall stream
            px(ctx, 13, 17, 6, 17, '#4ef0ff');
            px(ctx, 14, 17 + (f % 3), 4, 13, '#ffffff');
            shadedSphere(ctx, 16, 34, 4 + (f % 2), '#ffffff', '#b8f8ff', '#28b8e0', '#ffffff');
            frames.push(c);
        }
        buildings.set('waterfall_rock', frames);
        buildings.set('waterfall_rock_r1', frames.map(flipCanvasX));
        buildings.set('waterfall_rock_r3', frames.map(flipCanvasX));
    }
    // 7. Egyptian Pharaoh Fire Brazier (1x1, 4 frames glowing)
    {
        const frames = [];
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(TILE, TILE + 12);
            drawGroundShadow(ctx, 16, 38, 10, 4);
            shadedBox(ctx, 9, 26, 14, 12, '#d4a652', '#fff0b3', '#7a5223');
            shadedBox(ctx, 7, 21, 18, 6, '#a67532', '#f2ca74', '#4d2e14');
            // Roaring animated golden-orange flame!
            const h2 = 6 + (f % 2) * 2;
            px(ctx, 12, 21 - h2, 8, h2, '#ff6b35');
            px(ctx, 14, 21 - h2 - 2, 4, h2, '#ffe169');
            pixelGlow(ctx, 16, 17, '#ffffff', f % 2 === 0 ? '#ff9f43' : '#ffe169', 3);
            frames.push(c);
        }
        buildings.set('fire_brazier', frames);
    }
    // 8. Retro American Neon Park Sign (1x1, 4 frames blinking)
    {
        const frames = [];
        for (let f = 0; f < 4; f++) {
            const [c, ctx] = createCanvas(TILE, TILE + 18);
            drawGroundShadow(ctx, 16, 44, 10, 4);
            shadedBox(ctx, 14, 24, 4, 20, '#596680', '#b8c7db', '#242b3b');
            shadedBox(ctx, 4, 8, 24, 18, '#261b47', '#5c4299', '#120c24');
            // Neon glowing border & star emblem!
            const c1 = f % 2 === 0 ? '#ff477e' : '#4ef0ff';
            const c2 = f % 2 === 0 ? '#ffe169' : '#ff477e';
            px(ctx, 5, 9, 22, 1, c1);
            px(ctx, 5, 24, 22, 1, c1);
            pixelGlow(ctx, 16, 16, '#ffffff', c2, 3);
            pixelGlow(ctx, 9, 16, '#ffffff', c1, 1);
            pixelGlow(ctx, 23, 16, '#ffffff', c1, 1);
            frames.push(c);
        }
        buildings.set('neon_sign', frames);
        buildings.set('neon_sign_r1', frames.map(flipCanvasX));
        buildings.set('neon_sign_r3', frames.map(flipCanvasX));
    }
}
