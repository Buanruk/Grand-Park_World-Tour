import { BUILDABLE_LIST, CATALOG, LAND_PLOT_LIST, STAFF_CATALOG, STAFF_LIST, THEME_META, } from '../data/catalog.js';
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
        this.btnQuests.addEventListener('click', () => this.openDrawer('quest'));
        this.btnFinance.addEventListener('click', () => this.openDrawer('finance'));
        this.btnStaff.addEventListener('click', () => this.openDrawer('staff'));
        this.btnAdmin.addEventListener('click', () => this.openDrawer('admin'));
        this.elStaffClose.addEventListener('click', () => this.openDrawer('none'));
        this.elQuestClose.addEventListener('click', () => this.openDrawer('none'));
        this.elFinanceClose.addEventListener('click', () => this.openDrawer('none'));
        this.elAdminClose.addEventListener('click', () => this.openDrawer('none'));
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
        this.btnStaff.classList.toggle('active', this.activeDrawer === 'staff');
        this.btnQuests.classList.toggle('active', this.activeDrawer === 'quest');
        this.btnFinance.classList.toggle('active', this.activeDrawer === 'finance');
        this.btnAdmin.classList.toggle('active', this.activeDrawer === 'admin');
        if (this.activeDrawer !== 'none' && window.innerWidth < 900) {
            this.engine.selectedBuildingId = null;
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
        // Weather & Time of Day Icon
        this.elEnvIcon.textContent =
            stats.weather === 'rainy' ? '🌧️' : stats.isNight ? '🌙' : stats.timeOfDay > 0.54 ? '🌇' : '☀️';
        this.elDay.textContent = `วันที่ ${stats.day}`;
        this.elUpkeepBar.style.width = `${Math.round(stats.upkeepProgress * 100)}%`;
        this.elStaffCountBadge.textContent = String(stats.staffCount);
        this.elStaffLitterCount.textContent = `${stats.litterCount} ชิ้น`;
        this.elStaffBrokenCount.textContent = `${stats.brokenRidesCount} เครื่อง`;
        this.btnStaff.classList.toggle('has-alert', stats.brokenRidesCount > 0 || stats.litterCount >= 5);
        this.elQuestBadge.textContent = String(stats.unclaimedQuestsCount);
        this.elQuestBadge.classList.toggle('hidden', stats.unclaimedQuestsCount === 0);
        this.btnQuests.classList.toggle('has-alert', stats.unclaimedQuestsCount > 0);
        this.refreshAffordability();
        if (this.activeDrawer === 'quest')
            this.renderQuestsPanel();
    }
    updateSpeedUI(speed) {
        this.btnSpeed0.classList.toggle('active', speed === 0);
        this.btnSpeed1.classList.toggle('active', speed === 1);
        this.btnSpeed2.classList.toggle('active', speed === 2);
    }
    updateToolUI(tool) {
        this.btnToolSelect.classList.toggle('active', tool.kind === 'select');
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
        if (def.indoor)
            badges.push(`<span class="badge badge-sky">☔ ในร่ม</span>`);
        if (synergy)
            badges.push(`<span class="badge badge-gold">✨ โบนัสโซน${themeMeta.label} +20%</span>`);
        if (b.broken)
            badges.push(`<span class="badge badge-danger">🔧 เสีย! หยุดให้บริการ</span>`);
        const rows = [
            `<p class="info-desc">${def.description}</p>`,
            badges.length ? `<div class="info-badge-row">${badges.join(' ')}</div>` : '',
        ];
        if (def.category === 'ride') {
            const pct = Math.round(b.condition);
            const barColor = b.broken || pct < 25 ? '#e45750' : pct < 55 ? '#f4b942' : '#52b788';
            rows.push(`
        <div class="condition-box">
          <div class="condition-head">
            <span>สภาพเครื่องเล่น</span>
            <strong>${b.broken ? 'เสีย (0%)' : `${pct}%`}</strong>
          </div>
          <div class="condition-track">
            <div class="condition-fill" style="width:${pct}%;background:${barColor}"></div>
          </div>
          ${b.broken || pct < 80
                ? `<button id="info-btn-repair" class="pixel-btn sm-btn repair-btn">🔧 ซ่อมด่วน (฿50)</button>`
                : ''}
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
            rows.push(`<div><span>กำลังใช้งาน:</span><strong>${b.occupants.length}/${def.capacity} คน</strong></div>`);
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
        if (def.movable || def.removable) {
            rows.push(`<div class="info-actions">`);
            if (def.movable)
                rows.push(`<button id="info-btn-move" class="pixel-btn sm-btn">✋ ย้าย/หมุน</button>`);
            if (def.removable) {
                const refund = Math.floor(def.cost * 0.5);
                rows.push(`<button id="info-btn-del" class="pixel-btn sm-btn danger-btn">🗑️ ลบ (+฿${refund})</button>`);
            }
            rows.push(`</div>`);
        }
        this.elInfoBody.innerHTML = rows.join('');
        this.elInfoCard.classList.remove('hidden');
        document.getElementById('price-minus')?.addEventListener('click', () => this.engine.adjustBuildingPrice(b.id, -5));
        document.getElementById('price-plus')?.addEventListener('click', () => this.engine.adjustBuildingPrice(b.id, 5));
        document.getElementById('info-btn-repair')?.addEventListener('click', () => this.engine.emergencyRepair(b.id));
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
