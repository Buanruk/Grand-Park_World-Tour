import { BUILDABLE_LIST, CATALOG, LAND_PLOTS, STAFF_CATALOG } from '../data/catalog.js';
import { ParkRenderer } from '../render/Renderer.js';
import { SpriteAtlas, TILE_SIZE } from '../render/Sprites.js';
import { ENTRANCE_X, GRID_HEIGHT, GRID_WIDTH } from '../simulation/Grid.js';
import { ParkSimulation } from '../simulation/Simulation.js';
import { AudioEngine } from './AudioEngine.js';
import { AuthService } from './AuthService.js';
import { loadParkFromCloud, saveParkToCloud } from './Storage.js';
const FIXED_DT = 1 / 30;
const MIN_ZOOM = 0.55;
const MAX_ZOOM = 2.75;
export class GameEngine {
    constructor(canvas, callbacks = {}) {
        this.canvas = canvas;
        this.auth = new AuthService();
        this.currentUser = null;
        this.camera = {
            x: (ENTRANCE_X + 1.5) * TILE_SIZE,
            y: 8 * TILE_SIZE,
            zoom: 1.4,
        };
        this.dpr = 1;
        this.tool = { kind: 'select' };
        this.speed = 1;
        this.selectedBuildingId = null;
        this.activePatrolStaffId = null;
        this.hoverTile = null;
        this.rafId = 0;
        this.lastFrameTime = 0;
        this.accumulator = 0;
        this.uiSyncTimer = 0;
        // Mouse / Keyboard state
        this.isPanning = false;
        this.isPainting = false;
        this.panStartX = 0;
        this.panStartY = 0;
        this.camStartX = 0;
        this.camStartY = 0;
        this.lastPaintedTileKey = '';
        this.keysPressed = new Set();
        this.spaceHeld = false;
        this.spaceDragged = false;
        // Touch state
        this.activeTouches = new Map();
        this.touchMode = 'none';
        this.touchStartX = 0;
        this.touchStartY = 0;
        this.pinchStartDist = 0;
        this.pinchStartZoom = 1;
        this.pinchStartMidX = 0;
        this.pinchStartMidY = 0;
        this.handleResize = () => {
            this.dpr = Math.min(3, window.devicePixelRatio || 1);
            this.canvas.width = Math.max(1, Math.round(window.innerWidth * this.dpr));
            this.canvas.height = Math.max(1, Math.round(window.innerHeight * this.dpr));
        };
        this.callbacks = callbacks;
        this.audio = new AudioEngine();
        this.atlas = new SpriteAtlas();
        this.renderer = new ParkRenderer(canvas, this.atlas);
        this.sim = new ParkSimulation({
            onEarnMoney: () => this.audio.playCoin(),
            onRideBroken: () => this.audio.playError(),
            onFireworks: () => this.audio.playFireworks(),
            onStaffChange: () => this.callbacks.onStaffChange?.(),
            onWorldChange: () => this.callbacks.onWorldChange?.(),
            onUpkeepPaid: (amount, day) => {
                this.audio.playUpkeep();
                this.callbacks.onToast?.(`วันที่ ${day}: สรุปค่าใช้จ่ายประจำวัน ฿${amount}`, 'info');
            },
            onToast: (msg, kind) => this.callbacks.onToast?.(msg, kind),
        });
        this.handleResize();
        this.centerCamera();
        this.bindEvents();
    }
    start() {
        this.lastFrameTime = performance.now();
        this.syncUI();
        const loop = (now) => {
            const rawDt = Math.min(0.1, (now - this.lastFrameTime) / 1000);
            this.lastFrameTime = now;
            this.updateCameraKeyboard(rawDt);
            if (this.speed > 0) {
                this.accumulator += rawDt * this.speed;
                let steps = 0;
                while (this.accumulator >= FIXED_DT && steps < 6) {
                    this.sim.update(FIXED_DT);
                    this.accumulator -= FIXED_DT;
                    steps++;
                }
            }
            this.renderer.render(this.sim, this.camera, this.dpr, this.hoverTile, this.tool, this.selectedBuildingId, this.activePatrolStaffId);
            this.uiSyncTimer += rawDt;
            if (this.uiSyncTimer >= 0.25) {
                this.uiSyncTimer = 0;
                this.syncUI();
            }
            this.rafId = requestAnimationFrame(loop);
        };
        this.rafId = requestAnimationFrame(loop);
    }
    stop() {
        cancelAnimationFrame(this.rafId);
    }
    // ---- Tool, Rotation & Camera Controls ----
    setTool(tool) {
        this.tool = tool;
        if (tool.kind !== 'select') {
            this.selectedBuildingId = null;
            this.callbacks.onSelectBuilding?.(null);
        }
        if (tool.kind === 'patrol') {
            this.activePatrolStaffId = tool.staffId;
        }
        else if (this.activePatrolStaffId) {
            this.activePatrolStaffId = null;
        }
        this.updateCanvasCursor();
        this.callbacks.onToolChange?.(tool);
    }
    rotateCurrentTool() {
        if (this.tool.kind === 'build') {
            const nextRot = ((this.tool.rotation + 1) % 4);
            this.audio.playClick();
            this.setTool({ ...this.tool, rotation: nextRot });
            return;
        }
        if (this.tool.kind === 'move' && this.tool.pickedBuildingId) {
            const nextRot = ((this.tool.rotation + 1) % 4);
            this.audio.playClick();
            this.setTool({ ...this.tool, rotation: nextRot });
            return;
        }
        this.callbacks.onToast?.('เลือกสิ่งปลูกสร้างหรือกดย้ายก่อนหมุน (คีย์ R)', 'info');
    }
    setSpeed(speed) {
        this.speed = speed;
        this.audio.playClick();
        this.callbacks.onSpeedChange?.(speed);
    }
    zoomBy(delta) {
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.camera.zoom + delta));
        this.camera.zoom = Math.round(nextZoom * 20) / 20;
        this.clampCamera();
    }
    zoomIn() {
        this.audio.playClick();
        this.zoomBy(0.25);
    }
    zoomOut() {
        this.audio.playClick();
        this.zoomBy(-0.25);
    }
    centerCamera() {
        const isNarrow = window.innerWidth < 768;
        const isShort = window.innerHeight < 520;
        this.camera.x = (ENTRANCE_X + 1.5) * TILE_SIZE;
        this.camera.y = 8 * TILE_SIZE;
        this.camera.zoom = isNarrow || isShort ? 0.9 : 1.35;
        this.clampCamera();
    }
    focusTile(tx, ty) {
        this.camera.x = (tx + 0.5) * TILE_SIZE;
        this.camera.y = (ty + 0.5) * TILE_SIZE;
        if (this.camera.zoom < 1.2)
            this.camera.zoom = 1.3;
        this.clampCamera();
    }
    // ---- World Tour Actions (Finance, Marketing, Land, Quests, Staff) ----
    adjustAdmissionFee(delta) {
        this.sim.setAdmissionFee(this.sim.admissionFee + delta);
        this.audio.playClick();
        this.syncUI();
    }
    borrowLoan() {
        const res = this.sim.borrowLoan();
        if (res.ok) {
            this.audio.playCoin();
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'กู้ไม่สำเร็จ', 'warn');
        }
    }
    repayLoan(amount) {
        const res = this.sim.repayLoan(amount);
        if (res.ok) {
            this.audio.playPlace();
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'คืนหนี้ไม่สำเร็จ', 'warn');
        }
    }
    startMarketing(type) {
        const res = this.sim.startMarketing(type);
        if (res.ok) {
            this.audio.playPlace();
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'เริ่มแคมเปญไม่สำเร็จ', 'warn');
        }
    }
    triggerFireworks() {
        const res = this.sim.triggerPaidFireworks();
        if (res.ok) {
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'จุดพลุไม่สำเร็จ', 'warn');
        }
    }
    buyLandPlot(plotId) {
        const res = this.sim.buyLandPlot(plotId);
        if (res.ok) {
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'ซื้อพื้นที่ไม่สำเร็จ', 'warn');
        }
    }
    claimQuest(id) {
        const res = this.sim.claimQuest(id);
        if (res.ok) {
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'รับรางวัลไม่ได้', 'warn');
        }
    }
    // ---- Auth & Admin Account Lifecycle (Supabase Cloud + Local Backup) ----
    async initSession() {
        const existing = await this.auth.restoreSession();
        if (existing) {
            await this.applyUserSession(existing, true);
        }
        return existing;
    }
    async loginUser(username, password) {
        const res = await this.auth.login(username, password);
        if (!res.ok || !res.user) {
            this.audio.playError();
            return { ok: false, reason: res.reason };
        }
        this.audio.playPlace();
        await this.applyUserSession(res.user, true);
        this.callbacks.onToast?.(res.user.role === 'admin'
            ? '👑 เข้าสู่ระบบผู้ดูแล (Admin) — เงินไม่จำกัดและเชื่อมฐานข้อมูล Supabase แล้ว!'
            : `🎉 ยินดีต้อนรับกลับคุณ ${res.user.username}! (เชื่อมคลาวด์ Supabase แล้ว)`, 'good');
        return { ok: true };
    }
    async registerUser(username, password) {
        const res = await this.auth.register(username, password);
        if (!res.ok || !res.user) {
            this.audio.playError();
            return { ok: false, reason: res.reason };
        }
        this.audio.playFireworks();
        await this.applyUserSession(res.user, false);
        this.callbacks.onToast?.(`🎉 สมัครสมาชิก "${res.user.username}" บน Supabase สำเร็จ!`, 'good');
        return { ok: true };
    }
    async logoutUser() {
        if (this.currentUser) {
            await saveParkToCloud(this.auth.getToken(), this.sim.exportSaveData(), this.currentUser.username);
        }
        await this.auth.logout();
        this.currentUser = null;
        this.sim.setAdminMode(false);
        this.callbacks.onAuthChange?.(null);
        this.syncUI();
    }
    async applyUserSession(user, loadSaved) {
        this.currentUser = user;
        this.sim.setAdminMode(user.role === 'admin');
        const loaded = loadSaved
            ? await loadParkFromCloud(this.auth.getToken(), user.username)
            : { data: null, fromCloud: false };
        if (loaded.data) {
            this.sim.importSaveData(loaded.data);
            if (user.role === 'admin')
                this.sim.setAdminMode(true);
        }
        else {
            this.sim.initStarterPark();
            if (user.role === 'admin')
                this.sim.setAdminMode(true);
        }
        this.selectedBuildingId = null;
        this.callbacks.onSelectBuilding?.(null);
        this.setTool({ kind: 'select' });
        this.centerCamera();
        this.callbacks.onAuthChange?.(user);
        this.callbacks.onWorldChange?.();
        this.syncUI();
    }
    async saveGame() {
        const res = await saveParkToCloud(this.auth.getToken(), this.sim.exportSaveData(), this.currentUser?.username);
        if (res.ok) {
            this.audio.playPlace();
            this.callbacks.onToast?.(res.syncedCloud
                ? `☁️ บันทึกสวนสนุกของ ${this.currentUser?.username} ขึ้น Supabase เรียบร้อยแล้ว!`
                : `💾 บันทึกสวนสนุกลงเครื่องเรียบร้อยแล้ว!`, 'good');
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.('ไม่สามารถบันทึกข้อมูลได้', 'warn');
        }
    }
    async loadGame() {
        const res = await loadParkFromCloud(this.auth.getToken(), this.currentUser?.username);
        if (!res.data) {
            this.audio.playError();
            this.callbacks.onToast?.('ยังไม่มีข้อมูลเซฟของบัญชีนี้', 'warn');
            return;
        }
        if (this.sim.importSaveData(res.data)) {
            if (this.currentUser?.role === 'admin')
                this.sim.setAdminMode(true);
            this.selectedBuildingId = null;
            this.callbacks.onSelectBuilding?.(null);
            this.setTool({ kind: 'select' });
            this.audio.playPlace();
            this.syncUI();
            this.callbacks.onStaffChange?.();
            this.callbacks.onWorldChange?.();
            this.callbacks.onToast?.(res.fromCloud ? '☁️ โหลดสวนสนุกจาก Supabase เรียบร้อยแล้ว!' : '📂 โหลดสวนสนุกจากเครื่องแล้ว!', 'good');
        }
    }
    resetPark() {
        this.sim.initStarterPark();
        this.selectedBuildingId = null;
        this.callbacks.onSelectBuilding?.(null);
        this.setTool({ kind: 'select' });
        this.centerCamera();
        this.audio.playPlace();
        this.syncUI();
        this.callbacks.onToast?.('เริ่มสร้าง Grand Park ใหม่แล้ว!', 'info');
    }
    startMovingSelected(id) {
        const b = this.sim.grid.buildings.get(id);
        if (!b || !CATALOG[b.type].movable)
            return;
        this.setTool({ kind: 'move', pickedBuildingId: id, rotation: b.rotation });
        this.callbacks.onToast?.(`เลือกตำแหน่งใหม่สำหรับ "${CATALOG[b.type].name}" (กด R หรือ ↻ เพื่อหมุน)`, 'info');
    }
    deleteSelected(id) {
        const b = this.sim.grid.buildings.get(id);
        if (!b)
            return;
        const res = this.sim.deleteBuildingAt(b.x, b.y);
        if (res.ok) {
            this.audio.playDelete();
            this.selectedBuildingId = null;
            this.callbacks.onSelectBuilding?.(null);
            this.syncUI();
            this.callbacks.onToast?.(`ลบ "${res.name}" คืนเงิน ฿${res.refund}`, 'info');
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'ลบไม่ได้', 'warn');
        }
    }
    adjustBuildingPrice(id, delta) {
        const b = this.sim.grid.buildings.get(id);
        if (!b)
            return;
        const res = this.sim.setBuildingPrice(id, b.price + delta);
        if (res.ok) {
            this.audio.playClick();
            this.callbacks.onSelectBuilding?.(b);
        }
    }
    emergencyRepair(id) {
        const res = this.sim.emergencyRepairBuilding(id);
        if (res.ok) {
            this.audio.playPlace();
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'ซ่อมไม่สำเร็จ', 'warn');
        }
    }
    hireStaff(type) {
        const res = this.sim.hireStaff(type);
        if (res.ok && res.staff) {
            this.audio.playPlace();
            this.syncUI();
            this.callbacks.onToast?.(`จ้าง ${res.staff.name} (${STAFF_CATALOG[type].name}) แล้ว!`, 'good');
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'จ้างไม่สำเร็จ', 'warn');
        }
    }
    fireStaff(id) {
        if (this.tool.kind === 'patrol' && this.tool.staffId === id) {
            this.setTool({ kind: 'select' });
        }
        if (this.sim.fireStaff(id)) {
            this.audio.playDelete();
            this.syncUI();
        }
    }
    startPatrolEdit(staffId, erase = false) {
        const s = this.sim.staff.find((m) => m.id === staffId);
        if (!s)
            return;
        this.audio.playClick();
        this.setTool({ kind: 'patrol', staffId, erase });
        this.callbacks.onToast?.(`แตะหรือลากบนกริดเพื่อกำหนดเขตเดินของ ${s.name}`, 'info');
    }
    clearPatrolZone(staffId) {
        this.sim.clearPatrolZone(staffId);
        this.audio.playClick();
        this.callbacks.onToast?.('ล้างเขตเดินแล้ว (พนักงานจะเดินทั่วทั้งสวน)', 'info');
    }
    syncUI() {
        this.callbacks.onStatsChange?.(this.sim.getStats());
        if (this.selectedBuildingId) {
            const b = this.sim.grid.buildings.get(this.selectedBuildingId) ?? null;
            if (!b)
                this.selectedBuildingId = null;
            this.callbacks.onSelectBuilding?.(b);
        }
    }
    screenToTile(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        const sx = clientX - rect.left;
        const sy = clientY - rect.top;
        const worldX = (sx - rect.width / 2) / this.camera.zoom + this.camera.x;
        const worldY = (sy - rect.height / 2) / this.camera.zoom + this.camera.y;
        return {
            x: Math.floor(worldX / TILE_SIZE),
            y: Math.floor(worldY / TILE_SIZE),
        };
    }
    clampCamera() {
        const mapW = GRID_WIDTH * TILE_SIZE;
        const mapH = GRID_HEIGHT * TILE_SIZE;
        const margin = 160;
        this.camera.x = Math.max(-margin, Math.min(mapW + margin, this.camera.x));
        this.camera.y = Math.max(-margin, Math.min(mapH + margin, this.camera.y));
    }
    updateCameraKeyboard(dt) {
        const moveSpeed = 360 / this.camera.zoom;
        let dx = 0;
        let dy = 0;
        if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp'))
            dy -= 1;
        if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown'))
            dy += 1;
        if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft'))
            dx -= 1;
        if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight'))
            dx += 1;
        if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy);
            this.camera.x += (dx / len) * moveSpeed * dt;
            this.camera.y += (dy / len) * moveSpeed * dt;
            this.clampCamera();
        }
    }
    updateCanvasCursor() {
        if (this.isPanning)
            this.canvas.style.cursor = 'grabbing';
        else if (this.spaceHeld)
            this.canvas.style.cursor = 'grab';
        else if (this.tool.kind === 'select')
            this.canvas.style.cursor = 'default';
        else
            this.canvas.style.cursor = 'crosshair';
    }
    isContinuousPaintTool() {
        if (this.tool.kind === 'delete' || this.tool.kind === 'patrol')
            return true;
        if (this.tool.kind === 'build') {
            const def = CATALOG[this.tool.buildingType];
            return this.tool.buildingType === 'path' || this.tool.buildingType === 'queue' || (def.category === 'decor' && def.width === 1 && def.height === 1);
        }
        return false;
    }
    handlePrimaryAction(tile, isDrag) {
        if (!this.sim.grid.inBounds(tile.x, tile.y))
            return;
        const tileKey = `${tile.x},${tile.y}`;
        if (isDrag && tileKey === this.lastPaintedTileKey)
            return;
        this.lastPaintedTileKey = tileKey;
        if (this.tool.kind === 'patrol') {
            const changed = this.sim.setPatrolTile(this.tool.staffId, tile.x, tile.y, !this.tool.erase);
            if (changed) {
                if (!isDrag)
                    this.audio.playClick();
                this.callbacks.onStaffChange?.();
            }
            return;
        }
        if (this.tool.kind === 'build') {
            const def = CATALOG[this.tool.buildingType];
            if (isDrag &&
                this.tool.buildingType !== 'path' &&
                this.tool.buildingType !== 'queue' &&
                !(def.category === 'decor' && def.width === 1 && def.height === 1)) {
                return;
            }
            const res = this.sim.placeBuilding(this.tool.buildingType, tile.x, tile.y, this.tool.rotation);
            if (res.ok) {
                this.audio.playPlace();
                this.syncUI();
            }
            else if (!isDrag) {
                this.audio.playError();
                this.callbacks.onToast?.(res.reason ?? 'วางไม่ได้', 'warn');
            }
            return;
        }
        if (this.tool.kind === 'delete') {
            const res = this.sim.deleteBuildingAt(tile.x, tile.y);
            if (res.ok) {
                this.audio.playDelete();
                this.syncUI();
                if (!isDrag)
                    this.callbacks.onToast?.(`ลบ "${res.name}" คืนเงิน ฿${res.refund}`, 'info');
            }
            else if (!isDrag && res.reason) {
                this.audio.playError();
                this.callbacks.onToast?.(res.reason, 'warn');
            }
            return;
        }
        if (this.tool.kind === 'move' && !isDrag) {
            if (!this.tool.pickedBuildingId) {
                const b = this.sim.grid.getBuildingAt(tile.x, tile.y);
                if (b && CATALOG[b.type].movable) {
                    this.audio.playClick();
                    this.setTool({ kind: 'move', pickedBuildingId: b.id, rotation: b.rotation });
                    this.callbacks.onToast?.(`กำลังย้าย "${CATALOG[b.type].name}" — แตะ/คลิกตำแหน่งใหม่`, 'info');
                }
                else {
                    this.audio.playError();
                    this.callbacks.onToast?.('เลือกเครื่องเล่น ร้านค้า หรือของตกแต่งที่ต้องการย้าย', 'warn');
                }
            }
            else {
                const res = this.sim.moveBuilding(this.tool.pickedBuildingId, tile.x, tile.y, this.tool.rotation);
                if (res.ok) {
                    this.audio.playPlace();
                    this.setTool({ kind: 'move', pickedBuildingId: null, rotation: 0 });
                    this.syncUI();
                }
                else {
                    this.audio.playError();
                    this.callbacks.onToast?.(res.reason ?? 'ย้ายไม่สำเร็จ', 'warn');
                }
            }
            return;
        }
        if (this.tool.kind === 'select' && !isDrag) {
            // Clicking a locked expansion plot offers quick purchase!
            const lockedPlot = this.sim.grid.getLockedPlotAt(tile.x, tile.y);
            if (lockedPlot) {
                const pDef = LAND_PLOTS[lockedPlot];
                if (window.confirm(`ต้องการซื้อขยาย "${pDef.name}" ในราคา ฿${pDef.cost.toLocaleString()} หรือไม่?`)) {
                    this.buyLandPlot(lockedPlot);
                }
                return;
            }
            const b = this.sim.grid.getBuildingAt(tile.x, tile.y);
            if (b && b.type !== 'path' && b.type !== 'queue') {
                this.selectedBuildingId = b.id;
                this.audio.playClick();
                this.callbacks.onSelectBuilding?.(b);
            }
            else {
                this.selectedBuildingId = null;
                this.callbacks.onSelectBuilding?.(null);
            }
        }
    }
    bindEvents() {
        window.addEventListener('resize', this.handleResize);
        window.addEventListener('orientationchange', () => setTimeout(this.handleResize, 100));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
        // Mouse
        this.canvas.addEventListener('mousedown', (e) => {
            if (e.button === 1 || e.button === 2 || (e.button === 0 && this.spaceHeld)) {
                this.isPanning = true;
                if (this.spaceHeld)
                    this.spaceDragged = true;
                this.panStartX = e.clientX;
                this.panStartY = e.clientY;
                this.camStartX = this.camera.x;
                this.camStartY = this.camera.y;
                this.updateCanvasCursor();
                return;
            }
            if (e.button === 0) {
                this.isPainting = true;
                this.lastPaintedTileKey = '';
                const tile = this.screenToTile(e.clientX, e.clientY);
                this.hoverTile = tile;
                this.handlePrimaryAction(tile, false);
            }
        });
        window.addEventListener('mousemove', (e) => {
            if (this.isPanning) {
                const dx = (e.clientX - this.panStartX) / this.camera.zoom;
                const dy = (e.clientY - this.panStartY) / this.camera.zoom;
                this.camera.x = this.camStartX - dx;
                this.camera.y = this.camStartY - dy;
                this.clampCamera();
                return;
            }
            const tile = this.screenToTile(e.clientX, e.clientY);
            this.hoverTile = tile;
            if (this.isPainting)
                this.handlePrimaryAction(tile, true);
        });
        window.addEventListener('mouseup', (e) => {
            if (e.button === 2 && this.isPanning) {
                const moved = Math.hypot(e.clientX - this.panStartX, e.clientY - this.panStartY);
                if (moved < 5 && this.tool.kind !== 'select')
                    this.setTool({ kind: 'select' });
            }
            this.isPanning = false;
            this.isPainting = false;
            this.lastPaintedTileKey = '';
            this.updateCanvasCursor();
        });
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.zoomBy(e.deltaY < 0 ? 0.2 : -0.2);
        }, { passive: false });
        // Hybrid Touch
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                this.activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
            }
            if (this.activeTouches.size === 2) {
                const pts = Array.from(this.activeTouches.values());
                this.touchMode = 'pinch';
                this.pinchStartDist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
                this.pinchStartZoom = this.camera.zoom;
                this.pinchStartMidX = (pts[0].x + pts[1].x) / 2;
                this.pinchStartMidY = (pts[0].y + pts[1].y) / 2;
                this.camStartX = this.camera.x;
                this.camStartY = this.camera.y;
                this.hoverTile = null;
                return;
            }
            if (this.activeTouches.size === 1) {
                const pt = Array.from(this.activeTouches.values())[0];
                this.touchStartX = pt.x;
                this.touchStartY = pt.y;
                this.camStartX = this.camera.x;
                this.camStartY = this.camera.y;
                this.lastPaintedTileKey = '';
                this.hoverTile = this.screenToTile(pt.x, pt.y);
                if (this.isContinuousPaintTool()) {
                    this.touchMode = 'single_paint';
                    this.handlePrimaryAction(this.hoverTile, false);
                }
                else {
                    this.touchMode = 'single_pending';
                }
            }
        }, { passive: false });
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (this.activeTouches.has(t.identifier)) {
                    this.activeTouches.set(t.identifier, { x: t.clientX, y: t.clientY });
                }
            }
            if (this.touchMode === 'pinch' && this.activeTouches.size >= 2) {
                const pts = Array.from(this.activeTouches.values());
                const dist = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
                const midX = (pts[0].x + pts[1].x) / 2;
                const midY = (pts[0].y + pts[1].y) / 2;
                const newZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, this.pinchStartZoom * (dist / this.pinchStartDist)));
                this.camera.zoom = Math.round(newZoom * 20) / 20;
                const dx = (midX - this.pinchStartMidX) / this.camera.zoom;
                const dy = (midY - this.pinchStartMidY) / this.camera.zoom;
                this.camera.x = this.camStartX - dx;
                this.camera.y = this.camStartY - dy;
                this.clampCamera();
                return;
            }
            if (this.activeTouches.size === 1) {
                const pt = Array.from(this.activeTouches.values())[0];
                const moved = Math.hypot(pt.x - this.touchStartX, pt.y - this.touchStartY);
                if (this.touchMode === 'single_paint') {
                    const tile = this.screenToTile(pt.x, pt.y);
                    this.hoverTile = tile;
                    this.handlePrimaryAction(tile, true);
                }
                else if (this.touchMode === 'single_pending') {
                    if (moved > 10) {
                        if (this.tool.kind === 'select')
                            this.touchMode = 'single_pan';
                        else
                            this.hoverTile = this.screenToTile(pt.x, pt.y);
                    }
                }
                else if (this.touchMode === 'single_pan') {
                    const dx = (pt.x - this.touchStartX) / this.camera.zoom;
                    const dy = (pt.y - this.touchStartY) / this.camera.zoom;
                    this.camera.x = this.camStartX - dx;
                    this.camera.y = this.camStartY - dy;
                    this.clampCamera();
                }
            }
        }, { passive: false });
        const endTouch = (e) => {
            e.preventDefault();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                const lastPos = this.activeTouches.get(t.identifier);
                this.activeTouches.delete(t.identifier);
                if (this.touchMode === 'single_pending' && this.activeTouches.size === 0 && lastPos) {
                    const tile = this.screenToTile(lastPos.x, lastPos.y);
                    this.hoverTile = tile;
                    this.handlePrimaryAction(tile, false);
                }
            }
            if (this.activeTouches.size === 0) {
                this.touchMode = 'none';
                this.lastPaintedTileKey = '';
            }
            else if (this.activeTouches.size === 1 && this.touchMode === 'pinch') {
                this.touchMode = 'none';
            }
        };
        this.canvas.addEventListener('touchend', endTouch, { passive: false });
        this.canvas.addEventListener('touchcancel', endTouch, { passive: false });
        // Keyboard Shortcuts
        window.addEventListener('keydown', (e) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
                return;
            this.keysPressed.add(e.code);
            if (e.code === 'Space') {
                e.preventDefault();
                if (!this.spaceHeld) {
                    this.spaceHeld = true;
                    this.spaceDragged = false;
                    this.updateCanvasCursor();
                }
                return;
            }
            if (e.code === 'Escape') {
                this.setTool({ kind: 'select' });
                return;
            }
            if (e.code === 'KeyR') {
                this.rotateCurrentTool();
                return;
            }
            if (e.code === 'KeyP') {
                this.setSpeed(this.speed === 0 ? 1 : 0);
                return;
            }
            if (e.code === 'KeyM') {
                this.setTool({ kind: 'move', pickedBuildingId: null, rotation: 0 });
                return;
            }
            if (e.code === 'KeyX') {
                this.setTool({ kind: 'delete' });
                return;
            }
            if (e.key >= '1' && e.key <= '9') {
                const match = BUILDABLE_LIST.find((def) => def.hotkey === e.key);
                if (match && this.sim.isBuildingUnlocked(match.type)) {
                    this.audio.playClick();
                    this.setTool({ kind: 'build', buildingType: match.type, rotation: 0 });
                }
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keysPressed.delete(e.code);
            if (e.code === 'Space') {
                const wasDragged = this.spaceDragged;
                this.spaceHeld = false;
                this.spaceDragged = false;
                this.updateCanvasCursor();
                if (!wasDragged)
                    this.setSpeed(this.speed === 0 ? 1 : 0);
            }
        });
    }
}
