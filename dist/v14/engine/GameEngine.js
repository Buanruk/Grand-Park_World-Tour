import { BUILDABLE_LIST, CATALOG, isPathFloorType, LAND_PLOTS, STAFF_CATALOG } from '../data/catalog.js';
import { ParkRenderer } from '../render/Renderer.js';
import { SpriteAtlas, TILE_SIZE } from '../render/Sprites.js';
import { ENTRANCE_GATE_TILE, ENTRANCE_X, GRID_HEIGHT, GRID_WIDTH } from '../simulation/Grid.js';
import { ParkSimulation } from '../simulation/Simulation.js';
import { AudioEngine } from './AudioEngine.js';
import { AuthService } from './AuthService.js';
import { fetchVisitPark, loadParkFromCloud, saveParkToCloud, toggleParkLike, } from './Storage.js';
const FIXED_DT = 1 / 30;
const MIN_ZOOM = 0.55;
const MAX_ZOOM = 2.75;
export class GameEngine {
    constructor(canvas, callbacks = {}) {
        this.canvas = canvas;
        this.auth = new AuthService();
        this.currentUser = null;
        this.visitState = null;
        this.savedOwnParkBackup = null;
        this.minimapCanvas = null;
        this.autoSaveTimer = 0;
        this.camera = {
            x: (ENTRANCE_X + 1.5) * TILE_SIZE,
            y: 8 * TILE_SIZE,
            zoom: 1.4,
        };
        this.dpr = 1;
        this.tool = { kind: 'select' };
        this.speed = 1;
        this.selectedBuildingId = null;
        this.selectedGuestId = null;
        this.activePatrolStaffId = null;
        this.hoverTile = null;
        // Planet Coaster Walk-in-Park Mode!
        this.walkAvatar = {
            active: false,
            x: ENTRANCE_GATE_TILE.x + 0.5,
            y: ENTRANCE_GATE_TILE.y + 1.5,
            facing: 1,
            walkPhase: 0,
            ridingBuildingId: null,
            rideTimer: 0,
        };
        this.touchMoveVec = { x: 0, y: 0 };
        this.lastNearbyRideId = null;
        this.rideCamStartedFromWalk = false;
        this.rideCamUiTimer = 0;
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
            if (this.walkAvatar.ridingBuildingId) {
                this.updateRideCam(rawDt);
            }
            else if (this.walkAvatar.active) {
                this.updateWalkAvatar(rawDt);
            }
            if (this.speed > 0) {
                this.accumulator += rawDt * this.speed;
                let steps = 0;
                while (this.accumulator >= FIXED_DT && steps < 6) {
                    this.sim.update(FIXED_DT);
                    this.accumulator -= FIXED_DT;
                    steps++;
                }
            }
            this.renderer.render(this.sim, this.camera, this.dpr, this.walkAvatar.active ? null : this.hoverTile, this.walkAvatar.active ? { kind: 'select' } : this.tool, this.selectedBuildingId, this.activePatrolStaffId, this.walkAvatar);
            if (this.minimapCanvas) {
                this.renderer.renderMinimap(this.minimapCanvas, this.sim, this.camera);
            }
            // Cloud Auto-Save every 90 seconds for logged-in users (paused while visiting friends)
            if (this.currentUser && !this.visitState && this.speed > 0) {
                this.autoSaveTimer += rawDt;
                if (this.autoSaveTimer >= 90) {
                    this.autoSaveTimer = 0;
                    this.autoSaveQuiet();
                }
            }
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
        // Instant 1-click rotation of currently selected building (or hovered building on map!)
        const targetId = this.selectedBuildingId ??
            (this.hoverTile ? this.sim.grid.getBuildingIdAt(this.hoverTile.x, this.hoverTile.y) : null);
        if (targetId) {
            this.rotatePlacedBuilding(targetId);
            return;
        }
        this.callbacks.onToast?.('แตะสิ่งปลูกสร้างบนแผนที่ หรือเลือกของที่จะสร้าง แล้วกด 🔄 หมุนได้เลย', 'info');
    }
    rotatePlacedBuilding(id) {
        if (this.visitState) {
            this.callbacks.onToast?.('โหมดเยี่ยมชมสวนเพื่อนไม่สามารถแก้ไขได้', 'warn');
            return;
        }
        const res = this.sim.rotateBuildingInPlace(id);
        if (res.ok) {
            this.audio.playClick();
            const b = this.sim.grid.buildings.get(id) ?? null;
            if (this.selectedBuildingId === id) {
                this.callbacks.onSelectBuilding?.(b);
            }
            this.callbacks.onToolChange?.(this.tool);
        }
        else if (res.reason) {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason, 'warn');
        }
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
    attachMinimap(canvas) {
        this.minimapCanvas = canvas;
        const jumpFromEvent = (clientX, clientY) => {
            const rect = canvas.getBoundingClientRect();
            const nx = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
            const ny = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
            this.camera.x = nx * GRID_WIDTH * TILE_SIZE;
            this.camera.y = ny * GRID_HEIGHT * TILE_SIZE;
            this.clampCamera();
        };
        let dragging = false;
        canvas.addEventListener('mousedown', (e) => {
            dragging = true;
            jumpFromEvent(e.clientX, e.clientY);
        });
        window.addEventListener('mousemove', (e) => {
            if (dragging)
                jumpFromEvent(e.clientX, e.clientY);
        });
        window.addEventListener('mouseup', () => {
            dragging = false;
        });
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches[0]) {
                e.preventDefault();
                jumpFromEvent(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: false });
    }
    upgradeBuilding(id) {
        if (this.visitState)
            return;
        const res = this.sim.upgradeBuilding(id);
        if (res.ok) {
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'อัปเกรดไม่สำเร็จ', 'warn');
        }
    }
    startParade() {
        if (this.visitState)
            return;
        const res = this.sim.startParade(false);
        if (res.ok) {
            this.syncUI();
        }
        else {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'จัดพาเหรดไม่สำเร็จ', 'warn');
        }
    }
    captureParkPhoto() {
        // Export current crisp pixel-art canvas with watermark badge as PNG!
        const out = document.createElement('canvas');
        out.width = this.canvas.width;
        out.height = this.canvas.height;
        const octx = out.getContext('2d');
        octx.imageSmoothingEnabled = false;
        octx.drawImage(this.canvas, 0, 0);
        // Subtle pixel-art watermark in bottom-left
        const pad = Math.round(14 * this.dpr);
        const boxW = Math.round(250 * this.dpr);
        const boxH = Math.round(34 * this.dpr);
        octx.fillStyle = 'rgba(25, 22, 36, 0.82)';
        octx.fillRect(pad, out.height - boxH - pad, boxW, boxH);
        octx.strokeStyle = '#ffe169';
        octx.lineWidth = Math.max(2, Math.round(2 * this.dpr));
        octx.strokeRect(pad, out.height - boxH - pad, boxW, boxH);
        octx.fillStyle = '#ffe169';
        octx.font = `bold ${Math.round(14 * this.dpr)}px "IBM Plex Sans Thai", sans-serif`;
        const owner = this.visitState?.username ?? this.currentUser?.username ?? 'Guest';
        octx.fillText(`🌍 Grand Park: ${owner}`, pad + Math.round(10 * this.dpr), out.height - pad - Math.round(11 * this.dpr));
        const link = document.createElement('a');
        link.download = `grand-park-${owner}.png`;
        link.href = out.toDataURL('image/png');
        link.click();
        this.audio.playPlace();
        this.callbacks.onToast?.('📸 บันทึกรูปภาพสวนสนุกเป็นไฟล์ PNG แล้ว!', 'good');
    }
    async visitPlayerPark(targetUsername) {
        if (this.currentUser && this.currentUser.username === targetUsername.toLowerCase()) {
            this.callbacks.onToast?.('นี่คือสวนสนุกของคุณเองอยู่แล้วครับ!', 'info');
            return;
        }
        const res = await fetchVisitPark(targetUsername, this.auth.getToken());
        if (!res.ok || !res.saveData || !res.username) {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'ไม่สามารถเยี่ยมชมสวนนี้ได้', 'warn');
            return;
        }
        // Backup our own park before entering Visit Mode!
        if (!this.visitState) {
            this.savedOwnParkBackup = this.sim.exportSaveData();
        }
        this.visitState = {
            username: res.username,
            starRating: res.starRating ?? 1,
            likesCount: res.likesCount ?? 0,
            liked: Boolean(res.liked),
        };
        this.sim.setAdminMode(false);
        this.sim.importSaveData(res.saveData);
        this.setTool({ kind: 'select' });
        this.centerCamera();
        this.callbacks.onVisitChange?.(this.visitState);
        this.syncUI();
        this.audio.playPlace();
        this.callbacks.onToast?.(`👀 กำลังเยี่ยมชมสวนสนุกของ ${res.username} (โหมดดูอย่างเดียว)`, 'good');
    }
    exitVisitMode() {
        if (!this.visitState)
            return;
        this.visitState = null;
        if (this.savedOwnParkBackup) {
            this.sim.importSaveData(this.savedOwnParkBackup);
            this.savedOwnParkBackup = null;
        }
        if (this.currentUser?.role === 'admin') {
            this.sim.setAdminMode(true);
        }
        this.selectedBuildingId = null;
        this.selectedGuestId = null;
        this.callbacks.onSelectBuilding?.(null);
        this.callbacks.onSelectGuest?.(null);
        this.callbacks.onVisitChange?.(null);
        this.centerCamera();
        this.syncUI();
        this.audio.playClick();
        this.callbacks.onToast?.('🏠 กลับมาที่สวนสนุกของคุณแล้ว!', 'info');
    }
    async toggleLikeVisitedPark() {
        if (!this.visitState)
            return;
        const res = await toggleParkLike(this.auth.getToken(), this.visitState.username);
        if (!res.ok) {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason ?? 'กดถูกใจไม่สำเร็จ', 'warn');
            return;
        }
        this.visitState.liked = Boolean(res.liked);
        this.visitState.likesCount = res.likesCount ?? this.visitState.likesCount;
        this.audio.playCoin();
        this.callbacks.onVisitChange?.({ ...this.visitState });
        this.callbacks.onToast?.(this.visitState.liked
            ? `❤️ กดถูกใจให้สวนของ ${this.visitState.username} แล้ว!`
            : `ยกเลิกถูกใจสวนของ ${this.visitState.username} แล้ว`, 'good');
    }
    async autoSaveQuiet() {
        if (!this.currentUser || this.visitState)
            return;
        const stats = this.sim.getStats();
        const res = await saveParkToCloud(this.auth.getToken(), this.sim.exportSaveData(), this.currentUser.username, stats.starRating, stats.guestCount);
        if (res.syncedCloud) {
            this.callbacks.onToast?.('☁️ ออโต้เซฟขึ้น Supabase แล้ว', 'info');
        }
    }
    async saveGame() {
        if (this.visitState) {
            this.callbacks.onToast?.('ไม่สามารถเซฟระหว่างเยี่ยมชมสวนเพื่อนได้', 'warn');
            return;
        }
        const stats = this.sim.getStats();
        const res = await saveParkToCloud(this.auth.getToken(), this.sim.exportSaveData(), this.currentUser?.username, stats.starRating, stats.guestCount);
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
        if (this.selectedGuestId) {
            const g = this.sim.guests.find((x) => x.id === this.selectedGuestId) ?? null;
            if (!g)
                this.selectedGuestId = null;
            this.callbacks.onSelectGuest?.(g);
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
            return isPathFloorType(this.tool.buildingType) || this.tool.buildingType === 'queue' || (def.category === 'decor' && def.width === 1 && def.height === 1);
        }
        return false;
    }
    handlePrimaryAction(tile, isDrag) {
        if (!this.sim.grid.inBounds(tile.x, tile.y))
            return;
        // Block editing tools while visiting another player's park
        if (this.visitState && this.tool.kind !== 'select') {
            this.setTool({ kind: 'select' });
            return;
        }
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
                !isPathFloorType(this.tool.buildingType) &&
                this.tool.buildingType !== 'queue' &&
                !(def.category === 'decor' && def.width === 1 && def.height === 1)) {
                return;
            }
            const res = this.sim.placeBuilding(this.tool.buildingType, tile.x, tile.y, this.tool.rotation);
            if (res.ok) {
                this.audio.playPlace();
                // Auto-switch back to Pan/Select mode after placing Rides, Shops, or Decor to prevent accidental double-placement!
                const isPathOrQueue = isPathFloorType(this.tool.buildingType) || this.tool.buildingType === 'queue';
                if (!isPathOrQueue) {
                    this.setTool({ kind: 'select' });
                }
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
            // Check if clicking directly on a visible NPC guest first (Guest Inspector!)
            const clickedGuest = this.sim.guests.find((g) => g.state !== 'using_building' && Math.hypot(g.x - (tile.x + 0.5), g.y - (tile.y + 0.5)) < 0.72);
            if (clickedGuest) {
                this.selectedGuestId = clickedGuest.id;
                this.selectedBuildingId = null;
                this.audio.playClick();
                this.callbacks.onSelectBuilding?.(null);
                this.callbacks.onSelectGuest?.(clickedGuest);
                return;
            }
            // Clicking a locked expansion plot offers quick purchase (only in own park)
            const lockedPlot = this.sim.grid.getLockedPlotAt(tile.x, tile.y);
            if (lockedPlot && !this.visitState) {
                const pDef = LAND_PLOTS[lockedPlot];
                if (window.confirm(`ต้องการซื้อขยาย "${pDef.name}" ในราคา ฿${pDef.cost.toLocaleString()} หรือไม่?`)) {
                    this.buyLandPlot(lockedPlot);
                }
                return;
            }
            const b = this.sim.grid.getBuildingAt(tile.x, tile.y);
            if (b && !isPathFloorType(b.type) && b.type !== 'queue') {
                this.selectedBuildingId = b.id;
                this.selectedGuestId = null;
                this.audio.playClick();
                this.callbacks.onSelectGuest?.(null);
                this.callbacks.onSelectBuilding?.(b);
            }
            else {
                this.selectedBuildingId = null;
                this.selectedGuestId = null;
                this.callbacks.onSelectBuilding?.(null);
                this.callbacks.onSelectGuest?.(null);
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
                    if (moved > 12) {
                        // Always allow 1-finger drag to pan cleanly when not painting continuous paths/queues!
                        this.touchMode = 'single_pan';
                        this.hoverTile = null;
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
                if (this.walkAvatar.ridingBuildingId) {
                    this.stopRideCam();
                    return;
                }
                this.setTool({ kind: 'select' });
                return;
            }
            if (e.code === 'KeyF') {
                this.toggleWalkMode();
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
                if (!wasDragged) {
                    if (this.walkAvatar.ridingBuildingId) {
                        this.triggerRideCamCheer();
                    }
                    else {
                        this.setSpeed(this.speed === 0 ? 1 : 0);
                    }
                }
            }
        });
    }
    // ---- Planet Coaster Walk-in-Park Mode & Interactive Ride Cam ----
    toggleWalkMode() {
        if (this.walkAvatar.ridingBuildingId) {
            this.stopRideCam(false);
        }
        const next = !this.walkAvatar.active;
        this.walkAvatar.active = next;
        this.walkAvatar.ridingBuildingId = null;
        this.walkAvatar.rideTimer = 0;
        this.touchMoveVec = { x: 0, y: 0 };
        if (next) {
            this.setTool({ kind: 'select' });
            this.selectedBuildingId = null;
            this.selectedGuestId = null;
            this.callbacks.onSelectBuilding?.(null);
            this.callbacks.onSelectGuest?.(null);
            const tx = Math.max(1, Math.min(GRID_WIDTH - 2, Math.floor(this.camera.x / TILE_SIZE)));
            const ty = Math.max(2, Math.min(GRID_HEIGHT - 2, Math.floor(this.camera.y / TILE_SIZE)));
            this.walkAvatar.x = tx + 0.5;
            this.walkAvatar.y = ty + 0.5;
            this.camera.zoom = 2.25;
            this.audio.playClick();
            this.callbacks.onToast?.('🚶 โหมดเดินชมสวนเปิดแล้ว! เดินไปใกล้เครื่องเล่นเพื่อกดขึ้นเล่นจริงได้เลย', 'good');
        }
        else {
            this.camera.zoom = window.innerWidth < 768 ? 0.9 : 1.35;
            this.audio.playClick();
        }
        this.lastNearbyRideId = null;
        this.callbacks.onWalkChange?.(next, next ? this.getNearbyRideForAvatar() : null);
    }
    setWalkInput(dx, dy) {
        this.touchMoveVec = { x: dx, y: dy };
    }
    getNearbyRideForAvatar() {
        let best = null;
        let bestDist = 2.6;
        for (const b of this.sim.grid.buildings.values()) {
            const cat = CATALOG[b.type].category;
            if (cat !== 'ride' && cat !== 'shop')
                continue;
            const cx = b.x + b.width * 0.5;
            const cy = b.y + b.height * 0.5;
            const d = Math.hypot(cx - this.walkAvatar.x, cy - this.walkAvatar.y);
            const reach = Math.max(b.width, b.height) * 0.65 + 1.25;
            if (d <= reach && d < bestDist + reach * 0.35) {
                best = b;
                bestDist = d;
            }
        }
        return best;
    }
    rideNearbyAvatar() {
        if (!this.walkAvatar.active)
            return;
        const target = this.getNearbyRideForAvatar();
        if (!target) {
            this.callbacks.onToast?.('เดินไปใกล้ๆ เครื่องเล่นหรือร้านค้าก่อนนะครับ', 'info');
            return;
        }
        const def = CATALOG[target.type];
        if (def.category === 'ride') {
            this.startRideCam(target.id, true);
            return;
        }
        // Shop quick snack interaction!
        this.audio.playCoin();
        this.sim.addFloatingText(target.x + 0.5, target.y, `😋 อร่อยที่ ${def.name}!`, '#ffe169');
        this.callbacks.onToast?.(`🍧 แวะชิมของอร่อยที่ "${def.name}" สดชื่นสุดๆ!`, 'good');
    }
    startRideCam(buildingId, fromWalk = false) {
        const b = this.sim.grid.buildings.get(buildingId);
        if (!b)
            return;
        const def = CATALOG[b.type];
        if (def.category !== 'ride')
            return;
        if (b.broken) {
            this.audio.playError();
            this.callbacks.onToast?.(`🔧 "${def.name}" เสียอยู่ ต้องซ่อมก่อนขึ้นเล่นครับ`, 'warn');
            return;
        }
        // Clear previous ridden building if switching
        if (this.walkAvatar.ridingBuildingId) {
            const prev = this.sim.grid.buildings.get(this.walkAvatar.ridingBuildingId);
            if (prev)
                prev.playerRiding = false;
        }
        this.rideCamStartedFromWalk = fromWalk || this.walkAvatar.active;
        this.walkAvatar.ridingBuildingId = b.id;
        this.walkAvatar.handsUpTimer = 0.8;
        b.playerRiding = true;
        if (b.ridePhase === 'boarding') {
            b.ridePhase = 'launching';
        }
        if (this.speed === 0) {
            this.setSpeed(1);
        }
        this.selectedBuildingId = null;
        this.selectedGuestId = null;
        this.callbacks.onSelectBuilding?.(null);
        this.callbacks.onSelectGuest?.(null);
        this.audio.playRideDispatch();
        this.sim.addFloatingText(b.x + b.width * 0.5, b.y, `🎢 ออกตัว ${def.name}!`, '#8cf0ff');
        this.emitRideCamTelemetry(b);
    }
    stopRideCam(restoreWalk = true) {
        const curId = this.walkAvatar.ridingBuildingId;
        if (curId) {
            const b = this.sim.grid.buildings.get(curId);
            if (b) {
                b.playerRiding = false;
                b.boostTimer = 0;
                this.walkAvatar.x = b.x + b.width * 0.5;
                this.walkAvatar.y = Math.min(GRID_HEIGHT - 0.6, b.y + b.height + 0.45);
            }
        }
        this.walkAvatar.ridingBuildingId = null;
        this.walkAvatar.handsUpTimer = 0;
        this.audio.playClick();
        if (restoreWalk && this.rideCamStartedFromWalk) {
            this.walkAvatar.active = true;
            this.camera.zoom = 2.25;
            this.callbacks.onWalkChange?.(true, this.getNearbyRideForAvatar());
        }
        else {
            this.walkAvatar.active = false;
            this.camera.zoom = window.innerWidth < 768 ? 1.0 : 1.45;
            this.callbacks.onWalkChange?.(false, null);
        }
        this.callbacks.onRideCamChange?.({
            active: false,
            building: null,
            speedKmh: 0,
            gForce: 1,
            phaseLabel: '',
            actionLabel: '',
            handsUp: false,
        });
    }
    triggerRideCamCheer() {
        const curId = this.walkAvatar.ridingBuildingId;
        const b = curId ? this.sim.grid.buildings.get(curId) : null;
        if (!b)
            return;
        this.walkAvatar.handsUpTimer = 2.0;
        this.audio.playThrillCheer();
        const pt = this.renderer.getRideVehiclePoint(b, 0, Math.max(1, b.occupants.length + 1));
        this.sim.addFloatingText(pt.x / TILE_SIZE, pt.y / TILE_SIZE - 0.5, '🙌 วู้ววว! สนุกสุดๆ ♥', '#ffe169');
        // Boost happiness of all guests riding or nearby!
        for (const g of this.sim.guests) {
            if (b.occupants.includes(g.id) || Math.hypot(g.x - (b.x + b.width / 2), g.y - (b.y + b.height / 2)) <= 4.5) {
                g.happiness = Math.min(100, g.happiness + 8);
                g.fun = Math.min(100, g.fun + 10);
            }
        }
        this.emitRideCamTelemetry(b);
    }
    triggerRideCamSpecial() {
        const curId = this.walkAvatar.ridingBuildingId;
        const b = curId ? this.sim.grid.buildings.get(curId) : null;
        if (!b)
            return;
        const def = CATALOG[b.type];
        const isWater = def.theme === 'water' ||
            b.type.includes('boat') ||
            b.type.includes('rapid') ||
            b.type.includes('gondola') ||
            b.type.includes('splash') ||
            b.type.includes('cruise');
        const isView = b.type === 'ferris' || b.type === 'neon_wheel' || b.type === 'balloon' || b.type === 'eiffel_view';
        const pt = this.renderer.getRideVehiclePoint(b, 0, Math.max(1, b.occupants.length + 1));
        const wx = pt.x / TILE_SIZE;
        const wy = pt.y / TILE_SIZE;
        if (isWater) {
            this.audio.playSplash();
            b.boostTimer = 2.5;
            this.sim.addFloatingText(wx, wy - 0.5, '💦 ซ่าาา! สาดน้ำกระจาย!', '#7ce8ff');
            for (let i = 0; i < 14; i++) {
                this.sim.fireworks.push({
                    x: wx,
                    y: wy - 0.2,
                    vx: (Math.random() - 0.5) * 3.4,
                    vy: -1.8 - Math.random() * 2.0,
                    color: i % 2 === 0 ? '#ffffff' : '#6ef5ff',
                    life: 0,
                    maxLife: 0.75,
                    size: 3,
                });
            }
        }
        else if (isView) {
            this.audio.playFireworks();
            this.sim.launchFireworks(4);
            this.sim.addFloatingText(wx, wy - 0.5, '📸 แชะ! วิวสวยระดับ 5 ดาว!', '#ffe169');
        }
        else {
            this.audio.playTurboBoost();
            b.boostTimer = 3.5;
            this.walkAvatar.handsUpTimer = 2.5;
            this.sim.addFloatingText(wx, wy - 0.5, '⚡ เทอร์โบบูสต์!!', '#ff9f43');
        }
        this.emitRideCamTelemetry(b);
    }
    cycleNextRideCam() {
        const rides = Array.from(this.sim.grid.buildings.values()).filter((b) => CATALOG[b.type].category === 'ride' && !b.broken);
        if (rides.length === 0)
            return;
        const idx = rides.findIndex((r) => r.id === this.walkAvatar.ridingBuildingId);
        const next = rides[(idx + 1) % rides.length];
        this.startRideCam(next.id, this.rideCamStartedFromWalk);
    }
    getSpecialActionLabel(b) {
        const def = CATALOG[b.type];
        if (def.theme === 'water' ||
            b.type.includes('boat') ||
            b.type.includes('rapid') ||
            b.type.includes('gondola') ||
            b.type.includes('splash') ||
            b.type.includes('cruise')) {
            return '💦 สาดน้ำ!';
        }
        if (b.type === 'ferris' || b.type === 'neon_wheel' || b.type === 'balloon' || b.type === 'eiffel_view') {
            return '📸 ถ่ายรูปวิว!';
        }
        return '⚡ บูสต์สปีด!';
    }
    emitRideCamTelemetry(b) {
        const totalSlots = Math.max(1, Math.min(6, b.occupants.length) + 1);
        const pt = this.renderer.getRideVehiclePoint(b, 0, totalSlots);
        const isCoaster = b.type.includes('coaster') || b.type === 'shinkansen' || b.type === 'looping_star' || b.type === 'timber_wolf' || b.type === 'inverted_raptor';
        const maxKmh = isCoaster ? 105 : b.type.includes('drop') || b.type === 'space_shuttle' ? 92 : 48;
        const speedKmh = Math.round(b.rideSpeed * maxKmh * (0.55 + pt.thrill * 0.55));
        const gForce = Number((1.0 + b.rideSpeed * pt.thrill * (isCoaster ? 2.4 : 1.4)).toFixed(1));
        this.callbacks.onRideCamChange?.({
            active: true,
            building: b,
            speedKmh,
            gForce,
            phaseLabel: pt.phaseNote,
            actionLabel: this.getSpecialActionLabel(b),
            handsUp: (this.walkAvatar.handsUpTimer ?? 0) > 0 || pt.armsUp,
        });
    }
    updateRideCam(rawDt) {
        const a = this.walkAvatar;
        const curId = a.ridingBuildingId;
        const b = curId ? this.sim.grid.buildings.get(curId) : null;
        if (!b || b.broken) {
            this.stopRideCam();
            return;
        }
        if ((a.handsUpTimer ?? 0) > 0) {
            a.handsUpTimer = Math.max(0, (a.handsUpTimer ?? 0) - rawDt);
        }
        const totalSlots = Math.max(1, Math.min(6, b.occupants.length) + 1);
        const pt = this.renderer.getRideVehiclePoint(b, 0, totalSlots);
        // Subtle high-G thrill shake when plunging at full speed!
        const shakeAmp = b.rideSpeed > 1.15 && pt.thrill > 0.7 ? (b.boostTimer > 0 ? 2.6 : 1.4) : 0;
        const sx = shakeAmp > 0 ? (Math.random() - 0.5) * shakeAmp : 0;
        const sy = shakeAmp > 0 ? (Math.random() - 0.5) * shakeAmp : 0;
        this.camera.x += (pt.x + sx - this.camera.x) * Math.min(1, rawDt * 12);
        this.camera.y += (pt.y - 6 + sy - this.camera.y) * Math.min(1, rawDt * 12);
        const targetZoom = 2.45 + pt.thrill * 0.22 + (b.boostTimer > 0 ? 0.12 : 0);
        this.camera.zoom += (Math.min(MAX_ZOOM, targetZoom) - this.camera.zoom) * Math.min(1, rawDt * 5);
        this.clampCamera();
        this.rideCamUiTimer += rawDt;
        if (this.rideCamUiTimer >= 0.15) {
            this.rideCamUiTimer = 0;
            this.emitRideCamTelemetry(b);
        }
    }
    updateWalkAvatar(rawDt) {
        const a = this.walkAvatar;
        let vx = this.touchMoveVec.x;
        let vy = this.touchMoveVec.y;
        if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft'))
            vx -= 1;
        if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight'))
            vx += 1;
        if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp'))
            vy -= 1;
        if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown'))
            vy += 1;
        if (vx !== 0 || vy !== 0) {
            const len = Math.hypot(vx, vy);
            vx /= len;
            vy /= len;
            const speed = 3.8; // tiles/sec
            a.x = Math.max(0.5, Math.min(GRID_WIDTH - 0.5, a.x + vx * speed * rawDt));
            a.y = Math.max(2.0, Math.min(GRID_HEIGHT - 0.5, a.y + vy * speed * rawDt));
            if (Math.abs(vx) > 0.1)
                a.facing = vx >= 0 ? 1 : -1;
            a.walkPhase += rawDt * 9;
        }
        // Smooth camera chase over player avatar
        const targetX = a.x * TILE_SIZE;
        const targetY = a.y * TILE_SIZE - 12;
        this.camera.x += (targetX - this.camera.x) * Math.min(1, rawDt * 8);
        this.camera.y += (targetY - this.camera.y) * Math.min(1, rawDt * 8);
        this.clampCamera();
        const nearby = this.getNearbyRideForAvatar();
        const nid = nearby?.id ?? null;
        if (nid !== this.lastNearbyRideId) {
            this.lastNearbyRideId = nid;
            this.callbacks.onWalkChange?.(true, nearby);
        }
    }
    // ---- Long-Term Progression Wrappers ----
    unlockTech(id) {
        const res = this.sim.unlockTech(id);
        if (res.ok)
            this.audio.playFireworks();
        else if (res.reason) {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason, 'warn');
        }
        this.syncUI();
    }
    claimDailyQuest(id) {
        const res = this.sim.claimDailyQuest(id);
        if (res.ok)
            this.audio.playCoin();
        else if (res.reason)
            this.callbacks.onToast?.(res.reason, 'warn');
        this.syncUI();
    }
    claimAchievement(id) {
        const res = this.sim.claimAchievement(id);
        if (res.ok)
            this.audio.playFireworks();
        else if (res.reason)
            this.callbacks.onToast?.(res.reason, 'warn');
        this.syncUI();
    }
    openNewCityPrestige(cityId) {
        const res = this.sim.openNewCityPrestige(cityId);
        if (res.ok) {
            this.audio.playFireworks();
            this.centerCamera();
        }
        else if (res.reason) {
            this.audio.playError();
            this.callbacks.onToast?.(res.reason, 'warn');
        }
        this.syncUI();
    }
}
