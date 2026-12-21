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
 * 2. REALISTIC 8-BIT GRAND FERRIS WHEEL (3x3, 8 frames)
 * Wooden boardwalk plaza, festival bunting flags, double steel truss A-frame, 12 detailed glass-roof gondolas & glowing neon rim!
 */
function buildFerrisWheel(buildings) {
    const w = TILE * 3;
    const h = TILE * 3 + 30;
    const frames = [];
    const cx = Math.floor(w / 2);
    const cy = 50;
    const radius = 38;
    const neonRamp = ['#ff5983', '#ffe169', '#4ef0e8', '#7bf1a8', '#b87dff', '#ff9f43'];
    for (let f = 0; f < 8; f++) {
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, cx, h - 9, 43, 10);
        // Rich 3D Wooden Boardwalk Deck + Safety Guardrail + Ticket Booth!
        shadedBox(ctx, 6, h - 24, w - 12, 16, '#c7a475', '#fff0cc', '#634424');
        for (let px0 = 10; px0 < w - 10; px0 += 6)
            px(ctx, px0, h - 22, 1, 12, '#8c6238');
        // Ornate Striped Ticket Booth on Left + Boarding Queue Steps
        shadedBox(ctx, 10, h - 30, 18, 16, '#d94b54', '#ff878f', '#6e192c');
        px(ctx, 10, h - 33, 18, 4, '#ffe169');
        px(ctx, 13, h - 26, 12, 6, '#7de0f5');
        px(ctx, 14, h - 25, 3, 2, '#ffffff');
        // Boarding ramp & handrails on Right
        shadedBox(ctx, w - 30, h - 22, 20, 8, '#94a2b8', '#e6eef5', '#4c576b');
        // Heavy Double Steel Truss A-Frame Support Legs with X-Bracing!
        pixelLine(ctx, cx - 4, cy, cx - 32, h - 18, INK, 5);
        pixelLine(ctx, cx - 4, cy, cx - 32, h - 18, '#6a7a94', 3);
        pixelLine(ctx, cx + 3, cy, cx + 31, h - 18, INK, 5);
        pixelLine(ctx, cx + 3, cy, cx + 31, h - 18, '#8fa2bd', 3);
        // Horizontal steel tie-beams
        pixelLine(ctx, cx - 22, cy + 32, cx + 22, cy + 32, '#3c485c', 3);
        pixelLine(ctx, cx - 15, cy + 20, cx + 15, cy + 20, '#596680', 2);
        // Dual Outer & Inner Steel Truss Wheel Rims!
        const steps = 72;
        for (let i = 0; i < steps; i++) {
            const a = (i / steps) * Math.PI * 2;
            const ox = Math.round(cx + Math.cos(a) * radius);
            const oy = Math.round(cy + Math.sin(a) * radius);
            px(ctx, ox - 1, oy - 1, 3, 3, INK);
            px(ctx, ox, oy, 2, 2, '#e6eef5');
            const mx = Math.round(cx + Math.cos(a) * (radius - 6));
            const my = Math.round(cy + Math.sin(a) * (radius - 6));
            px(ctx, mx, my, 2, 2, '#9ab0c7');
            const ix = Math.round(cx + Math.cos(a) * (radius - 13));
            const iy = Math.round(cy + Math.sin(a) * (radius - 13));
            px(ctx, ix, iy, 1, 1, '#6d7f99');
        }
        // 12 Rotating Spokes with Chasing Neon Lights + Detailed Glass-Roof Gondola Cabins!
        const numCabins = 12;
        const rotOffset = (f / 8) * ((Math.PI * 2) / numCabins);
        for (let i = 0; i < numCabins; i++) {
            const angle = (i * Math.PI * 2) / numCabins + rotOffset;
            const spokeCol = neonRamp[(i + f) % neonRamp.length];
            const gx = Math.round(cx + Math.cos(angle) * radius);
            const gy = Math.round(cy + Math.sin(angle) * radius);
            pixelLine(ctx, cx, cy, gx, gy, '#47556b', 2);
            // Glowing neon nodes along each spoke
            for (let t = 0.42; t <= 0.92; t += 0.25) {
                const lx = Math.round(cx + Math.cos(angle) * radius * t);
                const ly = Math.round(cy + Math.sin(angle) * radius * t);
                pixelGlow(ctx, lx, ly, '#ffffff', spokeCol, 1);
            }
            // Detailed upright gondola cabin with rounded dome canopy & panoramic glass!
            px(ctx, gx, gy, 2, 3, INK);
            shadedBox(ctx, gx - 5, gy + 2, 11, 10, spokeCol, '#ffffff', '#3d243b');
            px(ctx, gx - 4, gy + 2, 9, 2, '#ffffff'); // cabin roof highlight
            px(ctx, gx - 3, gy + 4, 7, 4, '#6ee7ff'); // glass window
            px(ctx, gx - 2, gy + 4, 2, 2, '#ffffff'); // window specular glint
        }
        // Ornate 8-point Magenta/Gold Starburst Center Hub Emblem!
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4 + rotOffset;
            for (let r = 6; r <= 19; r += 2) {
                const sx = Math.round(cx + Math.cos(a) * r);
                const sy = Math.round(cy + Math.sin(a) * r);
                const w2 = r < 13 ? 4 : 2;
                px(ctx, sx - Math.floor(w2 / 2), sy - Math.floor(w2 / 2), w2, w2, r % 4 === 0 ? '#e6398c' : '#a61e69');
            }
        }
        shadedSphere(ctx, cx, cy, 8, '#ff9ed0', '#c22575', '#5c113d');
        pixelGlow(ctx, cx, cy, '#ffffff', '#ffe169', 2);
        frames.push(c);
    }
    buildings.set('ferris', frames);
    buildings.set('ferris_r1', frames.map(flipCanvasX));
    buildings.set('ferris_r3', frames.map(flipCanvasX));
}
/**
 * 3. CLASSIC RCT YELLOW TWISTER COASTER (3x2 & rotated 2x3, 6 frames)
 * Inspired by the golden-yellow figure-8 twister coaster at the bottom-center of classic RCT!
 */
function buildCoaster(buildings) {
    const makeCoaster = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 18 : TILE * 2 + 22;
        const frames = [];
        const totalPts = 24;
        const trackPoints = [];
        const cx = w / 2;
        const cy = h / 2 + 4;
        for (let i = 0; i < totalPts; i++) {
            const t = (i / totalPts) * Math.PI * 2;
            // Twisting figure-8 / swooping oval with elevated camelback hill!
            const rx = vertical ? 21 : 38;
            const ry = vertical ? 35 : 19;
            const x = Math.round(cx + Math.cos(t) * rx);
            const hill = Math.sin(t) < 0 ? Math.sin(t) * (ry + 12) : Math.sin(t) * ry;
            trackPoints.push({ x, y: Math.round(cy + hill) });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 10, w / 2 - 6, 8);
            // Dense dark-brown/steel RCT support columns
            for (let i = 0; i < totalPts; i += 2) {
                const pt = trackPoints[i];
                const colH = Math.max(4, h - 12 - pt.y);
                px(ctx, pt.x - 1, pt.y + 2, 3, colH, '#2e241f');
                px(ctx, pt.x, pt.y + 2, 1, colH, '#7a6452');
            }
            // Cozy RCT wooden boarding station with tiled red roof
            const stX = vertical ? 14 : 30;
            const stY = h - 22;
            shadedBox(ctx, stX, stY, 36, 13, '#d9b484', '#fff0cc', '#755332');
            shadedBox(ctx, stX - 2, stY - 7, 40, 8, '#c94238', '#ff857a', '#631b1a');
            // Iconic Golden-Yellow Tubular Steel Twister Track + Crossties!
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, '#3d2814', 5);
            }
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#f2b824', 3);
                pixelLine(ctx, p1.x, p1.y - 1, p2.x, p2.y - 1, '#fff5a8', 1);
            }
            // 4-Car Sleek Red/Yellow Twister Train
            const headIdx = (f * 4) % totalPts;
            for (let car = 3; car >= 0; car--) {
                const pt = trackPoints[(headIdx - car + totalPts) % totalPts];
                shadedBox(ctx, pt.x - 5, pt.y - 7, 10, 7, car === 0 ? '#e03e3e' : '#ff8c42', '#ffd494', '#5c1818');
                px(ctx, pt.x - 3, pt.y - 5, 6, 2, '#241b2e');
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
 * 6. REALISTIC 8-BIT SHINKANSEN BULLET TRAIN VIADUCT (3x2 & 2x3, 6 frames)
 * Concrete arched railway viaduct, catenary poles, Japanese station canopy, Mt. Fuji + Torii + Koi Pond diorama & 5-car N700 train!
 */
function buildShinkansen(buildings) {
    const makeTrain = (vertical) => {
        const w = vertical ? TILE * 2 : TILE * 3;
        const h = vertical ? TILE * 3 + 22 : TILE * 2 + 24;
        const frames = [];
        const totalPts = 28;
        const trackPoints = [];
        const cx = Math.floor(w / 2);
        const cy = Math.floor(h / 2) + 6;
        const rx = vertical ? 21 : 40;
        const ry = vertical ? 36 : 19;
        for (let i = 0; i < totalPts; i++) {
            const t = (i / totalPts) * Math.PI * 2;
            trackPoints.push({
                x: Math.round(cx + Math.cos(t) * rx),
                y: Math.round(cy + Math.sin(t) * ry),
            });
        }
        for (let f = 0; f < 6; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 9, w / 2 - 4, 8);
            // Japanese Zen Garden Base + Shimmering Koi Pond
            shadedBox(ctx, 4, h - 42, w - 8, 34, '#6aa654', '#94cf76', '#3d6e35');
            shadedBox(ctx, cx - (vertical ? 12 : 24), cy - 4, vertical ? 24 : 48, 16, '#289ad4', '#8cefff', '#144d7a');
            px(ctx, cx - 4, cy + 2, 3, 2, '#ff6b4a'); // koi fish
            px(ctx, cx + 5, cy + 5, 3, 2, '#ffffff');
            // Concrete Viaduct Arch Piers
            for (let i = 0; i < totalPts; i += 4) {
                const pt = trackPoints[i];
                const ph = Math.max(5, h - 12 - pt.y);
                shadedBox(ctx, pt.x - 2, pt.y + 2, 5, ph, '#94a2b8', '#d4deed', '#4c576b');
            }
            // Sculpted Snow-Capped Mt. Fuji + Red Torii Gate + Blooming Sakura Trees!
            const fujiY = cy - 22;
            for (let r = 0; r < 24; r++) {
                const hw = Math.floor(3 + r * 0.95);
                const y = fujiY + r;
                const isSnow = r < 8 + (r % 2);
                px(ctx, cx - hw, y, hw, 1, isSnow ? '#ffffff' : '#537ec2');
                px(ctx, cx, y, hw, 1, isSnow ? '#d4e6f7' : '#335285');
            }
            // Mini Vermilion Torii Gate in front of Fuji
            px(ctx, cx - 5, cy - 6, 2, 10, '#c93232');
            px(ctx, cx + 3, cy - 6, 2, 10, '#c93232');
            px(ctx, cx - 7, cy - 7, 14, 2, '#e03b3b');
            px(ctx, cx - 5, cy - 4, 10, 1, '#a82222');
            // Lush Sakura Trees flanking Fuji
            for (const sx of [cx - 15, cx + 15]) {
                px(ctx, sx, cy - 3, 2, 7, '#633c24');
                shadedSphere(ctx, sx + 1, cy - 6, 6, '#ffe0ee', '#f58cb6', '#9e3e6a');
            }
            // Sleek Concrete Elevated Viaduct Track Bed + Steel Guardrails + Overhead Catenary Poles
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, '#2d3545', 6);
            }
            for (let i = 0; i < totalPts; i++) {
                const p1 = trackPoints[i];
                const p2 = trackPoints[(i + 1) % totalPts];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#dce5f2', 4);
                pixelLine(ctx, p1.x, p1.y, p2.x, p2.y, '#7b8fa8', 1);
            }
            // Japanese Station Canopy at bottom front
            shadedBox(ctx, cx - 16, h - 22, 32, 11, '#dbe6f2', '#ffffff', '#6d7f99');
            shadedBox(ctx, cx - 18, h - 26, 36, 5, '#2468d4', '#75b8ff', '#123878');
            // 5-Car Aerodynamic N700 Shinkansen Bullet Train with lit windows & glowing headlamp!
            const headIdx = (f * 4) % totalPts;
            for (let car = 4; car >= 0; car--) {
                const pt = trackPoints[(headIdx - car + totalPts) % totalPts];
                shadedBox(ctx, pt.x - 5, pt.y - 7, 11, 7, '#f2f6fc', '#ffffff', '#8fa2bd');
                px(ctx, pt.x - 4, pt.y - 2, 9, 2, '#1f64d4'); // iconic blue stripe
                px(ctx, pt.x - 3, pt.y - 5, 2, 2, '#5ce6ff'); // passenger windows
                px(ctx, pt.x + 1, pt.y - 5, 2, 2, '#5ce6ff');
                if (car === 0) {
                    pixelGlow(ctx, pt.x + 5, pt.y - 3, '#ffffff', '#4ef0ff', 2);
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
 * 10. GIANT EGYPTIAN GOLDEN PYRAMID COASTER (4x3 & 3x4, 8 frames)
 * Towering 3D Great Pyramid with sunlit/shaded stepped sandstone courses, solid-gold capstone, desert oasis + palms,
 * twin obelisks, carved Pharaoh tunnel with flickering braziers & undulating elevated golden coaster track!
 */
function buildPyramidCoaster(buildings) {
    const makePyramid = (vertical) => {
        const w = vertical ? TILE * 3 : TILE * 4;
        const h = vertical ? TILE * 4 + 46 : TILE * 3 + 56;
        const frames = [];
        const cx = Math.floor(w / 2);
        const pyrTopY = 14;
        const pyrBaseY = h - 38;
        const pyrH = pyrBaseY - pyrTopY;
        // Multi-level undulating golden coaster track climbing pyramid flanks & swooping over oasis!
        const total = 28;
        const trackPts = [];
        const rx = vertical ? 38 : 54;
        const ry = vertical ? 44 : 24;
        const trackCy = h - 42;
        for (let i = 0; i < total; i++) {
            const t = (i / total) * Math.PI * 2;
            const x = Math.round(cx + Math.cos(t) * rx);
            // Climb high on the back-left & back-right flanks, swoop low in front!
            const lift = Math.sin(t) < 0 ? Math.abs(Math.sin(t)) * 26 : Math.sin(t * 2) * 5;
            const y = Math.round(trackCy + Math.sin(t) * ry - lift);
            trackPts.push({ x, y });
        }
        for (let f = 0; f < 8; f++) {
            const [c, ctx] = createCanvas(w, h);
            drawGroundShadow(ctx, cx, h - 10, w / 2 - 4, 11);
            // 1. Desert Dunes & Sandstone Temple Terrace Base
            shadedBox(ctx, 4, h - 44, w - 8, 36, '#deb868', '#fae29e', '#8c622b');
            ditherRect(ctx, 8, h - 40, w - 16, 28, '#cfa451');
            // Desert Oasis Lagoon on right side of terrace
            shadedBox(ctx, w - 42, h - 34, 32, 18, '#22a8d4', '#8cefff', '#14527a');
            px(ctx, w - 36 + (f % 3) * 2, h - 28, 10, 1, '#c2fbff');
            // 2. Back-half track trestles & track passing behind/around pyramid shoulders
            for (let i = 0; i < total; i++) {
                const pt = trackPts[i];
                if (pt.y > trackCy)
                    continue;
                const ch = Math.max(4, h - 18 - pt.y);
                px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#593b1c');
                px(ctx, pt.x, pt.y + 2, 1, ch, '#cfa451');
            }
            // 3. MASSIVE 3D Great Pyramid (angled ridge offset slightly left for authentic 3D depth!)
            const ridgeOffset = -6;
            for (let row = 0; row < pyrH; row++) {
                const leftW = Math.floor(2 + row * 0.52);
                const rightW = Math.floor(3 + row * 0.66);
                const y = pyrTopY + row;
                const ridgeX = cx + Math.round((row / pyrH) * ridgeOffset);
                const isMortar = row % 6 === 0;
                px(ctx, cx - leftW - 1, y, 1, 1, INK);
                px(ctx, cx + rightW + 1, y, 1, 1, INK);
                for (let x = cx - leftW; x <= cx + rightW; x++) {
                    let col;
                    const isBrickSeam = ((x + Math.floor(row / 6) * 7) % 12) === 0;
                    if (row < 16) {
                        // Gleaming Solid-Gold Capstone!
                        col = x < ridgeX ? '#fff6ad' : '#e6a825';
                        if (x === ridgeX)
                            col = '#ffffff';
                    }
                    else if (x < ridgeX) {
                        // Sunlit golden sandstone left face
                        col = isMortar || isBrickSeam ? '#c4903e' : '#f2ca74';
                    }
                    else {
                        // Cool bronze shaded right face
                        col = isMortar || isBrickSeam ? '#6e471e' : '#b37e35';
                    }
                    px(ctx, x, y, 1, 1, col);
                }
            }
            // Golden apex sunlight sparkle
            pixelGlow(ctx, cx, pyrTopY + 1, '#ffffff', '#ffe169', f % 2 === 0 ? 3 : 2);
            // 4. Grand Carved Pharaoh Temple Tunnel Gateway at Pyramid Base!
            shadedBox(ctx, cx - 18, pyrBaseY - 26, 36, 26, '#c49647', '#fae29e', '#6e471e');
            // Carved Egyptian winged sun-disc lintel
            px(ctx, cx - 14, pyrBaseY - 23, 28, 4, '#2468a8');
            px(ctx, cx - 3, pyrBaseY - 23, 6, 4, '#ffe169');
            // Dark mystic tunnel portal with glowing turquoise hieroglyphs!
            shadedBox(ctx, cx - 11, pyrBaseY - 18, 22, 18, '#171f2e', '#3a5675', '#0b0e17');
            ditherRect(ctx, cx - 9, pyrBaseY - 15, 18, 13, '#3de8d4', '#167582');
            pixelGlow(ctx, cx, pyrBaseY - 9, '#e8fffc', '#3de8d4', 3);
            // Twin Carved Obelisks & Flickering Fire Braziers flanking the gateway!
            for (const ox of [cx - 26, cx + 21]) {
                shadedBox(ctx, ox, pyrBaseY - 22, 6, 24, '#d4a652', '#fff0b3', '#7a5223');
                px(ctx, ox + 1, pyrBaseY - 26, 4, 4, '#ffe169'); // golden tip
                pixelGlow(ctx, ox + 3, pyrBaseY - 6, '#ffffff', f % 2 === 0 ? '#ff9f43' : '#ffe169', 2);
            }
            // Twin Desert Date Palm Trees
            for (const [px0, py0] of [[14, h - 22], [w - 16, h - 24]]) {
                px(ctx, px0, py0 - 16, 3, 16, '#8c5a38');
                shadedSphere(ctx, px0 + 1, py0 - 17, 7, '#9cf086', '#45a356', '#1e5434');
            }
            // 5. Elevated Golden Steel Coaster Track + Sandstone Supports
            for (let i = 0; i < total; i += 2) {
                const pt = trackPts[i];
                if (pt.y <= trackCy)
                    continue;
                const ch = Math.max(4, h - 12 - pt.y);
                px(ctx, pt.x - 1, pt.y + 2, 3, ch, '#4d3015');
                px(ctx, pt.x, pt.y + 2, 1, ch, '#e0b65c');
            }
            for (let i = 0; i < total; i++) {
                const p1 = trackPts[i];
                const p2 = trackPts[(i + 1) % total];
                pixelLine(ctx, p1.x - 2, p1.y - 2, p2.x - 2, p2.y - 2, '#3d220e', 5);
            }
            for (let i = 0; i < total; i++) {
                const p1 = trackPts[i];
                const p2 = trackPts[(i + 1) % total];
                pixelLine(ctx, p1.x - 1, p1.y - 1, p2.x - 1, p2.y - 1, '#f2b824', 3);
                pixelLine(ctx, p1.x, p1.y - 1, p2.x, p2.y - 1, '#fff6b8', 1);
            }
            // 6. 5-Car Golden-Scarab Pharaoh Coaster Train!
            const head = (f * 3) % total;
            for (let car = 4; car >= 0; car--) {
                const pt = trackPts[(head - car + total) % total];
                shadedBox(ctx, pt.x - 5, pt.y - 7, 10, 7, car === 0 ? '#2498d4' : car % 2 === 0 ? '#d93b4b' : '#f5c542', '#ffffff', '#2b192e');
                px(ctx, pt.x - 3, pt.y - 5, 6, 2, '#1e1930');
                if (car === 0)
                    pixelGlow(ctx, pt.x + 4, pt.y - 4, '#ffffff', '#4ef0ff', 2);
            }
            frames.push(c);
        }
        return frames;
    };
    const horiz = makePyramid(false);
    const vert = makePyramid(true);
    buildings.set('pyramid_coaster', horiz);
    buildings.set('pyramid_coaster_r2', horiz.map(flipCanvasX));
    buildings.set('pyramid_coaster_r1', vert);
    buildings.set('pyramid_coaster_r3', vert.map(flipCanvasX));
}
