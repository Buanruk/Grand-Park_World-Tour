import { BUILDABLE_LIST, CATALOG, LAND_PLOT_LIST, STAFF_CATALOG, STAFF_LIST, THEME_META, } from '../data/catalog.js';
import { TECH_TREE, WORLD_CITIES } from '../data/progression.js';
import { fetchLeaderboard } from '../engine/Storage.js';
const STAFF_EMOJI = {
    janitor: '🧹',
    mechanic: '🔧',
    mascot: '🐻',
};
export class UIManager {
    constructor(engine) {
        this.engine = engine;
        this.activeCategory = 'all';
        this.activeTheme = 'all';
        this.activeDrawer = 'none';
        this.activeFinanceTab = 'money';
        this.activeProgressTab = 'tech';
        this.trayCollapsed = false;
        this.currentMoney = 3000;
        this.lastStats = null;
        this.elMoney = document.getElementById('stat-money');
        this.elStars = document.getElementById('stat-stars');
        this.elGuests = document.getElementById('stat-guests');
        this.elVipBadge = document.getElementById('vip-pill-badge');
        this.elClean = document.getElementById('stat-clean');
        this.elHappy = document.getElementById('stat-happy');
        this.elEnvIcon = document.getElementById('stat-env-icon');
        this.elDay = document.getElementById('stat-day');
        this.elUpkeepBar = document.getElementById('upkeep-bar-fill');
        this.elBuildItems = document.getElementById('build-items');
        this.elBottomTray = document.getElementById('bottom-tray');
        this.elToastContainer = document.getElementById('toast-container');
        this.elInfoCard = document.getElementById('info-card');
        this.elInfoTitle = document.getElementById('info-title');
        this.elInfoBody = document.getElementById('info-body');
        this.elInfoClose = document.getElementById('info-close');
        this.elStaffPanel = document.getElementById('staff-panel');
        this.elStaffClose = document.getElementById('staff-close');
        this.elStaffHireList = document.getElementById('staff-hire-list');
        this.elStaffRoster = document.getElementById('staff-roster');
        this.elStaffCountBadge = document.getElementById('staff-count-badge');
        this.elStaffTotalNum = document.getElementById('staff-total-num');
        this.elStaffLitterCount = document.getElementById('staff-litter-count');
        this.elStaffBrokenCount = document.getElementById('staff-broken-count');
        this.elQuestPanel = document.getElementById('quest-panel');
        this.elQuestClose = document.getElementById('quest-close');
        this.elStarOverview = document.getElementById('star-overview');
        this.elQuestList = document.getElementById('quest-list');
        this.elQuestBadge = document.getElementById('quest-badge');
        this.elFinancePanel = document.getElementById('finance-panel');
        this.elFinanceClose = document.getElementById('finance-close');
        this.elFinanceBody = document.getElementById('finance-body');
        this.elAdminPanel = document.getElementById('admin-panel');
        this.elAdminClose = document.getElementById('admin-close');
        this.elAdminBody = document.getElementById('admin-body');
        this.elLeaderboardPanel = document.getElementById('leaderboard-panel');
        this.elLeaderboardClose = document.getElementById('leaderboard-close');
        this.elLeaderboardBody = document.getElementById('leaderboard-body');
        this.elVisitBanner = document.getElementById('visit-banner');
        this.elVisitOwnerName = document.getElementById('visit-owner-name');
        this.btnVisitLike = document.getElementById('btn-visit-like');
        this.btnVisitExit = document.getElementById('btn-visit-exit');
        this.elMinimapWrap = document.getElementById('minimap-wrap');
        this.elMinimapCanvas = document.getElementById('minimap-canvas');
        this.btnMinimapToggle = document.getElementById('btn-minimap-toggle');
        this.btnLeaderboard = document.getElementById('btn-leaderboard');
        this.btnWalk = document.getElementById('btn-walk');
        this.btnProgress = document.getElementById('btn-progress');
        this.elProgressBadge = document.getElementById('progress-badge');
        this.elProgressPanel = document.getElementById('progress-panel');
        this.elProgressClose = document.getElementById('progress-close');
        this.elProgressBody = document.getElementById('progress-body');
        this.elWalkHud = document.getElementById('walk-hud');
        this.elWalkNearbyLabel = document.getElementById('walk-nearby-label');
        this.btnWalkRide = document.getElementById('btn-walk-ride');
        this.btnWalkExit = document.getElementById('btn-walk-exit');
        this.elWalkDpad = document.getElementById('walk-dpad');
        this.elRideCamHud = document.getElementById('ridecam-hud');
        this.elRideCamTitle = document.getElementById('ridecam-title');
        this.elRideCamPhase = document.getElementById('ridecam-phase');
        this.elRideCamSpeed = document.getElementById('ridecam-speed');
        this.elRideCamGForce = document.getElementById('ridecam-gforce');
        this.btnRideCamCheer = document.getElementById('btn-ridecam-cheer');
        this.btnRideCamSpecial = document.getElementById('btn-ridecam-special');
        this.btnRideCamNext = document.getElementById('btn-ridecam-next');
        this.btnRideCamExit = document.getElementById('btn-ridecam-exit');
        this.btnBgm = document.getElementById('btn-bgm');
        this.btnPhoto = document.getElementById('btn-photo');
        this.btnAdmin = document.getElementById('btn-admin');
        this.btnAccount = document.getElementById('btn-account');
        this.elAccountName = document.getElementById('account-name');
        this.elAuthModal = document.getElementById('auth-modal');
        this.elAuthForm = document.getElementById('auth-form');
        this.elAuthUser = document.getElementById('auth-username');
        this.elAuthPass = document.getElementById('auth-password');
        this.elAuthError = document.getElementById('auth-error');
        this.elAuthSubmit = document.getElementById('auth-submit');
        this.btnAuthTabLogin = document.getElementById('auth-tab-login');
        this.btnAuthTabRegister = document.getElementById('auth-tab-register');
        this.btnAuthGuest = document.getElementById('auth-guest-btn');
        this.authMode = 'login';
        this.elPatrolBanner = document.getElementById('patrol-banner');
        this.elPatrolStaffName = document.getElementById('patrol-staff-name');
        this.btnPatrolPaint = document.getElementById('btn-patrol-paint');
        this.btnPatrolErase = document.getElementById('btn-patrol-erase');
        this.btnPatrolClear = document.getElementById('btn-patrol-clear');
        this.btnPatrolDone = document.getElementById('btn-patrol-done');
        this.btnStarsPill = document.getElementById('btn-stars-pill');
        this.btnSpeed0 = document.getElementById('btn-speed-0');
        this.btnSpeed1 = document.getElementById('btn-speed-1');
        this.btnSpeed2 = document.getElementById('btn-speed-2');
        this.btnQuests = document.getElementById('btn-quests');
        this.btnFinance = document.getElementById('btn-finance');
        this.btnStaff = document.getElementById('btn-staff');
        this.btnMute = document.getElementById('btn-mute');
        this.btnSave = document.getElementById('btn-save');
        this.btnLoad = document.getElementById('btn-load');
        this.btnReset = document.getElementById('btn-reset');
        this.btnPanMode = document.getElementById('btn-pan-mode');
        this.btnRotate = document.getElementById('btn-rotate');
        this.elRotateAngle = document.getElementById('rotate-angle-badge');
        this.btnZoomIn = document.getElementById('btn-zoom-in');
        this.btnZoomOut = document.getElementById('btn-zoom-out');
        this.btnCenter = document.getElementById('btn-center');
        this.btnToolSelect = document.getElementById('tool-select');
        this.btnToolMove = document.getElementById('tool-move');
        this.btnToolDelete = document.getElementById('tool-delete');
        this.btnTrayToggle = document.getElementById('btn-tray-toggle');
        this.bindControls();
        this.renderBuildItems();
        this.renderStaffHireButtons();
        this.renderStaffRoster();
    }
    bindControls() {
        this.btnSpeed0.addEventListener('click', () => this.engine.setSpeed(0));
        this.btnSpeed1.addEventListener('click', () => this.engine.setSpeed(1));
        this.btnSpeed2.addEventListener('click', () => this.engine.setSpeed(2));
        this.btnStarsPill.addEventListener('click', () => this.openDrawer('quest'));
        this.btnLeaderboard.addEventListener('click', () => this.openDrawer('leaderboard'));
        this.btnWalk.addEventListener('click', () => this.engine.toggleWalkMode());
        this.btnProgress.addEventListener('click', () => this.openDrawer('progress'));
        this.btnQuests.addEventListener('click', () => this.openDrawer('quest'));
        this.btnFinance.addEventListener('click', () => this.openDrawer('finance'));
        this.btnStaff.addEventListener('click', () => this.openDrawer('staff'));
        this.btnAdmin.addEventListener('click', () => this.openDrawer('admin'));
        this.elStaffClose.addEventListener('click', () => this.openDrawer('none'));
        this.elQuestClose.addEventListener('click', () => this.openDrawer('none'));
        this.elFinanceClose.addEventListener('click', () => this.openDrawer('none'));
        this.elAdminClose.addEventListener('click', () => this.openDrawer('none'));
        this.elLeaderboardClose.addEventListener('click', () => this.openDrawer('none'));
        this.elProgressClose.addEventListener('click', () => this.openDrawer('none'));
        document.querySelectorAll('.prog-tab').forEach((tab) => {
            tab.addEventListener('click', () => {
                this.engine.audio.playClick();
                this.activeProgressTab = tab.dataset.progTab;
                document.querySelectorAll('.prog-tab').forEach((t) => t.classList.toggle('active', t === tab));
                this.renderProgressPanel();
            });
        });
        this.btnWalkRide.addEventListener('click', () => this.engine.rideNearbyAvatar());
        this.btnWalkExit.addEventListener('click', () => this.engine.toggleWalkMode());
        this.btnRideCamCheer.addEventListener('click', () => this.engine.triggerRideCamCheer());
        this.btnRideCamSpecial.addEventListener('click', () => this.engine.triggerRideCamSpecial());
        this.btnRideCamNext.addEventListener('click', () => this.engine.cycleNextRideCam());
        this.btnRideCamExit.addEventListener('click', () => this.engine.stopRideCam());
        this.elWalkDpad.querySelectorAll('.dpad-btn').forEach((btn) => {
            const dx = Number(btn.dataset.dx ?? '0');
            const dy = Number(btn.dataset.dy ?? '0');
            const start = (e) => {
                e.preventDefault();
                this.engine.setWalkInput(dx, dy);
            };
            const stop = (e) => {
                e.preventDefault();
                this.engine.setWalkInput(0, 0);
            };
            btn.addEventListener('mousedown', start);
            btn.addEventListener('touchstart', start, { passive: false });
            btn.addEventListener('mouseup', stop);
            btn.addEventListener('mouseleave', stop);
            btn.addEventListener('touchend', stop);
            btn.addEventListener('touchcancel', stop);
        });
        this.btnBgm.addEventListener('click', () => {
            const on = this.engine.audio.toggleBgm();
            this.btnBgm.classList.toggle('active', on);
            this.showToast(on ? '🎵 เปิดเพลงประกอบ 8-bit BGM แล้ว' : '🎵 ปิดเพลงประกอบ BGM แล้ว', 'info');
        });
        this.btnPhoto.addEventListener('click', () => this.engine.captureParkPhoto());
        this.btnVisitLike.addEventListener('click', () => this.engine.toggleLikeVisitedPark());
        this.btnVisitExit.addEventListener('click', () => this.engine.exitVisitMode());
        // Attach Minimap & collapse toggle
        this.engine.attachMinimap(this.elMinimapCanvas);
        if (window.innerWidth < 768) {
            this.elMinimapWrap.classList.add('collapsed');
            this.btnMinimapToggle.textContent = '+';
        }
        this.btnMinimapToggle.addEventListener('click', () => {
            const collapsed = this.elMinimapWrap.classList.toggle('collapsed');
            this.btnMinimapToggle.textContent = collapsed ? '+' : '–';
        });
        // Account & Auth Modal
        this.btnAccount.addEventListener('click', async () => {
            this.engine.audio.playClick();
            if (this.engine.currentUser) {
                if (window.confirm(`ออกจากระบบบัญชี "${this.engine.currentUser.username}" เพื่อสลับบัญชีใช่ไหม? (ระบบจะเซฟขึ้น Supabase อัตโนมัติ)`)) {
                    await this.engine.logoutUser();
                    this.showAuthModal(true);
                }
            }
            else {
                this.showAuthModal(true);
            }
        });
        this.btnAuthTabLogin.addEventListener('click', () => this.setAuthMode('login'));
        this.btnAuthTabRegister.addEventListener('click', () => this.setAuthMode('register'));
        this.btnAuthGuest.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.showAuthModal(false);
        });
        this.elAuthForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const u = this.elAuthUser.value.trim();
            const p = this.elAuthPass.value;
            const submitBtn = this.elAuthSubmit;
            submitBtn.disabled = true;
            const prevText = submitBtn.textContent;
            submitBtn.textContent = '⏳ กำลังเชื่อมต่อ Supabase...';
            const res = this.authMode === 'login'
                ? await this.engine.loginUser(u, p)
                : await this.engine.registerUser(u, p);
            submitBtn.disabled = false;
            submitBtn.textContent = prevText;
            if (res.ok) {
                this.elAuthError.classList.add('hidden');
                this.elAuthUser.value = '';
                this.elAuthPass.value = '';
                this.showAuthModal(false);
            }
            else {
                this.elAuthError.textContent = res.reason ?? 'เกิดข้อผิดพลาด';
                this.elAuthError.classList.remove('hidden');
            }
        });
        document.querySelectorAll('[data-fin-tab]').forEach((tab) => {
            tab.addEventListener('click', () => {
                this.engine.audio.playClick();
                document.querySelectorAll('[data-fin-tab]').forEach((t) => t.classList.remove('active'));
                tab.classList.add('active');
                this.activeFinanceTab = tab.dataset.finTab || 'money';
                this.renderFinancePanel();
            });
        });
        this.btnMute.addEventListener('click', () => {
            const muted = this.engine.audio.toggleMute();
            this.btnMute.textContent = muted ? '🔇' : '🔊';
            this.showToast(muted ? 'ปิดเสียงเอฟเฟกต์แล้ว' : 'เปิดเสียงเอฟเฟกต์ 8-bit แล้ว', 'info');
        });
        this.btnSave.addEventListener('click', () => this.engine.saveGame());
        this.btnLoad.addEventListener('click', () => this.engine.loadGame());
        this.btnReset.addEventListener('click', () => {
            if (window.confirm('ต้องการล้างสวนและเริ่มสร้าง Grand Park ใหม่ทั้งหมดใช่ไหม?')) {
                this.engine.resetPark();
            }
        });
        // Thumb controls
        this.btnPanMode.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.engine.setTool({ kind: 'select' });
        });
        this.btnRotate.addEventListener('click', () => this.engine.rotateCurrentTool());
        this.btnZoomIn.addEventListener('click', () => this.engine.zoomIn());
        this.btnZoomOut.addEventListener('click', () => this.engine.zoomOut());
        this.btnCenter.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.engine.centerCamera();
        });
        // Patrol Banner
        this.btnPatrolPaint.addEventListener('click', () => {
            if (this.engine.tool.kind === 'patrol')
                this.engine.startPatrolEdit(this.engine.tool.staffId, false);
        });
        this.btnPatrolErase.addEventListener('click', () => {
            if (this.engine.tool.kind === 'patrol')
                this.engine.startPatrolEdit(this.engine.tool.staffId, true);
        });
        this.btnPatrolClear.addEventListener('click', () => {
            if (this.engine.tool.kind === 'patrol')
                this.engine.clearPatrolZone(this.engine.tool.staffId);
        });
        this.btnPatrolDone.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.engine.setTool({ kind: 'select' });
        });
        // Tool buttons
        this.btnToolSelect.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.engine.setTool({ kind: 'select' });
        });
        this.btnToolMove.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.engine.setTool({ kind: 'move', pickedBuildingId: null, rotation: 0 });
        });
        this.btnToolDelete.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.engine.setTool({ kind: 'delete' });
        });
        this.btnTrayToggle.addEventListener('click', () => {
            this.engine.audio.playClick();
            this.trayCollapsed = !this.trayCollapsed;
            this.elBottomTray.classList.toggle('collapsed', this.trayCollapsed);
            this.btnTrayToggle.textContent = this.trayCollapsed ? '▲' : '▼';
        });
        // Allow vertical mouse wheel to smoothly scroll the horizontal build tray on PC!
        this.elBuildItems.addEventListener('wheel', (e) => {
            if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                this.elBuildItems.scrollLeft += e.deltaY;
            }
        }, { passive: false });
        this.elInfoClose.addEventListener('click', () => {
            this.engine.selectedBuildingId = null;
            this.engine.selectedGuestId = null;
            this.updateSelectedBuilding(null);
        });
        // Category Tabs
        document.querySelectorAll('.cat-tab').forEach((tab) => {
            tab.addEventListener('click', () => {
                this.engine.audio.playClick();
                this.expandTrayIfCollapsed();
                document.querySelectorAll('.cat-tab').forEach((t) => t.classList.remove('active'));
                tab.classList.add('active');
                this.activeCategory = tab.dataset.cat || 'all';
                this.renderBuildItems();
                this.updateToolUI(this.engine.tool);
            });
        });
        // World Theme Filter Chips
        document.querySelectorAll('.theme-chip').forEach((chip) => {
            chip.addEventListener('click', () => {
                this.engine.audio.playClick();
                this.expandTrayIfCollapsed();
                document.querySelectorAll('.theme-chip').forEach((c) => c.classList.remove('active'));
                chip.classList.add('active');
                this.activeTheme = chip.dataset.theme || 'all';
                this.renderBuildItems();
                this.updateToolUI(this.engine.tool);
            });
        });
    }
    expandTrayIfCollapsed() {
        if (this.trayCollapsed) {
            this.trayCollapsed = false;
            this.elBottomTray.classList.remove('collapsed');
            this.btnTrayToggle.textContent = '▼';
        }
    }
    showAuthModal(show) {
        this.elAuthModal.classList.toggle('hidden', !show);
        if (show) {
            this.elAuthError.classList.add('hidden');
            this.elAuthUser.focus();
        }
    }
    setAuthMode(mode) {
        this.authMode = mode;
        this.btnAuthTabLogin.classList.toggle('active', mode === 'login');
        this.btnAuthTabRegister.classList.toggle('active', mode === 'register');
        this.elAuthSubmit.textContent = mode === 'login' ? '🎮 เข้าสู่สวนสนุก' : '✨ สมัครสมาชิกและเริ่มเล่น';
        this.elAuthError.classList.add('hidden');
    }
    updateAuthUI(user) {
        const isAdmin = user?.role === 'admin';
        this.btnAdmin.classList.toggle('hidden', !isAdmin);
        if (!isAdmin && this.activeDrawer === 'admin') {
            this.openDrawer('none');
        }
        this.elAccountName.textContent = user ? (isAdmin ? '👑 admin' : user.username) : 'เข้าสู่ระบบ';
        this.btnAccount.title = user ? `บัญชี: ${user.username} (คลิกเพื่อสลับบัญชี/ออก)` : 'เข้าสู่ระบบ / สมัครสมาชิก';
    }
    openDrawer(kind) {
        this.engine.audio.playClick();
        this.activeDrawer = this.activeDrawer === kind ? 'none' : kind;
        this.elStaffPanel.classList.toggle('hidden', this.activeDrawer !== 'staff');
        this.elQuestPanel.classList.toggle('hidden', this.activeDrawer !== 'quest');
        this.elFinancePanel.classList.toggle('hidden', this.activeDrawer !== 'finance');
        this.elAdminPanel.classList.toggle('hidden', this.activeDrawer !== 'admin');
        this.elLeaderboardPanel.classList.toggle('hidden', this.activeDrawer !== 'leaderboard');
        this.elProgressPanel.classList.toggle('hidden', this.activeDrawer !== 'progress');
        this.btnStaff.classList.toggle('active', this.activeDrawer === 'staff');
        this.btnQuests.classList.toggle('active', this.activeDrawer === 'quest');
        this.btnFinance.classList.toggle('active', this.activeDrawer === 'finance');
        this.btnAdmin.classList.toggle('active', this.activeDrawer === 'admin');
        this.btnLeaderboard.classList.toggle('active', this.activeDrawer === 'leaderboard');
        this.btnProgress.classList.toggle('active', this.activeDrawer === 'progress');
        if (this.activeDrawer !== 'none' && window.innerWidth < 900) {
            this.engine.selectedBuildingId = null;
            this.engine.selectedGuestId = null;
            this.elInfoCard.classList.add('hidden');
        }
        if (this.activeDrawer === 'staff')
            this.renderStaffRoster();
        if (this.activeDrawer === 'quest')
            this.renderQuestsPanel();
        if (this.activeDrawer === 'finance')
            this.renderFinancePanel();
        if (this.activeDrawer === 'admin')
            this.renderAdminPanel();
        if (this.activeDrawer === 'leaderboard')
            this.renderLeaderboardPanel();
        if (this.activeDrawer === 'progress')
            this.renderProgressPanel();
    }
    updateWalkUI(active, nearby) {
        const riding = Boolean(this.engine.walkAvatar.ridingBuildingId);
        this.btnWalk.classList.toggle('active', active || riding);
        this.elWalkHud.classList.toggle('hidden', !active || riding);
        this.elBottomTray.classList.toggle('hidden', active || riding || Boolean(this.engine.visitState));
        if (active && !riding) {
            this.openDrawer('none');
            if (nearby) {
                const def = CATALOG[nearby.type];
                this.elWalkNearbyLabel.textContent = `📍 อยู่ใกล้: ${def.name} (${def.category === 'ride' ? 'เครื่องเล่น' : 'ร้านค้า'})`;
                this.btnWalkRide.classList.remove('hidden');
                this.btnWalkRide.textContent = def.category === 'ride' ? '🎢 ขึ้นนั่งเล่น!' : '🍧 แวะชิมร้านนี้';
            }
            else {
                this.elWalkNearbyLabel.textContent = '🚶 เดินเล่นในสวนสนุก — เดินไปใกล้เครื่องเล่นเพื่อกดขึ้นนั่งจริง!';
                this.btnWalkRide.classList.add('hidden');
            }
        }
    }
    updateRideCamUI(t) {
        this.elRideCamHud.classList.toggle('hidden', !t.active || !t.building);
        if (t.active && t.building) {
            const def = CATALOG[t.building.type];
            this.elWalkHud.classList.add('hidden');
            this.elBottomTray.classList.add('hidden');
            this.elInfoCard.classList.add('hidden');
            this.elRideCamTitle.textContent = `🎢 ${def.name}`;
            this.elRideCamPhase.textContent = t.phaseLabel;
            this.elRideCamSpeed.textContent = String(t.speedKmh);
            this.elRideCamGForce.textContent = t.gForce.toFixed(1);
            this.btnRideCamSpecial.textContent = t.actionLabel;
            this.btnRideCamCheer.classList.toggle('active', t.handsUp);
        }
        else {
            const walkOn = this.engine.walkAvatar.active;
            this.elWalkHud.classList.toggle('hidden', !walkOn);
            this.elBottomTray.classList.toggle('hidden', walkOn || Boolean(this.engine.visitState));
        }
    }
    renderProgressPanel() {
        const sim = this.engine.sim;
        if (this.activeProgressTab === 'tech') {
            const rows = TECH_TREE.map((t) => {
                const unlocked = sim.unlockedTechs.has(t.id);
                const reqOk = !t.requires || sim.unlockedTechs.has(t.requires);
                const canAfford = sim.isAdmin || sim.money >= t.cost;
                const reqText = t.requires && !reqOk ? `ต้องวิจัย "${TECH_TREE.find((x) => x.id === t.requires)?.name}" ก่อน` : '';
                return `
        <div class="prog-card ${unlocked ? 'done' : ''}">
          <div class="prog-card-head">
            <strong>${t.icon} ${t.name}</strong>
            ${unlocked
                    ? `<span class="badge badge-ok">✅ วิจัยแล้ว</span>`
                    : `<button class="pixel-btn xs-btn ${reqOk && canAfford ? 'good-btn' : ''}" data-tech="${t.id}" ${!reqOk ? 'disabled' : ''}>฿${t.cost.toLocaleString()}</button>`}
          </div>
          <div class="prog-card-desc">${t.description}</div>
          ${reqText ? `<div class="prog-card-desc" style="color:#c93842">🔒 ${reqText}</div>` : ''}
        </div>`;
            }).join('');
            this.elProgressBody.innerHTML = `<div class="section-label">วิจัยเทคโนโลยี (${sim.unlockedTechs.size}/${TECH_TREE.length})</div>${rows}`;
            this.elProgressBody.querySelectorAll('[data-tech]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.engine.unlockTech(btn.dataset.tech);
                    this.renderProgressPanel();
                });
            });
            return;
        }
        if (this.activeProgressTab === 'daily') {
            const dq = sim.getDailyQuests();
            const rows = dq.map((q) => {
                const pct = Math.min(100, Math.round((q.current / q.target) * 100));
                return `
        <div class="prog-card ${q.claimed ? 'done' : ''}">
          <div class="prog-card-head">
            <strong>📅 ${q.title}</strong>
            ${q.claimed
                    ? `<span class="badge badge-ok">รับแล้ว</span>`
                    : q.completed
                        ? `<button class="pixel-btn xs-btn good-btn" data-dq="${q.id}">รับ ฿${q.reward}</button>`
                        : `<span class="badge badge-gold">฿${q.reward}</span>`}
          </div>
          <div class="prog-card-desc">${q.description} (${q.current}/${q.target})</div>
          <div class="condition-track"><div class="condition-fill" style="width:${pct}%;background:#52b788"></div></div>
        </div>`;
            }).join('');
            this.elProgressBody.innerHTML = `<div class="section-label">ภารกิจรายวัน (วันที่ ${sim.day} • รีเซ็ตทุกเช้า)</div>${rows}`;
            this.elProgressBody.querySelectorAll('[data-dq]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.engine.claimDailyQuest(btn.dataset.dq);
                    this.renderProgressPanel();
                });
            });
            return;
        }
        if (this.activeProgressTab === 'ach') {
            const achs = sim.getAchievements();
            const unlockedCount = achs.filter((a) => a.unlocked).length;
            const rows = achs.map((a) => `
        <div class="prog-card ${a.unlocked ? 'done' : ''}">
          <div class="prog-card-head">
            <strong>${a.icon} ${a.name}</strong>
            ${a.claimed
                ? `<span class="badge badge-ok">✅ รับแล้ว</span>`
                : a.unlocked
                    ? `<button class="pixel-btn xs-btn good-btn" data-ach="${a.id}">รับ ฿${a.reward.toLocaleString()}</button>`
                    : `<span class="badge">รางวัล ฿${a.reward.toLocaleString()}</span>`}
          </div>
          <div class="prog-card-desc">${a.description}</div>
        </div>
      `).join('');
            this.elProgressBody.innerHTML = `<div class="section-label">เหรียญตราความสำเร็จ (${unlockedCount}/${achs.length})</div>${rows}`;
            this.elProgressBody.querySelectorAll('[data-ach]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    this.engine.claimAchievement(btn.dataset.ach);
                    this.renderProgressPanel();
                });
            });
            return;
        }
        // World Tour Cities & Prestige tab
        const mult = sim.getPrestigeMultiplier();
        const curCity = WORLD_CITIES.find((c) => c.id === sim.currentCity);
        const rows = WORLD_CITIES.map((c) => {
            const isCur = c.id === sim.currentCity;
            return `
      <div class="prog-card ${isCur ? 'done' : ''}">
        <div class="prog-card-head">
          <strong><span class="city-swatch" style="background:${c.grassLight}"></span>${c.flag} ${c.name}</strong>
          ${isCur
                ? `<span class="badge badge-ok">📍 เมืองปัจจุบัน</span>`
                : `<button class="pixel-btn xs-btn good-btn" data-city="${c.id}">✈️ ย้ายเปิดสาขา</button>`}
        </div>
        <div class="prog-card-desc">${c.description}</div>
      </div>`;
        }).join('');
        this.elProgressBody.innerHTML = `
      <div class="admin-banner">🎫 Golden Tickets: <strong>${sim.goldenTickets}</strong> • ตัวคูณรายได้ถาวร: <strong>x${mult}</strong></div>
      <div class="prog-card-desc" style="margin-bottom:6px">เมืองปัจจุบัน: <strong>${curCity.flag} ${curCity.name}</strong> — เมื่อสวนถึง ★3 ดาว สามารถเปิดสาขาเมืองใหม่เพื่อรับ Golden Tickets เพิ่มได้ถาวร!</div>
      ${rows}`;
        this.elProgressBody.querySelectorAll('[data-city]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const cid = btn.dataset.city;
                const target = WORLD_CITIES.find((c) => c.id === cid);
                if (window.confirm(`ต้องการเปิดสาขาใหม่ที่ "${target.flag} ${target.name}" และรับ Golden Tickets หรือไม่? (สวนปัจจุบันจะรีเซ็ตเพื่อเริ่มเมืองใหม่ แต่เทคโนโลยี เหรียญตรา และตัวคูณถาวรจะยังอยู่ครบ!)`)) {
                    this.engine.openNewCityPrestige(cid);
                    this.renderProgressPanel();
                }
            });
        });
    }
    async renderLeaderboardPanel() {
        this.elLeaderboardBody.innerHTML = `<div class="empty-note">⏳ กำลังโหลดอันดับโลกจาก Supabase...</div>`;
        const entries = await fetchLeaderboard(15);
        if (entries.length === 0) {
            this.elLeaderboardBody.innerHTML = `<div class="empty-note">ยังไม่มีสวนสนุกที่บันทึกขึ้นคลาวด์ — กดปุ่ม 💾 เซฟ เพื่อขึ้นอันดับโลกคนแรกเลย!</div>`;
            return;
        }
        this.elLeaderboardBody.innerHTML = entries
            .map((e, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
            const isMe = this.engine.currentUser?.username === e.username;
            return `
        <div class="staff-row${isMe ? ' owned-plot' : ''}">
          <div class="staff-row-main">
            <span class="staff-avatar sm" style="background:${idx < 3 ? '#ffe38f' : '#e5cfa0'}">${medal}</span>
            <div class="staff-row-info">
              <strong>${e.username}${e.role === 'admin' ? ' 👑' : ''}${isMe ? ' (คุณ)' : ''}</strong>
              <span>★${e.starRating} • 🎢 ${e.buildingCount} ชิ้น • ❤️ ${e.likesCount}</span>
            </div>
          </div>
          ${!isMe
                ? `<button class="pixel-btn xs-btn good-btn" data-visit="${e.username}">👀 เยี่ยมชมสวน</button>`
                : ''}
        </div>`;
        })
            .join('');
        this.elLeaderboardBody.querySelectorAll('[data-visit]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const target = btn.dataset.visit;
                this.openDrawer('none');
                await this.engine.visitPlayerPark(target);
            });
        });
    }
    updateVisitUI(visit) {
        this.elVisitBanner.classList.toggle('hidden', !visit);
        this.elBottomTray.classList.toggle('hidden', Boolean(visit));
        if (visit) {
            this.elVisitOwnerName.textContent = `${visit.username} (★${visit.starRating})`;
            this.btnVisitLike.textContent = `${visit.liked ? '❤️' : '🤍'} ถูกใจ (${visit.likesCount})`;
            this.btnVisitLike.classList.toggle('active', visit.liked);
        }
    }
    updateSelectedGuest(g) {
        if (!g) {
            if (!this.engine.selectedBuildingId)
                this.elInfoCard.classList.add('hidden');
            return;
        }
        this.elInfoTitle.textContent = `${g.isVip ? '🌟 ' : '😊 '}${g.name}`;
        const stateLabels = {
            entering: 'เพิ่งเดินเข้าประตู',
            wandering: 'กำลังเดินเที่ยวชมสวน',
            walking_to_target: 'กำลังเดินไปเครื่องเล่น/ร้านค้า',
            queuing: 'กำลังยืนต่อแถวรอคิว',
            using_building: 'กำลังเล่นเครื่องเล่น/ใช้บริการ',
            leaving: 'กำลังเดินกลับบ้าน',
        };
        const thought = this.engine.sim.getGuestThought(g);
        const bar = (val, col) => `<div class="condition-track" style="margin-bottom:4px"><div class="condition-fill" style="width:${Math.round(val)}%;background:${col}"></div></div>`;
        this.elInfoBody.innerHTML = `
      <div class="guest-thought">💬 "${thought}"</div>
      <div class="info-badge-row">
        <span class="badge badge-ok">${stateLabels[g.state] ?? g.state}</span>
        ${g.isVip ? `<span class="badge badge-gold">🌟 นักรีวิว VIP</span>` : ''}
        ${g.hasUmbrella ? `<span class="badge badge-sky">☔ มีร่มกันฝน</span>` : ''}
      </div>
      <div class="info-grid">
        <div><span>ความสุข</span><strong>${Math.round(g.happiness)}%</strong></div>
        ${bar(g.happiness, '#52b788')}
        <div><span>ความสนุก</span><strong>${Math.round(g.fun)}%</strong></div>
        ${bar(g.fun, '#4aa8e0')}
        <div><span>พลังงาน</span><strong>${Math.round(g.energy)}%</strong></div>
        ${bar(g.energy, '#f4b942')}
        <div><span>ความหิว</span><strong>${Math.round(g.hunger)}%</strong></div>
        ${bar(g.hunger, '#e45750')}
        <div><span>เล่นเครื่องเล่นแล้ว:</span><strong>${g.ridesTaken} ครั้ง</strong></div>
      </div>
    `;
        this.elInfoCard.classList.remove('hidden');
    }
    async renderAdminPanel() {
        this.elAdminBody.innerHTML = `<div class="empty-note">⏳ กำลังโหลดข้อมูลบัญชีจาก Supabase...</div>`;
        const accounts = await this.engine.auth.listAccounts();
        const accountRows = accounts
            .map((u) => `
      <div class="staff-row">
        <div class="staff-row-main">
          <span class="staff-avatar sm" style="background:${u.role === 'admin' ? '#f5b82e' : '#4aa8e0'}">${u.role === 'admin' ? '👑' : '👤'}</span>
          <div class="staff-row-info">
            <strong>${u.username}</strong>
            <span>${u.role === 'admin' ? 'ผู้ดูแลระบบ (เงินไม่จำกัด)' : `ผู้เล่น • สมัคร ${u.createdAt}${u.hasSave ? ' • ☁️ มีเซฟ' : ''}`}</span>
          </div>
        </div>
        ${u.role !== 'admin'
            ? `<button class="pixel-btn xs-btn danger-btn" data-del-user="${u.username}">ลบบัญชีนี้</button>`
            : ''}
      </div>`)
            .join('');
        this.elAdminBody.innerHTML = `
      <div class="admin-banner">👑 สิทธิ์ผู้ดูแลระบบ (Supabase Cloud): เงินไม่จำกัด (∞)</div>
      <div class="section-label">คำสั่งควบคุมสวนสนุกทันที</div>
      <div class="admin-grid">
        <button id="adm-unlock-all" class="pixel-btn sm-btn good-btn">🔓 ปลดล็อกที่ดิน+★5</button>
        <button id="adm-clean-repair" class="pixel-btn sm-btn">🔧 ซ่อม+กวาดทั้งหมด</button>
        <button id="adm-sun" class="pixel-btn sm-btn">☀️ แดดออก</button>
        <button id="adm-rain" class="pixel-btn sm-btn">🌧️ ฝนตก</button>
        <button id="adm-day" class="pixel-btn sm-btn">🌅 ตอนเช้า</button>
        <button id="adm-night" class="pixel-btn sm-btn">🌙 กลางคืน</button>
        <button id="adm-vip" class="pixel-btn sm-btn">🌟 เสก VIP เข้าสวน</button>
        <button id="adm-fireworks" class="pixel-btn sm-btn">🎆 ยิงพลุชุดใหญ่</button>
        <button id="adm-parade" class="pixel-btn sm-btn">🎊 เริ่มพาเหรด</button>
        <button id="adm-sakura" class="pixel-btn sm-btn">🌸 ฤดูซากุระ</button>
        <button id="adm-songkran" class="pixel-btn sm-btn">💦 สงกรานต์</button>
        <button id="adm-halloween" class="pixel-btn sm-btn">🎃 ฮาโลวีน</button>
      </div>
      <div class="section-label">บัญชีผู้ใช้ทั้งหมดใน Supabase (${accounts.length})</div>
      <div class="staff-roster">${accountRows}</div>
    `;
        document.getElementById('adm-unlock-all')?.addEventListener('click', () => {
            this.engine.sim.adminUnlockAll();
            this.onWorldChange();
        });
        document.getElementById('adm-clean-repair')?.addEventListener('click', () => {
            this.engine.sim.adminCleanAndRepairAll();
        });
        document.getElementById('adm-sun')?.addEventListener('click', () => this.engine.sim.adminSetWeather('sunny'));
        document.getElementById('adm-rain')?.addEventListener('click', () => this.engine.sim.adminSetWeather('rainy'));
        document.getElementById('adm-day')?.addEventListener('click', () => this.engine.sim.adminSetTimeOfDay(0.18, 'ตอนเช้า'));
        document.getElementById('adm-night')?.addEventListener('click', () => this.engine.sim.adminSetTimeOfDay(0.76, 'กลางคืน'));
        document.getElementById('adm-vip')?.addEventListener('click', () => this.engine.sim.adminSpawnVip());
        document.getElementById('adm-fireworks')?.addEventListener('click', () => this.engine.sim.launchFireworks(8));
        document.getElementById('adm-parade')?.addEventListener('click', () => this.engine.sim.startParade(true));
        document.getElementById('adm-sakura')?.addEventListener('click', () => this.engine.sim.adminSetSeason('sakura'));
        document.getElementById('adm-songkran')?.addEventListener('click', () => this.engine.sim.adminSetSeason('songkran'));
        document.getElementById('adm-halloween')?.addEventListener('click', () => this.engine.sim.adminSetSeason('halloween'));
        this.elAdminBody.querySelectorAll('[data-del-user]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const uname = btn.dataset.delUser;
                if (window.confirm(`ลบบัญชีผู้ใช้ "${uname}" และเซฟบน Supabase ของบัญชีนี้ใช่ไหม?`)) {
                    const res = await this.engine.auth.deletePlayerAccount(uname);
                    if (res.ok) {
                        this.showToast(`ลบบัญชี "${uname}" จาก Supabase เรียบร้อยแล้ว`, 'info');
                        await this.renderAdminPanel();
                    }
                    else {
                        this.showToast(res.reason ?? 'ลบไม่สำเร็จ', 'warn');
                    }
                }
            });
        });
    }
    // ---- Build Tray ----
    renderBuildItems() {
        this.elBuildItems.innerHTML = '';
        const filtered = BUILDABLE_LIST.filter((def) => {
            const catOk = this.activeCategory === 'all' || def.category === this.activeCategory;
            const themeOk = this.activeTheme === 'all' || def.theme === this.activeTheme;
            return catOk && themeOk;
        });
        if (filtered.length === 0) {
            this.elBuildItems.innerHTML = `<div class="empty-tray-msg">ไม่มีสิ่งปลูกสร้างในหมวด/โซนนี้ — ลองกด "ทั้งหมด" หรือ "🌍 ทุกโซน"</div>`;
            return;
        }
        for (const def of filtered) {
            const unlocked = this.engine.sim.isBuildingUnlocked(def.type);
            const card = document.createElement('button');
            card.className = `build-card${unlocked ? '' : ' locked'}`;
            card.dataset.type = def.type;
            card.title = `${def.name} (${def.width}×${def.height}) — ${def.description}`;
            const previewUrl = this.engine.atlas.getPreviewDataUrl(def.type);
            const hotkeyBadge = def.hotkey ? `<span class="card-hotkey">${def.hotkey}</span>` : '';
            const flag = def.theme !== 'classic' ? `<span class="card-flag">${THEME_META[def.theme].flag}</span>` : '';
            const lockBadge = unlocked
                ? ''
                : `<span class="card-lock">🔒 ★${def.unlockStars}</span>`;
            card.innerHTML = `
        <div class="card-thumb-wrap">
          ${hotkeyBadge}
          ${flag}
          <img class="card-thumb" src="${previewUrl}" alt="${def.name}" />
          <span class="card-size">${def.width}×${def.height}</span>
          ${lockBadge}
        </div>
        <div class="card-name">${def.name}</div>
        <div class="card-cost">฿${def.cost.toLocaleString()}</div>
      `;
            card.addEventListener('click', () => {
                if (!this.engine.sim.isBuildingUnlocked(def.type)) {
                    this.engine.audio.playError();
                    this.showToast(`พัฒนาสวนสนุกให้ถึง ★${def.unlockStars} เพื่อปลดล็อก "${def.name}"`, 'warn');
                    return;
                }
                this.engine.audio.playClick();
                this.engine.setTool({ kind: 'build', buildingType: def.type, rotation: 0 });
            });
            this.elBuildItems.appendChild(card);
        }
        this.refreshAffordability();
    }
    refreshAffordability() {
        this.elBuildItems.querySelectorAll('.build-card').forEach((card) => {
            const type = card.dataset.type;
            const def = CATALOG[type];
            if (!def)
                return;
            card.classList.toggle('unaffordable', this.currentMoney < def.cost);
        });
    }
    // ---- Staff Panel ----
    renderStaffHireButtons() {
        this.elStaffHireList.innerHTML = '';
        for (const def of STAFF_LIST) {
            const btn = document.createElement('button');
            btn.className = 'staff-hire-card';
            btn.innerHTML = `
        <div class="staff-hire-top">
          <span class="staff-avatar" style="background:${def.color}">${STAFF_EMOJI[def.type]}</span>
          <div class="staff-hire-meta">
            <strong>${def.name}</strong>
            <span class="staff-wage">จ้าง ฿${def.hireCost} • ค่าแรง ฿${def.wage}/วัน</span>
          </div>
          <span class="hire-plus">+ จ้าง</span>
        </div>
        <div class="staff-hire-desc">${def.description}</div>
      `;
            btn.addEventListener('click', () => this.engine.hireStaff(def.type));
            this.elStaffHireList.appendChild(btn);
        }
    }
    renderStaffRoster() {
        const list = this.engine.sim.staff;
        this.elStaffCountBadge.textContent = String(list.length);
        this.elStaffTotalNum.textContent = String(list.length);
        if (list.length === 0) {
            this.elStaffRoster.innerHTML = `<div class="empty-note">ยังไม่มีพนักงาน — จ้างด้านบนเพื่อกวาดขยะ ซ่อมเครื่องเล่น และเพิ่มความสุขในคิว</div>`;
            return;
        }
        this.elStaffRoster.innerHTML = '';
        for (const s of list) {
            const def = STAFF_CATALOG[s.type];
            const zoneText = s.patrolZone.length === 0 ? 'เดินทั่วสวน' : `เขต ${s.patrolZone.length} ช่อง`;
            const isEditing = this.engine.tool.kind === 'patrol' && this.engine.tool.staffId === s.id;
            const row = document.createElement('div');
            row.className = `staff-row${isEditing ? ' editing' : ''}`;
            row.innerHTML = `
        <div class="staff-row-main">
          <span class="staff-avatar sm" style="background:${def.color}">${STAFF_EMOJI[s.type]}</span>
          <div class="staff-row-info">
            <strong>${s.name}</strong>
            <span>${def.name} • ${zoneText} • งาน ${s.jobsDone}</span>
          </div>
        </div>
        <div class="staff-row-actions">
          <button class="pixel-btn xs-btn" data-act="focus" title="เลื่อนกล้องไปหา">📍</button>
          <button class="pixel-btn xs-btn${isEditing ? ' active' : ''}" data-act="patrol" title="กำหนดเขตเดินบนกริด">🗺️ เขตเดิน</button>
          <button class="pixel-btn xs-btn danger-btn" data-act="fire" title="ไล่ออก">✕</button>
        </div>
      `;
            row.querySelector('[data-act="focus"]')?.addEventListener('click', () => {
                this.engine.audio.playClick();
                this.engine.focusTile(s.x, s.y);
            });
            row.querySelector('[data-act="patrol"]')?.addEventListener('click', () => {
                if (window.innerWidth < 900)
                    this.openDrawer('none');
                this.engine.startPatrolEdit(s.id, false);
            });
            row.querySelector('[data-act="fire"]')?.addEventListener('click', () => this.engine.fireStaff(s.id));
            this.elStaffRoster.appendChild(row);
        }
    }
    // ---- Quests & Star Rating Panel ----
    renderQuestsPanel() {
        const stats = this.lastStats ?? this.engine.sim.getStats();
        const starIcons = '★'.repeat(stats.starRating) + '☆'.repeat(5 - stats.starRating);
        this.elStarOverview.innerHTML = `
      <div class="star-row">
        <span class="star-big">${starIcons}</span>
        <strong>${stats.starScore}/100 คะแนน</strong>
      </div>
      <div class="condition-track">
        <div class="condition-fill" style="width:${stats.starScore}%;background:#f4b942"></div>
      </div>
      <div class="star-meta">
        <span>🌍 โซนโลก: <strong>${stats.activeThemesCount}/5</strong></span>
        <span>✨ โบนัสธีม: <strong>${stats.synergyBuildingsCount}</strong></span>
        <span>🌟 VIP ผ่าน: <strong>${stats.vipReviewsPassed}</strong></span>
      </div>
    `;
        const quests = this.engine.sim.getQuests();
        this.elQuestList.innerHTML = '';
        for (const q of quests) {
            const pct = Math.round((q.current / q.target) * 100);
            const card = document.createElement('div');
            card.className = `quest-card${q.claimed ? ' claimed' : q.completed ? ' ready' : ''}`;
            card.innerHTML = `
        <div class="quest-head">
          <strong>${q.claimed ? '✅ ' : ''}${q.title}</strong>
          <span class="quest-reward">+฿${q.reward.toLocaleString()}</span>
        </div>
        <div class="quest-desc">${q.description}</div>
        <div class="quest-foot">
          <div class="quest-bar-wrap">
            <div class="quest-bar-fill" style="width:${pct}%"></div>
          </div>
          <span class="quest-num">${q.current}/${q.target}</span>
        </div>
        ${q.completed && !q.claimed
                ? `<button class="pixel-btn sm-btn good-btn claim-btn" data-claim="${q.id}">🎁 รับรางวัล ฿${q.reward.toLocaleString()}</button>`
                : ''}
      `;
            card.querySelector('[data-claim]')?.addEventListener('click', () => {
                this.engine.claimQuest(q.id);
                this.renderQuestsPanel();
            });
            this.elQuestList.appendChild(card);
        }
    }
    // ---- Finance, Marketing, Fireworks & Land Expansion Panel ----
    renderFinancePanel() {
        const sim = this.engine.sim;
        const stats = this.lastStats ?? sim.getStats();
        if (this.activeFinanceTab === 'money') {
            const history = sim.financeHistory;
            const maxVal = Math.max(200, ...history.map((h) => Math.max(h.income, h.expenses)));
            const barsHtml = history.length === 0
                ? `<div class="empty-note">กราฟจะเริ่มบันทึกเมื่อจบวันที่ 1</div>`
                : `<div class="fin-chart">${history
                    .map((h) => `
              <div class="fin-col" title="วันที่ ${h.day}: รับ ฿${h.income} / จ่าย ฿${h.expenses} (สุทธิ ${h.net >= 0 ? '+' : ''}฿${h.net})">
                <div class="fin-bars">
                  <div class="fin-bar inc" style="height:${Math.max(4, Math.round((h.income / maxVal) * 56))}px"></div>
                  <div class="fin-bar exp" style="height:${Math.max(4, Math.round((h.expenses / maxVal) * 56))}px"></div>
                </div>
                <span class="fin-day">ว.${h.day}</span>
              </div>`)
                    .join('')}</div>`;
            const feeLabel = sim.admissionFee <= 15
                ? 'ถูก (คนเข้าเยอะ)'
                : sim.admissionFee <= 30
                    ? 'เหมาะสม'
                    : 'แพง (คนเข้าน้อยลง)';
            this.elFinanceBody.innerHTML = `
        <div class="price-box">
          <div class="price-head">
            <span>🎟️ ค่าเข้าประตูสวนสนุก</span>
            <span class="fairness-tag tone-${sim.admissionFee <= 30 ? 'good' : 'warn'}">${feeLabel}</span>
          </div>
          <div class="price-controls">
            <button id="adm-minus" class="pixel-btn sm-btn">− ฿5</button>
            <strong class="price-value">฿${sim.admissionFee}</strong>
            <button id="adm-plus" class="pixel-btn sm-btn">+ ฿5</button>
          </div>
        </div>

        <div class="fin-summary-box">
          <div><span>รายรับวันนี้:</span><strong class="text-green">+฿${stats.todayIncome.toLocaleString()}</strong></div>
          <div><span>รายจ่ายวันนี้:</span><strong class="text-red">-฿${stats.todayExpenses.toLocaleString()}</strong></div>
          <div><span>ค่าดูแล+พนักงาน/วัน:</span><strong>฿${stats.upkeepPerCycle.toLocaleString()}</strong></div>
        </div>

        <div class="section-label">กราฟรายรับ (เขียว) vs รายจ่าย (แดง) ย้อนหลัง</div>
        ${barsHtml}

        <div class="loan-box">
          <div class="price-head">
            <span>🏦 ธนาคาร (ดอกเบี้ย 5%/วัน)</span>
            <strong>หนี้: ฿${stats.loanBalance.toLocaleString()}</strong>
          </div>
          <div class="info-actions">
            <button id="btn-loan-borrow" class="pixel-btn sm-btn">กู้ +฿1,000</button>
            <button id="btn-loan-repay" class="pixel-btn sm-btn good-btn" ${stats.loanBalance <= 0 ? 'disabled' : ''}>คืน ฿500</button>
          </div>
        </div>
      `;
            document.getElementById('adm-minus')?.addEventListener('click', () => {
                this.engine.adjustAdmissionFee(-5);
                this.renderFinancePanel();
            });
            document.getElementById('adm-plus')?.addEventListener('click', () => {
                this.engine.adjustAdmissionFee(5);
                this.renderFinancePanel();
            });
            document.getElementById('btn-loan-borrow')?.addEventListener('click', () => {
                this.engine.borrowLoan();
                this.renderFinancePanel();
            });
            document.getElementById('btn-loan-repay')?.addEventListener('click', () => {
                this.engine.repayLoan(500);
                this.renderFinancePanel();
            });
            return;
        }
        if (this.activeFinanceTab === 'marketing') {
            const camp = stats.activeCampaign;
            const campHtml = camp
                ? `<div class="campaign-active">
            <strong>📣 กำลังทำงาน: ${camp.name}</strong>
            <span>เหลือเวลา ${Math.ceil(camp.remaining)} วินาที</span>
          </div>`
                : `<div class="empty-note">ยังไม่มีแคมเปญโฆษณาที่ทำงานอยู่</div>`;
            this.elFinanceBody.innerHTML = `
        ${campHtml}
        <div class="staff-hire-list" style="margin-top:8px">
          <button id="btn-ad-flyers" class="staff-hire-card">
            <div class="staff-hire-top">
              <span class="staff-avatar" style="background:#52b788">📣</span>
              <div class="staff-hire-meta">
                <strong>แจกใบปลิวท้องถิ่น</strong>
                <span class="staff-wage">฿200 • เรียกลูกค้า +70% นาน 36 วิ</span>
              </div>
              <span class="hire-plus">เริ่ม</span>
            </div>
          </button>

          <button id="btn-ad-tv" class="staff-hire-card">
            <div class="staff-hire-top">
              <span class="staff-avatar" style="background:#4aa8e0">📺</span>
              <div class="staff-hire-meta">
                <strong>โฆษณาทีวีรอบโลก</strong>
                <span class="staff-wage">฿550 • เรียกลูกค้า +150% & เพิ่มความจุ +20 คน</span>
              </div>
              <span class="hire-plus">เริ่ม</span>
            </div>
          </button>

          <button id="btn-fireworks-show" class="staff-hire-card">
            <div class="staff-hire-top">
              <span class="staff-avatar" style="background:#e45750">🎆</span>
              <div class="staff-hire-meta">
                <strong>จุดพลุเทศกาลฉลอง</strong>
                <span class="staff-wage">฿80 • ยิงพลุสุดอลังการ เพิ่มความสุขทั้งสวนทันที!</span>
              </div>
              <span class="hire-plus">จุดพลุ</span>
            </div>
          </button>

          <button id="btn-parade-show" class="staff-hire-card">
            <div class="staff-hire-top">
              <span class="staff-avatar" style="background:#9b6ef3">🎊</span>
              <div class="staff-hire-meta">
                <strong>จัดขบวนพาเหรดเทศกาล</strong>
                <span class="staff-wage">฿120 • ขบวนรถแห่ลูกโป่งเดินรอบสวน โปรยคอนเฟตติ!</span>
              </div>
              <span class="hire-plus">เริ่ม</span>
            </div>
          </button>
        </div>
      `;
            document.getElementById('btn-ad-flyers')?.addEventListener('click', () => {
                this.engine.startMarketing('flyers');
                this.renderFinancePanel();
            });
            document.getElementById('btn-ad-tv')?.addEventListener('click', () => {
                this.engine.startMarketing('tv_world');
                this.renderFinancePanel();
            });
            document.getElementById('btn-fireworks-show')?.addEventListener('click', () => {
                this.engine.triggerFireworks();
            });
            document.getElementById('btn-parade-show')?.addEventListener('click', () => {
                this.engine.startParade();
            });
            return;
        }
        // Land Expansion Tab
        const plotsHtml = LAND_PLOT_LIST.map((plot) => {
            const owned = sim.grid.unlockedPlots.has(plot.id);
            return `
        <div class="staff-row${owned ? ' owned-plot' : ''}">
          <div class="staff-row-main">
            <span class="staff-avatar sm" style="background:${owned ? '#52b788' : '#8c5d3c'}">${owned ? '✅' : '🗺️'}</span>
            <div class="staff-row-info">
              <strong>${plot.name}</strong>
              <span>${plot.description}</span>
            </div>
          </div>
          ${owned
                ? `<span class="badge badge-ok" style="text-align:center">ปลดล็อกแล้ว</span>`
                : `<button class="pixel-btn sm-btn good-btn" data-buy-plot="${plot.id}">🔓 ซื้อขยาย ฿${plot.cost.toLocaleString()}</button>`}
        </div>
      `;
        }).join('');
        this.elFinanceBody.innerHTML = `
      <p class="info-desc">ขยายพื้นที่สวนสนุกเพื่อสร้างโซนประเทศใหม่ๆ (หรือคลิกพื้นที่ที่ล็อกอยู่บนแผนที่ได้โดยตรง)</p>
      <div class="staff-roster">${plotsHtml}</div>
    `;
        this.elFinanceBody.querySelectorAll('[data-buy-plot]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const pid = btn.dataset.buyPlot;
                this.engine.buyLandPlot(pid);
                this.renderFinancePanel();
            });
        });
    }
    // ---- HUD & Info Updates ----
    onWorldChange() {
        this.renderBuildItems();
        this.updateToolUI(this.engine.tool);
        if (this.activeDrawer === 'quest')
            this.renderQuestsPanel();
        if (this.activeDrawer === 'finance')
            this.renderFinancePanel();
    }
    updateStats(stats) {
        this.lastStats = stats;
        this.currentMoney = stats.money;
        this.elMoney.textContent = stats.isAdmin ? '฿∞ (ADMIN)' : `฿${stats.money.toLocaleString()}`;
        this.elMoney.parentElement?.classList.toggle('low-money', !stats.isAdmin && stats.money < 0);
        this.elStars.textContent = `★${stats.starRating}`;
        this.elGuests.textContent = `${stats.guestCount} คน`;
        this.elVipBadge.classList.toggle('hidden', !stats.vipActive);
        this.elClean.textContent = `${stats.cleanliness}%`;
        this.elClean.parentElement?.classList.toggle('warn-pill', stats.cleanliness < 70);
        this.elHappy.textContent = `${stats.satisfaction}%`;
        // Weather, Season & Time of Day Icon
        const seasonTag = stats.season === 'sakura'
            ? '🌸'
            : stats.season === 'songkran'
                ? '💦'
                : stats.season === 'halloween'
                    ? '🎃'
                    : '';
        this.elEnvIcon.textContent =
            (stats.weather === 'rainy' ? '🌧️' : stats.isNight ? '🌙' : stats.timeOfDay > 0.54 ? '🌇' : '☀️') +
                seasonTag;
        this.elDay.textContent = `วันที่ ${stats.day}`;
        this.elUpkeepBar.style.width = `${Math.round(stats.upkeepProgress * 100)}%`;
        this.elStaffCountBadge.textContent = String(stats.staffCount);
        this.elStaffLitterCount.textContent = `${stats.litterCount} ชิ้น`;
        this.elStaffBrokenCount.textContent = `${stats.brokenRidesCount} เครื่อง`;
        this.btnStaff.classList.toggle('has-alert', stats.brokenRidesCount > 0 || stats.litterCount >= 5);
        this.elQuestBadge.textContent = String(stats.unclaimedQuestsCount);
        this.elQuestBadge.classList.toggle('hidden', stats.unclaimedQuestsCount === 0);
        this.btnQuests.classList.toggle('has-alert', stats.unclaimedQuestsCount > 0);
        const achReady = this.engine.sim.getAchievements().filter((a) => a.unlocked && !a.claimed).length;
        const progReady = stats.dailyQuestsReadyCount + achReady;
        this.elProgressBadge.textContent = String(progReady);
        this.elProgressBadge.classList.toggle('hidden', progReady === 0);
        this.btnProgress.classList.toggle('has-alert', progReady > 0);
        this.refreshAffordability();
        if (this.activeDrawer === 'quest')
            this.renderQuestsPanel();
        if (this.activeDrawer === 'progress' && this.activeProgressTab === 'daily')
            this.renderProgressPanel();
    }
    updateSpeedUI(speed) {
        this.btnSpeed0.classList.toggle('active', speed === 0);
        this.btnSpeed1.classList.toggle('active', speed === 1);
        this.btnSpeed2.classList.toggle('active', speed === 2);
    }
    updateToolUI(tool) {
        this.btnToolSelect.classList.toggle('active', tool.kind === 'select');
        this.btnPanMode.classList.toggle('active', tool.kind === 'select');
        this.btnToolMove.classList.toggle('active', tool.kind === 'move');
        this.btnToolDelete.classList.toggle('active', tool.kind === 'delete');
        this.elBuildItems.querySelectorAll('.build-card').forEach((card) => {
            const isSelected = tool.kind === 'build' && card.dataset.type === tool.buildingType;
            card.classList.toggle('active', isSelected);
        });
        let rot = null;
        if (tool.kind === 'build')
            rot = tool.rotation;
        else if (tool.kind === 'move' && tool.pickedBuildingId)
            rot = tool.rotation;
        else if (this.engine.selectedBuildingId) {
            const sb = this.engine.sim.grid.buildings.get(this.engine.selectedBuildingId);
            if (sb && CATALOG[sb.type].rotatable)
                rot = sb.rotation;
        }
        if (rot !== null) {
            this.elRotateAngle.textContent = `${rot * 90}°`;
            this.btnRotate.classList.add('active');
        }
        else {
            this.elRotateAngle.textContent = '0°';
            this.btnRotate.classList.remove('active');
        }
        if (tool.kind === 'patrol') {
            const s = this.engine.sim.staff.find((m) => m.id === tool.staffId);
            this.elPatrolStaffName.textContent = s ? `${s.name} (${s.patrolZone.length} ช่อง)` : '-';
            this.btnPatrolPaint.classList.toggle('active', !tool.erase);
            this.btnPatrolErase.classList.toggle('active', tool.erase);
            this.elPatrolBanner.classList.remove('hidden');
        }
        else {
            this.elPatrolBanner.classList.add('hidden');
        }
        this.renderStaffRoster();
    }
    updateSelectedBuilding(b) {
        if (!b) {
            this.elInfoCard.classList.add('hidden');
            return;
        }
        if (window.innerWidth < 900 && this.activeDrawer !== 'none') {
            this.openDrawer('none');
        }
        const def = CATALOG[b.type];
        const connected = this.engine.sim.isBuildingConnected(b);
        const synergy = this.engine.sim.hasThemeSynergy(b);
        const themeMeta = THEME_META[def.theme];
        this.elInfoTitle.textContent = `${def.theme !== 'classic' ? `${themeMeta.flag} ` : ''}${def.name}`;
        const badges = [];
        if (def.category === 'ride' || def.category === 'shop') {
            badges.push(connected
                ? `<span class="badge badge-ok">เชื่อมต่อทางเดินแล้ว</span>`
                : `<span class="badge badge-warn">ยังไม่ติดทางเดิน!</span>`);
        }
        if (def.category === 'ride' && !b.broken) {
            const phaseBadge = b.ridePhase === 'boarding'
                ? `<span class="badge badge-ok">🟢 จอดรับผู้โดยสาร</span>`
                : b.ridePhase === 'launching'
                    ? `<span class="badge badge-gold">🟡 กำลังออกตัว</span>`
                    : b.ridePhase === 'running'
                        ? `<span class="badge badge-sky">🔥 กำลังเดินเครื่อง (${Math.round(b.rideSpeed * 65)} กม./ชม.)</span>`
                        : `<span class="badge badge-gold">🟠 ชะลอเข้าสถานี</span>`;
            badges.push(phaseBadge);
        }
        if (def.indoor)
            badges.push(`<span class="badge badge-sky">☔ ในร่ม</span>`);
        if (synergy)
            badges.push(`<span class="badge badge-gold">✨ โบนัสโซน${themeMeta.label} +20%</span>`);
        if (b.broken)
            badges.push(`<span class="badge badge-danger">🔧 เสีย! หยุดให้บริการ</span>`);
        const rows = [
            `<p class="info-desc">${def.description}</p>`,
            badges.length ? `<div class="info-badge-row">${badges.join(' ')}</div>` : '',
            def.category === 'ride' && !b.broken
                ? `<button id="info-btn-ridecam" class="pixel-btn good-btn" style="width:100%;margin-bottom:6px;padding:6px 10px">🎢 นั่งเล่นเครื่องนี้ (Ride Cam)</button>`
                : '',
        ];
        // Ride Condition, Upgrade Lv.1-3 & Repair section
        if (def.category === 'ride') {
            const pct = Math.round(b.condition);
            const barColor = b.broken || pct < 25 ? '#e45750' : pct < 55 ? '#f4b942' : '#52b788';
            const upgCost = this.engine.sim.getUpgradeCost(b);
            const canEdit = !this.engine.visitState;
            rows.push(`
        <div class="condition-box">
          <div class="condition-head">
            <span>ระดับ: <strong>Lv.${b.level}/3 ${'★'.repeat(b.level)}</strong></span>
            <strong>${b.broken ? 'เสีย (0%)' : `สภาพ ${pct}%`}</strong>
          </div>
          <div class="condition-track">
            <div class="condition-fill" style="width:${pct}%;background:${barColor}"></div>
          </div>
          <div class="info-actions">
            ${canEdit && b.level < 3
                ? `<button id="info-btn-upgrade" class="pixel-btn sm-btn good-btn">⬆️ อัป Lv.${b.level + 1} (฿${upgCost.toLocaleString()})</button>`
                : ''}
            ${canEdit && (b.broken || pct < 80)
                ? `<button id="info-btn-repair" class="pixel-btn sm-btn repair-btn">🔧 ซ่อมด่วน ฿50</button>`
                : ''}
          </div>
        </div>
      `);
        }
        if (def.category === 'ride' || def.category === 'shop') {
            const fairness = this.engine.sim.getPriceFairness(b);
            const labelTitle = def.category === 'ride' ? 'ราคาตั๋ว' : 'ราคาสินค้า';
            rows.push(`
        <div class="price-box">
          <div class="price-head">
            <span>${labelTitle}</span>
            <span class="fairness-tag tone-${fairness.tone}">${fairness.label}</span>
          </div>
          <div class="price-controls">
            <button id="price-minus" class="pixel-btn sm-btn">− ฿5</button>
            <strong class="price-value">฿${b.price}</strong>
            <button id="price-plus" class="pixel-btn sm-btn">+ ฿5</button>
          </div>
        </div>
      `);
        }
        rows.push(`<div class="info-grid">`);
        if (def.upkeep > 0)
            rows.push(`<div><span>ค่าบำรุงรักษา:</span><strong>฿${def.upkeep}/วัน</strong></div>`);
        if (def.capacity > 0 && def.duration > 0) {
            const effCap = this.engine.sim.getEffectiveCapacity(b);
            rows.push(`<div><span>กำลังใช้งาน:</span><strong>${b.occupants.length}/${effCap} คน</strong></div>`);
            if (def.category === 'ride') {
                const qInfo = this.engine.sim.rideQueues.get(b.id);
                const qLen = qInfo?.queueTiles.length ?? 0;
                rows.push(`<div><span>ผู้รอในคิว:</span><strong>${b.queueGuestIds.length} คน ${qLen > 0 ? `(คิว ${qLen} ช่อง)` : '(ไม่มีคิว)'}</strong></div>`);
            }
            rows.push(`<div><span>เข้าใช้สะสม:</span><strong>${b.totalVisits} ครั้ง</strong></div>`);
        }
        if (def.category === 'ride' || def.category === 'shop') {
            rows.push(`<div><span>รายได้สะสม:</span><strong class="text-green">฿${b.totalRevenue.toLocaleString()}</strong></div>`);
        }
        rows.push(`</div>`);
        if (def.rotatable || def.movable || def.removable) {
            rows.push(`<div class="info-actions">`);
            if (def.rotatable && !this.engine.visitState) {
                rows.push(`<button id="info-btn-rotate" class="pixel-btn sm-btn good-btn">🔄 หมุน (${b.rotation * 90}°)</button>`);
            }
            if (def.movable && !this.engine.visitState)
                rows.push(`<button id="info-btn-move" class="pixel-btn sm-btn">✋ ย้าย</button>`);
            if (def.removable && !this.engine.visitState) {
                const refund = Math.floor(def.cost * 0.5);
                rows.push(`<button id="info-btn-del" class="pixel-btn sm-btn danger-btn">🗑️ ลบ (+฿${refund})</button>`);
            }
            rows.push(`</div>`);
        }
        this.elInfoBody.innerHTML = rows.join('');
        this.elInfoCard.classList.remove('hidden');
        document.getElementById('price-minus')?.addEventListener('click', () => this.engine.adjustBuildingPrice(b.id, -5));
        document.getElementById('price-plus')?.addEventListener('click', () => this.engine.adjustBuildingPrice(b.id, 5));
        document.getElementById('info-btn-ridecam')?.addEventListener('click', () => this.engine.startRideCam(b.id, false));
        document.getElementById('info-btn-upgrade')?.addEventListener('click', () => this.engine.upgradeBuilding(b.id));
        document.getElementById('info-btn-repair')?.addEventListener('click', () => this.engine.emergencyRepair(b.id));
        document.getElementById('info-btn-rotate')?.addEventListener('click', () => this.engine.rotatePlacedBuilding(b.id));
        document.getElementById('info-btn-move')?.addEventListener('click', () => this.engine.startMovingSelected(b.id));
        document.getElementById('info-btn-del')?.addEventListener('click', () => this.engine.deleteSelected(b.id));
    }
    showToast(message, kind = 'info') {
        const toast = document.createElement('div');
        toast.className = `pixel-toast toast-${kind}`;
        toast.textContent = message;
        this.elToastContainer.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 260);
        }, 2900);
    }
}
