import { brickWall, createCanvas, ditherRect, drawGroundShadow, flipCanvasX, INK, INK_SOFT, pixelGlow, pixelLine, px, shadedBox, shadedSphere, } from './PixelArt.js';
const TILE = 32;
export function buildAllRideSprites(buildings) {
    buildCarousel(buildings);
    buildFerrisWheel(buildings);
    buildCoaster(buildings);
    buildHauntedTemple(buildings);
    buildTeacups(buildings);
    buildShinkansen(buildings);
    buildBalloon(buildings);
    buildPirateShip(buildings);
    buildDropTower(buildings);
    buildPyramidCoaster(buildings);
}
/**
 * 1. CLASSIC CAROUSEL (2x2, 4 frames)
 * Shaded scalloped velvet tent, fairy lights, gilded brass poles, detailed shaded horses with saddles, ornate deck.
 */
function buildCarousel(buildings) {
    const w = TILE * 2;
    const h = TILE * 2 + 16;
    const frames = [];
    const cx = w / 2;
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 10, 29, 9);
        // Ornate circular stepped wooden & brass deck
        shadedBox(ctx, 4, h - 20, w - 8, 12, '#9e6238', '#d99a62', '#522c1e');
        // Brass rail trim + deck paneling
        for (let sx = 8; sx < w - 8; sx += 6) {
            px(ctx, sx, h - 18, 2, 8, '#6e3d23');
            px(ctx, sx + 2, h - 18, 2, 2, '#f5c542');
        }
        // Red velvet step carpet in front
        shadedBox(ctx, cx - 8, h - 12, 16, 6, '#c93b4b', '#ff7383', '#6e1b2d');
        // Central ornate gilded column with vertical specular highlight
        shadedBox(ctx, cx - 5, 30, 10, 32, '#d99b26', '#fff0a6', '#7a4514');
        px(ctx, cx - 2, 32, 2, 28, '#fff8d4');
        // Mirror panels on central drum
        px(ctx, cx - 3, 40, 6, 10, '#7de0f5');
        px(ctx, cx - 2, 41, 2, 6, '#e8fbff');
        // 4 Detailed bobbing pixel horses with saddles & brass poles (sorted back-to-front by sin(angle))
        const horsePalettes = [
            { body: '#f7f4f0', hi: '#ffffff', lo: '#b5aec4', saddle: '#d93848' },
            { body: '#f2b8d0', hi: '#ffe3f0', lo: '#a6658a', saddle: '#4aa8e0' },
            { body: '#a8e0ff', hi: '#e3f7ff', lo: '#5c8cb8', saddle: '#f5b82e' },
            { body: '#ffe08a', hi: '#fff7d4', lo: '#b88332', saddle: '#7b52d4' },
        ];
        const order = [0, 1, 2, 3]
            .map((i) => ({ i, angle: (i * Math.PI) / 2 + (f * Math.PI) / 4 }))
            .sort((a, b) => Math.sin(a.angle) - Math.sin(b.angle));
        for (const { i, angle } of order) {
            const pal = horsePalettes[i];
            const hx = Math.round(cx + Math.cos(angle) * 19);
            const bob = Math.round(Math.sin(angle * 2) * 3);
            const hy = 46 + bob;
            // Brass twisted pole
            px(ctx, hx, 30, 2, 31, '#b87d1a');
            px(ctx, hx, 30, 1, 31, '#ffe680');
            // Horse body with shading & saddle
            shadedBox(ctx, hx - 5, hy, 11, 7, pal.body, pal.hi, pal.lo);
            px(ctx, hx - 2, hy + 1, 5, 3, pal.saddle); // saddle
            px(ctx, hx + 4, hy - 4, 4, 5, INK); // head outline
            px(ctx, hx + 5, hy - 3, 2, 3, pal.hi);
            px(ctx, hx - 4, hy + 7, 2, 3, INK); // legs
            px(ctx, hx + 3, hy + 7, 2, 3, INK);
        }
        // Lush 3D Hue-Shifted Striped Circus Canopy Cone with top-left sunlight & cool right shadow!
        for (let row = 0; row < 22; row++) {
            const halfW = Math.floor(3 + row * 1.28);
            const y = 10 + row;
            px(ctx, cx - halfW - 1, y, 1, 1, INK);
            px(ctx, cx + halfW + 1, y, 1, 1, INK);
            for (let dx = -halfW; dx <= halfW; dx++) {
                const stripe = Math.floor((dx + halfW + f * 3) / 6) % 2 === 0;
                const shade = dx / Math.max(1, halfW); // -1 left (lit) .. +1 right (shadow)
                let col;
                if (stripe) {
                    col = shade < -0.35 ? '#ff6b70' : shade > 0.35 ? '#8f2438' : '#d93b4b';
                }
                else {
                    col = shade < -0.35 ? '#ffffff' : shade > 0.35 ? '#c7b8c9' : '#fff3db';
                }
                px(ctx, cx + dx, y, 1, 1, col);
            }
        }
        // Ornate scalloped valance + glowing fairy lights!
        shadedBox(ctx, 3, 31, w - 6, 6, '#d99b26', '#ffe98a', '#7a4514');
        for (let sx = 6; sx < w - 6; sx += 7) {
            const lit = (sx + f) % 2 === 0;
            pixelGlow(ctx, sx, 34, lit ? '#ffffff' : '#ffe169', '#ffcf40', 1);
        }
        // Top golden finial + waving pennant
        px(ctx, cx - 1, 2, 2, 9, '#f5c542');
        px(ctx, cx - 1, 2, 1, 9, '#fff7cc');
        shadedBox(ctx, cx + 1, 2 + (f % 2), 9, 5, '#4aa8e0', '#96e4ff', '#26547c');
        frames.push(c);
    }
    buildings.set('carousel', frames);
    buildings.set('carousel_r1', frames.map(flipCanvasX));
    buildings.set('carousel_r3', frames.map(flipCanvasX));
}
/**
 * 2. THAI TEMPLE-FAIR NEON FERRIS WHEEL (3x3, 8 frames)
 * Steel truss A-frame, dual glowing neon rings, 8 shaded gondolas with reflections, festive ticket arch at base.
 */
function buildFerrisWheel(buildings) {
    const w = TILE * 3;
    const h = TILE * 3 + 24;
    const frames = [];
    const cx = Math.floor(w / 2);
    const cy = 48;
    const radius = 36;
    const neonRamp = ['#ff5983', '#ffe169', '#4ef0e8', '#7bf1a8', '#b87dff', '#ff9f43'];
    for (let f = 0; f < 8; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 10, 40, 10);
        // Beveled concrete/stone platform + mini ticket booth
        shadedBox(ctx, 10, h - 22, w - 20, 13, '#b8b0c4', '#e8e2f0', '#635c75');
        shadedBox(ctx, 14, h - 24, 16, 12, '#d94b54', '#ff878f', '#752232');
        px(ctx, 17, h - 21, 10, 5, '#7de0f5');
        px(ctx, 18, h - 20, 3, 2, '#ffffff');
        // Back steel truss A-frame legs with cross-bracing
        pixelLine(ctx, cx - 3, cy, cx - 29, h - 18, INK, 4);
        pixelLine(ctx, cx - 3, cy, cx - 29, h - 18, '#53627a', 2);
        pixelLine(ctx, cx + 2, cy, cx + 28, h - 18, INK, 4);
        pixelLine(ctx, cx + 2, cy, cx + 28, h - 18, '#7a8ca8', 2);
        // Cross-brace bar
        pixelLine(ctx, cx - 18, cy + 32, cx + 18, cy + 32, '#3c485c', 2);
        // Inner & Outer dual steel rims + neon light bulbs!
        const steps = 64;
        for (let i = 0; i < steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const ox = Math.round(cx + Math.cos(a) * radius);
            const oy = Math.round(cy + Math.sin(a) * radius);
            px(ctx, ox - 1, oy - 1, 3, 3, INK);
            px(ctx, ox, oy, 2, 2, '#d4dde8');
            const ix = Math.round(cx + Math.cos(a) * (radius - 9));
            const iy = Math.round(cy + Math.sin(a) * (radius - 9));
            px(ctx, ix, iy, 1, 1, '#9ab0c7');
        }
        // 8 Rotating spokes with chasing neon lights + shaded gondolas!
        const rotOffset = (f / 8) * (Math.PI / 4);
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4 + rotOffset;
            const spokeCol = neonRamp[(i + f) % neonRamp.length];
            const gx = Math.round(cx + Math.cos(angle) * radius);
            const gy = Math.round(cy + Math.sin(angle) * radius);
            pixelLine(ctx, cx, cy, gx, gy, '#47556b', 2);
            // Glowing neon nodes along each spoke
            for (let t = 0.35; t <= 0.95; t += 0.3) {
                const lx = Math.round(cx + Math.cos(angle) * radius * t);
                const ly = Math.round(cy + Math.sin(angle) * radius * t);
                pixelGlow(ctx, lx, ly, '#ffffff', spokeCol, 1);
            }
            // Upright shaded gondola cabin with glass reflection
            px(ctx, gx, gy, 2, 3, INK);
            shadedBox(ctx, gx - 5, gy + 2, 11, 9, spokeCol, '#ffffff', '#3d243b');
            px(ctx, gx - 3, gy + 4, 7, 3, '#6ee7ff');
            px(ctx, gx - 2, gy + 4, 2, 1, '#ffffff');
        }
        // Ornate 8-point Magenta Starburst Center Emblem (inspired by classic 16-bit theme park!)
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4 + rotOffset;
            for (let r = 6; r <= 20; r += 2) {
                const sx = Math.round(cx + Math.cos(a) * r);
                const sy = Math.round(cy + Math.sin(a) * r);
                const w2 = r < 14 ? 4 : 2;
                px(ctx, sx - Math.floor(w2 / 2), sy - Math.floor(w2 / 2), w2, w2, r % 4 === 0 ? '#d63384' : '#a61e69');
            }
        }
        shadedSphere(ctx, cx, cy, 8, '#ff85c0', '#c22575', '#5c113d');
        pixelGlow(ctx, cx, cy, '#ffffff', '#ffe169', 2);
        frames.push(c);
    }
    buildings.set('ferris', frames);
    buildings.set('ferris_r1', frames.map(flipCanvasX));
    buildings.set('ferris_r3', frames.map(flipCanvasX));
}
/**
 * 3. CLASSIC MINI COASTER (3x2 & rotated 2x3, 6 frames)
 * Timber trestle with X-bracing, banked crimson-gold track rails, striped boarding station, 3-car train with headlight.
 */
function buildCoaster(buildings) {
    const makeCoaster = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 16 : TILE * 2 + 20;
        const frames = [];
        const totalPts = 24;
        const trackPoints = [];
        for (let i = 0; i < totalPts; i++) {
            const t = (i / totalPts) * Math.PI * 2;
            const x = Math.round(w / 2 + Math.cos(t) * (vertical ? 21 : 37));
            const y = vertical
                ? Math.round(54 + Math.sin(t) * 35)
                : Math.round(46 + (Math.sin(t) < 0 ? Math.sin(t) * 26 : Math.sin(t) * 14));
            trackPoints.push({ x, y });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, w / 2, h - 10, w / 2 - 8, 8);
            // Sweeping High-Arch 16-bit Blue Steel Roller Coaster Track + Vertical Steel Pillars!
            for (let i = 0; i < totalPts; i += 2) {
                const pt = trackPoints[i];
                const colH = Math.max(4, h - 14 - pt.y);
                px(ctx, pt.x - 1, pt.y + 3, 3, colH, INK);
                px(ctx, pt.x, pt.y + 3, 1, colH, '#3668a8');
            }
            // Station house with striped roof & glowing doorway
            const stX = vertical ? 14 : 30;
            const stY = h - 24;
            shadedBox(ctx, stX, stY, 36, 14, '#d99e66', '#ffe0b3', '#754624');
            shadedBox(ctx, stX - 2, stY - 7, 40, 8, '#d93848', '#ff8590', '#6e192c');
            px(ctx, stX + 13, stY + 4, 10, 9, '#231a2e');
            pixelGlow(ctx, stX + 18, stY + 7, '#fff9cc', '#f5c542', 1);
            // Smooth Blue Steel Arch Track with Crossties & Specular Top Rail!
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, INK, 6);
            }
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#3d7cd4', 4);
                pixelLine(ctx, p1.x, p1.y - 1, p2.x, p2.y - 1, '#8cd6ff', 1);
            }
            // Realistic 3-Car Coaster Train with rounded nose, wheels, seats & headlight!
            const headIdx = (f * 4) % totalPts;
            for (let car = 2; car >= 0; car--) {
                const pt = trackPoints[(headIdx - car + totalPts) % totalPts];
                // Wheels on rail
                px(ctx, pt.x - 4, pt.y - 1, 2, 2, '#191624');
                px(ctx, pt.x + 2, pt.y - 1, 2, 2, '#191624');
                // Sleek magenta-crimson coaster car body
                shadedBox(ctx, pt.x - 6, pt.y - 8, 12, 7, car === 0 ? '#c92a6a' : '#e04252', '#ff85b3', '#5c1130');
                // Seat cabin interior + safety lap bar
                px(ctx, pt.x - 4, pt.y - 7, 8, 3, '#231c36');
                px(ctx, pt.x - 3, pt.y - 6, 6, 1, '#dbe6f2');
                if (car === 0)
                    pixelGlow(ctx, pt.x + 5, pt.y - 5, '#ffffff', '#ffe169', 1);
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeCoaster(false);
    const vert = makeCoaster(true);
    buildings.set('coaster', horiz);
    buildings.set('coaster_r2', horiz.map(flipCanvasX));
    buildings.set('coaster_r1', vert);
    buildings.set('coaster_r3', vert.map(flipCanvasX));
}
/**
 * 4. THAI HAUNTED TEMPLE (2x2, 4 frames)
 * Mossy stone temple, tiered purple-gold Cho Fah roof, glowing spectral cyan doorway & animated floating pixel ghosts!
 */
function buildHauntedTemple(buildings) {
    const w = TILE * 2;
    const h = TILE * 2 + 20;
    const frames = [];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, w / 2, h - 9, 28, 8);
        // Weathered stone temple walls with brick texture + moss accents
        brickWall(ctx, 8, 36, 48, 36, '#4f4666', '#766b91', '#2a223d');
        px(ctx, 10, 62, 6, 4, '#468a5c'); // moss
        px(ctx, 48, 56, 5, 5, '#468a5c');
        // Carved pillars & glowing spectral portal
        shadedBox(ctx, 12, 38, 6, 33, '#6c6287', '#9d93b8', '#332b47');
        shadedBox(ctx, 46, 38, 6, 33, '#6c6287', '#9d93b8', '#332b47');
        shadedBox(ctx, 23, 46, 18, 25, '#140e24', '#382c54', '#0b0714');
        // Spectral cyan mist dither inside doorway!
        ditherRect(ctx, 25, 56, 14, 13, '#3de8d4');
        const spiritY = 53 + (f % 2 === 0 ? 0 : -2);
        pixelGlow(ctx, 32, spiritY + 3, '#e8fffc', '#3de8d4', 3);
        px(ctx, 30, spiritY + 2, 1, 1, INK);
        px(ctx, 33, spiritY + 2, 1, 1, INK);
        // Ornate 2-tier Thai roof with golden gilded edges (Bai Raka)
        for (let r = 0; r < 16; r++) {
            const hw = Math.floor(5 + r * 1.85);
            const y = 22 + r;
            px(ctx, 32 - hw - 1, y, 1, 1, INK);
            px(ctx, 32 + hw + 1, y, 1, 1, INK);
            for (let dx = -hw; dx <= hw; dx++) {
                const col = Math.abs(dx) >= hw - 2
                    ? '#f5c542'
                    : dx < 0
                        ? r % 3 === 0
                            ? '#5c347a'
                            : '#4a2866'
                        : r % 3 === 0
                            ? '#3b1e54'
                            : '#2d1642';
                px(ctx, 32 + dx, y, 1, 1, col);
            }
        }
        // Golden Cho Fah pinnacle
        px(ctx, 31, 6, 2, 17, '#f5c542');
        px(ctx, 31, 6, 1, 17, '#fff7bd');
        px(ctx, 29, 13, 6, 3, '#ffe169');
        // Flickering spirit lanterns on front pillars
        pixelGlow(ctx, 15, 44, '#e0fff9', '#3de8d4', f % 2 === 0 ? 2 : 1);
        pixelGlow(ctx, 49, 44, '#e0fff9', '#3de8d4', f % 2 === 1 ? 2 : 1);
        // Orbiting cute pixel ghost wisp!
        const wx = 49 + Math.round(Math.sin((f * Math.PI) / 2) * 5);
        const wy = 16 + Math.round(Math.cos((f * Math.PI) / 2) * 3);
        shadedSphere(ctx, wx, wy, 4, '#ffffff', '#9ef7ec', '#32a89c');
        px(ctx, wx - 1, wy - 1, 1, 1, INK);
        px(ctx, wx + 1, wy - 1, 1, 1, INK);
        frames.push(c);
    }
    buildings.set('haunted_temple', frames);
    buildings.set('haunted_temple_r1', frames.map(flipCanvasX));
    buildings.set('haunted_temple_r3', frames.map(flipCanvasX));
}
/**
 * 5. JAPANESE MATCHA TEACUPS (2x2, 4 frames)
 * Shaded bamboo deck with vermilion railing, ornate golden teapot with animated steam, 4 glazed porcelain teacups.
 */
function buildTeacups(buildings) {
    const w = TILE * 2;
    const h = TILE * 2 + 12;
    const frames = [];
    const cx = w / 2;
    const cy = 46;
    const cups = [
        { b: '#6bc76b', hi: '#b5f7a8', lo: '#2e6e40' },
        { b: '#f58cb6', hi: '#ffd4e6', lo: '#963b67' },
        { b: '#f5c542', hi: '#fff4ad', lo: '#8f5d14' },
        { b: '#5eb8e8', hi: '#bdf0ff', lo: '#285a87' },
    ];
    for (let f = 0; f < 4; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, cy + 16, 28, 9);
        // Circular shaded tatami/bamboo turntable deck
        shadedSphere(ctx, cx, cy, 27, '#f7e5c3', '#dec290', '#8f6940');
        shadedSphere(ctx, cx, cy, 22, '#fff5de', '#ebd2a4', '#b89460', '#7a5430');
        // Matcha jade central medallion
        shadedSphere(ctx, cx, cy, 10, '#85e09e', '#48a86c', '#20543a');
        // 4 Rotating shaded teacups
        for (let i = 0; i < 4; i++) {
            const a = (i * Math.PI) / 2 + (f * Math.PI) / 4;
            const tx = Math.round(cx + Math.cos(a) * 15);
            const ty = Math.round(cy + Math.sin(a) * 12);
            const pal = cups[i];
            shadedBox(ctx, tx - 6, ty - 5, 12, 9, pal.b, pal.hi, pal.lo);
            px(ctx, tx - 4, ty - 4, 8, 2, '#2d6a4f'); // matcha tea
            px(ctx, tx - 3, ty - 4, 3, 1, '#9cf7b4'); // tea sheen
            px(ctx, tx + 6, ty - 3, 2, 4, pal.hi); // handle
        }
        // Center Carved Golden Teapot + rising pixel steam!
        shadedSphere(ctx, cx, cy - 8, 8, '#fff29c', '#e6a825', '#7a4510');
        px(ctx, cx + 7, cy - 11, 5, 3, '#e6a825'); // spout
        px(ctx, cx - 10, cy - 10, 3, 5, '#b87614'); // handle
        shadedBox(ctx, cx - 3, cy - 18, 6, 4, '#d93b4b', '#ff8794', '#6e1b2d'); // lid knob
        // Animated steam wisps
        px(ctx, cx - 1 + (f % 2), cy - 23 - f, 2, 2, 'rgba(255,255,255,0.8)');
        px(ctx, cx + 1 - (f % 2), cy - 27 - (f % 2), 2, 2, 'rgba(255,255,255,0.55)');
        frames.push(c);
    }
    buildings.set('teacups', frames);
    buildings.set('teacups_r1', frames.map(flipCanvasX));
    buildings.set('teacups_r3', frames.map(flipCanvasX));
}
/**
 * 6. SHINKANSEN BULLET TRAIN (3x2 & 2x3, 6 frames)
 * Concrete viaduct with piers, shaded Mt. Fuji & sakura centerpiece, glowing cyan headlight sleek bullet train.
 */
function buildShinkansen(buildings) {
    const makeTrain = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 14 : TILE * 2 + 16;
        const frames = [];
        const totalPts = 24;
        const trackPoints = [];
        for (let i = 0; i < totalPts; i++) {
            const t = (i / totalPts) * Math.PI * 2;
            trackPoints.push({
                x: Math.round(w / 2 + Math.cos(t) * (vertical ? 20 : 38)),
                y: Math.round(h / 2 + 4 + Math.sin(t) * (vertical ? 34 : 18)),
            });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, w / 2, h - 10, w / 2 - 6, 8);
            // Viaduct concrete pillars
            for (let i = 0; i < totalPts; i += 4) {
                const pt = trackPoints[i];
                shadedBox(ctx, pt.x - 2, pt.y + 2, 5, Math.max(4, h - 14 - pt.y), '#8d99ad', '#cad4e3', '#495266');
            }
            // Shaded Mt. Fuji + Sakura centerpiece diorama
            const cx = Math.floor(w / 2);
            const cy = Math.floor(h / 2) + 2;
            for (let r = 0; r < 18; r++) {
                const hw = Math.floor(2 + r * 1.05);
                const y = cy - 16 + r;
                const isSnow = r < 6;
                px(ctx, cx - hw, y, hw, 1, isSnow ? '#ffffff' : '#5e88c4');
                px(ctx, cx, y, hw, 1, isSnow ? '#d4e6f7' : '#3a588a');
            }
            shadedSphere(ctx, cx - 13, cy + 2, 5, '#ffd4e6', '#f58cb6', '#943c67');
            shadedSphere(ctx, cx + 13, cy + 2, 5, '#ffd4e6', '#f58cb6', '#943c67');
            // Sleek silver elevated viaduct track
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, INK, 5);
            }
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#dbe6f2', 3);
                pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, '#7f93ad', 1);
            }
            // 4-Car aerodynamic Shinkansen bullet train with glowing cyan headlamp!
            const headIdx = (f * 4) % totalPts;
            for (let car = 3; car >= 0; car--) {
                const pt = trackPoints[(headIdx - car + totalPts) % totalPts];
                shadedBox(ctx, pt.x - 5, pt.y - 6, 10, 7, '#f0f5fa', '#ffffff', '#94a6bd');
                px(ctx, pt.x - 4, pt.y - 2, 8, 2, '#2468d4');
                if (car === 0) {
                    px(ctx, pt.x - 2, pt.y - 4, 4, 2, '#3de8f5');
                    pixelGlow(ctx, pt.x + 4, pt.y - 3, '#ffffff', '#4ef0ff', 2);
                }
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeTrain(false);
    const vert = makeTrain(true);
    buildings.set('shinkansen', horiz);
    buildings.set('shinkansen_r2', horiz.map(flipCanvasX));
    buildings.set('shinkansen_r1', vert);
    buildings.set('shinkansen_r3', vert.map(flipCanvasX));
}
/**
 * 7. EUROPEAN HOT AIR BALLOON (2x2, 6 frames)
 * 3D hue-shifted striped spherical envelope, glowing burner illuminating inside, woven wicker basket, timber launch deck.
 */
function buildBalloon(buildings) {
    const w = TILE * 2;
    const h = TILE * 2 + 32;
    const frames = [];
    const cx = w / 2;
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        const lift = Math.round(Math.sin((f / 6) * Math.PI * 2) * 8);
        drawGroundShadow(ctx, cx, h - 10, 25, 8);
        // Stone/wood octagonal launch platform
        shadedBox(ctx, 8, h - 22, w - 16, 13, '#b8a898', '#ede3d8', '#63534b');
        shadedBox(ctx, 13, h - 20, w - 26, 9, '#629c5a', '#8fd47e', '#365e39');
        // Tether rope
        const basketY = 56 + lift;
        px(ctx, cx, basketY + 10, 1, h - 18 - (basketY + 10), '#755336');
        // Woven wicker basket with crosshatch dithering + sandbags
        shadedBox(ctx, cx - 7, basketY, 14, 10, '#bd7e42', '#f0b97a', '#633a1d');
        ditherRect(ctx, cx - 5, basketY + 2, 10, 6, '#8f5629');
        px(ctx, cx - 8, basketY + 6, 2, 3, '#d9c6a3'); // sandbag
        px(ctx, cx + 6, basketY + 6, 2, 3, '#d9c6a3');
        // Glowing burner flame!
        pixelGlow(ctx, cx, basketY - 3, '#ffffff', f % 2 === 0 ? '#ffe169' : '#ff8c42', 3);
        px(ctx, cx - 5, basketY - 9, 1, 9, INK_SOFT);
        px(ctx, cx + 4, basketY - 9, 1, 9, INK_SOFT);
        // 3D Shaded Striped Hot Air Balloon Envelope!
        const by = 24 + lift;
        const R = 19;
        for (let dy = -R; dy <= R; dy++) {
            for (let dx = -R; dx <= R; dx++) {
                const d2 = dx * dx + dy * dy;
                if (d2 > R * R)
                    continue;
                const x = cx + dx;
                const y = by + dy;
                if (d2 >= (R - 1.15) * (R - 1.15)) {
                    px(ctx, x, y, 1, 1, INK);
                    continue;
                }
                const light = (-dx * 0.65 - dy * 0.6) / R;
                const band = Math.floor((dx + R) / 6) % 3;
                let col;
                if (band === 0)
                    col = light > 0.3 ? '#ff7d85' : light < -0.25 ? '#872038' : '#e04252';
                else if (band === 1)
                    col = light > 0.3 ? '#fff7bd' : light < -0.25 ? '#b37a1e' : '#f5c542';
                else
                    col = light > 0.3 ? '#9ee8ff' : light < -0.25 ? '#265382' : '#429de0';
                px(ctx, x, y, 1, 1, col);
            }
        }
        // Decorative gold equator trim + skirt collar
        px(ctx, cx - 17, by, 34, 2, '#f5c542');
        shadedBox(ctx, cx - 7, by + 16, 14, 5, '#fff6df', '#ffffff', '#a68d72');
        frames.push(c);
    }
    buildings.set('balloon', frames);
    buildings.set('balloon_r1', frames.map(flipCanvasX));
    buildings.set('balloon_r3', frames.map(flipCanvasX));
}
/**
 * 8. AMERICAN PIRATE SHIP (3x2 & 2x3, 6 frames)
 * Animated sparkling lagoon, dark oak A-frame, richly shaded pirate galleon with portholes, billowing sail & lantern.
 */
function buildPirateShip(buildings) {
    const makeShip = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 14 : TILE * 2 + 24;
        const frames = [];
        const cx = Math.floor(w / 2);
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            const swing = Math.sin((f / 6) * Math.PI * 2) * 0.56;
            drawGroundShadow(ctx, cx, h - 9, w / 2 - 6, 8);
            // Shaded sparkling water lagoon with animated foam
            shadedBox(ctx, 6, h - 22, w - 12, 14, '#368fd4', '#7ad8ff', '#1e4675');
            px(ctx, 12 + (f % 3) * 3, h - 18, 12, 2, '#b3f0ff');
            px(ctx, w - 26 - (f % 3) * 2, h - 14, 10, 2, '#8cdfff');
            // Heavy timber A-frame support legs
            const pivotY = 18;
            pixelLine(ctx, cx - 2, pivotY, cx - 22, h - 16, INK, 4);
            pixelLine(ctx, cx - 2, pivotY, cx - 22, h - 16, '#754629', 2);
            pixelLine(ctx, cx + 1, pivotY, cx + 21, h - 16, INK, 4);
            pixelLine(ctx, cx + 1, pivotY, cx + 21, h - 16, '#9c623b', 2);
            // Pendulum arm & Pirate Galleon
            const armLen = 30;
            const sx = Math.round(cx + Math.sin(swing) * armLen);
            const sy = Math.round(pivotY + Math.cos(swing) * armLen);
            pixelLine(ctx, cx, pivotY, sx, sy, INK, 3);
            pixelLine(ctx, cx, pivotY, sx, sy, '#e0b65c', 1);
            const hw = vertical ? 16 : 23;
            // Galleon hull with planks & glowing portholes
            shadedBox(ctx, sx - hw, sy - 5, hw * 2, 12, '#8c4b27', '#cc7f47', '#421e12');
            px(ctx, sx - hw + 2, sy, hw * 2 - 4, 2, '#f5c542'); // gold stripe
            for (let px0 = sx - hw + 6; px0 <= sx + hw - 8; px0 += 7) {
                px(ctx, px0, sy + 3, 3, 2, '#ffe169');
            }
            // Raised stern & bow castles
            shadedBox(ctx, sx - hw - 3, sy - 11, 9, 10, '#9e562e', '#d68c54', '#4a2214');
            shadedBox(ctx, sx + hw - 6, sy - 11, 9, 10, '#9e562e', '#d68c54', '#4a2214');
            // Stern glowing lantern
            pixelGlow(ctx, sx - hw - 2, sy - 12, '#ffffff', '#ffe169', 2);
            // Mast, billowing cream sail & Jolly Roger skull flag!
            px(ctx, sx - 1, sy - 24, 2, 20, '#5c341d');
            shadedBox(ctx, sx - 9, sy - 19, 16, 10, '#f2e8d5', '#ffffff', '#a89ba6');
            shadedBox(ctx, sx + 1, sy - 24, 11, 7, '#221c2e', '#473e5c', '#120e1a');
            px(ctx, sx + 4, sy - 22, 4, 3, '#ffffff'); // pixel skull
            shadedSphere(ctx, cx, pivotY, 4, '#fff29c', '#e6a825', '#7a4510');
            frames.push(c);
        }
        return frames;
    };
    const horiz = makeShip(false);
    const vert = makeShip(true);
    buildings.set('pirate_ship', horiz);
    buildings.set('pirate_ship_r2', horiz.map(flipCanvasX));
    buildings.set('pirate_ship_r1', vert);
    buildings.set('pirate_ship_r3', vert.map(flipCanvasX));
}
/**
 * 9. AMERICAN DROP TOWER (2x2, tall 64x114, 8 frames)
 * High-tech sci-fi/arcade steel lattice tower with cyan holographic beacon & neon star crown, dropping gondola!
 */
function buildDropTower(buildings) {
    const w = TILE * 2;
    const h = TILE * 2 + 52;
    const frames = [];
    const cx = w / 2;
    const gondolaYs = [88, 72, 56, 40, 26, 26, 64, 88];
    for (let f = 0; f < 8; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 10, 27, 8);
        // Sci-fi beveled steel base pad with cyan trim
        shadedBox(ctx, 8, h - 24, w - 16, 15, '#46546b', '#7b8fa8', '#222a3b');
        px(ctx, 12, h - 20, w - 24, 2, '#4ef0ff');
        // Tall 3D Steel Lattice Tower Spine with diagonal X-bracing
        shadedBox(ctx, cx - 8, 16, 16, h - 36, '#c93b4b', '#ff7d85', '#631a2c');
        for (let ty = 20; ty < h - 24; ty += 8) {
            px(ctx, cx - 6, ty, 12, 4, '#242b3d');
            pixelLine(ctx, cx - 6, ty, cx + 5, ty + 3, '#fff3db', 1);
            pixelLine(ctx, cx + 5, ty, cx - 6, ty + 3, '#d9c6a3', 1);
        }
        // Vertical glowing cyan guide rails
        px(ctx, cx - 7, 18, 1, h - 40, '#6ef5ff');
        px(ctx, cx + 6, 18, 1, h - 40, '#45a8d4');
        // Neon Crown Beacon at summit
        shadedSphere(ctx, cx, 11, 8, '#fff29c', '#f5b82e', '#824b12');
        pixelGlow(ctx, cx, 11, '#ffffff', f % 2 === 0 ? '#4ef0ff' : '#ff5983', 3);
        // Sleek Passenger Drop Carriage with glowing cyan thrusters when dropping!
        const gy = gondolaYs[f];
        shadedBox(ctx, cx - 19, gy, 38, 11, '#3680c9', '#8cdfff', '#1d3b66');
        for (let sx = cx - 15; sx <= cx + 11; sx += 6) {
            shadedBox(ctx, sx, gy + 2, 5, 7, '#f5c542', '#fff7bd', '#8f5d14');
        }
        if (f === 6) {
            // Thruster cyan speed glow on fast drop!
            pixelGlow(ctx, cx - 12, gy - 3, '#ffffff', '#4ef0ff', 2);
            pixelGlow(ctx, cx + 12, gy - 3, '#ffffff', '#4ef0ff', 2);
        }
        frames.push(c);
    }
    buildings.set('drop_tower', frames);
    buildings.set('drop_tower_r1', frames.map(flipCanvasX));
    buildings.set('drop_tower_r3', frames.map(flipCanvasX));
}
/**
 * 10. EGYPTIAN GOLDEN PYRAMID COASTER (3x3, 6 frames)
 * Massive hue-shifted sandstone blocks, gleaming gold capstone, glowing turquoise pharaoh portal + twin braziers + zipping train!
 */
function buildPyramidCoaster(buildings) {
    const w = TILE * 3;
    const h = TILE * 3 + 24;
    const frames = [];
    const cx = Math.floor(w / 2);
    const trackPts = [];
    for (let i = 0; i < 18; i++) {
        const t = (i / 18) * Math.PI * 2;
        trackPts.push({ x: Math.round(cx + Math.cos(t) * 39), y: Math.round(86 + Math.sin(t) * 18) });
    }
    for (let f = 0; f < 6; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 10, 44, 11);
        // Desert sandstone terrace base
        shadedBox(ctx, 4, h - 30, w - 8, 22, '#deb868', '#fae29e', '#8c622b');
        // Stepped Hue-Shifted Sandstone Pyramid (warm lit left face, cool bronze shadowed right face)
        for (let row = 0; row < 66; row++) {
            const hw = Math.floor(3 + row * 0.63);
            const y = 18 + row;
            const isMortar = row % 6 === 0;
            px(ctx, cx - hw - 1, y, 1, 1, INK);
            px(ctx, cx + hw + 1, y, 1, 1, INK);
            for (let dx = -hw; dx <= hw; dx++) {
                let col;
                if (row < 12) {
                    // Solid Gold Capstone!
                    col = dx < 0 ? '#fff29c' : '#e6a825';
                }
                else if (dx < 0) {
                    col = isMortar ? '#bd8b3c' : '#f0c873';
                }
                else {
                    col = isMortar ? '#7a5223' : '#bd8a3e';
                }
                px(ctx, cx + dx, y, 1, 1, col);
            }
        }
        // Specular glint on golden capstone
        pixelGlow(ctx, cx - 1, 17, '#ffffff', '#ffe169', f % 2 === 0 ? 2 : 1);
        // Glowing Turquoise Pharaoh Portal + Twin Fire Braziers!
        shadedBox(ctx, cx - 11, 66, 22, 20, '#2a3d52', '#527894', '#141d2b');
        ditherRect(ctx, cx - 8, 69, 16, 15, '#3de8d4', '#1d8a8c');
        pixelGlow(ctx, cx, 75, '#e8fffc', '#3de8d4', 3);
        // Twin flaming braziers flanking entrance
        for (const bx of [cx - 16, cx + 15]) {
            shadedBox(ctx, bx - 2, 78, 5, 8, '#7a5223', '#d4a13c', '#3d2410');
            pixelGlow(ctx, bx, 76, '#ffffff', f % 2 === 0 ? '#ff9f43' : '#ffe169', 2);
        }
        // Coaster rails orbiting pyramid base
        for (let i = 0; i < trackPts.length; i++) {
            const p1 = trackPts[i];
            const p2 = trackPts[(i + 1) % trackPts.length];
            pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, INK, 4);
            pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, '#f5c542', 2);
        }
        // Speeding Golden-Cyan Pharaoh Coaster Train!
        const head = (f * 3) % trackPts.length;
        for (let car = 2; car >= 0; car--) {
            const pt = trackPts[(head - car + trackPts.length) % trackPts.length];
            shadedBox(ctx, pt.x - 5, pt.y - 7, 10, 8, car === 0 ? '#3694d4' : '#d9444c', car === 0 ? '#9ef7ff' : '#ff9494', '#2b192e');
            px(ctx, pt.x - 3, pt.y - 5, 6, 2, '#ffe169');
            if (car === 0)
                pixelGlow(ctx, pt.x + 3, pt.y - 4, '#ffffff', '#4ef0ff', 1);
        }
        frames.push(c);
    }
    buildings.set('pyramid_coaster', frames);
    buildings.set('pyramid_coaster_r1', frames.map(flipCanvasX));
    buildings.set('pyramid_coaster_r3', frames.map(flipCanvasX));
}
