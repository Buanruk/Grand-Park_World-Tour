import { brickWall, createCanvas, ditherRect, drawGroundShadow, flipCanvasX, INK, pixelGlow, px, shadedBox, shadedSphere, stripedAwning, } from './PixelArt.js';
import { buildExtraWorldSprites } from './ExtraSprites.js';
import { buildAllFloorTiles, buildMegaSprites } from './MegaSprites.js';
import { buildAllRideSprites } from './RideSprites.js';
import { buildWorldRidesPack } from './WorldRidesPack.js';
import { isPathFloorType } from '../data/catalog.js';
import { CITY_MAP } from '../data/progression.js';
export const TILE_SIZE = 32;
export class SpriteAtlas {
    constructor() {
        this.grassTiles = [];
        this.cityGrassTiles = new Map();
        this.pathTiles = [];
        this.floorTiles = new Map();
        this.queueTiles = [];
        this.litterSprites = [];
        this.buildings = new Map();
        this.moods = new Map();
        this.previewCache = new Map();
        this.buildGrass();
        this.buildCityGrass();
        this.buildPaths();
        buildAllFloorTiles(this.floorTiles);
        this.buildQueues();
        this.buildLitter();
        this.buildEntrance();
        // 76 High-Craft World & Water Rides + 44 Decor
        buildAllRideSprites(this.buildings);
        buildExtraWorldSprites(this.buildings);
        buildWorldRidesPack(this.buildings);
        buildMegaSprites(this.buildings);
        // 7 Shaded World Shops
        this.buildShavedIce();
        this.buildPopcorn();
        this.buildUmbrellaShop();
        this.buildThaiTea();
        this.buildTakoyaki();
        this.buildGelato();
        this.buildBurger();
        // 11 Amenities & World Decor
        this.buildBench();
        this.buildTrash();
        this.buildLamp();
        this.buildTree();
        this.buildFlower();
        this.buildThaiSala();
        this.buildSakuraTree();
        this.buildTorii();
        this.buildFountain();
        this.buildCactus();
        this.buildSphinx();
        this.buildMoods();
    }
    getBuildingFrame(type, animTime, rotation = 0) {
        const rotKey = `${type}_r${rotation}`;
        const frames = this.buildings.get(rotKey) ?? this.buildings.get(type);
        if (!frames || frames.length === 0)
            return this.grassTiles[0];
        if (frames.length === 1)
            return frames[0];
        const fps = type === 'shinkansen' || type === 'mega_coaster' || type === 'boomerang_coaster'
            ? 10
            : type === 'coaster' || type === 'dragon_coaster' || type === 'pyramid_coaster'
                ? 8
                : type === 'ferris' || type === 'balloon' || type === 'duck_pond'
                    ? 5
                    : 6;
        const idx = Math.floor(Math.max(0, animTime) * fps) % frames.length;
        return frames[idx];
    }
    getPreviewDataUrl(type) {
        const cached = this.previewCache.get(type);
        if (cached)
            return cached;
        let src;
        if (type === 'path')
            src = this.pathTiles[15];
        else if (isPathFloorType(type))
            src = this.floorTiles.get(type)?.[15] ?? this.pathTiles[15];
        else if (type === 'queue')
            src = this.queueTiles[10];
        else
            src = this.buildings.get(type)?.[0];
        const url = src ? src.toDataURL() : '';
        this.previewCache.set(type, url);
        return url;
    }
    buildGrass() {
        // Classic RollerCoaster Tycoon checkered mown-lawn grass (even = sunlit, odd = rich emerald)
        for (let v = 0; v < 4; v++) {
            const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
            const isLight = v % 2 === 0;
            const base = isLight ? '#67b249' : '#569c3d';
            const hi = isLight ? '#7ac658' : '#65ad49';
            const sh = isLight ? '#55993b' : '#468431';
            px(ctx, 0, 0, TILE_SIZE, TILE_SIZE, base);
            // Subtle RCT mown-lawn tile bevel & texture
            px(ctx, 0, 0, TILE_SIZE, 1, hi);
            px(ctx, 0, 0, 1, TILE_SIZE, hi);
            px(ctx, 0, TILE_SIZE - 1, TILE_SIZE, 1, sh);
            px(ctx, TILE_SIZE - 1, 0, 1, TILE_SIZE, sh);
            ditherRect(ctx, 3, 4, 10, 6, isLight ? '#72bd52' : '#4e9137');
            ditherRect(ctx, 18, 18, 10, 8, sh);
            const tufts = [
                [5, 7],
                [20, 6],
                [24, 16],
                [8, 22],
                [19, 25],
            ];
            for (let i = 0; i < tufts.length; i++) {
                const tx = ((tufts[i][0] + v * 5) % 24) + 3;
                const ty = ((tufts[i][1] + v * 7) % 24) + 3;
                px(ctx, tx, ty + 1, 3, 1, sh);
                px(ctx, tx, ty, 1, 1, hi);
                px(ctx, tx + 2, ty - 1, 1, 2, isLight ? '#8bd968' : '#73bf54');
            }
            if (v === 2) {
                px(ctx, 11, 13, 3, 3, '#fff9db');
                px(ctx, 12, 14, 1, 1, '#f4b942');
            }
            else if (v === 3) {
                px(ctx, 21, 9, 3, 3, '#ffd6e8');
                px(ctx, 22, 10, 1, 1, '#ffe169');
            }
            this.grassTiles.push(c);
        }
    }
    buildCityGrass() {
        // Warm Stardew Valley-inspired meadow grass palettes tailored per World Tour City!
        for (const [cityId, city] of Object.entries(CITY_MAP)) {
            const tiles = [];
            for (let v = 0; v < 4; v++) {
                const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
                const isLight = v % 2 === 0;
                const base = isLight ? city.grassLight : city.grassDark;
                const hi = isLight ? city.grassHiLight : city.grassHiDark;
                const sh = isLight ? city.grassShLight : city.grassShDark;
                px(ctx, 0, 0, TILE_SIZE, TILE_SIZE, base);
                // Soft Stardew-style organic dithered patches (warmer & less harsh grid edge!)
                ditherRect(ctx, 2, 3, 12, 7, hi);
                ditherRect(ctx, 16, 17, 13, 9, sh);
                px(ctx, 0, 0, TILE_SIZE, 1, hi);
                px(ctx, 0, TILE_SIZE - 1, TILE_SIZE, 1, sh);
                const tufts = [[5, 7], [19, 6], [25, 16], [8, 22], [19, 25]];
                for (let i = 0; i < tufts.length; i++) {
                    const tx = ((tufts[i][0] + v * 5) % 24) + 3;
                    const ty = ((tufts[i][1] + v * 7) % 24) + 3;
                    px(ctx, tx, ty + 1, 3, 1, sh);
                    px(ctx, tx, ty, 1, 1, hi);
                    px(ctx, tx + 2, ty - 1, 1, 2, '#b3ed87');
                }
                if (v === 2) {
                    // Tiny clover / daisy
                    px(ctx, 11, 13, 3, 3, cityId === 'tokyo' ? '#ffd6e8' : '#fff9db');
                    px(ctx, 12, 14, 1, 1, '#f4b942');
                }
                else if (v === 3) {
                    px(ctx, 21, 9, 3, 3, cityId === 'dubai' ? '#ffe899' : '#ffd6e8');
                    px(ctx, 22, 10, 1, 1, '#ffe169');
                }
                tiles.push(c);
            }
            this.cityGrassTiles.set(cityId, tiles);
        }
    }
    buildPaths() {
        for (let mask = 0; mask < 16; mask++) {
            const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
            ctx.drawImage(this.grassTiles[0], 0, 0);
            const n = (mask & 1) !== 0;
            const e = (mask & 2) !== 0;
            const s = (mask & 4) !== 0;
            const w = (mask & 8) !== 0;
            const border = '#4a3a40';
            const curb = '#b89670';
            const fill = '#e6cfa8';
            px(ctx, 3, 3, 26, 26, border);
            if (n)
                px(ctx, 3, 0, 26, 6, border);
            if (s)
                px(ctx, 3, 26, 26, 6, border);
            if (w)
                px(ctx, 0, 3, 6, 26, border);
            if (e)
                px(ctx, 26, 3, 6, 26, border);
            px(ctx, 4, 4, 24, 24, curb);
            if (n)
                px(ctx, 4, 0, 24, 6, curb);
            if (s)
                px(ctx, 4, 26, 24, 6, curb);
            if (w)
                px(ctx, 0, 4, 6, 24, curb);
            if (e)
                px(ctx, 26, 4, 6, 24, curb);
            px(ctx, 6, 6, 20, 20, fill);
            if (n)
                px(ctx, 6, 0, 20, 8, fill);
            if (s)
                px(ctx, 6, 24, 20, 8, fill);
            if (w)
                px(ctx, 0, 6, 8, 20, fill);
            if (e)
                px(ctx, 24, 6, 8, 20, fill);
            // Beveled warm cobblestones with specular top edges & cool mortar shadows
            const stones = [
                [7, 7, 8, 6],
                [16, 7, 9, 6],
                [7, 14, 9, 6],
                [17, 14, 8, 6],
                [10, 21, 11, 5],
            ];
            for (const [sx, sy, sw, sh] of stones) {
                px(ctx, sx, sy, sw, sh, '#f2e0be');
                px(ctx, sx, sy, sw, 1, '#fff5de');
                px(ctx, sx, sy + sh - 1, sw, 1, '#b89872');
                px(ctx, sx + sw - 1, sy, 1, sh, '#c4a47e');
            }
            this.pathTiles.push(c);
        }
    }
    buildQueues() {
        for (let mask = 0; mask < 16; mask++) {
            const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
            ctx.drawImage(this.grassTiles[0], 0, 0);
            const n = (mask & 1) !== 0;
            const e = (mask & 2) !== 0;
            const s = (mask & 4) !== 0;
            const w = (mask & 8) !== 0;
            const border = '#242e47';
            const base = '#477db5';
            const stripe = '#6ba6db';
            px(ctx, 4, 4, 24, 24, border);
            if (n)
                px(ctx, 4, 0, 24, 6, border);
            if (s)
                px(ctx, 4, 26, 24, 6, border);
            if (w)
                px(ctx, 0, 4, 6, 24, border);
            if (e)
                px(ctx, 26, 4, 6, 24, border);
            px(ctx, 6, 6, 20, 20, base);
            if (n)
                px(ctx, 6, 0, 20, 8, base);
            if (s)
                px(ctx, 6, 24, 20, 8, base);
            if (w)
                px(ctx, 0, 6, 8, 20, base);
            if (e)
                px(ctx, 24, 6, 8, 20, base);
            px(ctx, 9, 9, 14, 3, stripe);
            px(ctx, 9, 19, 14, 3, stripe);
            ditherRect(ctx, 8, 13, 16, 5, '#3b6a9e');
            // Shaded red velvet ropes on unconnected borders
            const rope = '#d93848';
            const ropeHi = '#ff8590';
            const ropeLo = '#6e192c';
            if (!n) {
                px(ctx, 4, 4, 24, 3, rope);
                px(ctx, 5, 4, 22, 1, ropeHi);
                px(ctx, 5, 6, 22, 1, ropeLo);
            }
            if (!s) {
                px(ctx, 4, 25, 24, 3, rope);
                px(ctx, 5, 25, 22, 1, ropeHi);
                px(ctx, 5, 27, 22, 1, ropeLo);
            }
            if (!w) {
                px(ctx, 4, 4, 3, 24, rope);
                px(ctx, 4, 5, 1, 22, ropeHi);
                px(ctx, 6, 5, 1, 22, ropeLo);
            }
            if (!e) {
                px(ctx, 25, 4, 3, 24, rope);
                px(ctx, 25, 5, 1, 22, ropeHi);
                px(ctx, 27, 5, 1, 22, ropeLo);
            }
            // Gleaming brass stanchion posts with specular pixel
            const drawPost = (x, y) => {
                shadedBox(ctx, x, y, 4, 6, '#e6a825', '#fff7bd', '#7a4510');
            };
            drawPost(3, 2);
            drawPost(25, 2);
            drawPost(3, 23);
            drawPost(25, 23);
            this.queueTiles.push(c);
        }
    }
    buildLitter() {
        {
            const [c, ctx] = createCanvas(10, 10);
            px(ctx, 2, 4, 6, 5, INK);
            px(ctx, 3, 4, 4, 4, '#ffffff');
            px(ctx, 3, 5, 4, 2, '#ff5978');
            px(ctx, 5, 1, 1, 3, '#4ef0ff');
            this.litterSprites.push(c);
        }
        {
            const [c, ctx] = createCanvas(10, 10);
            px(ctx, 2, 4, 6, 4, INK);
            px(ctx, 3, 5, 4, 2, '#ffe082');
            px(ctx, 4, 4, 2, 2, '#ffffff');
            this.litterSprites.push(c);
        }
        {
            const [c, ctx] = createCanvas(10, 10);
            px(ctx, 2, 3, 6, 6, INK);
            px(ctx, 3, 4, 4, 4, '#e04252');
            px(ctx, 4, 4, 1, 4, '#fff6e0');
            px(ctx, 3, 3, 4, 1, '#ffe169');
            this.litterSprites.push(c);
        }
    }
    buildEntrance() {
        const w = TILE_SIZE * 3;
        const h = TILE_SIZE * 2 + 18;
        const [c, ctx] = createCanvas(w, h);
        drawGroundShadow(ctx, w / 2, h - 8, 44, 9);
        // Grand cobblestone entry carpet
        shadedBox(ctx, 30, 28, 36, h - 28, '#e6cfa8', '#fff5de', '#a68760', '#4a3a40');
        // Textured brick ticket gatehouses with illuminated glass windows
        for (const bx of [5, 65]) {
            brickWall(ctx, bx, 30, 26, 46, '#c95749', '#f08a7a', '#6e282d');
            shadedBox(ctx, bx - 2, 25, 30, 7, '#f2e0be', '#ffffff', '#94775c');
            // Illuminated ticket booth window
            shadedBox(ctx, bx + 5, 46, 16, 14, '#59c8eb', '#c7f7ff', '#25527a');
            px(ctx, bx + 7, 48, 3, 5, '#ffffff');
            pixelGlow(ctx, bx + 13, 44, '#fff7cc', '#ffe169', 1);
        }
        // World Tour Glowing Globe Finial!
        shadedSphere(ctx, w / 2, 9, 7, '#9ee8ff', '#3a99e0', '#1d4475');
        px(ctx, w / 2 - 3, 6, 4, 3, '#6ad47b');
        px(ctx, w / 2 + 1, 9, 3, 3, '#6ad47b');
        pixelGlow(ctx, w / 2 - 2, 6, '#ffffff', '#6ef5ff', 1);
        // Golden Arch Signboard
        shadedBox(ctx, 3, 14, w - 6, 17, '#e6a825', '#fff29c', '#7a4510');
        shadedBox(ctx, 7, 17, w - 14, 11, '#fff6df', '#ffffff', '#c7aa82', '#7a4510');
        const drawLetter = (ox, pattern) => {
            for (let r = 0; r < pattern.length; r++) {
                for (let col = 0; col < pattern[r].length; col++) {
                    if (pattern[r][col] === '#')
                        px(ctx, ox + col * 2, 18 + r * 2, 2, 2, '#b82c38');
                }
            }
        };
        drawLetter(18, ['# #', '# #', '###', '###', '# #']); // W
        drawLetter(28, ['###', '# #', '# #', '# #', '###']); // O
        drawLetter(38, ['## ', '# #', '## ', '# #', '# #']); // R
        drawLetter(48, ['#  ', '#  ', '#  ', '#  ', '###']); // L
        drawLetter(58, ['## ', '# #', '# #', '# #', '## ']); // D
        drawLetter(70, ['#', '#', '#', ' ', '#']); // !
        // Festive bunting flags + hanging glow bulbs
        const flagColors = ['#ff5978', '#ffe169', '#4ef0ff', '#7bf1a8'];
        for (let i = 0; i < 4; i++) {
            px(ctx, 35 + i * 7, 31, 5, 4, flagColors[i]);
            px(ctx, 36 + i * 7, 35, 3, 2, flagColors[i]);
            pixelGlow(ctx, 37 + i * 7, 31, '#ffffff', flagColors[i], 1);
        }
        this.buildings.set('entrance', [c]);
    }
    // ---- 7 SHADED WORLD SHOPS ----
    buildShavedIce() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 12);
        drawGroundShadow(ctx, 16, 38, 13, 4);
        shadedBox(ctx, 4, 20, 24, 20, '#ebe4d8', '#ffffff', '#8f8496');
        shadedBox(ctx, 6, 25, 20, 8, '#62c4eb', '#c7f5ff', '#265c87');
        px(ctx, 8, 26, 3, 3, '#ffffff');
        shadedBox(ctx, 4, 32, 24, 4, '#c98849', '#f5c284', '#6b3e1f');
        stripedAwning(ctx, 2, 13, 28, 7, '#3d99e0', '#8ce0ff', '#ffffff', '#b8c4d9', 4);
        // Shaved ice cup sign
        shadedBox(ctx, 11, 3, 10, 10, '#ffffff', '#ffffff', '#94a6bd');
        px(ctx, 12, 4, 8, 4, '#ff6b94');
        px(ctx, 13, 8, 6, 3, '#4ef0ff');
        this.buildings.set('shaved_ice', [c]);
        this.buildings.set('shaved_ice_r1', [flipCanvasX(c)]);
        this.buildings.set('shaved_ice_r3', [flipCanvasX(c)]);
    }
    buildPopcorn() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 12);
        drawGroundShadow(ctx, 16, 38, 13, 4);
        shadedBox(ctx, 4, 23, 24, 17, '#d93b4b', '#ff8590', '#6e192c');
        px(ctx, 8, 25, 3, 13, '#fff6df');
        px(ctx, 15, 25, 3, 13, '#fff6df');
        px(ctx, 22, 25, 3, 13, '#fff6df');
        // Glass popping dome with warm glowing popcorn!
        shadedBox(ctx, 6, 13, 20, 11, '#b5ebff', '#ffffff', '#4e8cb8');
        px(ctx, 8, 17, 16, 5, '#f5c542');
        px(ctx, 10, 15, 5, 3, '#fff9d6');
        px(ctx, 16, 16, 5, 3, '#fff9d6');
        stripedAwning(ctx, 2, 7, 28, 6, '#e04252', '#ff8590', '#fff6df', '#c7b8c9', 4);
        pixelGlow(ctx, 16, 4, '#ffffff', '#ffe169', 2);
        this.buildings.set('popcorn', [c]);
        this.buildings.set('popcorn_r1', [flipCanvasX(c)]);
        this.buildings.set('popcorn_r3', [flipCanvasX(c)]);
    }
    buildUmbrellaShop() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 12);
        drawGroundShadow(ctx, 16, 38, 13, 4);
        shadedBox(ctx, 4, 20, 24, 20, '#dbe9f5', '#ffffff', '#6d7f9c');
        // Colorful umbrella rack
        shadedBox(ctx, 6, 25, 5, 11, '#ff5978', '#ffadbd', '#7a1c30');
        shadedBox(ctx, 13, 25, 5, 11, '#f5c542', '#fff4ad', '#8f5d14');
        shadedBox(ctx, 20, 25, 5, 11, '#48b878', '#a3f5c4', '#1f5e3e');
        // Rainbow canopy
        const cols = ['#ff5978', '#ffe169', '#52b788', '#4aa8e0', '#9b6ef3', '#ff8c42'];
        px(ctx, 2, 13, 28, 7, INK);
        for (let i = 0; i < 6; i++) {
            px(ctx, 4 + i * 4, 14, 4, 5, cols[i]);
            px(ctx, 4 + i * 4, 14, 4, 1, '#ffffff');
        }
        shadedSphere(ctx, 16, 7, 5, '#9ee8ff', '#4aa8e0', '#234a78');
        px(ctx, 11, 8, 10, 4, '#dbe9f5');
        px(ctx, 15, 7, 2, 6, '#5c3c24');
        this.buildings.set('umbrella_shop', [c]);
        this.buildings.set('umbrella_shop_r1', [flipCanvasX(c)]);
        this.buildings.set('umbrella_shop_r3', [flipCanvasX(c)]);
    }
    buildThaiTea() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 12);
        drawGroundShadow(ctx, 16, 38, 13, 4);
        shadedBox(ctx, 4, 20, 24, 20, '#f7e6cc', '#ffffff', '#8f6c52');
        shadedBox(ctx, 6, 25, 20, 8, '#eb7b28', '#ffba75', '#823412');
        shadedBox(ctx, 4, 32, 24, 4, '#9c562b', '#d98f59', '#4d2612');
        stripedAwning(ctx, 2, 13, 28, 7, '#e66c22', '#ffad66', '#ffe38f', '#b88f46', 4);
        shadedBox(ctx, 12, 3, 8, 10, '#f0822b', '#ffbe7d', '#823412');
        px(ctx, 13, 4, 6, 2, '#ffffff');
        px(ctx, 16, 1, 1, 3, '#52b788');
        this.buildings.set('thai_tea', [c]);
        this.buildings.set('thai_tea_r1', [flipCanvasX(c)]);
        this.buildings.set('thai_tea_r3', [flipCanvasX(c)]);
    }
    buildTakoyaki() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 12);
        drawGroundShadow(ctx, 16, 38, 13, 4);
        shadedBox(ctx, 4, 20, 24, 20, '#c78c54', '#f2be85', '#633c1e');
        shadedBox(ctx, 6, 25, 20, 7, '#2d2836', '#4d465c', '#17141f');
        px(ctx, 9, 27, 3, 3, '#f59f42');
        px(ctx, 14, 27, 3, 3, '#f59f42');
        px(ctx, 19, 27, 3, 3, '#f59f42');
        // Shaded tiled Japanese roof + glowing red chochin lanterns!
        shadedBox(ctx, 2, 11, 28, 8, '#3b4a63', '#687e9e', '#1c2333');
        pixelGlow(ctx, 7, 21, '#fff2b2', '#ff4d5a', 2);
        pixelGlow(ctx, 24, 21, '#fff2b2', '#ff4d5a', 2);
        shadedSphere(ctx, 16, 7, 4, '#ff949e', '#e04252', '#6e192c');
        this.buildings.set('takoyaki', [c]);
        this.buildings.set('takoyaki_r1', [flipCanvasX(c)]);
        this.buildings.set('takoyaki_r3', [flipCanvasX(c)]);
    }
    buildGelato() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 12);
        drawGroundShadow(ctx, 16, 38, 13, 4);
        shadedBox(ctx, 4, 20, 24, 20, '#f7edf5', '#ffffff', '#947e96');
        shadedBox(ctx, 6, 25, 20, 8, '#a6f0df', '#e3fff8', '#428c7d');
        stripedAwning(ctx, 2, 13, 28, 7, '#ff7da8', '#ffc2d6', '#69d9b2', '#35826a', 5);
        px(ctx, 14, 7, 4, 6, '#e0a660');
        shadedSphere(ctx, 14, 6, 3, '#ffd4e6', '#ff7da8', '#9c365c');
        shadedSphere(ctx, 18, 6, 3, '#d9fff2', '#5ce0b5', '#277a63');
        this.buildings.set('gelato', [c]);
        this.buildings.set('gelato_r1', [flipCanvasX(c)]);
        this.buildings.set('gelato_r3', [flipCanvasX(c)]);
    }
    buildBurger() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 12);
        drawGroundShadow(ctx, 16, 38, 13, 4);
        shadedBox(ctx, 4, 20, 24, 20, '#d93b4b', '#ff8590', '#6e192c');
        shadedBox(ctx, 6, 25, 20, 8, '#ffe69e', '#ffffff', '#b38332');
        shadedBox(ctx, 3, 13, 26, 6, '#f5c542', '#fff4ad', '#946214');
        // Giant shaded pixel burger sign!
        shadedBox(ctx, 9, 4, 14, 4, '#e6983b', '#ffcf80', '#7a4514');
        px(ctx, 8, 8, 16, 2, '#52c778');
        px(ctx, 8, 10, 16, 2, '#5c2b19');
        px(ctx, 9, 12, 14, 2, '#e6983b');
        this.buildings.set('burger', [c]);
        this.buildings.set('burger_r1', [flipCanvasX(c)]);
        this.buildings.set('burger_r3', [flipCanvasX(c)]);
    }
    // ---- 11 AMENITIES & WORLD DECOR ----
    buildBench() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
        drawGroundShadow(ctx, 16, 26, 12, 3);
        px(ctx, 6, 18, 3, 9, '#2b3040');
        px(ctx, 23, 18, 3, 9, '#2b3040');
        shadedBox(ctx, 5, 11, 22, 7, '#bd7e42', '#f0b97a', '#633a1d');
        shadedBox(ctx, 4, 18, 24, 6, '#d99859', '#ffd19c', '#754624');
        this.buildings.set('bench', [c]);
        const [cv, ctxV] = createCanvas(TILE_SIZE, TILE_SIZE);
        drawGroundShadow(ctxV, 16, 26, 7, 3);
        shadedBox(ctxV, 10, 5, 6, 22, '#bd7e42', '#f0b97a', '#633a1d');
        shadedBox(ctxV, 15, 5, 7, 22, '#d99859', '#ffd19c', '#754624');
        this.buildings.set('bench_r1', [cv]);
        this.buildings.set('bench_r3', [flipCanvasX(cv)]);
    }
    buildTrash() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
        drawGroundShadow(ctx, 16, 27, 8, 3);
        shadedBox(ctx, 10, 13, 12, 15, '#3aa392', '#82e8d6', '#1c4f4d');
        shadedBox(ctx, 8, 9, 16, 5, '#4ebda9', '#a6fff0', '#235e5a');
        px(ctx, 13, 7, 6, 2, INK);
        this.buildings.set('trash', [c]);
    }
    buildLamp() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 14);
        drawGroundShadow(ctx, 16, 40, 7, 3);
        shadedBox(ctx, 12, 35, 8, 6, '#3b4459', '#6e7c99', '#1c202e');
        px(ctx, 15, 14, 3, 22, '#282f40');
        px(ctx, 15, 14, 1, 22, '#62718f');
        // Glowing Victorian warm lantern!
        shadedBox(ctx, 11, 5, 10, 10, '#ffe885', '#ffffff', '#b87d1a');
        pixelGlow(ctx, 16, 10, '#ffffff', '#ffe169', 3);
        px(ctx, 10, 4, 12, 2, INK);
        px(ctx, 14, 2, 4, 2, '#f5c542');
        this.buildings.set('lamp', [c]);
    }
    buildTree() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 14);
        drawGroundShadow(ctx, 16, 40, 11, 4);
        shadedBox(ctx, 13, 28, 6, 13, '#8c5a38', '#bd8659', '#422418');
        shadedSphere(ctx, 16, 20, 11, '#7ce06c', '#459e50', '#1f5438');
        shadedSphere(ctx, 12, 16, 7, '#99f084', '#58b85c', '#296b42', '#296b42');
        shadedSphere(ctx, 20, 18, 6, '#7ce06c', '#3d8f4b', '#1e4d34', '#1e4d34');
        px(ctx, 11, 18, 2, 2, '#ff6b6b');
        px(ctx, 20, 15, 2, 2, '#ff6b6b');
        this.buildings.set('tree', [c]);
    }
    buildFlower() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE);
        shadedBox(ctx, 3, 10, 26, 18, '#7a5236', '#b88356', '#3d2418');
        px(ctx, 5, 12, 22, 14, '#4b9448');
        ditherRect(ctx, 5, 12, 22, 14, '#3c7a3e');
        const flowers = [
            [8, 15, '#ff6b9d'],
            [14, 14, '#ffe169'],
            [21, 15, '#ff8c42'],
            [10, 21, '#ffe169'],
            [17, 20, '#ff6b9d'],
            [23, 21, '#6ef5ff'],
        ];
        for (const [fx, fy, col] of flowers) {
            px(ctx, fx - 1, fy, 3, 3, col);
            px(ctx, fx, fy - 1, 1, 5, col);
            px(ctx, fx, fy, 1, 1, '#ffffff');
        }
        this.buildings.set('flower', [c]);
    }
    buildThaiSala() {
        const [c, ctx] = createCanvas(TILE_SIZE * 2, TILE_SIZE + 20);
        drawGroundShadow(ctx, 32, 44, 28, 6);
        shadedBox(ctx, 6, 37, 52, 9, '#9c5a30', '#d9935b', '#4d2614');
        shadedBox(ctx, 10, 22, 4, 16, '#874823', '#bd7646', '#3d1c0e');
        shadedBox(ctx, 50, 22, 4, 16, '#874823', '#bd7646', '#3d1c0e');
        shadedBox(ctx, 18, 31, 28, 6, '#d99859', '#ffd19c', '#6b3e1f');
        for (let r = 0; r < 15; r++) {
            const hw = Math.floor(9 + r * 1.65);
            const y = 8 + r;
            px(ctx, 32 - hw - 1, y, 1, 1, INK);
            px(ctx, 32 + hw + 1, y, 1, 1, INK);
            for (let dx = -hw; dx <= hw; dx++) {
                const col = Math.abs(dx) >= hw - 2 ? '#f5c542' : dx < 0 ? '#d9424b' : '#8f2434';
                px(ctx, 32 + dx, y, 1, 1, col);
            }
        }
        px(ctx, 31, 2, 2, 7, '#fff29c');
        pixelGlow(ctx, 32, 25, '#ffffff', '#ffe169', 1);
        this.buildings.set('thai_sala', [c]);
        const [cv, ctxV] = createCanvas(TILE_SIZE, TILE_SIZE * 2 + 12);
        drawGroundShadow(ctxV, 16, 68, 13, 5);
        shadedBox(ctxV, 4, 24, 24, 44, '#9c5a30', '#d9935b', '#4d2614');
        shadedBox(ctxV, 2, 10, 28, 46, '#c83e3b', '#ff7d85', '#751c29');
        px(ctxV, 15, 4, 2, 56, '#f5c542');
        this.buildings.set('thai_sala_r1', [cv]);
        this.buildings.set('thai_sala_r3', [cv]);
    }
    buildSakuraTree() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 14);
        drawGroundShadow(ctx, 16, 40, 11, 4);
        shadedBox(ctx, 13, 28, 6, 13, '#6e453b', '#9e6c5c', '#361d1c');
        shadedSphere(ctx, 16, 20, 11, '#ffd9e8', '#f28eb2', '#943c67');
        shadedSphere(ctx, 12, 16, 7, '#ffe8f2', '#ffa6c7', '#b8547f', '#b8547f');
        shadedSphere(ctx, 20, 18, 6, '#ffd9e8', '#e87ca4', '#87335c', '#87335c');
        px(ctx, 5, 40, 2, 1, '#ffb3cf');
        px(ctx, 24, 39, 2, 1, '#ffd6e6');
        this.buildings.set('sakura_tree', [c]);
    }
    buildTorii() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 14);
        drawGroundShadow(ctx, 16, 40, 12, 4);
        shadedBox(ctx, 6, 34, 6, 6, '#464a59', '#777e94', '#1f222e');
        shadedBox(ctx, 20, 34, 6, 6, '#464a59', '#777e94', '#1f222e');
        shadedBox(ctx, 7, 13, 4, 22, '#e04238', '#ff877d', '#751c24');
        shadedBox(ctx, 21, 13, 4, 22, '#e04238', '#ff877d', '#751c24');
        shadedBox(ctx, 4, 16, 24, 4, '#e04238', '#ff877d', '#751c24');
        shadedBox(ctx, 2, 9, 28, 5, '#e04238', '#ff877d', '#751c24');
        shadedBox(ctx, 1, 6, 30, 4, '#2b2838', '#524d66', '#14121c');
        shadedBox(ctx, 13, 12, 6, 7, '#242030', '#4a435e', '#14121c');
        pixelGlow(ctx, 16, 15, '#fff7bd', '#f5c542', 1);
        this.buildings.set('torii', [c]);
        this.buildings.set('torii_r1', [flipCanvasX(c)]);
        this.buildings.set('torii_r3', [flipCanvasX(c)]);
    }
    buildFountain() {
        const w = TILE_SIZE * 2;
        const h = TILE_SIZE * 2 + 10;
        const frames = [];
        for (let f = 0; f < 3; f++) {
            const [c, ctx] = createCanvas(w, h);
            const cx = w / 2;
            const cy = 44;
            drawGroundShadow(ctx, cx, cy + 16, 26, 8);
            shadedSphere(ctx, cx, cy, 24, '#ffffff', '#d9d4de', '#787085');
            shadedSphere(ctx, cx, cy, 20, '#85e4ff', '#3a99e0', '#1d4d82', '#265c87');
            shadedSphere(ctx, cx, cy, 12 + (f % 2) * 2, '#c2f5ff', '#62c4eb', '#3a99e0', '#62c4eb');
            shadedBox(ctx, cx - 6, 20, 12, 24, '#e8e4ee', '#ffffff', '#827b91');
            shadedBox(ctx, cx - 10, 26, 20, 5, '#dedae6', '#ffffff', '#756e85');
            // Sparkling animated water jets
            px(ctx, cx - 2, 8 + (f % 2), 4, 13, '#85e4ff');
            px(ctx, cx - 1, 8 + (f % 2), 2, 12, '#ffffff');
            pixelGlow(ctx, cx - 11, 22 + f * 2, '#ffffff', '#6ef5ff', 1);
            pixelGlow(ctx, cx + 10, 22 + ((f + 1) % 3) * 2, '#ffffff', '#6ef5ff', 1);
            frames.push(c);
        }
        this.buildings.set('fountain', frames);
    }
    buildCactus() {
        const [c, ctx] = createCanvas(TILE_SIZE, TILE_SIZE + 10);
        drawGroundShadow(ctx, 16, 35, 9, 3);
        shadedSphere(ctx, 16, 33, 8, '#fae29e', '#deb868', '#9c7538', '#9c7538');
        shadedBox(ctx, 13, 10, 6, 23, '#4aa35a', '#8ae889', '#1e5434');
        shadedBox(ctx, 7, 17, 6, 5, '#4aa35a', '#8ae889', '#1e5434');
        shadedBox(ctx, 7, 12, 4, 8, '#4aa35a', '#8ae889', '#1e5434');
        shadedBox(ctx, 19, 20, 6, 5, '#4aa35a', '#8ae889', '#1e5434');
        shadedBox(ctx, 21, 14, 4, 9, '#4aa35a', '#8ae889', '#1e5434');
        pixelGlow(ctx, 16, 9, '#fff9db', '#ffe169', 1);
        this.buildings.set('cactus', [c]);
    }
    buildSphinx() {
        const [c, ctx] = createCanvas(TILE_SIZE * 2, TILE_SIZE + 16);
        drawGroundShadow(ctx, 32, 40, 28, 6);
        shadedBox(ctx, 6, 35, 52, 8, '#d4a34c', '#fae29e', '#6e491c');
        shadedBox(ctx, 10, 21, 32, 15, '#e8bc66', '#ffe49e', '#825722');
        shadedBox(ctx, 40, 30, 16, 6, '#f2cc7c', '#fff0b8', '#8f6024');
        // Royal Nemes Headdress (Blue + Gold)
        shadedBox(ctx, 34, 6, 17, 18, '#2b64b8', '#68a8ff', '#172e5c');
        px(ctx, 35, 9, 15, 2, '#f5c542');
        px(ctx, 35, 13, 15, 2, '#f5c542');
        px(ctx, 35, 17, 15, 2, '#f5c542');
        shadedBox(ctx, 38, 10, 10, 11, '#f2cc7c', '#fff0b8', '#8f6024');
        px(ctx, 41, 13, 2, 2, INK);
        px(ctx, 45, 13, 2, 2, INK);
        pixelGlow(ctx, 43, 8, '#ffffff', '#4ef0ff', 1);
        this.buildings.set('sphinx', [c]);
        this.buildings.set('sphinx_r2', [flipCanvasX(c)]);
        const [cv, ctxV] = createCanvas(TILE_SIZE, TILE_SIZE * 2 + 8);
        drawGroundShadow(ctxV, 16, 64, 12, 4);
        shadedBox(ctxV, 5, 14, 22, 48, '#e8bc66', '#ffe49e', '#825722');
        shadedBox(ctxV, 7, 10, 18, 16, '#2b64b8', '#68a8ff', '#172e5c');
        px(ctxV, 8, 14, 16, 2, '#f5c542');
        shadedBox(ctxV, 10, 14, 12, 10, '#f2cc7c', '#fff0b8', '#8f6024');
        this.buildings.set('sphinx_r1', [cv]);
        this.buildings.set('sphinx_r3', [cv]);
    }
    buildMoods() {
        const makeBubble = (drawIcon) => {
            const [c, ctx] = createCanvas(16, 16);
            shadedBox(ctx, 1, 1, 14, 12, '#fffdf5', '#ffffff', '#c7b8c9');
            px(ctx, 6, 13, 4, 2, INK);
            px(ctx, 7, 12, 2, 2, '#fffdf5');
            drawIcon(ctx);
            return c;
        };
        this.moods.set('happy', makeBubble((ctx) => {
            px(ctx, 5, 4, 2, 2, '#ff5978');
            px(ctx, 9, 4, 2, 2, '#ff5978');
            px(ctx, 4, 5, 8, 3, '#ff5978');
            px(ctx, 5, 8, 6, 1, '#ff5978');
            px(ctx, 6, 9, 4, 1, '#ff5978');
            px(ctx, 7, 10, 2, 1, '#ff5978');
        }));
        this.moods.set('hungry', makeBubble((ctx) => {
            px(ctx, 5, 4, 6, 2, '#e89b3c');
            px(ctx, 4, 6, 8, 1, '#58c47e');
            px(ctx, 4, 7, 8, 2, '#7d4427');
            px(ctx, 5, 9, 6, 2, '#e89b3c');
        }));
        this.moods.set('bored', makeBubble((ctx) => {
            px(ctx, 4, 6, 2, 2, '#6c757d');
            px(ctx, 7, 6, 2, 2, '#6c757d');
            px(ctx, 10, 6, 2, 2, '#6c757d');
        }));
        this.moods.set('tired', makeBubble((ctx) => {
            px(ctx, 4, 4, 4, 1, '#4a7de0');
            px(ctx, 6, 5, 1, 1, '#4a7de0');
            px(ctx, 5, 6, 1, 1, '#4a7de0');
            px(ctx, 4, 7, 4, 1, '#4a7de0');
            px(ctx, 9, 6, 3, 1, '#4a7de0');
            px(ctx, 10, 7, 1, 1, '#4a7de0');
            px(ctx, 9, 8, 3, 1, '#4a7de0');
        }));
        this.moods.set('dirty', makeBubble((ctx) => {
            px(ctx, 4, 4, 2, 6, '#4d9e3f');
            px(ctx, 7, 3, 2, 7, '#64bd51');
            px(ctx, 10, 4, 2, 6, '#4d9e3f');
            px(ctx, 5, 10, 6, 1, '#3b5c26');
        }));
        this.moods.set('expensive', makeBubble((ctx) => {
            px(ctx, 6, 3, 4, 1, '#d93848');
            px(ctx, 5, 4, 2, 3, '#d93848');
            px(ctx, 6, 6, 4, 1, '#d93848');
            px(ctx, 9, 7, 2, 2, '#d93848');
            px(ctx, 6, 9, 4, 1, '#d93848');
            px(ctx, 7, 2, 2, 9, '#d93848');
        }));
        this.moods.set('rain', makeBubble((ctx) => {
            px(ctx, 4, 4, 8, 3, '#6c8aa8');
            px(ctx, 5, 3, 6, 1, '#8eb0d1');
            px(ctx, 5, 8, 1, 2, '#3b8ee0');
            px(ctx, 8, 9, 1, 2, '#3b8ee0');
            px(ctx, 10, 8, 1, 2, '#3b8ee0');
        }));
        this.moods.set('vip', makeBubble((ctx) => {
            px(ctx, 7, 3, 2, 8, '#f5b82e');
            px(ctx, 4, 6, 8, 2, '#f5b82e');
            px(ctx, 5, 4, 6, 6, '#ffe169');
            px(ctx, 7, 6, 2, 2, '#ffffff');
        }));
    }
}
