import { CATALOG, getRotatedSize, isPathFloorType, LAND_PLOT_LIST, STAFF_CATALOG } from '../data/catalog.js';
import { CITY_MAP } from '../data/progression.js';
import { TILE_SIZE } from './Sprites.js';
export class ParkRenderer {
    constructor(canvas, atlas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;
        this.nightCanvas = document.createElement('canvas');
        this.nightCtx = this.nightCanvas.getContext('2d');
        this.atlas = atlas;
    }
    render(sim, camera, dpr, hoverTile, tool, selectedBuildingId, activePatrolStaffId, walkAvatar) {
        const ctx = this.ctx;
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        const scale = camera.zoom * dpr;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.imageSmoothingEnabled = false;
        const cityCfg = CITY_MAP[sim.currentCity];
        // Deep Stardew Valley Ocean backdrop filling entire viewport!
        ctx.fillStyle = '#1b5f8f';
        ctx.fillRect(0, 0, cw, ch);
        ctx.save();
        const offsetX = Math.round(cw / 2 - camera.x * scale);
        const offsetY = Math.round(ch / 2 - camera.y * scale);
        ctx.translate(offsetX, offsetY);
        ctx.scale(scale, scale);
        ctx.imageSmoothingEnabled = false;
        const mapW = sim.grid.width * TILE_SIZE;
        const mapH = sim.grid.height * TILE_SIZE;
        // 0. Stardew Valley-style Living Ocean, Rolling Surf Foam & Golden Sandy Beach Island!
        this.drawStardewBeachAndOcean(mapW, mapH, sim.simTime, cityCfg.borderOuter);
        // 1. Ground grass tiles (Stardew Valley warm checkered meadow per World Tour City!)
        const gTiles = this.atlas.cityGrassTiles.get(sim.currentCity) ?? this.atlas.grassTiles;
        for (let y = 0; y < sim.grid.height; y++) {
            for (let x = 0; x < sim.grid.width; x++) {
                const isLight = ((x + y) & 1) === 0;
                const hasFlower = ((x * 7 + y * 13) % 7) === 0;
                const variant = isLight ? (hasFlower ? 2 : 0) : (hasFlower ? 3 : 1);
                ctx.drawImage(gTiles[variant], x * TILE_SIZE, y * TILE_SIZE);
            }
        }
        // 1.5 Locked Land Expansion Plots (shaded with wooden fence + purchase label)
        for (const plot of LAND_PLOT_LIST) {
            if (sim.grid.unlockedPlots.has(plot.id))
                continue;
            const px0 = plot.x * TILE_SIZE;
            const py0 = plot.y * TILE_SIZE;
            const pw = plot.width * TILE_SIZE;
            const ph = plot.height * TILE_SIZE;
            ctx.fillStyle = 'rgba(26, 48, 30, 0.44)';
            ctx.fillRect(px0, py0, pw, ph);
            ctx.strokeStyle = '#d9b578';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.strokeRect(px0 + 2, py0 + 2, pw - 4, ph - 4);
            ctx.setLineDash([]);
            // Clickable land badge centered in locked plot
            const cx = Math.round(px0 + pw / 2);
            const cy = Math.round(py0 + ph / 2);
            ctx.fillStyle = 'rgba(42, 26, 18, 0.85)';
            ctx.fillRect(cx - 58, cy - 17, 116, 34);
            ctx.strokeStyle = '#f5c542';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(cx - 57, cy - 16, 114, 32);
            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffe169';
            ctx.font = 'bold 9px "IBM Plex Sans Thai", sans-serif';
            ctx.fillText(`🔒 ${plot.name.split(' ')[0]}`, cx, cy - 3);
            ctx.fillStyle = '#fff6df';
            ctx.fillText(`ขยาย ฿${plot.cost.toLocaleString()}`, cx, cy + 10);
        }
        // Grid lines when editing / painting patrol
        if (tool.kind !== 'select') {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = 0; x <= sim.grid.width; x++) {
                ctx.moveTo(x * TILE_SIZE + 0.5, 0);
                ctx.lineTo(x * TILE_SIZE + 0.5, mapH);
            }
            for (let y = 0; y <= sim.grid.height; y++) {
                ctx.moveTo(0, y * TILE_SIZE + 0.5);
                ctx.lineTo(mapW, y * TILE_SIZE + 0.5);
            }
            ctx.stroke();
        }
        // 2. Paths (all 9 floor styles!) & Queue Lines
        for (const b of sim.grid.buildings.values()) {
            if (b.type === 'path') {
                const mask = sim.grid.getPathMask(b.x, b.y);
                ctx.drawImage(this.atlas.pathTiles[mask], b.x * TILE_SIZE, b.y * TILE_SIZE);
            }
            else if (isPathFloorType(b.type)) {
                const mask = sim.grid.getPathMask(b.x, b.y);
                const set = this.atlas.floorTiles.get(b.type) ?? this.atlas.pathTiles;
                ctx.drawImage(set[mask], b.x * TILE_SIZE, b.y * TILE_SIZE);
            }
            else if (b.type === 'queue') {
                const mask = sim.grid.getQueueMask(b.x, b.y);
                ctx.drawImage(this.atlas.queueTiles[mask], b.x * TILE_SIZE, b.y * TILE_SIZE);
            }
        }
        // 2.5 Patrol Zone Overlay
        const patrolId = tool.kind === 'patrol' ? tool.staffId : activePatrolStaffId;
        if (patrolId) {
            const staff = sim.staff.find((s) => s.id === patrolId);
            if (staff) {
                const color = STAFF_CATALOG[staff.type].color;
                ctx.save();
                for (const key of staff.patrolZone) {
                    const pt = sim.grid.keyToPoint(key);
                    ctx.fillStyle = color;
                    ctx.globalAlpha = 0.32;
                    ctx.fillRect(pt.x * TILE_SIZE, pt.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
                    ctx.globalAlpha = 0.85;
                    ctx.strokeStyle = '#fff9db';
                    ctx.lineWidth = 1.5;
                    ctx.strokeRect(pt.x * TILE_SIZE + 1, pt.y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
                }
                ctx.restore();
            }
        }
        // 2.7 Litter items
        for (const l of sim.litter) {
            const spr = this.atlas.litterSprites[l.variant] ?? this.atlas.litterSprites[0];
            const lx = Math.round((l.x + 0.5 + l.offsetX) * TILE_SIZE - spr.width / 2);
            const ly = Math.round((l.y + 0.5 + l.offsetY) * TILE_SIZE - spr.height / 2);
            ctx.drawImage(spr, lx, ly);
        }
        const items = [];
        for (const b of sim.grid.buildings.values()) {
            if (isPathFloorType(b.type) || b.type === 'queue')
                continue;
            items.push({ kind: 'building', sortY: (b.y + b.height) * TILE_SIZE, b });
        }
        if (walkAvatar?.active && !walkAvatar.ridingBuildingId) {
            items.push({ kind: 'avatar', sortY: walkAvatar.y * TILE_SIZE, a: walkAvatar });
        }
        for (const g of sim.guests) {
            if (g.state === 'using_building')
                continue;
            items.push({ kind: 'guest', sortY: g.y * TILE_SIZE, g });
        }
        for (const s of sim.staff) {
            items.push({ kind: 'staff', sortY: s.y * TILE_SIZE, s });
        }
        for (const p of sim.paradeUnits) {
            items.push({ kind: 'parade', sortY: p.y * TILE_SIZE, p });
        }
        items.sort((a, b) => a.sortY - b.sortY);
        for (const item of items) {
            if (item.kind === 'building') {
                this.drawBuilding(sim, item.b, selectedBuildingId, tool);
            }
            else if (item.kind === 'guest') {
                this.drawGuest(item.g, sim.weather === 'rainy', sim.simTime);
            }
            else if (item.kind === 'staff') {
                this.drawStaff(item.s, sim.simTime, patrolId === item.s.id);
            }
            else if (item.kind === 'parade') {
                this.drawParadeUnit(item.p, sim.simTime);
            }
            else {
                this.drawWalkAvatar(item.a, sim.simTime);
            }
        }
        // 4. Hover Preview
        if (hoverTile && sim.grid.inBounds(hoverTile.x, hoverTile.y)) {
            this.drawHoverPreview(sim, hoverTile, tool);
        }
        // 5. Day/Sunset/Night Lighting + Glowing Night Lamps & Neon Rides!
        this.drawDayNightAndLights(sim, mapW, mapH);
        // 6. Guest Mood Bubbles (always crisp & readable above night tint)
        for (const g of sim.guests) {
            if (g.state === 'using_building' || !g.mood)
                continue;
            const bubble = this.atlas.moods.get(g.mood);
            if (!bubble)
                continue;
            const gx = Math.round(g.x * TILE_SIZE);
            const gy = Math.round(g.y * TILE_SIZE);
            const bob = Math.round(Math.sin(sim.simTime * 6 + g.walkPhase) * 1.5);
            const yOff = sim.weather === 'rainy' && g.hasUmbrella ? 44 : 37;
            ctx.drawImage(bubble, gx - 8, gy - yOff + bob);
        }
        // 7. Celebratory Pixel Fireworks
        for (const p of sim.fireworks) {
            const alpha = Math.max(0, 1 - p.life / p.maxLife);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x * TILE_SIZE), Math.round(p.y * TILE_SIZE), p.size, p.size);
            ctx.restore();
        }
        // 8. Floating Economy & Status Texts
        ctx.textAlign = 'center';
        ctx.font = 'bold 10px "IBM Plex Sans Thai", "Silkscreen", monospace';
        for (const ft of sim.floatingTexts) {
            const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
            const fx = Math.round(ft.x * TILE_SIZE);
            const fy = Math.round(ft.y * TILE_SIZE);
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#241914';
            ctx.fillText(ft.text, fx + 1, fy + 1);
            ctx.fillStyle = ft.color;
            ctx.fillText(ft.text, fx, fy);
            ctx.restore();
        }
        ctx.restore();
        // 9. Screen-Space Pixel Rain & Seasonal Ambient Particles!
        if (sim.weather === 'rainy') {
            this.drawRainOverlay(cw, ch, dpr, sim.simTime);
        }
        if (sim.season !== 'normal') {
            this.drawSeasonOverlay(cw, ch, dpr, sim.season, sim.simTime);
        }
    }
    drawSeasonOverlay(cw, ch, dpr, season, simTime) {
        const ctx = this.ctx;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        const count = 34;
        const sz = Math.max(2, Math.round(3 * dpr));
        for (let i = 0; i < count; i++) {
            const driftX = season === 'sakura' ? 35 : season === 'halloween' ? -18 : 12;
            const driftY = season === 'halloween' ? -26 : 44;
            const sway = Math.sin(simTime * 2 + i * 1.7) * 18 * dpr;
            const px0 = (((i * 251 + simTime * driftX * dpr + sway) % cw) + cw) % cw;
            const py0 = (((i * 173 + simTime * driftY * dpr) % ch) + ch) % ch;
            if (season === 'sakura') {
                ctx.fillStyle = i % 2 === 0 ? '#ffb3cf' : '#ffe0ec';
            }
            else if (season === 'songkran') {
                ctx.fillStyle = i % 2 === 0 ? '#6ef5ff' : '#ffffff';
            }
            else {
                ctx.fillStyle = i % 2 === 0 ? '#ff9f43' : '#b87dff';
            }
            ctx.fillRect(Math.round(px0), Math.round(py0), sz, sz);
        }
        ctx.restore();
    }
    drawParadeUnit(p, simTime) {
        const ctx = this.ctx;
        const x = Math.round(p.x * TILE_SIZE);
        const y = Math.round(p.y * TILE_SIZE);
        const bob = Math.round(Math.abs(Math.sin(simTime * 10 + p.walkPhase)) * 2.5);
        ctx.fillStyle = 'rgba(20, 18, 34, 0.35)';
        ctx.fillRect(x - 10, y - 2, 20, 4);
        const by = y - bob;
        // Festive Parade Float Cart
        ctx.fillStyle = '#191624';
        ctx.fillRect(x - 10, by - 12, 20, 11);
        ctx.fillStyle = p.color;
        ctx.fillRect(x - 9, by - 11, 18, 9);
        ctx.fillStyle = '#ffe169';
        ctx.fillRect(x - 8, by - 6, 16, 2);
        // Floating parade balloon above cart!
        const bx = x + Math.round(Math.sin(simTime * 5 + p.variant) * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, by - 22, 1, 10);
        ctx.fillStyle = '#191624';
        ctx.fillRect(bx - 4, by - 29, 9, 8);
        ctx.fillStyle = p.variant === 0 ? '#ff5983' : p.variant === 1 ? '#ffe169' : '#4ef0ff';
        ctx.fillRect(bx - 3, by - 28, 7, 6);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - 2, by - 27, 2, 2);
    }
    renderMinimap(miniCanvas, sim, camera) {
        const mctx = miniCanvas.getContext('2d');
        if (!mctx)
            return;
        mctx.imageSmoothingEnabled = false;
        const mw = miniCanvas.width;
        const mh = miniCanvas.height;
        const tw = mw / sim.grid.width;
        const th = mh / sim.grid.height;
        // Grass base
        mctx.fillStyle = '#5da858';
        mctx.fillRect(0, 0, mw, mh);
        // Shade locked land plots
        mctx.fillStyle = 'rgba(20, 36, 24, 0.55)';
        for (const plot of LAND_PLOT_LIST) {
            if (!sim.grid.unlockedPlots.has(plot.id)) {
                mctx.fillRect(plot.x * tw, plot.y * th, plot.width * tw, plot.height * th);
            }
        }
        // Buildings
        for (const b of sim.grid.buildings.values()) {
            const cat = CATALOG[b.type].category;
            if (isPathFloorType(b.type))
                mctx.fillStyle = b.type === 'path_aqua' ? '#52c8e8' : b.type === 'path_neon' ? '#ff5983' : b.type === 'path_gold' ? '#f5c542' : '#ebd8b3';
            else if (b.type === 'queue')
                mctx.fillStyle = '#4aa8e0';
            else if (b.type === 'entrance')
                mctx.fillStyle = '#ffe169';
            else if (b.broken)
                mctx.fillStyle = Math.floor(sim.simTime * 4) % 2 === 0 ? '#ff3b3b' : '#ffffff';
            else if (cat === 'ride')
                mctx.fillStyle = '#e45750';
            else if (cat === 'shop')
                mctx.fillStyle = '#5ce1e6';
            else
                mctx.fillStyle = '#387a42';
            mctx.fillRect(Math.floor(b.x * tw), Math.floor(b.y * th), Math.ceil(b.width * tw), Math.ceil(b.height * th));
        }
        // Litter dots
        mctx.fillStyle = '#5c3c24';
        for (const l of sim.litter) {
            mctx.fillRect(Math.floor(l.x * tw), Math.floor(l.y * th), 2, 2);
        }
        // VIP blinking gold dot
        for (const g of sim.guests) {
            if (g.isVip) {
                mctx.fillStyle = Math.floor(sim.simTime * 6) % 2 === 0 ? '#ffe169' : '#ffffff';
                mctx.fillRect(Math.floor(g.x * tw) - 1, Math.floor(g.y * th) - 1, 4, 4);
            }
        }
        // Camera viewport rectangle
        const viewW = (this.canvas.width / (camera.zoom * (window.devicePixelRatio || 1)) / TILE_SIZE) * tw;
        const viewH = (this.canvas.height / (camera.zoom * (window.devicePixelRatio || 1)) / TILE_SIZE) * th;
        const vx = (camera.x / TILE_SIZE) * tw - viewW / 2;
        const vy = (camera.y / TILE_SIZE) * th - viewH / 2;
        mctx.strokeStyle = '#ffffff';
        mctx.lineWidth = 1.5;
        mctx.strokeRect(vx, vy, viewW, viewH);
    }
    drawStardewBeachAndOcean(mapW, mapH, simTime, borderOuter) {
        const ctx = this.ctx;
        const pad = 320;
        const waveShift = Math.sin(simTime * 1.8) * 3;
        const foamShift = Math.round(Math.sin(simTime * 2.4) * 3);
        // 1. Layered Deep -> Mid -> Shallow Turquoise Ocean
        ctx.fillStyle = '#1b5f8f';
        ctx.fillRect(-pad, -pad, mapW + pad * 2, mapH + pad * 2);
        ctx.fillStyle = '#2379ab';
        ctx.fillRect(-150, -110, mapW + 300, mapH + 270);
        ctx.fillStyle = '#2fa3cc';
        ctx.fillRect(-86, -64, mapW + 172, mapH + 166);
        ctx.fillStyle = '#53cae0';
        ctx.fillRect(-56 + foamShift, -40 + foamShift, mapW + 112 - foamShift * 2, mapH + 112 - foamShift * 2);
        // 2. Animated Sunlit Ocean Sparkles & Pixel Wave Crests (Stardew Valley vibe!)
        ctx.fillStyle = '#9ef2ff';
        for (let i = 0; i < 65; i++) {
            const side = i % 4;
            let wx = 0;
            let wy = 0;
            if (side === 0) {
                // South ocean waves
                wx = ((i * 73) % (mapW + 220)) - 110 + Math.round(Math.sin(simTime * 1.3 + i) * 6);
                wy = mapH + 66 + ((i * 29) % 120);
            }
            else if (side === 1) {
                // West ocean waves
                wx = -72 - ((i * 31) % 110) + Math.round(Math.cos(simTime * 1.2 + i) * 5);
                wy = ((i * 59) % (mapH + 120)) - 60;
            }
            else if (side === 2) {
                // East ocean waves
                wx = mapW + 66 + ((i * 31) % 110) + Math.round(Math.sin(simTime * 1.1 + i) * 5);
                wy = ((i * 61) % (mapH + 120)) - 60;
            }
            else {
                // North ocean waves
                wx = ((i * 83) % (mapW + 200)) - 100 + Math.round(waveShift);
                wy = -52 - ((i * 23) % 70);
            }
            ctx.fillRect(wx, wy, 14, 2);
            ctx.fillStyle = (Math.floor(simTime * 3 + i) % 3 === 0) ? '#ffffff' : '#8ae8ff';
            ctx.fillRect(wx + 3, wy - 1, 6, 1);
            ctx.fillStyle = '#9ef2ff';
        }
        // 3. Animated White Foamy Surf Lapping Against the Golden Sandy Beach!
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        const fx = -46 + foamShift;
        const fy = -32 + foamShift;
        const fw = mapW + 92 - foamShift * 2;
        const fh = mapH + 86 - foamShift * 2;
        ctx.fillRect(fx, fy, fw, fh);
        // 4. Warm Golden Stardew Sandy Beach Shoreline + Wet Sand Edge!
        ctx.fillStyle = '#d9b06a'; // wet sand rim
        ctx.fillRect(-40, -26, mapW + 80, mapH + 72);
        ctx.fillStyle = '#f2d38a'; // bright sunlit sand
        ctx.fillRect(-35, -22, mapW + 70, mapH + 62);
        ctx.fillStyle = '#fae5aa'; // dry inner sand highlight
        ctx.fillRect(-26, -16, mapW + 52, mapH + 46);
        // Cute Starfish, Seashells, & Smooth Coastal Rocks on the Beach!
        const beachProps = [
            [-28, 90, '#ff6b78'], // coral starfish
            [-24, 340, '#fff5de'], // seashell
            [-30, 560, '#ff9f43'], // starfish
            [mapW + 18, 120, '#fff5de'],
            [mapW + 22, 410, '#ff6b78'],
            [mapW + 16, 650, '#7d8a96'], // coastal stone
            [180, mapH + 22, '#ff6b78'],
            [740, mapH + 24, '#fff5de'],
            [880, mapH + 18, '#ff9f43'],
        ];
        for (const [bx, by, col] of beachProps) {
            ctx.fillStyle = 'rgba(40, 28, 18, 0.25)';
            ctx.fillRect(bx, by + 4, 8, 3);
            ctx.fillStyle = col;
            ctx.fillRect(bx + 1, by, 6, 5);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(bx + 2, by + 1, 2, 1);
        }
        // 5. Cozy Stardew Wooden Beach Pier Extending South into the Sparkling Sea!
        const pierX = Math.round(mapW / 2) - 36;
        const pierY = mapH + 14;
        ctx.fillStyle = '#4a2e1d';
        ctx.fillRect(pierX - 2, pierY, 76, 86);
        ctx.fillStyle = '#a86b3a';
        ctx.fillRect(pierX, pierY, 72, 82);
        for (let py = pierY + 4; py < pierY + 80; py += 6) {
            ctx.fillStyle = '#734424';
            ctx.fillRect(pierX, py, 72, 1);
            ctx.fillStyle = '#cf9563';
            ctx.fillRect(pierX + 2, py + 1, 68, 1);
        }
        // Pier wooden bollard posts + warm rope lanterns
        for (const px0 of [pierX - 1, pierX + 67]) {
            for (const py0 of [pierY + 8, pierY + 42, pierY + 74]) {
                ctx.fillStyle = '#5c3419';
                ctx.fillRect(px0, py0, 6, 10);
                ctx.fillStyle = '#e6b885';
                ctx.fillRect(px0 + 1, py0, 4, 2);
            }
            // Warm pier lamp post at end
            ctx.fillStyle = '#ffe169';
            ctx.fillRect(px0 + 1, pierY + 70, 4, 4);
        }
        // 6. Soft Grass Bluff & Warm Stardew Timber Fence Border around Park Lawn!
        ctx.fillStyle = borderOuter;
        ctx.fillRect(-10, -10, mapW + 20, mapH + 20);
        ctx.fillStyle = '#9c6e44';
        ctx.fillRect(-5, -5, mapW + 10, mapH + 10);
        // Fence post dots every 32px
        ctx.fillStyle = '#d9a46c';
        for (let x = -4; x <= mapW + 4; x += 32) {
            ctx.fillRect(x - 1, -6, 3, 4);
            ctx.fillRect(x - 1, mapH + 2, 3, 4);
        }
    }
    drawDayNightAndLights(sim, mapW, mapH) {
        const ctx = this.ctx;
        const t = sim.timeOfDay; // 0..1
        // Calculate night darkness & sunset warmth
        let nightAlpha = 0;
        let sunsetAlpha = 0;
        if (t >= 0.54 && t < 0.70) {
            // Golden sunset transition
            const p = (t - 0.54) / 0.16;
            sunsetAlpha = Math.sin(p * Math.PI) * 0.24;
            nightAlpha = Math.max(0, (p - 0.35) / 0.65) * 0.48;
        }
        else if (t >= 0.70 && t < 0.90) {
            // Cozy starry night
            nightAlpha = 0.48;
        }
        else if (t >= 0.90) {
            // Dawn back to sunny morning
            const p = (t - 0.90) / 0.10;
            nightAlpha = (1 - p) * 0.48;
            sunsetAlpha = Math.sin(p * Math.PI) * 0.16;
        }
        if (sunsetAlpha > 0.01) {
            ctx.fillStyle = `rgba(255, 140, 56, ${sunsetAlpha.toFixed(3)})`;
            ctx.fillRect(-20, -20, mapW + 40, mapH + 40);
        }
        if (nightAlpha > 0.02) {
            // Offscreen darkness mask: punch soft light pools OUT of night darkness using 'destination-out'.
            // This guarantees overlapping lights NEVER blow out or turn white, keeping the entire park crisp & clear!
            const nw = mapW + 40;
            const nh = mapH + 40;
            if (this.nightCanvas.width !== nw || this.nightCanvas.height !== nh) {
                this.nightCanvas.width = nw;
                this.nightCanvas.height = nh;
            }
            const nctx = this.nightCtx;
            nctx.globalCompositeOperation = 'source-over';
            nctx.clearRect(0, 0, nw, nh);
            nctx.fillStyle = `rgba(12, 22, 54, ${nightAlpha.toFixed(3)})`;
            nctx.fillRect(0, 0, nw, nh);
            // Punch clean circular illumination pools out of the darkness mask
            const glowStrength = Math.min(1, nightAlpha / 0.45);
            nctx.globalCompositeOperation = 'destination-out';
            for (const b of sim.grid.buildings.values()) {
                if (b.broken)
                    continue;
                const lr = CATALOG[b.type].lightRadius ?? 0;
                if (lr <= 0)
                    continue;
                const cx = (b.x + b.width * 0.5) * TILE_SIZE + 20;
                const cy = (b.y + b.height * 0.5) * TILE_SIZE - (b.type === 'lamp' ? 14 : 6) + 20;
                const rad = lr * TILE_SIZE * 0.72;
                const cut = nctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
                cut.addColorStop(0, `rgba(0, 0, 0, ${(0.88 * glowStrength).toFixed(3)})`);
                cut.addColorStop(0.55, `rgba(0, 0, 0, ${(0.45 * glowStrength).toFixed(3)})`);
                cut.addColorStop(1, 'rgba(0, 0, 0, 0)');
                nctx.fillStyle = cut;
                nctx.beginPath();
                nctx.arc(cx, cy, rad, 0, Math.PI * 2);
                nctx.fill();
            }
            nctx.globalCompositeOperation = 'source-over';
            // Draw the carved starry-night darkness layer over the park
            ctx.drawImage(this.nightCanvas, -20, -20);
            // Subtle, cozy non-additive ('source-over') colored tint right at lamp/neon centers — never washes out!
            ctx.save();
            ctx.globalCompositeOperation = 'source-over';
            for (const b of sim.grid.buildings.values()) {
                if (b.broken)
                    continue;
                const lr = CATALOG[b.type].lightRadius ?? 0;
                if (lr <= 0)
                    continue;
                const cx = (b.x + b.width * 0.5) * TILE_SIZE;
                const cy = (b.y + b.height * 0.5) * TILE_SIZE - (b.type === 'lamp' ? 14 : 6);
                const rad = Math.min(lr * TILE_SIZE * 0.36, 46);
                const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
                if (b.type === 'haunted_temple') {
                    grad.addColorStop(0, `rgba(90, 240, 220, ${(0.16 * glowStrength).toFixed(3)})`);
                    grad.addColorStop(1, 'rgba(90, 240, 220, 0)');
                }
                else if (b.type === 'ferris' || b.type === 'arch_lights' || b.type === 'neon_sign') {
                    const neonColors = ['rgba(255, 110, 180,', 'rgba(90, 220, 255,', 'rgba(255, 220, 110,'];
                    const pick = neonColors[(Math.floor(sim.simTime * 2) + b.x) % neonColors.length];
                    grad.addColorStop(0, `${pick} ${(0.18 * glowStrength).toFixed(3)})`);
                    grad.addColorStop(1, `${pick} 0)`);
                }
                else {
                    grad.addColorStop(0, `rgba(255, 215, 120, ${(0.11 * glowStrength).toFixed(3)})`);
                    grad.addColorStop(1, 'rgba(255, 185, 80, 0)');
                }
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(cx, cy, rad, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }
    }
    drawRainOverlay(cw, ch, dpr, simTime) {
        const ctx = this.ctx;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        // Cool rainy overcast tint
        ctx.fillStyle = 'rgba(35, 62, 98, 0.14)';
        ctx.fillRect(0, 0, cw, ch);
        // Crisp diagonal pixel rain streaks
        ctx.fillStyle = 'rgba(195, 232, 255, 0.58)';
        const dropCount = 95;
        const speedY = 460 * dpr;
        const speedX = -110 * dpr;
        for (let i = 0; i < dropCount; i++) {
            const rx = ((i * 197 + simTime * speedX) % cw + cw) % cw;
            const ry = ((i * 131 + simTime * speedY) % ch + ch) % ch;
            ctx.fillRect(Math.round(rx), Math.round(ry), Math.max(1, Math.round(1.5 * dpr)), Math.round(9 * dpr));
        }
        ctx.restore();
    }
    drawBuilding(sim, b, selectedBuildingId, tool) {
        const ctx = this.ctx;
        const isPickedForMove = tool.kind === 'move' && tool.pickedBuildingId === b.id;
        const animTime = b.broken ? 0 : sim.simTime + b.animOffset;
        const sprite = this.atlas.getBuildingFrame(b.type, animTime, b.rotation);
        const footX = b.x * TILE_SIZE;
        const footBottomY = (b.y + b.height) * TILE_SIZE;
        const drawY = footBottomY - sprite.height;
        ctx.save();
        if (isPickedForMove)
            ctx.globalAlpha = 0.45;
        if (b.broken)
            ctx.filter = 'saturate(0.55) brightness(0.9)';
        ctx.drawImage(sprite, footX, drawY);
        ctx.restore();
        // Render REAL VISIBLE RIDERS / SWIMMERS actively enjoying open-air rides, water parks & benches!
        if (!b.broken && b.occupants.length > 0 && !isPickedForMove) {
            this.drawRideRiders(sim, b, footX, drawY, sprite.width, sprite.height);
        }
        if (b.id === selectedBuildingId) {
            ctx.strokeStyle = '#ffe169';
            ctx.lineWidth = 2;
            ctx.strokeRect(footX + 1, b.y * TILE_SIZE + 1, b.width * TILE_SIZE - 2, b.height * TILE_SIZE - 2);
        }
        const def = CATALOG[b.type];
        // Upgrade Level Star Pips (Lv.2 / Lv.3)
        if (b.level > 1 && !b.broken) {
            const stars = '★'.repeat(b.level);
            ctx.fillStyle = '#191624';
            ctx.fillRect(footX + 2, drawY + 2, b.level * 7 + 4, 10);
            ctx.fillStyle = '#ffe169';
            ctx.font = 'bold 8px monospace';
            ctx.textAlign = 'left';
            ctx.fillText(stars, footX + 4, drawY + 10);
        }
        // Theme Synergy Golden Star badge
        if (!b.broken && sim.hasThemeSynergy(b)) {
            const sx = footX + b.width * TILE_SIZE - 9;
            const sy = drawY + 3;
            ctx.fillStyle = '#ffe169';
            ctx.fillRect(sx, sy, 6, 6);
            ctx.fillStyle = '#fff';
            ctx.fillRect(sx + 2, sy + 2, 2, 2);
        }
        // Ride Condition bar (< 55%)
        if (def.category === 'ride' && !b.broken && b.condition < 55) {
            const barW = Math.min(44, b.width * TILE_SIZE - 8);
            const bx = Math.round(footX + (b.width * TILE_SIZE - barW) / 2);
            const by = Math.round(drawY + 2);
            ctx.fillStyle = '#2d1c15';
            ctx.fillRect(bx - 1, by - 1, barW + 2, 6);
            ctx.fillStyle = b.condition < 25 ? '#e04f4f' : '#f4b942';
            ctx.fillRect(bx, by, Math.round((barW * b.condition) / 100), 4);
        }
        // Broken Ride smoke & alert
        if (b.broken) {
            const cx = Math.round(footX + (b.width * TILE_SIZE) / 2);
            for (let i = 0; i < 3; i++) {
                const phase = (sim.simTime * 1.4 + i * 0.33) % 1;
                const sx = Math.round(cx + Math.sin(phase * 6 + i) * 7);
                const sy = Math.round(drawY + 14 - phase * 22);
                const size = Math.round(5 + phase * 6);
                ctx.fillStyle = `rgba(90, 90, 96, ${(1 - phase) * 0.7})`;
                ctx.fillRect(sx - size / 2, sy - size / 2, size, size);
            }
            const blink = Math.floor(sim.simTime * 4) % 2 === 0;
            const by = Math.round(drawY + 2 + Math.sin(sim.simTime * 6) * 2);
            ctx.fillStyle = blink ? '#d93848' : '#7a1c19';
            ctx.fillRect(cx - 9, by - 8, 18, 16);
            ctx.strokeStyle = '#fff5dc';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx - 8.5, by - 7.5, 17, 15);
            ctx.fillStyle = '#fff5dc';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('🔧', cx, by + 4);
            return;
        }
        // Disconnected warning badge
        if ((def.category === 'ride' || def.category === 'shop') && !sim.isBuildingConnected(b)) {
            const cx = Math.round(footX + (b.width * TILE_SIZE) / 2);
            const cy = Math.round(drawY + 4 + Math.sin(sim.simTime * 5) * 2);
            ctx.fillStyle = '#e04f4f';
            ctx.fillRect(cx - 7, cy - 7, 14, 14);
            ctx.strokeStyle = '#fff5dc';
            ctx.lineWidth = 1;
            ctx.strokeRect(cx - 6.5, cy - 6.5, 13, 13);
            ctx.fillStyle = '#fff5dc';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('!', cx, cy + 3);
        }
    }
    drawRideRiders(sim, b, footX, drawY, sprW, sprH) {
        const def = CATALOG[b.type];
        // Skip enclosed indoor buildings (except carousel/thai_sala/beach_umbrella where riders are visible)
        if (def.indoor && b.type !== 'carousel' && b.type !== 'thai_sala' && b.type !== 'bumper_cars') {
            return;
        }
        const ctx = this.ctx;
        const t = sim.simTime + b.animOffset;
        const cx = footX + sprW / 2;
        const cy = drawY + sprH * 0.56;
        const drawMiniRider = (rx, ry, g, armsUp, inWater) => {
            const ix = Math.round(rx);
            const iy = Math.round(ry);
            if (inWater) {
                // Colorful swim ring + animated water splash!
                ctx.fillStyle = '#191624';
                ctx.fillRect(ix - 5, iy - 2, 10, 5);
                ctx.fillStyle = g.shirtColor;
                ctx.fillRect(ix - 4, iy - 1, 8, 3);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(ix - 6, iy + 1, 2, 1);
                ctx.fillRect(ix + 5, iy + 1, 2, 1);
            }
            else {
                // Torso
                ctx.fillStyle = '#191624';
                ctx.fillRect(ix - 3, iy - 5, 6, 5);
                ctx.fillStyle = g.shirtColor;
                ctx.fillRect(ix - 2, iy - 4, 4, 3);
            }
            // Head & Hair
            ctx.fillStyle = '#191624';
            ctx.fillRect(ix - 3, iy - 10, 6, 6);
            ctx.fillStyle = g.skinColor;
            ctx.fillRect(ix - 2, iy - 9, 4, 4);
            ctx.fillStyle = g.hairColor;
            ctx.fillRect(ix - 2, iy - 10, 4, 2);
            // Raised excited hands!
            if (armsUp) {
                ctx.fillStyle = g.skinColor;
                ctx.fillRect(ix - 4, iy - 9, 1, 4);
                ctx.fillRect(ix + 3, iy - 9, 1, 4);
            }
        };
        const maxVisible = Math.min(6, b.occupants.length);
        for (let i = 0; i < maxVisible; i++) {
            const g = sim.guests.find((x) => x.id === b.occupants[i]);
            if (!g)
                continue;
            if (b.type === 'wave_pool' || b.type === 'onsen_spa') {
                // Swimmers bobbing & paddling inside the pool!
                const angle = (i / Math.max(1, maxVisible)) * Math.PI * 2 + t * 0.7;
                const rx = cx + Math.cos(angle) * (sprW * 0.24);
                const ry = drawY + sprH * 0.58 + Math.sin(angle * 1.4) * (sprH * 0.14);
                drawMiniRider(rx, ry, g, false, true);
            }
            else if (b.type === 'lazy_river' || b.type === 'water_slide') {
                const a = t * 1.6 + i * 1.4;
                const rx = cx + Math.cos(a) * (sprW * 0.3);
                const ry = drawY + sprH * 0.68 + Math.sin(a) * (sprH * 0.14);
                drawMiniRider(rx, ry, g, b.type === 'water_slide', true);
            }
            else if (b.type === 'coaster' ||
                b.type === 'dragon_coaster' ||
                b.type === 'mega_coaster' ||
                b.type === 'shinkansen' ||
                b.type === 'aqua_coaster' ||
                b.type === 'pyramid_coaster') {
                // Riders zooming along coaster curve with hands raised!
                const speed = b.type === 'shinkansen' || b.type === 'mega_coaster' ? 3.2 : 2.6;
                const a = t * speed - i * 0.32;
                const rx = cx + Math.cos(a) * (sprW * 0.35);
                const ry = cy + Math.sin(a) * (sprH * 0.22);
                drawMiniRider(rx, ry, g, true, false);
            }
            else if (b.type === 'rodeo_bull') {
                // Rider perched right on the bucking bull's red saddle!
                const rock = Math.sin(t * 10) * 2.5;
                drawMiniRider(cx, drawY + 34 + rock, g, true, false);
            }
            else if (b.type === 'pirate_ship') {
                // Swinging riders inside pirate ship hull!
                const swing = Math.sin(t * 2.8) * 0.55;
                const px0 = cx + Math.sin(swing) * 28 + (i - (maxVisible - 1) / 2) * 7;
                const py0 = drawY + 18 + Math.cos(swing) * 28;
                drawMiniRider(px0, py0, g, true, false);
            }
            else if (b.type === 'drop_tower') {
                const dropPhase = (t * 0.9) % 1;
                const gy = dropPhase < 0.7 ? drawY + sprH - 28 - dropPhase * 68 : drawY + sprH - 28;
                drawMiniRider(cx + (i - (maxVisible - 1) / 2) * 7, gy, g, dropPhase >= 0.65, false);
            }
            else if (b.type === 'bench' || b.type === 'beach_umbrella' || b.type === 'thai_sala') {
                // Guests sitting peacefully resting
                drawMiniRider(cx + (i - (maxVisible - 1) / 2) * 9, drawY + sprH - 10, g, false, false);
            }
            else {
                // Orbiting rides (carousel, teacups, swing_carousel, ferris, balloon, go_karts, etc.)
                const a = t * 2.2 + (i / Math.max(1, maxVisible)) * Math.PI * 2;
                const rx = cx + Math.cos(a) * (sprW * 0.26);
                const ry = cy + Math.sin(a) * (sprH * 0.18);
                drawMiniRider(rx, ry, g, b.type === 'swing_carousel' || b.type === 'space_rocket', false);
            }
        }
    }
    drawGuest(g, isRaining, simTime) {
        const ctx = this.ctx;
        const x = Math.round(g.x * TILE_SIZE);
        const y = Math.round(g.y * TILE_SIZE);
        const moving = g.pathIndex < g.path.length;
        const stepBounce = moving ? Math.abs(Math.sin(g.walkPhase)) * 2 : 0;
        const legSwing = moving ? Math.round(Math.sin(g.walkPhase) * 2) : 0;
        const armSwing = moving ? -legSwing : 0;
        // Golden aura ring for VIP Reviewer
        if (g.isVip) {
            const pulse = 1 + Math.sin(simTime * 8) * 0.25;
            ctx.strokeStyle = '#ffe169';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x - 7 * pulse, y - 4, 14 * pulse, 6);
        }
        // Soft grounded shadow
        ctx.fillStyle = 'rgba(20, 18, 34, 0.34)';
        ctx.fillRect(x - 5, y - 2, 10, 3);
        const by = Math.round(y - stepBounce);
        const ink = '#191624';
        // Boots & shaded trousers (taller expressive indie pixel-art proportions!)
        ctx.fillStyle = ink;
        ctx.fillRect(x - 4, by - 7 + legSwing, 4, 7);
        ctx.fillRect(x, by - 7 - legSwing, 4, 7);
        ctx.fillStyle = '#384663'; // trousers
        ctx.fillRect(x - 3, by - 6 + legSwing, 2, 4);
        ctx.fillRect(x + 1, by - 6 - legSwing, 2, 4);
        ctx.fillStyle = '#5c4033'; // boots
        ctx.fillRect(x - 3, by - 2 + legSwing, 2, 2);
        ctx.fillRect(x + 1, by - 2 - legSwing, 2, 2);
        // Jacket / Shirt torso with inner vest stripe & rim highlight
        ctx.fillStyle = ink;
        ctx.fillRect(x - 5, by - 14, 10, 8);
        ctx.fillStyle = g.shirtColor;
        ctx.fillRect(x - 4, by - 13, 8, 6);
        // Crisp white/cream inner shirt collar & sunlit shoulder pixel
        ctx.fillStyle = '#fff5e4';
        ctx.fillRect(x - 1, by - 13, 2, 5);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(x - 4, by - 13, 2, 2);
        ctx.fillStyle = 'rgba(25,22,36,0.28)';
        ctx.fillRect(x + 2, by - 11, 2, 4);
        // Swinging arms with hands
        ctx.fillStyle = ink;
        ctx.fillRect(x - 6, by - 13 + armSwing, 2, 6);
        ctx.fillRect(x + 4, by - 13 - armSwing, 2, 6);
        ctx.fillStyle = g.shirtColor;
        ctx.fillRect(x - 5, by - 12 + armSwing, 1, 3);
        ctx.fillRect(x + 4, by - 12 - armSwing, 1, 3);
        ctx.fillStyle = g.skinColor;
        ctx.fillRect(x - 5, by - 9 + armSwing, 1, 2);
        ctx.fillRect(x + 4, by - 9 - armSwing, 1, 2);
        // Expressive Head with subtle chin shading & voluminous hair
        ctx.fillStyle = ink;
        ctx.fillRect(x - 4, by - 21, 8, 8);
        ctx.fillStyle = g.skinColor;
        ctx.fillRect(x - 3, by - 19, 6, 5);
        ctx.fillStyle = 'rgba(130, 65, 55, 0.25)';
        ctx.fillRect(x - 3, by - 15, 6, 1);
        // Styled hair with top-left specular highlight
        ctx.fillStyle = ink;
        ctx.fillRect(x - 5, by - 22, 10, 4);
        ctx.fillStyle = g.hairColor;
        ctx.fillRect(x - 4, by - 21, 8, 3);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.fillRect(x - 3, by - 21, 3, 1);
        if (g.facing === 1) {
            ctx.fillStyle = g.hairColor;
            ctx.fillRect(x - 4, by - 19, 2, 3);
        }
        else {
            ctx.fillStyle = g.hairColor;
            ctx.fillRect(x + 2, by - 19, 2, 3);
        }
        // Crisp eyes
        ctx.fillStyle = ink;
        const eyeX = g.facing === 1 ? x : x - 2;
        ctx.fillRect(eyeX, by - 17, 1, 2);
        ctx.fillRect(eyeX + 2, by - 17, 1, 2);
        // VIP Golden Crown
        if (g.isVip) {
            ctx.fillStyle = ink;
            ctx.fillRect(x - 4, by - 25, 8, 4);
            ctx.fillStyle = '#f5c542';
            ctx.fillRect(x - 3, by - 24, 6, 2);
            ctx.fillStyle = '#fff9cc';
            ctx.fillRect(x - 3, by - 25, 1, 1);
            ctx.fillRect(x, by - 26, 1, 2);
            ctx.fillRect(x + 2, by - 25, 1, 1);
        }
        // Shaded Pixel Umbrella when raining!
        if (isRaining && g.hasUmbrella) {
            ctx.fillStyle = '#5c3c24';
            ctx.fillRect(x + 3, by - 25, 1, 12);
            ctx.fillStyle = ink;
            ctx.fillRect(x - 7, by - 29, 15, 6);
            ctx.fillStyle = g.umbrellaColor;
            ctx.fillRect(x - 6, by - 28, 13, 4);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x - 4, by - 28, 5, 2);
            ctx.fillStyle = 'rgba(25,22,36,0.28)';
            ctx.fillRect(x + 3, by - 27, 4, 3);
        }
    }
    drawStaff(s, simTime, highlighted) {
        const ctx = this.ctx;
        const x = Math.round(s.x * TILE_SIZE);
        const y = Math.round(s.y * TILE_SIZE);
        const working = s.state === 'working';
        const bounce = working
            ? Math.abs(Math.sin(simTime * 12)) * 3
            : s.pathIndex < s.path.length
                ? Math.abs(Math.sin(s.walkPhase)) * 2
                : 0;
        const legSwing = s.pathIndex < s.path.length ? Math.round(Math.sin(s.walkPhase) * 2) : 0;
        const ink = '#191624';
        if (highlighted) {
            ctx.strokeStyle = '#ffe169';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x - 9, y - 5, 18, 8);
        }
        ctx.fillStyle = 'rgba(20, 18, 34, 0.36)';
        ctx.fillRect(x - 6, y - 2, 12, 3);
        const by = Math.round(y - bounce);
        if (s.type === 'mascot') {
            // Shaded adorable Bear Mascot Costume with glowing stars!
            ctx.fillStyle = ink;
            ctx.fillRect(x - 5, by - 5 + legSwing, 4, 5);
            ctx.fillRect(x + 1, by - 5 - legSwing, 4, 5);
            ctx.fillStyle = '#8c4618';
            ctx.fillRect(x - 4, by - 4 + legSwing, 2, 3);
            ctx.fillRect(x + 2, by - 4 - legSwing, 2, 3);
            // Shaded chubby torso + cream belly + bow tie
            ctx.fillStyle = ink;
            ctx.fillRect(x - 7, by - 15, 14, 11);
            ctx.fillStyle = '#f28b30';
            ctx.fillRect(x - 6, by - 14, 12, 9);
            ctx.fillStyle = '#ffbe70';
            ctx.fillRect(x - 6, by - 14, 4, 3);
            ctx.fillStyle = '#fff0c2';
            ctx.fillRect(x - 3, by - 12, 6, 6);
            ctx.fillStyle = '#e04252'; // red bow tie!
            ctx.fillRect(x - 2, by - 14, 4, 2);
            // Cute bear head & round shaded ears
            ctx.fillStyle = ink;
            ctx.fillRect(x - 7, by - 25, 5, 5);
            ctx.fillRect(x + 2, by - 25, 5, 5);
            ctx.fillStyle = '#f28b30';
            ctx.fillRect(x - 6, by - 24, 3, 3);
            ctx.fillRect(x + 3, by - 24, 3, 3);
            ctx.fillStyle = ink;
            ctx.fillRect(x - 6, by - 23, 12, 9);
            ctx.fillStyle = '#f28b30';
            ctx.fillRect(x - 5, by - 22, 10, 7);
            ctx.fillStyle = '#ffbe70';
            ctx.fillRect(x - 5, by - 22, 4, 2);
            ctx.fillStyle = '#fff0c2';
            ctx.fillRect(x - 2, by - 19, 4, 3);
            ctx.fillStyle = ink;
            ctx.fillRect(x - 3, by - 20, 1, 2);
            ctx.fillRect(x + 2, by - 20, 1, 2);
            ctx.fillRect(x - 1, by - 18, 2, 1);
            if (working) {
                const sp = Math.round(Math.sin(simTime * 14) * 3);
                ctx.fillStyle = '#ffe169';
                ctx.fillRect(x - 10, by - 24 + sp, 3, 3);
                ctx.fillRect(x + 8, by - 21 - sp, 3, 3);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x - 9, by - 23 + sp, 1, 1);
                ctx.fillRect(x + 9, by - 20 - sp, 1, 1);
            }
            return;
        }
        // Tall shaded Janitor or Mechanic uniform
        const uniform = s.type === 'janitor' ? '#36a392' : '#3a7be0';
        const uniformHi = s.type === 'janitor' ? '#7ef0dc' : '#85c4ff';
        const hat = s.type === 'janitor' ? '#24665c' : '#f5c542';
        const hatHi = s.type === 'janitor' ? '#4db8a6' : '#fff7bd';
        // Boots & overalls legs
        ctx.fillStyle = ink;
        ctx.fillRect(x - 4, by - 7 + legSwing, 4, 7);
        ctx.fillRect(x, by - 7 - legSwing, 4, 7);
        ctx.fillStyle = '#293245';
        ctx.fillRect(x - 3, by - 6 + legSwing, 2, 5);
        ctx.fillRect(x + 1, by - 6 - legSwing, 2, 5);
        // Uniform jacket + highlight + utility belt
        ctx.fillStyle = ink;
        ctx.fillRect(x - 5, by - 14, 10, 8);
        ctx.fillStyle = uniform;
        ctx.fillRect(x - 4, by - 13, 8, 6);
        ctx.fillStyle = uniformHi;
        ctx.fillRect(x - 4, by - 13, 3, 2);
        ctx.fillStyle = '#473224'; // utility belt
        ctx.fillRect(x - 4, by - 8, 8, 1);
        ctx.fillStyle = '#f5c542'; // belt buckle
        ctx.fillRect(x - 1, by - 8, 2, 1);
        // Head
        ctx.fillStyle = ink;
        ctx.fillRect(x - 4, by - 21, 8, 8);
        ctx.fillStyle = '#f5cfa8';
        ctx.fillRect(x - 3, by - 19, 6, 5);
        // Cap / Safety Helmet with specular pixel
        ctx.fillStyle = ink;
        ctx.fillRect(x - 5, by - 23, 10, 5);
        ctx.fillStyle = hat;
        ctx.fillRect(x - 4, by - 22, 8, 3);
        ctx.fillStyle = hatHi;
        ctx.fillRect(x - 3, by - 22, 3, 1);
        // Eyes
        ctx.fillStyle = ink;
        const eyeX = s.facing === 1 ? x : x - 2;
        ctx.fillRect(eyeX, by - 17, 1, 2);
        ctx.fillRect(eyeX + 2, by - 17, 1, 2);
        // Detailed Tool in hand (Shaded Broom or Metallic Wrench)
        const swing = working ? Math.round(Math.sin(simTime * 16) * 3) : 0;
        const handX = s.facing === 1 ? x + 5 : x - 7;
        if (s.type === 'janitor') {
            ctx.fillStyle = ink;
            ctx.fillRect(handX - 1, by - 16 + swing, 4, 13);
            ctx.fillStyle = '#a66838';
            ctx.fillRect(handX, by - 15 + swing, 2, 9);
            ctx.fillStyle = '#f5cc66';
            ctx.fillRect(handX - 1, by - 6 + swing, 4, 3);
        }
        else {
            ctx.fillStyle = ink;
            ctx.fillRect(handX - 1, by - 15 + swing, 4, 9);
            ctx.fillStyle = '#dbe6f2';
            ctx.fillRect(handX, by - 13 + swing, 2, 6);
            ctx.fillRect(handX - 1, by - 14 + swing, 4, 2);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(handX, by - 14 + swing, 1, 2);
        }
    }
    drawHoverPreview(sim, tile, tool) {
        const ctx = this.ctx;
        if (tool.kind === 'patrol') {
            ctx.fillStyle = tool.erase ? 'rgba(235, 77, 75, 0.35)' : 'rgba(255, 225, 105, 0.42)';
            ctx.fillRect(tile.x * TILE_SIZE, tile.y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = tool.erase ? '#ff9494' : '#fff5b8';
            ctx.lineWidth = 2;
            ctx.strokeRect(tile.x * TILE_SIZE + 1, tile.y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            return;
        }
        if (tool.kind === 'build') {
            const def = CATALOG[tool.buildingType];
            const { width, height } = getRotatedSize(tool.buildingType, tool.rotation);
            const valid = sim.isBuildingUnlocked(tool.buildingType) &&
                sim.grid.canPlace(tool.buildingType, tile.x, tile.y, tool.rotation) &&
                sim.money >= def.cost;
            ctx.fillStyle = valid ? 'rgba(92, 224, 120, 0.35)' : 'rgba(235, 77, 75, 0.42)';
            ctx.fillRect(tile.x * TILE_SIZE, tile.y * TILE_SIZE, width * TILE_SIZE, height * TILE_SIZE);
            let sprite;
            if (tool.buildingType === 'path')
                sprite = this.atlas.pathTiles[15];
            else if (isPathFloorType(tool.buildingType))
                sprite = this.atlas.floorTiles.get(tool.buildingType)?.[15] ?? this.atlas.pathTiles[15];
            else if (tool.buildingType === 'queue')
                sprite = this.atlas.queueTiles[10];
            else
                sprite = this.atlas.getBuildingFrame(tool.buildingType, sim.simTime, tool.rotation);
            ctx.save();
            ctx.globalAlpha = 0.72;
            ctx.drawImage(sprite, tile.x * TILE_SIZE, (tile.y + height) * TILE_SIZE - sprite.height);
            ctx.restore();
            ctx.strokeStyle = valid ? '#b8ffcb' : '#ff9494';
            ctx.lineWidth = 2;
            ctx.strokeRect(tile.x * TILE_SIZE + 1, tile.y * TILE_SIZE + 1, width * TILE_SIZE - 2, height * TILE_SIZE - 2);
            if (def.rotatable) {
                this.drawRotationIndicator(tile.x, tile.y, width, height, tool.rotation);
            }
            return;
        }
        if (tool.kind === 'move') {
            if (tool.pickedBuildingId) {
                const b = sim.grid.buildings.get(tool.pickedBuildingId);
                if (!b)
                    return;
                const { width, height } = getRotatedSize(b.type, tool.rotation);
                const valid = sim.grid.canPlace(b.type, tile.x, tile.y, tool.rotation, b.id);
                ctx.fillStyle = valid ? 'rgba(92, 200, 255, 0.35)' : 'rgba(235, 77, 75, 0.42)';
                ctx.fillRect(tile.x * TILE_SIZE, tile.y * TILE_SIZE, width * TILE_SIZE, height * TILE_SIZE);
                const sprite = this.atlas.getBuildingFrame(b.type, sim.simTime, tool.rotation);
                ctx.save();
                ctx.globalAlpha = 0.72;
                ctx.drawImage(sprite, tile.x * TILE_SIZE, (tile.y + height) * TILE_SIZE - sprite.height);
                ctx.restore();
                ctx.strokeStyle = valid ? '#aee3ff' : '#ff9494';
                ctx.lineWidth = 2;
                ctx.strokeRect(tile.x * TILE_SIZE + 1, tile.y * TILE_SIZE + 1, width * TILE_SIZE - 2, height * TILE_SIZE - 2);
                if (CATALOG[b.type].rotatable) {
                    this.drawRotationIndicator(tile.x, tile.y, width, height, tool.rotation);
                }
            }
            else {
                const b = sim.grid.getBuildingAt(tile.x, tile.y);
                if (b && CATALOG[b.type].movable) {
                    ctx.strokeStyle = '#6ad4ff';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(b.x * TILE_SIZE + 1, b.y * TILE_SIZE + 1, b.width * TILE_SIZE - 2, b.height * TILE_SIZE - 2);
                }
            }
            return;
        }
        if (tool.kind === 'delete') {
            const b = sim.grid.getBuildingAt(tile.x, tile.y);
            if (b && CATALOG[b.type].removable) {
                ctx.fillStyle = 'rgba(235, 77, 75, 0.42)';
                ctx.fillRect(b.x * TILE_SIZE, b.y * TILE_SIZE, b.width * TILE_SIZE, b.height * TILE_SIZE);
                ctx.strokeStyle = '#ff9494';
                ctx.lineWidth = 2;
                ctx.strokeRect(b.x * TILE_SIZE + 1, b.y * TILE_SIZE + 1, b.width * TILE_SIZE - 2, b.height * TILE_SIZE - 2);
            }
            else {
                ctx.strokeStyle = 'rgba(255, 160, 160, 0.5)';
                ctx.lineWidth = 1;
                ctx.strokeRect(tile.x * TILE_SIZE + 1, tile.y * TILE_SIZE + 1, TILE_SIZE - 2, TILE_SIZE - 2);
            }
            return;
        }
        const b = sim.grid.getBuildingAt(tile.x, tile.y);
        if (b && !isPathFloorType(b.type) && b.type !== 'queue') {
            ctx.strokeStyle = 'rgba(255, 240, 160, 0.75)';
            ctx.lineWidth = 2;
            ctx.strokeRect(b.x * TILE_SIZE + 1, b.y * TILE_SIZE + 1, b.width * TILE_SIZE - 2, b.height * TILE_SIZE - 2);
        }
    }
    drawWalkAvatar(a, simTime) {
        const ctx = this.ctx;
        const x = Math.round(a.x * TILE_SIZE);
        const y = Math.round(a.y * TILE_SIZE);
        const bob = Math.round(Math.abs(Math.sin(a.walkPhase * 2)) * 2);
        // Golden ground halo ring under player avatar
        ctx.save();
        ctx.strokeStyle = '#ffe169';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(x, y + 1, 9, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        // Shadow
        ctx.fillStyle = 'rgba(20, 18, 34, 0.35)';
        ctx.fillRect(x - 5, y - 1, 10, 3);
        const by = y - bob;
        // Legs
        ctx.fillStyle = '#191624';
        ctx.fillRect(x - 4, by - 7, 3, 6);
        ctx.fillRect(x + 1, by - 7, 3, 6);
        // Adventurer jacket (royal blue + gold scarf)
        ctx.fillStyle = '#191624';
        ctx.fillRect(x - 5, by - 16, 10, 10);
        ctx.fillStyle = '#2e75d4';
        ctx.fillRect(x - 4, by - 15, 8, 8);
        ctx.fillStyle = '#ffe169';
        ctx.fillRect(x - 4, by - 15, 8, 2);
        // Head + Explorer Cap
        ctx.fillStyle = '#191624';
        ctx.fillRect(x - 4, by - 23, 8, 8);
        ctx.fillStyle = '#ffd9b8';
        ctx.fillRect(x - 3, by - 21, 6, 5);
        ctx.fillStyle = '#e03b48';
        ctx.fillRect(x - 5, by - 25, 10, 4);
        ctx.fillStyle = '#ffe169';
        ctx.fillRect(x + (a.facing === 1 ? 1 : -5), by - 23, 4, 2);
        // Floating "YOU" marker chevron
        const cy = by - 31 + Math.round(Math.sin(simTime * 5) * 2);
        ctx.fillStyle = '#ffe169';
        ctx.fillRect(x - 4, cy, 8, 3);
        ctx.fillRect(x - 2, cy + 3, 4, 2);
    }
    drawRotationIndicator(tx, ty, w, h, rot) {
        const ctx = this.ctx;
        const cx = (tx + w / 2) * TILE_SIZE;
        const cy = (ty + h / 2) * TILE_SIZE;
        const arrows = ['▼', '◀', '▲', '▶'];
        ctx.fillStyle = '#241914';
        ctx.fillRect(cx - 8, cy - 8, 16, 16);
        ctx.fillStyle = '#ffe169';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(arrows[rot], cx, cy + 4);
    }
}
