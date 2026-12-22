import { CATALOG, isPathFloorType, LAND_PLOTS, STAFF_CATALOG, THEME_META } from '../data/catalog.js';
import { ACHIEVEMENTS, CITY_MAP, DAILY_QUEST_TEMPLATES, TECH_MAP, TECH_TREE, } from '../data/progression.js';
import { ENTRANCE_GATE_TILE, ENTRANCE_X, ENTRANCE_Y, ParkGrid } from './Grid.js';
import { computeReachableFromEntrance, findNearestReachableTile, findPath, findPathToAny, } from './Pathfinding.js';
const STARTING_MONEY = 3000;
const DAY_CYCLE_SECONDS = 36;
const BASE_MAX_GUESTS = 55;
const MAX_LITTER = 75;
const EMERGENCY_REPAIR_COST = 50;
const FIREWORKS_COST = 80;
const MAX_LOAN = 5000;
const LOAN_STEP = 1000;
const LOAN_INTEREST_RATE = 0.05;
const GUEST_NAMES = [
    'น้องมินต์',
    'ต้นกล้า',
    'ฟ้าใส',
    'ข้าวปั้น',
    'ใบหม่อน',
    'ภูผา',
    'น้ำหวาน',
    'เจเจ',
    'ปุยฝ้าย',
    'มะลิ',
    'บอส',
    'แก้มใส',
    'ออมสิน',
    'พลอย',
    'นโม',
    'แพรวา',
];
const VIP_NAMES = [
    'คุณก้อง (World Travel)',
    'คุณพลอย (นักรีวิว 5 ดาว)',
    'เชฟมิชลิน (VIP)',
    'มาดามโซเฟีย (VIP)',
];
const STAFF_NAME_POOL = {
    janitor: ['ลุงสมชาย', 'พี่แก้ว', 'น้องเป้', 'พี่นุช', 'ลุงวิทย์'],
    mechanic: ['ช่างต้อม', 'ช่างเอก', 'ช่างบอย', 'ช่างป๋อง', 'ช่างเก่ง'],
    mascot: ['พี่หมีพูห์', 'น้องดาว', 'พี่กระต่าย', 'น้องแพนด้า', 'พี่สิงโต'],
};
const SHIRT_COLORS = ['#e95c5c', '#4a90e2', '#f4a236', '#52b788', '#9b6ef3', '#ec6ea8', '#3ab7bf'];
const UMBRELLA_COLORS = ['#ff5978', '#4aa8e0', '#f4b942', '#9b6ef3', '#52b788', '#ff8c42'];
const HAIR_COLORS = ['#3b2820', '#63412c', '#1f1d24', '#a86932', '#d4a14a'];
const SKIN_COLORS = ['#f8d2b0', '#f1c196', '#e0a87b'];
const FIREWORK_COLORS = ['#ff5978', '#ffe169', '#5ce1e6', '#7bf1a8', '#c77dff', '#ff9f1c', '#ffffff'];
export class ParkSimulation {
    constructor(events = {}) {
        this.grid = new ParkGrid();
        this.guests = [];
        this.staff = [];
        this.litter = [];
        this.floatingTexts = [];
        this.fireworks = [];
        this.paradeUnits = [];
        this.money = STARTING_MONEY;
        this.isAdmin = false;
        this.loanBalance = 0;
        this.admissionFee = 15;
        this.day = 1;
        this.timeOfDay = 0.15;
        this.weather = 'sunny';
        this.season = 'normal';
        this.upkeepTimer = 0;
        this.totalEarned = 0;
        this.totalUpkeepPaid = 0;
        this.todayIncome = 0;
        this.todayExpenses = 0;
        this.financeHistory = [];
        this.simTime = 0;
        // World Tour progression
        this.vipReviewsPassed = 0;
        this.highestStarsReached = 1;
        this.claimedQuests = new Set();
        this.activeCampaign = null;
        // Long-Term Progression State (Tech Tree, Daily Quests, Achievements, World Tour Prestige)
        this.currentCity = 'bangkok';
        this.goldenTickets = 0;
        this.unlockedTechs = new Set();
        this.claimedAchievements = new Set();
        this.visitedCities = new Set(['bangkok']);
        this.dailyQuestDay = 1;
        this.dailyQuestBaseline = { earned: 0, visits: 0, buildings: 0, day: 1 };
        this.claimedDailyQuests = new Set();
        this.weatherTimer = 42;
        this.vipTimer = 48;
        this.spawnTimer = 1.0;
        this.guestIdCounter = 1;
        this.staffIdCounter = 1;
        this.litterIdCounter = 1;
        this.floatIdCounter = 1;
        this.reachablePaths = new Set();
        this.reachableAll = new Set();
        this.rideQueues = new Map();
        this.events = events;
        this.initStarterPark();
    }
    initStarterPark() {
        this.grid.clear();
        this.guests.length = 0;
        this.staff.length = 0;
        this.litter.length = 0;
        this.floatingTexts.length = 0;
        this.fireworks.length = 0;
        this.paradeUnits.length = 0;
        this.season = 'normal';
        this.money = this.isAdmin ? 999999999 : STARTING_MONEY;
        this.loanBalance = 0;
        this.admissionFee = 15;
        this.day = 1;
        this.timeOfDay = 0.15;
        this.weather = 'sunny';
        this.weatherTimer = 42;
        this.vipTimer = 45;
        this.upkeepTimer = 0;
        this.totalEarned = 0;
        this.totalUpkeepPaid = 0;
        this.todayIncome = 0;
        this.todayExpenses = 0;
        this.financeHistory = [];
        this.simTime = 0;
        this.spawnTimer = 0.8;
        this.vipReviewsPassed = 0;
        this.highestStarsReached = 1;
        this.claimedQuests.clear();
        this.activeCampaign = null;
        // Main Entrance at top center of starter central plot (x=14..16, y=0..1)
        this.grid.placeBuilding('entrance', ENTRANCE_X, ENTRANCE_Y);
        // Main cobblestone promenade
        const starterPaths = [
            { x: 15, y: 2 },
            { x: 15, y: 3 },
            { x: 15, y: 4 },
            { x: 15, y: 5 },
            { x: 15, y: 6 },
            { x: 14, y: 6 },
            { x: 16, y: 6 },
            { x: 17, y: 6 },
            { x: 18, y: 6 },
        ];
        for (const p of starterPaths) {
            this.grid.placeBuilding('path', p.x, p.y);
        }
        // Queue Line leading into starter Carousel
        this.grid.placeBuilding('queue', 13, 6);
        this.grid.placeBuilding('queue', 12, 6);
        this.grid.placeBuilding('carousel', 12, 4);
        // Starter Shaved Ice stall, Bench, Trash Can, Path Lamps, and Trees/Flowers
        this.grid.placeBuilding('shaved_ice', 17, 5);
        this.grid.placeBuilding('bench', 16, 5);
        this.grid.placeBuilding('trash', 18, 5);
        this.grid.placeBuilding('lamp', 14, 3);
        this.grid.placeBuilding('lamp', 16, 3);
        this.grid.placeBuilding('sakura_tree', 11, 3);
        this.grid.placeBuilding('tree', 19, 4);
        this.grid.placeBuilding('flower', 14, 4);
        this.grid.placeBuilding('flower', 16, 4);
        this.recomputeTopology();
        this.spawnGuest(true, false);
        this.events.onStaffChange?.();
        this.events.onWorldChange?.();
    }
    recomputeTopology() {
        this.reachablePaths = computeReachableFromEntrance(this.grid, false);
        this.reachableAll = computeReachableFromEntrance(this.grid, true);
        this.rideQueues.clear();
        for (const b of this.grid.buildings.values()) {
            if (CATALOG[b.type].category === 'ride') {
                const info = this.grid.computeQueueLineForRide(b, this.reachablePaths);
                this.rideQueues.set(b.id, info);
            }
        }
    }
    isTileReachable(x, y, allowQueue = false) {
        const key = this.grid.tileKey(x, y);
        return allowQueue ? this.reachableAll.has(key) : this.reachablePaths.has(key);
    }
    isBuildingConnected(b) {
        if (b.type === 'entrance')
            return this.reachablePaths.size > 0;
        if (isPathFloorType(b.type))
            return this.isTileReachable(b.x, b.y, false);
        if (b.type === 'queue')
            return this.isTileReachable(b.x, b.y, true);
        const def = CATALOG[b.type];
        if (def.category === 'ride') {
            const q = this.rideQueues.get(b.id);
            if (q && q.queueTiles.length > 0 && q.entryPathTiles.length > 0) {
                return true;
            }
        }
        const adj = this.grid.getAdjacentPathTiles(b);
        return adj.some((p) => this.isTileReachable(p.x, p.y, false));
    }
    // ---- Theme Synergy ----
    hasThemeSynergy(b) {
        const def = CATALOG[b.type];
        if (def.theme === 'classic')
            return false;
        if (def.category !== 'ride' && def.category !== 'shop')
            return false;
        const cx = b.x + b.width * 0.5;
        const cy = b.y + b.height * 0.5;
        let sameThemeNeighbors = 0;
        for (const other of this.grid.buildings.values()) {
            if (other.id === b.id)
                continue;
            if (CATALOG[other.type].theme !== def.theme)
                continue;
            const ox = other.x + other.width * 0.5;
            const oy = other.y + other.height * 0.5;
            if (Math.hypot(cx - ox, cy - oy) <= 5.2) {
                sameThemeNeighbors++;
                if (sameThemeNeighbors >= 2)
                    return true;
            }
        }
        return false;
    }
    getActiveWorldThemes() {
        const set = new Set();
        for (const b of this.grid.buildings.values()) {
            const theme = CATALOG[b.type].theme;
            if (theme !== 'classic')
                set.add(theme);
        }
        return Array.from(set);
    }
    setAdminMode(enabled) {
        this.isAdmin = enabled;
        if (enabled) {
            this.money = 999999999;
            this.highestStarsReached = 5;
        }
        else if (this.money >= 900000000) {
            this.money = STARTING_MONEY;
        }
        this.events.onWorldChange?.();
    }
    spendMoney(amount) {
        if (this.isAdmin) {
            this.money = 999999999;
            return true;
        }
        if (this.money < amount)
            return false;
        this.money -= amount;
        return true;
    }
    adminSetWeather(weather) {
        this.weather = weather;
        this.weatherTimer = 45;
        this.events.onToast?.(weather === 'rainy' ? '👑 Admin: เปลี่ยนสภาพอากาศเป็นฝนตก' : '👑 Admin: เปลี่ยนสภาพอากาศเป็นแดดออก', 'info');
    }
    adminSetTimeOfDay(timeOfDay, label) {
        this.timeOfDay = Math.max(0, Math.min(0.99, timeOfDay));
        this.events.onToast?.(`👑 Admin: เปลี่ยนเวลาเป็น${label}`, 'info');
    }
    adminSpawnVip() {
        const vip = this.spawnGuest(false, true);
        if (vip) {
            this.events.onToast?.(`👑 Admin: เชิญนักรีวิว VIP "${vip.name}" เข้าสวนแล้ว!`, 'good');
        }
    }
    adminUnlockAll() {
        this.grid.unlockPlot('west');
        this.grid.unlockPlot('east');
        this.grid.unlockPlot('south');
        this.highestStarsReached = 5;
        this.launchFireworks(6);
        this.events.onToast?.('👑 Admin: ปลดล็อกที่ดินทั้งหมดและเครื่องเล่น ★5 เรียบร้อย!', 'good');
        this.events.onWorldChange?.();
    }
    adminCleanAndRepairAll() {
        this.litter.length = 0;
        for (const b of this.grid.buildings.values()) {
            b.condition = 100;
            b.broken = false;
        }
        this.events.onToast?.('👑 Admin: กวาดขยะและซ่อมเครื่องเล่นทั้งหมด 100% แล้ว!', 'good');
    }
    adminSetSeason(season) {
        this.season = season;
        const labels = {
            normal: '☀️ ฤดูปกติ',
            sakura: '🌸 เทศกาลซากุระบาน (โซนญี่ปุ่น +30%)',
            songkran: '💦 เทศกาลสงกรานต์ (โซนไทย/สวนน้ำ x2)',
            halloween: '🎃 คืนฮาโลวีน (บ้านผีสิง/รถไฟเหาะ +35%)',
        };
        this.events.onToast?.(`เปลี่ยนอีเวนต์ฤดูกาลเป็น ${labels[season]}`, 'good');
    }
    // ---- Ride Upgrade (Lv.1 -> Lv.3) ----
    getEffectiveCapacity(b) {
        const def = CATALOG[b.type];
        if (def.category !== 'ride')
            return def.capacity;
        return def.capacity + (b.level - 1) * 2;
    }
    getUpgradeCost(b) {
        const def = CATALOG[b.type];
        return Math.round(def.cost * (b.level === 1 ? 0.65 : 1.1));
    }
    upgradeBuilding(id) {
        const b = this.grid.buildings.get(id);
        if (!b || CATALOG[b.type].category !== 'ride') {
            return { ok: false, reason: 'อัปเกรดได้เฉพาะเครื่องเล่นเท่านั้น' };
        }
        if (b.level >= 3) {
            return { ok: false, reason: 'เครื่องเล่นนี้ถึงระดับสูงสุด Lv.3 แล้ว' };
        }
        const cost = this.getUpgradeCost(b);
        if (!this.spendMoney(cost)) {
            return { ok: false, reason: `เงินไม่พออัปเกรด (ต้องการ ฿${cost.toLocaleString()})` };
        }
        b.level = (b.level + 1);
        b.condition = 100;
        b.broken = false;
        this.todayExpenses += cost;
        this.launchFireworks(3);
        this.addFloatingText(b.x + b.width * 0.5, b.y, `⬆️ Lv.${b.level}!`, '#ffe169');
        this.events.onToast?.(`⬆️ อัปเกรด "${CATALOG[b.type].name}" เป็น Lv.${b.level} แล้ว! จุคนเพิ่มและทนทานขึ้น`, 'good');
        return { ok: true, level: b.level };
    }
    rotateBuildingInPlace(id) {
        const b = this.grid.buildings.get(id);
        if (!b)
            return { ok: false, reason: 'ไม่พบสิ่งปลูกสร้าง' };
        const def = CATALOG[b.type];
        if (!def.rotatable)
            return { ok: false, reason: `${def.name} ไม่สามารถหมุนได้` };
        const nextRot = ((b.rotation + 1) % 4);
        const offsets = [
            [0, 0],
            [-1, 0],
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, -1],
        ];
        for (const [dx, dy] of offsets) {
            if (this.grid.moveBuilding(id, b.x + dx, b.y + dy, nextRot)) {
                this.recomputeTopology();
                this.revalidateEntitiesAfterGridChange(id);
                this.addFloatingText(b.x + b.width * 0.5, b.y, `🔄 ${nextRot * 90}°`, '#8cdfff');
                this.events.onWorldChange?.();
                return { ok: true, rotation: nextRot };
            }
        }
        return { ok: false, reason: 'พื้นที่รอบข้างไม่พอสำหรับหมุนแนวนอน/แนวตั้ง กรุณาย้ายไปที่ว่างก่อน' };
    }
    // ---- Park Parade ----
    startParade(free = false) {
        if (this.paradeUnits.length > 0) {
            return { ok: false, reason: 'ขบวนพาเหรดกำลังเดินอยู่ในสวนแล้ว!' };
        }
        if (this.reachablePaths.size < 5) {
            return { ok: false, reason: 'ต้องมีทางเดินเชื่อมประตูทางเข้าอย่างน้อย 5 ช่องเพื่อเดินพาเหรด' };
        }
        const cost = 120;
        if (!free && !this.spendMoney(cost)) {
            return { ok: false, reason: `เงินไม่พอจัดขบวนพาเหรด (ต้องการ ฿${cost})` };
        }
        if (!free)
            this.todayExpenses += cost;
        // Build a scenic route out to a distant reachable path tile and back to the entrance!
        const tiles = Array.from(this.reachablePaths).map((k) => this.grid.keyToPoint(k));
        tiles.sort((a, b) => {
            const da = Math.hypot(a.x - ENTRANCE_GATE_TILE.x, a.y - ENTRANCE_GATE_TILE.y);
            const db = Math.hypot(b.x - ENTRANCE_GATE_TILE.x, b.y - ENTRANCE_GATE_TILE.y);
            return db - da;
        });
        const farTile = tiles[Math.floor(Math.random() * Math.min(4, tiles.length))];
        const outPath = findPath(this.grid, ENTRANCE_GATE_TILE, farTile, false) ?? [];
        const backPath = findPath(this.grid, farTile, ENTRANCE_GATE_TILE, false) ?? [];
        const fullRoute = [...outPath, ...backPath];
        if (fullRoute.length < 2) {
            return { ok: false, reason: 'เส้นทางพาเหรดสั้นเกินไป' };
        }
        const colors = ['#ff5983', '#ffe169', '#4ef0ff'];
        for (let i = 0; i < 3; i++) {
            this.paradeUnits.push({
                id: `parade_${Date.now()}_${i}`,
                x: ENTRANCE_GATE_TILE.x + 0.5,
                y: ENTRANCE_GATE_TILE.y + 0.5 - i * 0.45,
                path: [...fullRoute],
                pathIndex: 0,
                color: colors[i],
                variant: i,
                facing: 1,
                walkPhase: i * 1.4,
                cheerCooldown: 0.4 + i * 0.3,
            });
        }
        this.events.onFireworks?.();
        this.events.onToast?.('🎊 ขบวนพาเหรดเทศกาลเริ่มเดินแล้ว! ลูกค้าทั้งสวนตื่นเต้นสุดๆ', 'good');
        return { ok: true };
    }
    getGuestThought(g) {
        if (g.isVip) {
            return g.happiness >= 70
                ? 'สวนสนุกนี้ประทับใจมาก! เตรียมให้รีวิว 5 ดาวเลย 🌟'
                : 'กำลังตรวจคุณภาพสวน... อยากให้สะอาดและมีเครื่องเล่นเพิ่มอีกหน่อย';
        }
        if (this.weather === 'rainy' && !g.hasUmbrella)
            return 'ฝนตกเปียกหมดเลย! อยากหาร้านซื้อร่มจัง ☔';
        if (this.countLitterNear(g.x, g.y, 2.5) > 0)
            return 'แถวนี้มีขยะหล่นอยู่ น่าจะมีภารโรงมาเก็บนะ 🧹';
        if (g.hunger > 68)
            return 'ท้องร้องแล้ว อยากหาของอร่อยๆ กินจัง 🍔';
        if (g.energy < 28)
            return 'เดินเยอะแล้วเริ่มเหนื่อย อยากนั่งพักบนม้านั่ง 🪑';
        if (g.state === 'queuing')
            return 'กำลังต่อแถวรอเล่นเครื่องเล่น ตื่นเต้นจัง! 🎢';
        if (g.state === 'using_building')
            return 'กำลังสนุกสุดเหวี่ยงไปเลย! 🎉';
        if (g.happiness >= 82)
            return 'สวนสนุกนี้สวยและสนุกมาก อยากกลับมาอีก! ♥';
        if (g.fun < 32)
            return 'เริ่มเบื่อแล้ว อยากลองเล่นเครื่องเล่นใหม่ๆ ดูบ้าง';
        return 'บรรยากาศดีจัง กำลังเดินเที่ยวชมรอบสวน 🎡';
    }
    // ---- Building Placement / Move / Delete / Pricing ----
    isBuildingUnlocked(type) {
        if (this.isAdmin)
            return true;
        const req = CATALOG[type].unlockStars ?? 1;
        return this.highestStarsReached >= req;
    }
    placeBuilding(type, x, y, rotation = 0) {
        const def = CATALOG[type];
        if (!this.isBuildingUnlocked(type)) {
            return {
                ok: false,
                reason: `ต้องมีเรตติ้งสวนสนุก ★${def.unlockStars} เพื่อปลดล็อก "${def.name}"`,
            };
        }
        if (!this.grid.canPlace(type, x, y, rotation)) {
            const locked = this.grid.getLockedPlotAt(x, y);
            if (locked) {
                return {
                    ok: false,
                    reason: `พื้นที่นี้ยังล็อกอยู่ — ซื้อขยาย "${LAND_PLOTS[locked].name}" (฿${LAND_PLOTS[locked].cost.toLocaleString()})`,
                };
            }
            return { ok: false, reason: 'ไม่สามารถวางในตำแหน่งนี้ได้' };
        }
        if (!this.isAdmin && this.money < def.cost) {
            return { ok: false, reason: `เงินไม่พอ (ต้องการ ฿${def.cost.toLocaleString()})` };
        }
        const building = this.grid.placeBuilding(type, x, y, { rotation });
        if (!building) {
            return { ok: false, reason: 'วางไม่สำเร็จ' };
        }
        this.spendMoney(def.cost);
        this.events.onSpendMoney?.(def.cost);
        if (!this.isAdmin) {
            this.addFloatingText(x + building.width * 0.5, y + 0.2, `-฿${def.cost}`, '#ffe08a');
        }
        this.recomputeTopology();
        this.checkStarProgression();
        if (this.hasThemeSynergy(building)) {
            const meta = THEME_META[def.theme];
            this.events.onToast?.(`✨ โบนัสโซน${meta.label}! "${def.name}" ได้รับโบนัสความสุขและรายได้เพิ่ม`, 'good');
        }
        else if (!isPathFloorType(type) &&
            type !== 'queue' &&
            def.category !== 'decor' &&
            !this.isBuildingConnected(building)) {
            this.events.onToast?.(`วาง "${def.name}" แล้ว! อย่าลืมเชื่อมทางเดินหรือทางเดินคิวให้ถึงประตูหลัก`, 'info');
        }
        this.events.onWorldChange?.();
        return { ok: true, building };
    }
    deleteBuildingAt(x, y) {
        const b = this.grid.getBuildingAt(x, y);
        if (!b)
            return { ok: false, reason: 'ไม่มีสิ่งปลูกสร้างตรงนี้' };
        const def = CATALOG[b.type];
        if (!def.removable) {
            return { ok: false, reason: 'ไม่สามารถลบประตูทางเข้าหลักได้' };
        }
        this.ejectBuildingGuests(b);
        this.grid.removeBuilding(b.id);
        const refund = Math.floor(def.cost * 0.5);
        this.money += refund;
        if (isPathFloorType(b.type) || b.type === 'queue') {
            for (let i = this.litter.length - 1; i >= 0; i--) {
                if (this.litter[i].x === x && this.litter[i].y === y) {
                    this.litter.splice(i, 1);
                }
            }
        }
        this.recomputeTopology();
        if (refund > 0) {
            this.addFloatingText(b.x + b.width * 0.5, b.y + 0.2, `+฿${refund}`, '#9cf7a8');
        }
        this.revalidateEntitiesAfterGridChange(b.id);
        this.events.onWorldChange?.();
        return { ok: true, refund, name: def.name };
    }
    moveBuilding(id, newX, newY, newRotation) {
        const b = this.grid.buildings.get(id);
        if (!b)
            return { ok: false, reason: 'ไม่พบสิ่งปลูกสร้าง' };
        const def = CATALOG[b.type];
        if (!def.movable)
            return { ok: false, reason: 'ไม่สามารถย้ายสิ่งปลูกสร้างนี้ได้' };
        const rot = newRotation ?? b.rotation;
        if (!this.grid.canPlace(b.type, newX, newY, rot, id)) {
            return { ok: false, reason: 'ตำแหน่งปลายทางไม่ว่างหรืออยู่นอกพื้นที่ปลดล็อก' };
        }
        this.ejectBuildingGuests(b);
        this.grid.moveBuilding(id, newX, newY, rot);
        this.recomputeTopology();
        this.revalidateEntitiesAfterGridChange(id);
        this.addFloatingText(newX + b.width * 0.5, newY + 0.2, 'ย้ายแล้ว!', '#bfe8ff');
        this.events.onWorldChange?.();
        return { ok: true };
    }
    setBuildingPrice(id, newPrice) {
        const b = this.grid.buildings.get(id);
        if (!b)
            return { ok: false };
        const def = CATALOG[b.type];
        if (def.category !== 'ride' && def.category !== 'shop')
            return { ok: false };
        const maxPrice = Math.max(80, def.ticketPrice * 3);
        b.price = Math.max(0, Math.min(maxPrice, Math.round(newPrice)));
        return { ok: true, price: b.price };
    }
    getPriceFairness(b) {
        const base = CATALOG[b.type].ticketPrice;
        if (base <= 0)
            return { label: 'ฟรี', tone: 'good' };
        const effectiveBase = this.hasThemeSynergy(b) ? base * 1.2 : base;
        const ratio = b.price / effectiveBase;
        if (ratio <= 0.78)
            return { label: 'ถูกมาก (คนชอบ!)', tone: 'good' };
        if (ratio <= 1.22)
            return { label: 'เหมาะสม', tone: 'ok' };
        if (ratio <= 1.62)
            return { label: 'ค่อนข้างแพง', tone: 'warn' };
        return { label: 'แพงเกินไป!', tone: 'bad' };
    }
    emergencyRepairBuilding(id) {
        const b = this.grid.buildings.get(id);
        if (!b || CATALOG[b.type].category !== 'ride') {
            return { ok: false, reason: 'ไม่พบเครื่องเล่น' };
        }
        if (!b.broken && b.condition >= 95) {
            return { ok: false, reason: 'เครื่องเล่นสภาพดีอยู่แล้ว' };
        }
        if (!this.spendMoney(EMERGENCY_REPAIR_COST)) {
            return { ok: false, reason: `เงินไม่พอ (ต้องใช้ ฿${EMERGENCY_REPAIR_COST})` };
        }
        this.todayExpenses += EMERGENCY_REPAIR_COST;
        b.condition = 100;
        b.broken = false;
        this.addFloatingText(b.x + b.width * 0.5, b.y + 0.2, `ซ่อมด่วน -฿${EMERGENCY_REPAIR_COST}`, '#aee3ff');
        this.events.onToast?.(`ซ่อม "${CATALOG[b.type].name}" เสร็จเรียบร้อย!`, 'good');
        return { ok: true };
    }
    // ---- Finance, Marketing, Land Expansion & Fireworks ----
    setAdmissionFee(fee) {
        this.admissionFee = Math.max(0, Math.min(60, Math.round(fee)));
        return this.admissionFee;
    }
    borrowLoan() {
        if (this.loanBalance + LOAN_STEP > MAX_LOAN) {
            return { ok: false, reason: `วงเงินกู้เต็มแล้ว (สูงสุด ฿${MAX_LOAN.toLocaleString()})` };
        }
        this.loanBalance += LOAN_STEP;
        this.money += LOAN_STEP;
        this.addFloatingText(ENTRANCE_X + 1.5, ENTRANCE_Y + 1.4, `กู้เงิน +฿${LOAN_STEP}`, '#ffe08a');
        this.events.onToast?.(`กู้เงินธนาคาร ฿${LOAN_STEP.toLocaleString()} (ดอกเบี้ย 5%/วัน)`, 'info');
        return { ok: true };
    }
    repayLoan(amount) {
        if (this.loanBalance <= 0) {
            return { ok: false, reason: 'ไม่มีหนี้ค้างชำระ' };
        }
        const pay = Math.min(this.loanBalance, amount);
        if (this.money < pay) {
            return { ok: false, reason: `เงินไม่พอคืนหนี้ ฿${pay.toLocaleString()}` };
        }
        this.money -= pay;
        this.loanBalance -= pay;
        this.events.onToast?.(`คืนหนี้ธนาคาร ฿${pay.toLocaleString()} (คงเหลือ ฿${this.loanBalance.toLocaleString()})`, 'good');
        return { ok: true, paid: pay };
    }
    startMarketing(type) {
        const cfg = type === 'flyers'
            ? { name: 'แจกใบปลิวท้องถิ่น', cost: 200, duration: 36, spawnBoost: 1.7, extraCap: 10 }
            : { name: 'โฆษณาทีวีรอบโลก', cost: 550, duration: 52, spawnBoost: 2.5, extraCap: 20 };
        if (!this.spendMoney(cfg.cost)) {
            return { ok: false, reason: `เงินไม่พอทำแคมเปญ (ต้องการ ฿${cfg.cost})` };
        }
        this.todayExpenses += cfg.cost;
        this.activeCampaign = {
            type,
            name: cfg.name,
            remaining: cfg.duration,
            duration: cfg.duration,
            spawnBoost: cfg.spawnBoost,
            extraCap: cfg.extraCap,
        };
        this.events.onToast?.(`📣 เริ่มแคมเปญ "${cfg.name}" แล้ว! นักท่องเที่ยวจะเข้าสวนเร็วขึ้น`, 'good');
        return { ok: true };
    }
    triggerPaidFireworks() {
        if (!this.spendMoney(FIREWORKS_COST)) {
            return { ok: false, reason: `เงินไม่พอจุดพลุ (ต้องการ ฿${FIREWORKS_COST})` };
        }
        this.todayExpenses += FIREWORKS_COST;
        this.launchFireworks(6);
        this.events.onToast?.('🎆 จุดพลุเทศกาล! ลูกค้าทั้งสวนมีความสุขเพิ่มขึ้นอย่างมาก', 'good');
        return { ok: true };
    }
    launchFireworks(bursts = 4) {
        const cx = ENTRANCE_X + 1.5;
        const cy = 6.5;
        for (let b = 0; b < bursts; b++) {
            const bx = cx + (Math.random() - 0.5) * 14;
            const by = cy + (Math.random() - 0.5) * 7;
            const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
            const secondColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
            const count = 22;
            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2 + Math.random() * 0.25;
                const speed = 1.6 + Math.random() * 2.8;
                this.fireworks.push({
                    x: bx,
                    y: by,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - 0.8,
                    color: i % 2 === 0 ? color : secondColor,
                    life: 0,
                    maxLife: 1.0 + Math.random() * 0.7,
                    size: Math.random() > 0.4 ? 3 : 2,
                });
            }
        }
        for (const g of this.guests) {
            g.happiness = Math.min(100, g.happiness + 14);
            g.fun = Math.min(100, g.fun + 10);
            this.setGuestMood(g, 'happy', 3.5);
        }
        this.events.onFireworks?.();
    }
    buyLandPlot(plotId) {
        const plot = LAND_PLOTS[plotId];
        if (!plot)
            return { ok: false, reason: 'ไม่พบพื้นที่' };
        if (this.grid.unlockedPlots.has(plotId)) {
            return { ok: false, reason: 'ปลดล็อกพื้นที่นี้แล้ว' };
        }
        if (!this.spendMoney(plot.cost)) {
            return { ok: false, reason: `เงินไม่พอขยายพื้นที่ (ต้องการ ฿${plot.cost.toLocaleString()})` };
        }
        this.grid.unlockPlot(plotId);
        this.launchFireworks(5);
        this.events.onToast?.(`🗺️ ปลดล็อก "${plot.name}" เรียบร้อยแล้ว!`, 'good');
        this.events.onWorldChange?.();
        return { ok: true };
    }
    // ---- Quests & Star Rating ----
    calculateStarRating() {
        const rideTypes = new Set();
        let connectedRides = 0;
        let connectedShops = 0;
        for (const b of this.grid.buildings.values()) {
            const def = CATALOG[b.type];
            if (def.category === 'ride' && !b.broken && this.isBuildingConnected(b)) {
                connectedRides++;
                rideTypes.add(b.type);
            }
            else if (def.category === 'shop' && this.isBuildingConnected(b)) {
                connectedShops++;
            }
        }
        const rideScore = Math.min(30, connectedRides * 5 + rideTypes.size * 3.5);
        const shopScore = Math.min(10, connectedShops * 3);
        const guestScore = Math.min(18, this.guests.length * 0.8);
        const moodScore = (this.calculateSatisfaction() / 100) * 16 + (this.calculateCleanliness() / 100) * 6;
        const themeScore = Math.min(12, this.getActiveWorldThemes().length * 3);
        const vipScore = Math.min(8, this.vipReviewsPassed * 4);
        const score = Math.round(Math.max(5, Math.min(100, rideScore + shopScore + guestScore + moodScore + themeScore + vipScore)));
        let stars = 1;
        if (score >= 85)
            stars = 5;
        else if (score >= 68)
            stars = 4;
        else if (score >= 48)
            stars = 3;
        else if (score >= 28)
            stars = 2;
        return { stars, score };
    }
    checkStarProgression() {
        const { stars } = this.calculateStarRating();
        if (stars > this.highestStarsReached) {
            this.highestStarsReached = stars;
            this.launchFireworks(7);
            const unlockedNames = Object.values(CATALOG)
                .filter((d) => d.unlockStars === stars)
                .map((d) => d.name);
            const unlockMsg = unlockedNames.length > 0 ? ` ปลดล็อก: ${unlockedNames.join(', ')}!` : '';
            this.events.onToast?.(`🌟 ยินดีด้วย! สวนสนุกเลื่อนระดับเป็น ★${stars} ดาว!${unlockMsg}`, 'good');
            this.events.onWorldChange?.();
        }
    }
    getQuests() {
        let japanCount = 0;
        let shopCount = 0;
        for (const b of this.grid.buildings.values()) {
            const def = CATALOG[b.type];
            if (def.theme === 'japan')
                japanCount++;
            if (def.category === 'shop')
                shopCount++;
        }
        const staffJobsTotal = this.staff.reduce((acc, s) => acc + s.jobsDone, 0);
        const worldThemesCount = this.getActiveWorldThemes().length;
        const cleanliness = this.calculateCleanliness();
        const { stars } = this.calculateStarRating();
        const defs = [
            {
                id: 'q_guests_10',
                title: 'ยินดีต้อนรับสู่ World Tour',
                description: 'มีลูกค้าอยู่ในสวนสนุกพร้อมกัน 10 คน',
                reward: 300,
                current: this.guests.length,
                target: 10,
            },
            {
                id: 'q_staff_2',
                title: 'ทีมงานมืออาชีพ',
                description: 'จ้างพนักงานอย่างน้อย 2 คน',
                reward: 350,
                current: this.staff.length,
                target: 2,
            },
            {
                id: 'q_japan_zone',
                title: 'แดนซากุระ 🇯🇵',
                description: 'วางสิ่งปลูกสร้างหรือของตกแต่งโซนญี่ปุ่นรวม 3 ชิ้น',
                reward: 450,
                current: japanCount,
                target: 3,
            },
            {
                id: 'q_shops_clean',
                title: 'ถนนคนเดินสะอาดใส',
                description: 'มีร้านค้าอย่างน้อย 3 ร้าน (พร้อมรักษาความสะอาด ≥ 80%)',
                reward: 500,
                current: cleanliness >= 80 ? shopCount : Math.min(2, shopCount),
                target: 3,
            },
            {
                id: 'q_staff_jobs',
                title: 'บริการระดับพรีเมียม',
                description: 'ให้พนักงานทำงานสำเร็จสะสม 10 ครั้ง',
                reward: 600,
                current: staffJobsTotal,
                target: 10,
            },
            {
                id: 'q_4_themes',
                title: 'รอบโลก 4 ทวีป 🌍',
                description: 'สร้างสิ่งปลูกสร้างจาก 4 โซนประเทศขึ้นไป',
                reward: 900,
                current: worldThemesCount,
                target: 4,
            },
            {
                id: 'q_vip_pass',
                title: 'ขวัญใจนักรีวิว VIP 🌟',
                description: 'ผ่านการประเมิน 5 ดาวจากลูกค้า VIP 1 ครั้ง',
                reward: 1000,
                current: this.vipReviewsPassed,
                target: 1,
            },
            {
                id: 'q_5_stars',
                title: 'แกรนด์พาร์ค 5 ดาวระดับโลก 🏆',
                description: 'พัฒนาเรตติ้งสวนสนุกให้ถึงระดับ 5 ดาว',
                reward: 2500,
                current: Math.max(stars, this.highestStarsReached),
                target: 5,
            },
        ];
        return defs.map((d) => {
            const claimed = this.claimedQuests.has(d.id);
            const completed = claimed || d.current >= d.target;
            return {
                ...d,
                current: Math.min(d.target, d.current),
                completed,
                claimed,
            };
        });
    }
    claimQuest(id) {
        const q = this.getQuests().find((item) => item.id === id);
        if (!q)
            return { ok: false, reason: 'ไม่พบภารกิจ' };
        if (q.claimed)
            return { ok: false, reason: 'รับรางวัลไปแล้ว' };
        if (!q.completed)
            return { ok: false, reason: 'ภารกิจยังไม่สำเร็จ' };
        this.claimedQuests.add(id);
        this.money += q.reward;
        this.todayIncome += q.reward;
        this.totalEarned += q.reward;
        this.launchFireworks(5);
        this.addFloatingText(ENTRANCE_X + 1.5, ENTRANCE_Y + 1.2, `รางวัลภารกิจ +฿${q.reward}`, '#ffe169');
        this.events.onToast?.(`🏆 สำเร็จภารกิจ "${q.title}" รับรางวัล ฿${q.reward.toLocaleString()}!`, 'good');
        this.events.onWorldChange?.();
        return { ok: true, reward: q.reward };
    }
    // ---- Staff Management ----
    hireStaff(type) {
        const def = STAFF_CATALOG[type];
        if (!this.isAdmin && this.money < def.hireCost) {
            return { ok: false, reason: `เงินไม่พอจ้าง${def.name} (ต้องการ ฿${def.hireCost})` };
        }
        if (this.staff.length >= 20) {
            return { ok: false, reason: 'จำนวนพนักงานเต็มแล้ว (สูงสุด 20 คน)' };
        }
        if (!this.grid.isWalkable(ENTRANCE_GATE_TILE.x, ENTRANCE_GATE_TILE.y, true)) {
            return { ok: false, reason: 'ต้องมีทางเดินเชื่อมต่อประตูทางเข้าก่อนจ้างพนักงาน' };
        }
        this.spendMoney(def.hireCost);
        const pool = STAFF_NAME_POOL[type];
        const countOfType = this.staff.filter((s) => s.type === type).length;
        const name = `${pool[countOfType % pool.length]}${countOfType >= pool.length ? ` #${countOfType + 1}` : ''}`;
        const member = {
            id: `s_${this.staffIdCounter++}`,
            type,
            name,
            x: ENTRANCE_GATE_TILE.x + 0.5,
            y: ENTRANCE_GATE_TILE.y + 0.5,
            path: [],
            pathIndex: 0,
            state: 'patrolling',
            targetId: null,
            workTimer: 0,
            facing: 1,
            walkPhase: Math.random() * Math.PI * 2,
            patrolZone: [],
            jobsDone: 0,
        };
        this.staff.push(member);
        this.addFloatingText(ENTRANCE_GATE_TILE.x + 0.5, ENTRANCE_GATE_TILE.y, `จ้าง${def.name}!`, '#aee3ff');
        this.events.onStaffChange?.();
        return { ok: true, staff: member };
    }
    fireStaff(id) {
        const idx = this.staff.findIndex((s) => s.id === id);
        if (idx === -1)
            return false;
        const removed = this.staff.splice(idx, 1)[0];
        this.events.onToast?.(`ไล่ ${removed.name} (${STAFF_CATALOG[removed.type].name}) ออกแล้ว`, 'info');
        this.events.onStaffChange?.();
        return true;
    }
    setPatrolTile(staffId, x, y, add) {
        const s = this.staff.find((m) => m.id === staffId);
        if (!s || !this.grid.isTileUnlocked(x, y))
            return false;
        const key = this.grid.tileKey(x, y);
        const has = s.patrolZone.includes(key);
        if (add && !has) {
            s.patrolZone.push(key);
            return true;
        }
        if (!add && has) {
            s.patrolZone = s.patrolZone.filter((k) => k !== key);
            return true;
        }
        return false;
    }
    clearPatrolZone(staffId) {
        const s = this.staff.find((m) => m.id === staffId);
        if (!s)
            return;
        s.patrolZone = [];
        this.events.onStaffChange?.();
    }
    isCoordInPatrol(s, tx, ty) {
        if (s.patrolZone.length === 0)
            return true;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (Math.abs(dx) + Math.abs(dy) > 1)
                    continue;
                const nx = tx + dx;
                const ny = ty + dy;
                if (!this.grid.inBounds(nx, ny))
                    continue;
                if (s.patrolZone.includes(this.grid.tileKey(nx, ny)))
                    return true;
            }
        }
        return false;
    }
    isBuildingInPatrol(s, b) {
        if (s.patrolZone.length === 0)
            return true;
        for (let dy = 0; dy < b.height; dy++) {
            for (let dx = 0; dx < b.width; dx++) {
                if (this.isCoordInPatrol(s, b.x + dx, b.y + dy))
                    return true;
            }
        }
        return false;
    }
    ejectBuildingGuests(b) {
        const adj = this.grid.getAdjacentPathTiles(b);
        const fallback = adj[0] ?? this.grid.getAdjacentWalkableTiles(b)[0] ?? ENTRANCE_GATE_TILE;
        for (const guestId of [...b.occupants]) {
            const g = this.guests.find((x) => x.id === guestId);
            if (!g)
                continue;
            g.state = 'wandering';
            g.targetBuildingId = null;
            g.useTimer = 0;
            g.path = [];
            g.pathIndex = 0;
            g.x = fallback.x + 0.5;
            g.y = fallback.y + 0.5;
        }
        b.occupants.length = 0;
        for (const guestId of [...b.queueGuestIds]) {
            const g = this.guests.find((x) => x.id === guestId);
            if (!g)
                continue;
            g.state = 'wandering';
            g.targetBuildingId = null;
            g.queueWaitTime = 0;
            g.path = [];
            g.pathIndex = 0;
        }
        b.queueGuestIds.length = 0;
    }
    revalidateEntitiesAfterGridChange(changedBuildingId) {
        for (const g of this.guests) {
            if (g.state === 'using_building')
                continue;
            if (g.targetBuildingId === changedBuildingId) {
                this.removeGuestFromAnyQueue(g.id);
                g.targetBuildingId = null;
                g.path = [];
                g.pathIndex = 0;
                g.state = 'wandering';
            }
            if (g.state === 'queuing' && g.targetBuildingId) {
                const info = this.rideQueues.get(g.targetBuildingId);
                if (!info || info.queueTiles.length === 0 || info.entryPathTiles.length === 0) {
                    this.removeGuestFromAnyQueue(g.id);
                    g.targetBuildingId = null;
                    g.state = 'wandering';
                    g.path = [];
                    g.pathIndex = 0;
                }
            }
            const gx = Math.floor(g.x);
            const gy = Math.floor(g.y);
            const allowQueue = g.state === 'queuing';
            if (!this.grid.isWalkable(gx, gy, allowQueue)) {
                const nearest = findNearestReachableTile(this.grid, this.reachablePaths, g.x, g.y);
                if (nearest) {
                    g.x = nearest.x + 0.5;
                    g.y = nearest.y + 0.5;
                }
                else {
                    g.state = 'leaving';
                    g.x = ENTRANCE_GATE_TILE.x + 0.5;
                    g.y = ENTRANCE_GATE_TILE.y + 0.5;
                }
                g.path = [];
                g.pathIndex = 0;
                continue;
            }
            const broken = g.path
                .slice(g.pathIndex)
                .some((pt) => !this.grid.isWalkable(pt.x, pt.y, g.state === 'queuing'));
            if (broken) {
                g.path = [];
                g.pathIndex = 0;
                if (g.state === 'walking_to_target') {
                    g.targetBuildingId = null;
                    g.state = 'wandering';
                }
            }
        }
        for (const s of this.staff) {
            if (s.targetId === changedBuildingId) {
                s.targetId = null;
                s.state = 'patrolling';
                s.workTimer = 0;
            }
            const sx = Math.floor(s.x);
            const sy = Math.floor(s.y);
            if (!this.grid.isWalkable(sx, sy, true)) {
                const nearest = findNearestReachableTile(this.grid, this.reachableAll, s.x, s.y);
                if (nearest) {
                    s.x = nearest.x + 0.5;
                    s.y = nearest.y + 0.5;
                }
                s.path = [];
                s.pathIndex = 0;
            }
            else {
                const broken = s.path.slice(s.pathIndex).some((pt) => !this.grid.isWalkable(pt.x, pt.y, true));
                if (broken) {
                    s.path = [];
                    s.pathIndex = 0;
                }
            }
        }
    }
    removeGuestFromAnyQueue(guestId) {
        for (const b of this.grid.buildings.values()) {
            const idx = b.queueGuestIds.indexOf(guestId);
            if (idx !== -1)
                b.queueGuestIds.splice(idx, 1);
        }
    }
    // ---- Main Simulation Tick ----
    update(dt) {
        this.simTime += dt;
        // 1. Day/Night Cycle & Daily Finance Rollover
        this.upkeepTimer += dt;
        this.timeOfDay = (this.timeOfDay + dt / DAY_CYCLE_SECONDS) % 1;
        if (this.upkeepTimer >= DAY_CYCLE_SECONDS) {
            this.upkeepTimer -= DAY_CYCLE_SECONDS;
            const buildingUpkeep = this.calculateBuildingUpkeep();
            const staffWages = this.calculateStaffWages();
            const loanInterest = this.calculateLoanInterest();
            const totalUpkeep = buildingUpkeep + staffWages + loanInterest;
            if (totalUpkeep > 0) {
                if (!this.isAdmin)
                    this.money -= totalUpkeep;
                this.todayExpenses += totalUpkeep;
                this.totalUpkeepPaid += totalUpkeep;
                this.addFloatingText(ENTRANCE_X + 1.5, ENTRANCE_Y + 1.5, `ค่าใช้จ่ายประจำวัน -฿${totalUpkeep}`, '#ff9b85');
                this.events.onUpkeepPaid?.(totalUpkeep, this.day + 1);
            }
            // Record daily financial summary (keep last 7 days)
            this.financeHistory.push({
                day: this.day,
                income: this.todayIncome,
                expenses: this.todayExpenses,
                net: this.todayIncome - this.todayExpenses,
            });
            if (this.financeHistory.length > 7)
                this.financeHistory.shift();
            this.todayIncome = 0;
            this.todayExpenses = 0;
            this.day += 1;
            // Rotate seasonal event every 3 days & launch festive parade!
            if (this.day % 3 === 0) {
                const cycle = ['normal', 'sakura', 'songkran', 'halloween'];
                this.season = cycle[Math.floor(this.day / 3) % cycle.length];
                if (this.season !== 'normal') {
                    const names = {
                        normal: '',
                        sakura: '🌸 เข้าสู่เทศกาลซากุระบาน! โซนญี่ปุ่นรับโบนัสรายได้ +30%',
                        songkran: '💦 เข้าสู่เทศกาลสงกรานต์! โซนไทยและสวนน้ำคนแห่เข้า x2',
                        halloween: '🎃 เข้าสู่เทศกาลฮาโลวีน! บ้านผีสิงและรถไฟเหาะรับโบนัส +35%',
                    };
                    this.events.onToast?.(names[this.season], 'good');
                }
                if (this.paradeUnits.length === 0 && this.reachablePaths.size >= 6) {
                    this.startParade(true);
                }
            }
            this.checkStarProgression();
        }
        // 2. Weather Cycle
        this.weatherTimer -= dt;
        if (this.weatherTimer <= 0) {
            if (this.weather === 'sunny') {
                if (Math.random() < 0.36) {
                    this.weather = 'rainy';
                    this.weatherTimer = 20 + Math.random() * 12;
                    this.events.onToast?.('🌧️ ฝนเริ่มตกแล้ว! ลูกค้าจะชอบเครื่องเล่นในร่มและร้านขายร่ม', 'info');
                }
                else {
                    this.weatherTimer = 28 + Math.random() * 18;
                }
            }
            else {
                this.weather = 'sunny';
                this.weatherTimer = 36 + Math.random() * 20;
                this.events.onToast?.('☀️ ฝนหยุดแล้ว ท้องฟ้ากลับมาแจ่มใส!', 'good');
            }
        }
        // 3. Active Marketing Campaign Countdown
        if (this.activeCampaign) {
            this.activeCampaign.remaining -= dt;
            if (this.activeCampaign.remaining <= 0) {
                this.events.onToast?.(`📣 แคมเปญ "${this.activeCampaign.name}" สิ้นสุดลงแล้ว`, 'info');
                this.activeCampaign = null;
            }
        }
        // 4. VIP Park Reviewer Spawning
        this.updateVipSpawner(dt);
        // 5. Ride Wear, Breakdown & Queue Boarding
        this.updateRidesAndQueues(dt);
        // 6. Regular Guest Spawning
        this.updateSpawning(dt);
        // 7. Update Guests
        for (let i = this.guests.length - 1; i >= 0; i--) {
            const g = this.guests[i];
            if (this.updateGuest(g, dt)) {
                if (g.isVip)
                    this.completeVipReview(g);
                this.removeGuestFromAnyQueue(g.id);
                this.guests.splice(i, 1);
            }
        }
        // 8. Update Staff
        for (const s of this.staff) {
            this.updateStaff(s, dt);
        }
        // 8.5 Update Parade Units
        for (let i = this.paradeUnits.length - 1; i >= 0; i--) {
            const pu = this.paradeUnits[i];
            if (pu.pathIndex >= pu.path.length) {
                this.paradeUnits.splice(i, 1);
                continue;
            }
            const next = pu.path[pu.pathIndex];
            const tx = next.x + 0.5;
            const ty = next.y + 0.5;
            const dx = tx - pu.x;
            const dy = ty - pu.y;
            const dist = Math.hypot(dx, dy);
            const step = 1.45 * dt;
            if (Math.abs(dx) > 0.01)
                pu.facing = dx >= 0 ? 1 : -1;
            pu.walkPhase += dt * 10;
            if (dist <= step) {
                pu.x = tx;
                pu.y = ty;
                pu.pathIndex++;
            }
            else {
                pu.x += (dx / dist) * step;
                pu.y += (dy / dist) * step;
            }
            pu.cheerCooldown -= dt;
            if (pu.cheerCooldown <= 0) {
                pu.cheerCooldown = 1.1;
                // Toss colorful pixel confetti & cheer nearby guests!
                this.fireworks.push({
                    x: pu.x,
                    y: pu.y - 0.6,
                    vx: (Math.random() - 0.5) * 1.8,
                    vy: -1.6 - Math.random(),
                    color: pu.color,
                    life: 0,
                    maxLife: 0.9,
                    size: 3,
                });
                for (const g of this.guests) {
                    if (Math.hypot(g.x - pu.x, g.y - pu.y) <= 3.5) {
                        g.happiness = Math.min(100, g.happiness + 10);
                        g.fun = Math.min(100, g.fun + 8);
                        this.setGuestMood(g, 'happy', 2.6);
                    }
                }
            }
        }
        // 9. Update Fireworks Particles
        for (let i = this.fireworks.length - 1; i >= 0; i--) {
            const p = this.fireworks[i];
            p.life += dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 3.2 * dt; // gravity
            p.vx *= 0.98;
            if (p.life >= p.maxLife) {
                this.fireworks.splice(i, 1);
            }
        }
        // 10. Update Floating Texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            const ft = this.floatingTexts[i];
            ft.life += dt;
            ft.y -= dt * 0.65;
            if (ft.life >= ft.maxLife) {
                this.floatingTexts.splice(i, 1);
            }
        }
    }
    updateVipSpawner(dt) {
        const hasVip = this.guests.some((g) => g.isVip);
        if (hasVip || this.reachablePaths.size < 4)
            return;
        this.vipTimer -= dt;
        if (this.vipTimer <= 0) {
            this.vipTimer = 78 + Math.random() * 28;
            const vip = this.spawnGuest(false, true);
            if (vip) {
                this.events.onToast?.(`🌟 นักรีวิว VIP "${vip.name}" เดินทางมาตรวจสวนสนุกแล้ว!`, 'info');
            }
        }
    }
    completeVipReview(vip) {
        const parkScore = (vip.happiness * 0.65 + this.calculateCleanliness() * 0.35);
        if (parkScore >= 68) {
            this.vipReviewsPassed += 1;
            const prize = 400;
            this.money += prize;
            this.todayIncome += prize;
            this.totalEarned += prize;
            this.launchFireworks(6);
            this.addFloatingText(ENTRANCE_X + 1.5, ENTRANCE_Y + 1.0, `รีวิว 5 ดาว! +฿${prize}`, '#ffe169');
            this.events.onToast?.(`🌟 ${vip.name} ประทับใจมากให้รีวิว 5 ดาว! รับรางวัล ฿${prize} และเรียกนักท่องเที่ยวเพิ่ม`, 'good');
            if (!this.activeCampaign) {
                this.activeCampaign = {
                    type: 'flyers',
                    name: 'กระแสรีวิว 5 ดาวจาก VIP',
                    remaining: 26,
                    duration: 26,
                    spawnBoost: 1.8,
                    extraCap: 10,
                };
            }
            this.checkStarProgression();
        }
        else {
            const tip = this.calculateCleanliness() < 75
                ? 'ความสะอาดยังไม่ค่อยดี'
                : 'อยากให้เพิ่มเครื่องเล่นและร้านค้าให้หลากหลายขึ้น';
            this.events.onToast?.(`📝 ${vip.name} กลับไปแล้ว — ข้อเสนอแนะ: ${tip}`, 'warn');
        }
    }
    updateRidesAndQueues(dt) {
        const wearTech = this.unlockedTechs.has('titanium_bolts') ? 0.65 : 1;
        const speedTech = this.unlockedTechs.has('turbo_tracks') ? 1.2 : 1;
        for (const b of this.grid.buildings.values()) {
            const def = CATALOG[b.type];
            if (def.category !== 'ride')
                continue;
            if (b.broken) {
                b.ridePhase = 'boarding';
                b.rideSpeed = 0;
                b.boostTimer = 0;
                continue;
            }
            const activeNow = b.occupants.length > 0 || b.playerRiding;
            const durabilityFactor = (1 - (b.level - 1) * 0.25) * wearTech;
            const wearRate = (activeNow ? 0.68 : 0.04) * durabilityFactor;
            b.condition = Math.max(0, b.condition - wearRate * dt);
            if (b.condition <= 0) {
                this.triggerRideBreakdown(b);
                continue;
            }
            if (b.boostTimer > 0) {
                b.boostTimer = Math.max(0, b.boostTimer - dt);
            }
            // Clean stale queue entries
            for (let i = b.queueGuestIds.length - 1; i >= 0; i--) {
                const gid = b.queueGuestIds[i];
                const g = this.guests.find((x) => x.id === gid);
                if (!g || g.state !== 'queuing' || g.targetBuildingId !== b.id) {
                    b.queueGuestIds.splice(i, 1);
                }
            }
            // Only board new guests from queue while parked in 'boarding' phase!
            const effCap = this.getEffectiveCapacity(b);
            if (b.ridePhase === 'boarding' && b.queueGuestIds.length > 0 && b.occupants.length < effCap) {
                const info = this.rideQueues.get(b.id);
                const frontTile = info?.queueTiles[0];
                const frontGuest = this.guests.find((x) => x.id === b.queueGuestIds[0]);
                if (frontGuest && frontTile) {
                    const distToFront = Math.hypot(frontTile.x + 0.5 - frontGuest.x, frontTile.y + 0.5 - frontGuest.y);
                    if (distToFront < 0.55) {
                        b.queueGuestIds.shift();
                        if (b.occupants.length === 0) {
                            b.boardingTimer = 1.25; // wait briefly so multiple queued guests board the train together!
                        }
                        b.occupants.push(frontGuest.id);
                        frontGuest.state = 'using_building';
                        frontGuest.useTimer = def.duration / speedTech;
                        frontGuest.queueWaitTime = 0;
                        frontGuest.path = [];
                        frontGuest.pathIndex = 0;
                    }
                }
            }
            // Real Ride Lifecycle State Machine: boarding -> launching -> running -> braking -> boarding!
            let maxRemaining = b.playerRiding ? 4.0 : 0;
            for (const gid of b.occupants) {
                const og = this.guests.find((x) => x.id === gid);
                if (og && og.useTimer > maxRemaining)
                    maxRemaining = og.useTimer;
            }
            if (!activeNow) {
                // Coast smoothly to a stop at the station!
                b.ridePhase = 'boarding';
                b.boardingTimer = 0;
                b.rideSpeed = Math.max(0, b.rideSpeed - dt * 2.4);
            }
            else if (b.ridePhase === 'boarding') {
                // Keep seated guests' useTimer paused until the train dispatches!
                for (const gid of b.occupants) {
                    const og = this.guests.find((x) => x.id === gid);
                    if (og)
                        og.useTimer = def.duration / speedTech;
                }
                b.boardingTimer -= dt;
                const fullOrReady = b.playerRiding ||
                    b.occupants.length >= effCap ||
                    (b.queueGuestIds.length === 0 && b.boardingTimer <= 0.4) ||
                    b.boardingTimer <= 0;
                if (fullOrReady) {
                    b.ridePhase = 'launching';
                }
                b.rideSpeed = Math.max(0, b.rideSpeed - dt * 2.5);
            }
            else if (b.ridePhase === 'launching') {
                const targetSpd = 1.05 * speedTech + (b.boostTimer > 0 ? 0.65 : 0);
                b.rideSpeed = Math.min(targetSpd, b.rideSpeed + dt * 1.45);
                if (b.rideSpeed >= 0.95) {
                    b.ridePhase = 'running';
                }
            }
            else if (b.ridePhase === 'running') {
                const targetSpd = 1.28 * speedTech + (b.boostTimer > 0 ? 0.72 : 0);
                b.rideSpeed += (targetSpd - b.rideSpeed) * Math.min(1, dt * 3.5);
                // Occasional peak-thrill water splash or coaster spark particles!
                if (Math.random() < dt * (b.boostTimer > 0 ? 7.5 : 2.2)) {
                    const isWater = def.theme === 'water' || b.type.includes('boat') || b.type.includes('rapid') || b.type.includes('gondola');
                    this.fireworks.push({
                        x: b.x + b.width * (0.25 + Math.random() * 0.5),
                        y: b.y + b.height * (0.25 + Math.random() * 0.45),
                        vx: (Math.random() - 0.5) * 1.9,
                        vy: -1.3 - Math.random() * 1.1,
                        color: isWater ? '#a3f7ff' : '#ffe169',
                        life: 0,
                        maxLife: 0.55,
                        size: isWater ? 3 : 2,
                    });
                }
                if (!b.playerRiding && maxRemaining <= 1.35) {
                    b.ridePhase = 'braking';
                }
            }
            else if (b.ridePhase === 'braking') {
                if (b.playerRiding) {
                    b.ridePhase = 'running';
                }
                else {
                    b.rideSpeed = Math.max(0.15, b.rideSpeed - dt * 1.15);
                    if (b.occupants.length === 0) {
                        b.ridePhase = 'boarding';
                        b.rideSpeed = 0;
                    }
                }
            }
            b.rideAnimTime += dt * b.rideSpeed;
        }
    }
    triggerRideBreakdown(b) {
        b.broken = true;
        b.condition = 0;
        const def = CATALOG[b.type];
        this.ejectBuildingGuests(b);
        this.addFloatingText(b.x + b.width * 0.5, b.y, '🔧 เสียแล้ว!', '#ff7675');
        this.events.onRideBroken?.(def.name);
        this.events.onToast?.(`⚠️ "${def.name}" เสียและหยุดให้บริการ! จ้างช่างซ่อมบำรุงหรือกดซ่อมด่วน`, 'warn');
    }
    updateSpawning(dt) {
        if (this.reachablePaths.size < 2)
            return;
        const maxCap = BASE_MAX_GUESTS + (this.activeCampaign?.extraCap ?? 0);
        if (this.guests.length >= maxCap)
            return;
        let connectedRides = 0;
        let connectedShops = 0;
        for (const b of this.grid.buildings.values()) {
            const cat = CATALOG[b.type].category;
            if (cat === 'ride' && !b.broken && this.isBuildingConnected(b))
                connectedRides++;
            if (cat === 'shop' && this.isBuildingConnected(b))
                connectedShops++;
        }
        // Admission fee demand multiplier
        const feeFactor = this.admissionFee <= 15
            ? 1.15
            : this.admissionFee <= 30
                ? 0.9
                : this.admissionFee <= 45
                    ? 0.6
                    : 0.32;
        const weatherFactor = this.weather === 'rainy' ? 0.78 : 1.0;
        const themeBonus = this.getActiveWorldThemes().length * 3;
        const desiredGuests = Math.min(maxCap, Math.round((7 + connectedRides * 7 + connectedShops * 3 + themeBonus) * feeFactor * weatherFactor));
        if (this.guests.length >= desiredGuests)
            return;
        const boost = this.activeCampaign?.spawnBoost ?? 1;
        this.spawnTimer -= dt * boost;
        if (this.spawnTimer <= 0) {
            this.spawnGuest(false, false);
            const baseInterval = Math.max(1.4, 4.6 - connectedRides * 0.45 - connectedShops * 0.2);
            this.spawnTimer = baseInterval * (0.75 + Math.random() * 0.5);
        }
    }
    spawnGuest(silent, isVip) {
        if (!this.grid.isWalkable(ENTRANCE_GATE_TILE.x, ENTRANCE_GATE_TILE.y, false))
            return null;
        const id = `g_${this.guestIdCounter++}`;
        const guest = {
            id,
            name: isVip
                ? VIP_NAMES[Math.floor(Math.random() * VIP_NAMES.length)]
                : GUEST_NAMES[Math.floor(Math.random() * GUEST_NAMES.length)],
            isVip,
            hasUmbrella: isVip,
            umbrellaColor: isVip
                ? '#f5c542'
                : UMBRELLA_COLORS[Math.floor(Math.random() * UMBRELLA_COLORS.length)],
            x: ENTRANCE_GATE_TILE.x + 0.5 + (Math.random() - 0.5) * 0.16,
            y: ENTRANCE_GATE_TILE.y + 0.5,
            path: [],
            pathIndex: 0,
            state: 'entering',
            targetBuildingId: null,
            useTimer: 0,
            waitTimer: 0,
            queueWaitTime: 0,
            hasTrash: false,
            trashTimer: 0,
            happiness: isVip ? 75 : 74 + Math.random() * 14,
            hunger: 18 + Math.random() * 28,
            energy: 80 + Math.random() * 18,
            fun: 42 + Math.random() * 20,
            mood: isVip ? 'vip' : null,
            moodTimer: isVip ? 4.5 : 0,
            shirtColor: isVip ? '#6b3fa0' : SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)],
            hairColor: HAIR_COLORS[Math.floor(Math.random() * HAIR_COLORS.length)],
            skinColor: SKIN_COLORS[Math.floor(Math.random() * SKIN_COLORS.length)],
            facing: 1,
            walkPhase: Math.random() * Math.PI * 2,
            speed: isVip ? 1.85 : 1.55 + Math.random() * 0.45,
            ridesTaken: 0,
            recentBuildings: [],
            timeInPark: 0,
            maxTimeInPark: isVip ? 42 : 95 + Math.random() * 70,
        };
        this.guests.push(guest);
        if (this.admissionFee > 0) {
            this.money += this.admissionFee;
            this.todayIncome += this.admissionFee;
            this.totalEarned += this.admissionFee;
            if (!silent) {
                this.addFloatingText(ENTRANCE_GATE_TILE.x + 0.5, ENTRANCE_GATE_TILE.y - 0.1, `+฿${this.admissionFee}`, '#9cf7a8');
                this.events.onEarnMoney?.(this.admissionFee, 'ค่าเข้าชม');
            }
        }
        return guest;
    }
    updateGuest(g, dt) {
        g.timeInPark += dt;
        g.hunger = Math.min(100, g.hunger + dt * 1.15);
        g.energy = Math.max(0, g.energy - dt * 0.52);
        g.fun = Math.max(0, g.fun - dt * (g.state === 'queuing' ? 0.85 : 0.58));
        if (g.hasTrash && g.state !== 'using_building') {
            g.trashTimer -= dt;
            if (g.trashTimer <= 0)
                this.handleGuestTrash(g);
        }
        const wetInRain = this.weather === 'rainy' && !g.hasUmbrella && g.state !== 'using_building';
        if (g.moodTimer > 0) {
            g.moodTimer -= dt;
            if (g.moodTimer <= 0)
                g.mood = null;
        }
        else {
            const nearbyLitter = this.countLitterNear(g.x, g.y, 2.2);
            if (g.isVip && Math.random() < 0.08) {
                this.setGuestMood(g, 'vip', 2.8);
            }
            else if (wetInRain) {
                this.setGuestMood(g, 'rain', 2.6);
            }
            else if (nearbyLitter >= 1) {
                this.setGuestMood(g, 'dirty', 2.8);
            }
            else if (g.hunger > 70) {
                this.setGuestMood(g, 'hungry', 3.0);
            }
            else if (g.energy < 25) {
                this.setGuestMood(g, 'tired', 2.8);
            }
            else if (g.fun < 28) {
                this.setGuestMood(g, 'bored', 2.8);
            }
        }
        const beautyBonus = this.getLocalSceneryBonus(g.x, g.y);
        const nightLightBonus = this.isNight() ? this.getLocalLightBonus(g.x, g.y) : 0;
        const litterPenalty = this.countLitterNear(g.x, g.y, 2.8) * 11;
        const rainPenalty = wetInRain ? 14 : 0;
        const targetHappiness = Math.max(8, Math.min(100, 36 +
            g.fun * 0.4 +
            g.energy * 0.22 -
            g.hunger * 0.34 +
            beautyBonus +
            nightLightBonus -
            litterPenalty -
            rainPenalty));
        g.happiness += (targetHappiness - g.happiness) * Math.min(1, dt * 0.45);
        if (g.state === 'using_building') {
            g.useTimer -= dt;
            if (g.useTimer <= 0)
                this.finishUsingBuilding(g);
            return false;
        }
        if (g.state === 'queuing') {
            return this.updateQueuingGuest(g, dt);
        }
        if (g.pathIndex < g.path.length) {
            const nextTile = g.path[g.pathIndex];
            if (!this.grid.isWalkable(nextTile.x, nextTile.y, false)) {
                g.path = [];
                g.pathIndex = 0;
                if (g.state === 'walking_to_target') {
                    g.targetBuildingId = null;
                    g.state = 'wandering';
                }
                return false;
            }
            const tx = nextTile.x + 0.5;
            const ty = nextTile.y + 0.5;
            const dx = tx - g.x;
            const dy = ty - g.y;
            const dist = Math.hypot(dx, dy);
            const step = g.speed * dt;
            if (Math.abs(dx) > 0.01)
                g.facing = dx >= 0 ? 1 : -1;
            g.walkPhase += dt * 11;
            if (dist <= step) {
                g.x = tx;
                g.y = ty;
                g.pathIndex++;
            }
            else {
                g.x += (dx / dist) * step;
                g.y += (dy / dist) * step;
            }
            return false;
        }
        if (g.state === 'leaving') {
            const gx = Math.floor(g.x);
            const gy = Math.floor(g.y);
            if ((gx === ENTRANCE_GATE_TILE.x && gy === ENTRANCE_GATE_TILE.y) || !this.isTileReachable(gx, gy, false)) {
                return true;
            }
            const pathHome = findPath(this.grid, { x: gx, y: gy }, ENTRANCE_GATE_TILE, false);
            if (pathHome && pathHome.length > 0) {
                g.path = pathHome;
                g.pathIndex = 0;
            }
            else {
                return true;
            }
            return false;
        }
        if (g.state === 'walking_to_target' && g.targetBuildingId) {
            const b = this.grid.buildings.get(g.targetBuildingId);
            if (b && !b.broken) {
                const def = CATALOG[b.type];
                const effectiveBase = this.hasThemeSynergy(b) ? def.ticketPrice * 1.2 : def.ticketPrice;
                if (def.ticketPrice > 0 && b.price > effectiveBase * 1.85 && Math.random() < 0.7) {
                    this.setGuestMood(g, 'expensive', 3.0);
                    g.happiness = Math.max(10, g.happiness - 8);
                    g.targetBuildingId = null;
                    g.state = 'wandering';
                    return false;
                }
                const qInfo = def.category === 'ride' ? this.rideQueues.get(b.id) : undefined;
                if (qInfo && qInfo.queueTiles.length > 0 && qInfo.entryPathTiles.length > 0) {
                    const maxQueueCap = Math.max(2, qInfo.queueTiles.length * 2);
                    if (b.queueGuestIds.length < maxQueueCap) {
                        b.queueGuestIds.push(g.id);
                        g.state = 'queuing';
                        g.queueWaitTime = 0;
                        g.path = [];
                        g.pathIndex = 0;
                        return false;
                    }
                }
                else if ((def.category !== 'ride' || b.ridePhase === 'boarding') &&
                    b.occupants.length < this.getEffectiveCapacity(b)) {
                    if (def.category === 'ride' && b.occupants.length === 0) {
                        b.boardingTimer = 1.0;
                    }
                    b.occupants.push(g.id);
                    g.state = 'using_building';
                    g.useTimer = def.duration;
                    return false;
                }
            }
            g.targetBuildingId = null;
            g.state = 'wandering';
        }
        if (g.waitTimer > 0) {
            g.waitTimer -= dt;
            return false;
        }
        if (g.timeInPark >= g.maxTimeInPark || (!g.isVip && g.ridesTaken >= 5 && g.energy < 22)) {
            this.sendGuestToExit(g);
            return false;
        }
        this.chooseNextActivity(g);
        return false;
    }
    updateQueuingGuest(g, dt) {
        g.queueWaitTime += dt;
        const b = g.targetBuildingId ? this.grid.buildings.get(g.targetBuildingId) : null;
        const info = b ? this.rideQueues.get(b.id) : undefined;
        if (!b || b.broken || !info || info.queueTiles.length === 0) {
            this.removeGuestFromAnyQueue(g.id);
            g.targetBuildingId = null;
            g.state = 'wandering';
            g.path = [];
            g.pathIndex = 0;
            return false;
        }
        const slotIndex = b.queueGuestIds.indexOf(g.id);
        if (slotIndex === -1) {
            g.targetBuildingId = null;
            g.state = 'wandering';
            return false;
        }
        if (g.queueWaitTime > 38 && g.fun < 40) {
            b.queueGuestIds.splice(slotIndex, 1);
            this.setGuestMood(g, 'bored', 3.0);
            g.targetBuildingId = null;
            g.state = 'wandering';
            const exitPath = info.entryPathTiles[0] ?? ENTRANCE_GATE_TILE;
            const p = findPath(this.grid, { x: Math.floor(g.x), y: Math.floor(g.y) }, exitPath, true);
            g.path = p ?? [];
            g.pathIndex = 0;
            return false;
        }
        const tileIdx = Math.min(info.queueTiles.length - 1, Math.floor(slotIndex / 2));
        const subSlot = slotIndex % 2;
        const targetTile = info.queueTiles[tileIdx];
        const gx = Math.floor(g.x);
        const gy = Math.floor(g.y);
        if (gx !== targetTile.x || gy !== targetTile.y) {
            if (g.pathIndex >= g.path.length) {
                const qPath = findPath(this.grid, { x: gx, y: gy }, targetTile, true);
                if (qPath && qPath.length > 0) {
                    g.path = qPath;
                    g.pathIndex = 0;
                }
            }
        }
        const destX = g.pathIndex < g.path.length
            ? g.path[g.pathIndex].x + 0.5
            : targetTile.x + 0.5 + (subSlot === 0 ? -0.14 : 0.14);
        const destY = g.pathIndex < g.path.length
            ? g.path[g.pathIndex].y + 0.5
            : targetTile.y + 0.5 + (subSlot === 0 ? -0.08 : 0.1);
        const dx = destX - g.x;
        const dy = destY - g.y;
        const dist = Math.hypot(dx, dy);
        const step = g.speed * 0.9 * dt;
        if (dist > 0.03) {
            if (Math.abs(dx) > 0.01)
                g.facing = dx >= 0 ? 1 : -1;
            g.walkPhase += dt * 9;
            if (dist <= step) {
                g.x = destX;
                g.y = destY;
                if (g.pathIndex < g.path.length)
                    g.pathIndex++;
            }
            else {
                g.x += (dx / dist) * step;
                g.y += (dy / dist) * step;
            }
        }
        return false;
    }
    handleGuestTrash(g) {
        g.hasTrash = false;
        const gx = Math.floor(g.x);
        const gy = Math.floor(g.y);
        for (const b of this.grid.buildings.values()) {
            if (b.type !== 'trash')
                continue;
            const dist = Math.hypot(b.x + 0.5 - g.x, b.y + 0.5 - g.y);
            if (dist <= CATALOG.trash.cleanRadius) {
                g.happiness = Math.min(100, g.happiness + 3);
                return;
            }
        }
        if (this.grid.isWalkable(gx, gy, true) && this.litter.length < MAX_LITTER) {
            const existingOnTile = this.litter.filter((l) => l.x === gx && l.y === gy).length;
            if (existingOnTile < 2) {
                this.litter.push({
                    id: `l_${this.litterIdCounter++}`,
                    x: gx,
                    y: gy,
                    offsetX: (Math.random() - 0.5) * 0.4,
                    offsetY: (Math.random() - 0.5) * 0.35,
                    variant: Math.floor(Math.random() * 3),
                });
            }
        }
    }
    chooseNextActivity(g) {
        const start = { x: Math.floor(g.x), y: Math.floor(g.y) };
        if (!this.grid.isWalkable(start.x, start.y, false)) {
            const nearest = findNearestReachableTile(this.grid, this.reachablePaths, g.x, g.y);
            if (nearest) {
                g.x = nearest.x + 0.5;
                g.y = nearest.y + 0.5;
            }
            else {
                this.sendGuestToExit(g);
                return;
            }
        }
        const candidates = [];
        for (const b of this.grid.buildings.values()) {
            const def = CATALOG[b.type];
            if (def.capacity <= 0 || def.duration <= 0)
                continue;
            if (b.broken)
                continue;
            // Skip umbrella shop if already holding umbrella or sunny
            if (def.sellsUmbrella && (g.hasUmbrella || this.weather !== 'rainy'))
                continue;
            let targets = [];
            if (def.category === 'ride') {
                const qInfo = this.rideQueues.get(b.id);
                if (qInfo && qInfo.queueTiles.length > 0 && qInfo.entryPathTiles.length > 0) {
                    const maxQueueCap = Math.max(2, qInfo.queueTiles.length * 2);
                    if (b.queueGuestIds.length >= maxQueueCap)
                        continue;
                    targets = qInfo.entryPathTiles;
                }
                else {
                    if (b.occupants.length >= this.getEffectiveCapacity(b))
                        continue;
                    targets = this.grid.getAdjacentPathTiles(b).filter((p) => this.isTileReachable(p.x, p.y, false));
                }
            }
            else {
                if (b.occupants.length >= def.capacity)
                    continue;
                targets = this.grid.getAdjacentPathTiles(b).filter((p) => this.isTileReachable(p.x, p.y, false));
            }
            if (targets.length === 0)
                continue;
            const synergy = this.hasThemeSynergy(b);
            let priceMult = 1;
            if (def.ticketPrice > 0) {
                const effBase = synergy ? def.ticketPrice * 1.2 : def.ticketPrice;
                const ratio = b.price / effBase;
                if (ratio <= 0.8)
                    priceMult = 1.25;
                else if (ratio <= 1.25)
                    priceMult = 1.0;
                else if (ratio <= 1.65)
                    priceMult = 0.55;
                else
                    priceMult = 0.18;
            }
            let score = 10 + Math.random() * 15;
            if (def.sellsUmbrella && this.weather === 'rainy' && !g.hasUmbrella) {
                score += 130; // Rush to buy an umbrella in rain!
            }
            else if (def.category === 'shop') {
                score += g.hunger > 42 ? g.hunger * 1.2 : 10;
            }
            else if (def.type === 'bench' || def.type === 'thai_sala' || def.type === 'beach_umbrella') {
                score += g.energy < 45 ? (100 - g.energy) * 1.1 : 3;
            }
            else if (def.category === 'ride') {
                score += 36 + def.funGain * 0.5 - g.hunger * 0.2;
            }
            // Rain strongly boosts indoor rides & shops!
            if (this.weather === 'rainy') {
                if (def.indoor)
                    score += 28;
                else if (!g.hasUmbrella)
                    score *= 0.55;
            }
            if (this.season === 'sakura' && def.theme === 'japan')
                score *= 1.35;
            else if (this.season === 'songkran' && (def.theme === 'thai' || def.theme === 'water'))
                score *= 1.6;
            else if (this.season === 'halloween' && (b.type === 'haunted_temple' || b.type.includes('coaster')))
                score *= 1.4;
            if (synergy)
                score *= 1.22;
            if (b.level > 1)
                score *= 1 + (b.level - 1) * 0.15;
            score *= priceMult;
            if (g.recentBuildings.includes(b.id))
                score *= 0.3;
            const dist = Math.hypot(b.x + b.width * 0.5 - g.x, b.y + b.height * 0.5 - g.y);
            score -= dist * 1.2;
            candidates.push({ b, score, targets });
        }
        candidates.sort((a, b) => b.score - a.score);
        for (let i = 0; i < Math.min(3, candidates.length); i++) {
            const pick = candidates[i];
            const path = findPathToAny(this.grid, start, pick.targets, false);
            if (path !== null) {
                g.targetBuildingId = pick.b.id;
                g.path = path;
                g.pathIndex = 0;
                g.state = 'walking_to_target';
                return;
            }
        }
        const reachableList = Array.from(this.reachablePaths);
        if (reachableList.length > 1) {
            const randomKey = reachableList[Math.floor(Math.random() * reachableList.length)];
            const pt = this.grid.keyToPoint(randomKey);
            const path = findPath(this.grid, start, pt, false);
            if (path && path.length > 0) {
                g.path = path;
                g.pathIndex = 0;
                g.state = 'wandering';
                g.waitTimer = 0.5 + Math.random() * 0.7;
                if (candidates.length === 0 && g.timeInPark > 12) {
                    this.setGuestMood(g, 'bored', 3.0);
                }
                return;
            }
        }
        g.waitTimer = 1.2;
        if (g.timeInPark > 15)
            this.sendGuestToExit(g);
    }
    finishUsingBuilding(g) {
        const b = g.targetBuildingId ? this.grid.buildings.get(g.targetBuildingId) : null;
        if (b) {
            const idx = b.occupants.indexOf(g.id);
            if (idx !== -1)
                b.occupants.splice(idx, 1);
            const def = CATALOG[b.type];
            const synergyBonus = this.hasThemeSynergy(b) ? 8 : 0;
            g.fun = Math.min(100, g.fun + def.funGain);
            g.hunger = Math.max(0, Math.min(100, g.hunger + def.hungerDelta));
            g.energy = Math.max(0, Math.min(100, g.energy + def.energyDelta));
            const valueBonus = def.ticketPrice > 0 && b.price <= def.ticketPrice * 0.85 ? 6 : 0;
            g.happiness = Math.min(100, g.happiness + (def.category === 'ride' ? 14 : 10) + valueBonus + synergyBonus);
            if (def.sellsUmbrella) {
                g.hasUmbrella = true;
            }
            else if (def.category === 'ride') {
                g.ridesTaken += 1;
            }
            else if (def.category === 'shop') {
                g.hasTrash = true;
                g.trashTimer = 2.8 + Math.random() * 3.8;
            }
            if (b.price > 0) {
                let seasonMult = 1;
                if (this.season === 'sakura' && def.theme === 'japan')
                    seasonMult = 1.3;
                else if (this.season === 'songkran' && (def.theme === 'thai' || def.theme === 'water'))
                    seasonMult = 1.25;
                else if (this.season === 'halloween' && (b.type === 'haunted_temple' || b.type.includes('coaster')))
                    seasonMult = 1.35;
                const levelMult = 1 + (b.level - 1) * 0.2;
                const prestigeMult = this.getPrestigeMultiplier();
                const cityCfg = CITY_MAP[this.currentCity];
                const cityThemeMult = def.theme === cityCfg.themeBonus ? 1 + cityCfg.incomeBonusPct / 100 : 1;
                const thrillMult = def.category === 'ride' && this.unlockedTechs.has('hyper_thrill') ? 1.15 : 1;
                const earned = Math.round(b.price * seasonMult * levelMult * prestigeMult * cityThemeMult * thrillMult);
                this.money += earned;
                this.todayIncome += earned;
                this.totalEarned += earned;
                b.totalRevenue += earned;
                b.totalVisits += 1;
                this.addFloatingText(b.x + b.width * 0.5, b.y + 0.1, `+฿${earned}`, '#9cf7a8');
                this.events.onEarnMoney?.(earned, def.name);
            }
            else {
                b.totalVisits += 1;
            }
            this.setGuestMood(g, 'happy', 3.2);
            g.recentBuildings.push(b.id);
            if (g.recentBuildings.length > 3)
                g.recentBuildings.shift();
            const adjPath = this.grid.getAdjacentPathTiles(b);
            const qEntry = this.rideQueues.get(b.id)?.entryPathTiles ?? [];
            const exitCandidates = adjPath.length > 0 ? adjPath : qEntry;
            if (exitCandidates.length > 0) {
                const exitTile = exitCandidates[Math.floor(Math.random() * exitCandidates.length)];
                g.x = exitTile.x + 0.5;
                g.y = exitTile.y + 0.5;
            }
        }
        g.targetBuildingId = null;
        g.state = 'wandering';
        g.path = [];
        g.pathIndex = 0;
        g.waitTimer = 0.4 + Math.random() * 0.5;
    }
    sendGuestToExit(g) {
        const start = { x: Math.floor(g.x), y: Math.floor(g.y) };
        const path = findPath(this.grid, start, ENTRANCE_GATE_TILE, false);
        g.state = 'leaving';
        g.targetBuildingId = null;
        g.path = path ?? [];
        g.pathIndex = 0;
    }
    // ---- Staff AI ----
    updateStaff(s, dt) {
        const def = STAFF_CATALOG[s.type];
        if (s.state === 'working') {
            s.workTimer -= dt;
            s.walkPhase += dt * 10;
            if (s.workTimer <= 0)
                this.completeStaffJob(s);
            return;
        }
        if (s.pathIndex < s.path.length) {
            const nextTile = s.path[s.pathIndex];
            if (!this.grid.isWalkable(nextTile.x, nextTile.y, true)) {
                s.path = [];
                s.pathIndex = 0;
                s.state = 'patrolling';
                s.targetId = null;
                return;
            }
            const tx = nextTile.x + 0.5;
            const ty = nextTile.y + 0.5;
            const dx = tx - s.x;
            const dy = ty - s.y;
            const dist = Math.hypot(dx, dy);
            const step = def.speed * dt;
            if (Math.abs(dx) > 0.01)
                s.facing = dx >= 0 ? 1 : -1;
            s.walkPhase += dt * 11;
            if (dist <= step) {
                s.x = tx;
                s.y = ty;
                s.pathIndex++;
            }
            else {
                s.x += (dx / dist) * step;
                s.y += (dy / dist) * step;
            }
            return;
        }
        if (s.state === 'moving_to_job' && s.targetId) {
            if (s.type === 'janitor') {
                const item = this.litter.find((l) => l.id === s.targetId);
                if (item) {
                    s.state = 'working';
                    s.workTimer = 1.3;
                    return;
                }
            }
            else if (s.type === 'mechanic') {
                const ride = this.grid.buildings.get(s.targetId);
                if (ride && (ride.broken || ride.condition < 85)) {
                    s.state = 'working';
                    s.workTimer = ride.broken ? 2.6 : 1.8;
                    return;
                }
            }
            else if (s.type === 'mascot') {
                s.state = 'working';
                s.workTimer = 2.0;
                return;
            }
            s.targetId = null;
            s.state = 'patrolling';
        }
        const start = { x: Math.floor(s.x), y: Math.floor(s.y) };
        if (!this.grid.isWalkable(start.x, start.y, true)) {
            const nearest = findNearestReachableTile(this.grid, this.reachableAll, s.x, s.y);
            if (nearest) {
                s.x = nearest.x + 0.5;
                s.y = nearest.y + 0.5;
            }
            return;
        }
        if (s.type === 'janitor') {
            const litterTarget = this.findNearestLitterForStaff(s);
            if (litterTarget) {
                const p = findPath(this.grid, start, { x: litterTarget.x, y: litterTarget.y }, true);
                if (p !== null) {
                    s.targetId = litterTarget.id;
                    s.path = p;
                    s.pathIndex = 0;
                    s.state = 'moving_to_job';
                    return;
                }
            }
        }
        else if (s.type === 'mechanic') {
            const rideTarget = this.findRideNeedingMechanic(s);
            if (rideTarget) {
                const adj = this.grid.getAdjacentWalkableTiles(rideTarget);
                const p = findPathToAny(this.grid, start, adj, true);
                if (p !== null) {
                    s.targetId = rideTarget.id;
                    s.path = p;
                    s.pathIndex = 0;
                    s.state = 'moving_to_job';
                    return;
                }
            }
        }
        else if (s.type === 'mascot') {
            const guestTarget = this.findGuestForMascot(s);
            if (guestTarget) {
                const gx = Math.floor(guestTarget.x);
                const gy = Math.floor(guestTarget.y);
                if (this.grid.isWalkable(gx, gy, true)) {
                    const p = findPath(this.grid, start, { x: gx, y: gy }, true);
                    if (p !== null) {
                        s.targetId = guestTarget.id;
                        s.path = p;
                        s.pathIndex = 0;
                        s.state = 'moving_to_job';
                        return;
                    }
                }
            }
        }
        const patrolTiles = [];
        if (s.patrolZone.length > 0) {
            for (const k of s.patrolZone) {
                if (this.reachableAll.has(k))
                    patrolTiles.push(this.grid.keyToPoint(k));
            }
        }
        const pool = patrolTiles.length > 0
            ? patrolTiles
            : Array.from(this.reachableAll).map((k) => this.grid.keyToPoint(k));
        if (pool.length > 0) {
            const goal = pool[Math.floor(Math.random() * pool.length)];
            const p = findPath(this.grid, start, goal, true);
            if (p && p.length > 0) {
                s.path = p;
                s.pathIndex = 0;
                s.state = 'patrolling';
            }
        }
    }
    completeStaffJob(s) {
        if (s.type === 'janitor' && s.targetId) {
            const idx = this.litter.findIndex((l) => l.id === s.targetId);
            if (idx !== -1) {
                const item = this.litter.splice(idx, 1)[0];
                s.jobsDone += 1;
                this.addFloatingText(item.x + 0.5, item.y, '✨ สะอาดแล้ว!', '#a3f7d4');
            }
        }
        else if (s.type === 'mechanic' && s.targetId) {
            const ride = this.grid.buildings.get(s.targetId);
            if (ride) {
                const wasBroken = ride.broken;
                ride.condition = 100;
                ride.broken = false;
                s.jobsDone += 1;
                this.addFloatingText(ride.x + ride.width * 0.5, ride.y, '🔧 ซ่อมเสร็จ!', '#aee3ff');
                if (wasBroken) {
                    this.events.onToast?.(`🔧 ${s.name} ซ่อม "${CATALOG[ride.type].name}" เสร็จแล้ว!`, 'good');
                }
            }
        }
        else if (s.type === 'mascot') {
            let cheered = 0;
            for (const g of this.guests) {
                if (g.state === 'using_building')
                    continue;
                const d = Math.hypot(g.x - s.x, g.y - s.y);
                if (d <= 2.6) {
                    g.happiness = Math.min(100, g.happiness + 18);
                    g.fun = Math.min(100, g.fun + 16);
                    if (g.state === 'queuing')
                        g.queueWaitTime *= 0.35;
                    this.setGuestMood(g, 'happy', 3.0);
                    cheered++;
                }
            }
            if (cheered > 0) {
                s.jobsDone += 1;
                this.addFloatingText(s.x, s.y - 0.5, '🎉 แฮปปี้!', '#ffe082');
            }
        }
        s.targetId = null;
        s.state = 'patrolling';
        s.path = [];
        s.pathIndex = 0;
    }
    findNearestLitterForStaff(s) {
        let best = null;
        let bestDist = Infinity;
        for (const l of this.litter) {
            if (!this.isCoordInPatrol(s, l.x, l.y))
                continue;
            const d = Math.hypot(l.x + 0.5 - s.x, l.y + 0.5 - s.y);
            if (d < bestDist) {
                bestDist = d;
                best = l;
            }
        }
        return best;
    }
    findRideNeedingMechanic(s) {
        let bestBroken = null;
        let bestBrokenDist = Infinity;
        let bestWear = null;
        let bestWearScore = Infinity;
        for (const b of this.grid.buildings.values()) {
            if (CATALOG[b.type].category !== 'ride')
                continue;
            if (!this.isBuildingInPatrol(s, b))
                continue;
            const adj = this.grid.getAdjacentWalkableTiles(b);
            if (adj.length === 0)
                continue;
            const d = Math.hypot(b.x + b.width * 0.5 - s.x, b.y + b.height * 0.5 - s.y);
            if (b.broken) {
                if (d < bestBrokenDist) {
                    bestBrokenDist = d;
                    bestBroken = b;
                }
            }
            else if (b.condition < 68) {
                const score = b.condition + d * 2;
                if (score < bestWearScore) {
                    bestWearScore = score;
                    bestWear = b;
                }
            }
        }
        return bestBroken ?? bestWear;
    }
    findGuestForMascot(s) {
        let bestQueued = null;
        let bestQueuedDist = Infinity;
        let bestAny = null;
        let bestAnyDist = Infinity;
        for (const g of this.guests) {
            if (g.state === 'using_building' || g.state === 'leaving')
                continue;
            const gx = Math.floor(g.x);
            const gy = Math.floor(g.y);
            if (!this.isCoordInPatrol(s, gx, gy))
                continue;
            const d = Math.hypot(g.x - s.x, g.y - s.y);
            if (g.state === 'queuing' && d < bestQueuedDist) {
                bestQueuedDist = d;
                bestQueued = g;
            }
            else if (g.happiness < 82 && d < bestAnyDist) {
                bestAnyDist = d;
                bestAny = g;
            }
        }
        return bestQueued ?? bestAny;
    }
    // ---- Stats & Environment Helpers ----
    isNight() {
        return this.timeOfDay >= 0.68 && this.timeOfDay <= 0.94;
    }
    setGuestMood(g, mood, duration) {
        g.mood = mood;
        g.moodTimer = duration;
    }
    countLitterNear(gx, gy, radius) {
        let count = 0;
        for (const l of this.litter) {
            if (Math.hypot(l.x + 0.5 - gx, l.y + 0.5 - gy) <= radius)
                count++;
        }
        return count;
    }
    getLocalSceneryBonus(gx, gy) {
        let bonus = 0;
        for (const b of this.grid.buildings.values()) {
            const def = CATALOG[b.type];
            if (def.beautyScore <= 0 && def.cleanRadius <= 0)
                continue;
            const cx = b.x + b.width * 0.5;
            const cy = b.y + b.height * 0.5;
            const d = Math.hypot(cx - gx, cy - gy);
            if (def.beautyRadius > 0 && d <= def.beautyRadius)
                bonus += def.beautyScore * 0.45;
            if (def.cleanRadius > 0 && d <= def.cleanRadius)
                bonus += 3;
        }
        return Math.min(22, bonus);
    }
    getLocalLightBonus(gx, gy) {
        for (const b of this.grid.buildings.values()) {
            const lr = CATALOG[b.type].lightRadius ?? 0;
            if (lr <= 0 || b.broken)
                continue;
            const d = Math.hypot(b.x + b.width * 0.5 - gx, b.y + b.height * 0.5 - gy);
            if (d <= lr)
                return 7;
        }
        return -4; // dark unlit path feels slightly less cozy
    }
    calculateBuildingUpkeep() {
        let sum = 0;
        for (const b of this.grid.buildings.values())
            sum += CATALOG[b.type].upkeep;
        let mult = 1;
        if (this.unlockedTechs.has('fast_maintenance'))
            mult *= 0.85;
        if (this.unlockedTechs.has('solar_power'))
            mult *= 0.75;
        return Math.round(sum * mult);
    }
    calculateStaffWages() {
        let sum = 0;
        for (const s of this.staff)
            sum += STAFF_CATALOG[s.type].wage;
        const mult = this.unlockedTechs.has('solar_power') ? 0.75 : 1;
        return Math.round(sum * mult);
    }
    calculateLoanInterest() {
        return this.loanBalance > 0 ? Math.ceil(this.loanBalance * LOAN_INTEREST_RATE) : 0;
    }
    calculateCleanliness() {
        return Math.max(0, Math.min(100, Math.round(100 - this.litter.length * 6)));
    }
    calculateSatisfaction() {
        let sceneryCount = 0;
        let brokenCount = 0;
        for (const b of this.grid.buildings.values()) {
            const def = CATALOG[b.type];
            if (def.beautyScore > 0 && b.type !== 'entrance')
                sceneryCount++;
            if (b.broken)
                brokenCount++;
        }
        const baseAvg = this.guests.length > 0
            ? this.guests.reduce((acc, g) => acc + g.happiness, 0) / this.guests.length
            : 78;
        const cleanFactor = (100 - this.calculateCleanliness()) * 0.3;
        const brokenPenalty = brokenCount * 10;
        const sceneryBonus = Math.min(10, sceneryCount * 1.1);
        return Math.round(Math.max(0, Math.min(100, baseAvg + sceneryBonus - cleanFactor - brokenPenalty)));
    }
    getStats() {
        let brokenRidesCount = 0;
        let synergyBuildingsCount = 0;
        for (const b of this.grid.buildings.values()) {
            if (b.broken)
                brokenRidesCount++;
            if (this.hasThemeSynergy(b))
                synergyBuildingsCount++;
        }
        const buildingUpkeep = this.calculateBuildingUpkeep();
        const staffWages = this.calculateStaffWages();
        const loanInterest = this.calculateLoanInterest();
        const { stars, score } = this.calculateStarRating();
        if (stars > this.highestStarsReached) {
            this.highestStarsReached = stars;
        }
        const unclaimedQuestsCount = this.getQuests().filter((q) => q.completed && !q.claimed).length;
        const dailyQuestsReadyCount = this.getDailyQuests().filter((q) => q.completed && !q.claimed).length;
        const unlockedAchievementsCount = this.getAchievements().filter((a) => a.unlocked).length;
        return {
            money: this.isAdmin ? 999999999 : this.money,
            isAdmin: this.isAdmin,
            loanBalance: this.loanBalance,
            admissionFee: this.admissionFee,
            day: this.day,
            timeOfDay: this.timeOfDay,
            isNight: this.isNight(),
            weather: this.weather,
            season: this.season,
            paradeActive: this.paradeUnits.length > 0,
            upkeepProgress: Math.min(1, this.upkeepTimer / DAY_CYCLE_SECONDS),
            upkeepPerCycle: buildingUpkeep + staffWages + loanInterest,
            staffWagesPerCycle: staffWages,
            loanInterestPerCycle: loanInterest,
            guestCount: this.guests.length,
            vipActive: this.guests.some((g) => g.isVip),
            vipReviewsPassed: this.vipReviewsPassed,
            staffCount: this.staff.length,
            litterCount: this.litter.length,
            brokenRidesCount,
            cleanliness: this.calculateCleanliness(),
            satisfaction: this.calculateSatisfaction(),
            starRating: stars,
            starScore: score,
            activeThemesCount: this.getActiveWorldThemes().length,
            synergyBuildingsCount,
            unclaimedQuestsCount,
            currentCity: this.currentCity,
            goldenTickets: this.goldenTickets,
            prestigeMultiplier: this.getPrestigeMultiplier(),
            unlockedTechsCount: this.unlockedTechs.size,
            unlockedAchievementsCount,
            dailyQuestsReadyCount,
            activeCampaign: this.activeCampaign ? { ...this.activeCampaign } : null,
            todayIncome: this.todayIncome,
            todayExpenses: this.todayExpenses,
            totalEarned: this.totalEarned,
            totalUpkeepPaid: this.totalUpkeepPaid,
            connectedToEntrance: this.reachablePaths.size >= 2,
        };
    }
    addFloatingText(x, y, text, color) {
        this.floatingTexts.push({
            id: `ft_${this.floatIdCounter++}`,
            x,
            y,
            text,
            color,
            life: 0,
            maxLife: 1.45,
        });
    }
    // ---- Save / Load v3 (Backwards compatible with v1 & v2) ----
    exportSaveData() {
        return {
            version: 3,
            money: this.money,
            loanBalance: this.loanBalance,
            admissionFee: this.admissionFee,
            day: this.day,
            timeOfDay: this.timeOfDay,
            weather: this.weather,
            upkeepTimer: this.upkeepTimer,
            totalEarned: this.totalEarned,
            totalUpkeepPaid: this.totalUpkeepPaid,
            vipReviewsPassed: this.vipReviewsPassed,
            unlockedPlots: Array.from(this.grid.unlockedPlots),
            claimedQuests: Array.from(this.claimedQuests),
            financeHistory: this.financeHistory.map((f) => ({ ...f })),
            currentCity: this.currentCity,
            goldenTickets: this.goldenTickets,
            unlockedTechs: Array.from(this.unlockedTechs),
            claimedAchievements: Array.from(this.claimedAchievements),
            dailyQuestDay: this.dailyQuestDay,
            dailyQuestBaseline: { ...this.dailyQuestBaseline },
            claimedDailyQuests: Array.from(this.claimedDailyQuests),
            visitedCities: Array.from(this.visitedCities),
            buildings: Array.from(this.grid.buildings.values()).map((b) => ({
                id: b.id,
                type: b.type,
                x: b.x,
                y: b.y,
                rotation: b.rotation,
                level: b.level,
                price: b.price,
                condition: b.condition,
                broken: b.broken,
                totalRevenue: b.totalRevenue,
                totalVisits: b.totalVisits,
            })),
            staff: this.staff.map((s) => ({
                id: s.id,
                type: s.type,
                name: s.name,
                x: s.x,
                y: s.y,
                patrolZone: [...s.patrolZone],
                jobsDone: s.jobsDone,
            })),
            litter: this.litter.map((l) => ({ ...l })),
        };
    }
    importSaveData(data) {
        if (!data || (data.version !== 1 && data.version !== 2 && data.version !== 3) || !Array.isArray(data.buildings)) {
            return false;
        }
        const legacyShiftX = data.version < 3 ? 4 : 0;
        this.grid.clear();
        this.guests.length = 0;
        this.staff.length = 0;
        this.litter.length = 0;
        this.floatingTexts.length = 0;
        this.fireworks.length = 0;
        this.paradeUnits.length = 0;
        this.season = 'normal';
        this.claimedQuests.clear();
        this.money = typeof data.money === 'number' ? data.money : STARTING_MONEY;
        this.loanBalance = typeof data.loanBalance === 'number' ? data.loanBalance : 0;
        this.admissionFee = typeof data.admissionFee === 'number' ? data.admissionFee : 15;
        this.day = typeof data.day === 'number' ? data.day : 1;
        this.timeOfDay = typeof data.timeOfDay === 'number' ? data.timeOfDay : 0.15;
        this.weather = data.weather === 'rainy' ? 'rainy' : 'sunny';
        this.upkeepTimer = typeof data.upkeepTimer === 'number' ? data.upkeepTimer : 0;
        this.totalEarned = typeof data.totalEarned === 'number' ? data.totalEarned : 0;
        this.totalUpkeepPaid = typeof data.totalUpkeepPaid === 'number' ? data.totalUpkeepPaid : 0;
        this.vipReviewsPassed = typeof data.vipReviewsPassed === 'number' ? data.vipReviewsPassed : 0;
        this.todayIncome = 0;
        this.todayExpenses = 0;
        this.financeHistory = Array.isArray(data.financeHistory) ? data.financeHistory.map((f) => ({ ...f })) : [];
        this.activeCampaign = null;
        if (Array.isArray(data.unlockedPlots)) {
            for (const pid of data.unlockedPlots)
                this.grid.unlockPlot(pid);
        }
        if (Array.isArray(data.claimedQuests)) {
            for (const qid of data.claimedQuests)
                this.claimedQuests.add(qid);
        }
        this.currentCity = data.currentCity && CITY_MAP[data.currentCity] ? data.currentCity : 'bangkok';
        this.goldenTickets = typeof data.goldenTickets === 'number' ? data.goldenTickets : 0;
        this.unlockedTechs.clear();
        if (Array.isArray(data.unlockedTechs)) {
            for (const tid of data.unlockedTechs)
                if (TECH_MAP[tid])
                    this.unlockedTechs.add(tid);
        }
        this.claimedAchievements.clear();
        if (Array.isArray(data.claimedAchievements)) {
            for (const aid of data.claimedAchievements)
                this.claimedAchievements.add(aid);
        }
        this.visitedCities.clear();
        this.visitedCities.add('bangkok');
        if (Array.isArray(data.visitedCities)) {
            for (const cid of data.visitedCities)
                if (CITY_MAP[cid])
                    this.visitedCities.add(cid);
        }
        this.dailyQuestDay = typeof data.dailyQuestDay === 'number' ? data.dailyQuestDay : this.day;
        this.dailyQuestBaseline = data.dailyQuestBaseline
            ? { ...data.dailyQuestBaseline }
            : { earned: this.totalEarned, visits: this.getTotalVisitsCount(), buildings: this.grid.buildings.size, day: this.day };
        this.claimedDailyQuests.clear();
        if (Array.isArray(data.claimedDailyQuests)) {
            for (const qid of data.claimedDailyQuests)
                this.claimedDailyQuests.add(qid);
        }
        let hasEntrance = false;
        for (const item of data.buildings) {
            if (!CATALOG[item.type])
                continue;
            if (item.type === 'entrance')
                hasEntrance = true;
            const bx = item.x + legacyShiftX;
            const by = item.y;
            // Ensure plot is unlocked if loading a legacy save extending past central plot
            const locked = this.grid.getLockedPlotAt(bx, by);
            if (locked)
                this.grid.unlockPlot(locked);
            this.grid.placeBuilding(item.type, bx, by, {
                rotation: item.rotation ?? 0,
                level: item.level ?? 1,
                forcedId: item.id,
                price: item.price,
                condition: item.condition ?? 100,
                broken: item.broken ?? false,
                totalRevenue: item.totalRevenue ?? 0,
                totalVisits: item.totalVisits ?? 0,
            });
        }
        if (!hasEntrance) {
            this.grid.placeBuilding('entrance', ENTRANCE_X, ENTRANCE_Y);
        }
        if (Array.isArray(data.staff)) {
            for (const st of data.staff) {
                if (!STAFF_CATALOG[st.type])
                    continue;
                const match = /^s_(\d+)$/.exec(st.id);
                if (match) {
                    const n = parseInt(match[1], 10);
                    if (n >= this.staffIdCounter)
                        this.staffIdCounter = n + 1;
                }
                this.staff.push({
                    id: st.id,
                    type: st.type,
                    name: st.name,
                    x: st.x + legacyShiftX,
                    y: st.y,
                    path: [],
                    pathIndex: 0,
                    state: 'patrolling',
                    targetId: null,
                    workTimer: 0,
                    facing: 1,
                    walkPhase: 0,
                    patrolZone: data.version < 3 ? [] : Array.isArray(st.patrolZone) ? [...st.patrolZone] : [],
                    jobsDone: st.jobsDone ?? 0,
                });
            }
        }
        if (Array.isArray(data.litter)) {
            for (const l of data.litter) {
                this.litter.push({ ...l, x: l.x + legacyShiftX });
            }
        }
        this.recomputeTopology();
        this.highestStarsReached = Math.max(1, this.calculateStarRating().stars);
        this.spawnTimer = 0.8;
        this.events.onStaffChange?.();
        this.events.onWorldChange?.();
        return true;
    }
    // =========================================================================
    // LONG-TERM PROGRESSION: TECH TREE, DAILY QUESTS, ACHIEVEMENTS, PRESTIGE
    // =========================================================================
    getPrestigeMultiplier() {
        const cityBonus = this.unlockedTechs.has('golden_tickets') ? 0.25 : 0;
        return Number((1 + this.goldenTickets * 0.15 + cityBonus).toFixed(2));
    }
    hasTech(id) {
        return this.unlockedTechs.has(id);
    }
    unlockTech(id) {
        const def = TECH_MAP[id];
        if (!def)
            return { ok: false, reason: 'ไม่พบเทคโนโลยีนี้' };
        if (this.unlockedTechs.has(id))
            return { ok: false, reason: 'วิจัยไปแล้ว' };
        if (def.requires && !this.unlockedTechs.has(def.requires)) {
            return { ok: false, reason: `ต้องวิจัย "${TECH_MAP[def.requires].name}" ก่อน` };
        }
        if (!this.isAdmin && this.money < def.cost) {
            return { ok: false, reason: `เงินไม่พอวิจัย (ต้องการ ฿${def.cost.toLocaleString()})` };
        }
        this.spendMoney(def.cost);
        this.todayExpenses += def.cost;
        this.unlockedTechs.add(id);
        this.launchFireworks(4);
        this.events.onToast?.(`🔬 วิจัยสำเร็จ: "${def.name}" — ${def.description}`, 'good');
        this.events.onWorldChange?.();
        return { ok: true };
    }
    getTotalVisitsCount() {
        let sum = 0;
        for (const b of this.grid.buildings.values())
            sum += b.totalVisits;
        return sum;
    }
    ensureDailyQuestDay() {
        if (this.dailyQuestDay !== this.day) {
            this.dailyQuestDay = this.day;
            this.dailyQuestBaseline = {
                earned: this.totalEarned,
                visits: this.getTotalVisitsCount(),
                buildings: this.grid.buildings.size,
                day: this.day,
            };
            this.claimedDailyQuests.clear();
        }
    }
    getDailyQuests() {
        this.ensureDailyQuestDay();
        const total = DAILY_QUEST_TEMPLATES.length;
        const picks = [
            DAILY_QUEST_TEMPLATES[(this.day * 3) % total],
            DAILY_QUEST_TEMPLATES[(this.day * 3 + 2) % total],
            DAILY_QUEST_TEMPLATES[(this.day * 3 + 5) % total],
        ];
        const earnedToday = Math.max(0, Math.round(this.totalEarned - this.dailyQuestBaseline.earned));
        const visitsToday = Math.max(0, this.getTotalVisitsCount() - this.dailyQuestBaseline.visits);
        const builtToday = Math.max(0, this.grid.buildings.size - this.dailyQuestBaseline.buildings);
        const happy = this.calculateSatisfaction();
        return picks.map((tpl) => {
            const current = tpl.metric === 'earned'
                ? earnedToday
                : tpl.metric === 'visits'
                    ? visitsToday
                    : tpl.metric === 'buildings'
                        ? builtToday
                        : happy;
            const key = `${this.day}_${tpl.id}`;
            return {
                id: tpl.id,
                title: tpl.title,
                description: tpl.description,
                reward: tpl.reward,
                current: Math.min(tpl.target, current),
                target: tpl.target,
                completed: current >= tpl.target,
                claimed: this.claimedDailyQuests.has(key),
            };
        });
    }
    claimDailyQuest(tplId) {
        const q = this.getDailyQuests().find((d) => d.id === tplId);
        if (!q || !q.completed)
            return { ok: false, reason: 'ภารกิจรายวันยังไม่สำเร็จ' };
        const key = `${this.day}_${tplId}`;
        if (this.claimedDailyQuests.has(key))
            return { ok: false, reason: 'รับรางวัลไปแล้ว' };
        this.claimedDailyQuests.add(key);
        this.money += q.reward;
        this.totalEarned += q.reward;
        this.todayIncome += q.reward;
        this.launchFireworks(3);
        this.events.onToast?.(`📅 รับรางวัลภารกิจรายวัน "${q.title}" +฿${q.reward}!`, 'good');
        return { ok: true, reward: q.reward };
    }
    getAchievements() {
        let rides = 0;
        let decors = 0;
        let paths = 0;
        for (const b of this.grid.buildings.values()) {
            const cat = CATALOG[b.type].category;
            if (cat === 'ride')
                rides++;
            else if (cat === 'decor')
                decors++;
            else if (isPathFloorType(b.type))
                paths++;
        }
        const { stars } = this.calculateStarRating();
        const checks = {
            ach_first_ride: rides >= 3,
            ach_coaster_fan: rides >= 10,
            ach_mega_builder: rides >= 25,
            ach_decor_artist: decors >= 20,
            ach_path_master: paths >= 40,
            ach_money_10k: this.totalEarned >= 10000,
            ach_money_50k: this.totalEarned >= 50000,
            ach_tech_1: this.unlockedTechs.size >= 1,
            ach_tech_5: this.unlockedTechs.size >= 5,
            ach_tech_all: this.unlockedTechs.size >= TECH_TREE.length,
            ach_staff_3: this.staff.length >= 3,
            ach_star_3: this.highestStarsReached >= 3 || stars >= 3,
            ach_star_5: this.highestStarsReached >= 5 || stars >= 5,
            ach_world_themes: this.getActiveWorldThemes().length >= 6,
            ach_prestige_1: this.goldenTickets >= 1,
            ach_vip_3: this.vipReviewsPassed >= 3,
        };
        return ACHIEVEMENTS.map((def) => ({
            ...def,
            unlocked: Boolean(checks[def.id]),
            claimed: this.claimedAchievements.has(def.id),
        }));
    }
    claimAchievement(id) {
        const ach = this.getAchievements().find((a) => a.id === id);
        if (!ach || !ach.unlocked)
            return { ok: false, reason: 'ยังไม่ปลดล็อกเหรียญตรานี้' };
        if (ach.claimed)
            return { ok: false, reason: 'รับรางวัลไปแล้ว' };
        this.claimedAchievements.add(id);
        this.money += ach.reward;
        this.totalEarned += ach.reward;
        this.todayIncome += ach.reward;
        this.launchFireworks(4);
        this.events.onToast?.(`🏅 ปลดล็อกเหรียญตรา "${ach.name}" +฿${ach.reward.toLocaleString()}!`, 'good');
        return { ok: true, reward: ach.reward };
    }
    openNewCityPrestige(targetCity) {
        const city = CITY_MAP[targetCity];
        if (!city)
            return { ok: false, reason: 'ไม่พบเมืองนี้' };
        const { stars } = this.calculateStarRating();
        if (!this.isAdmin && stars < 3) {
            return { ok: false, reason: 'ต้องพาเรตติ้งสวนสนุกถึงอย่างน้อย ★3 ดาว ก่อนเปิดสาขาเมืองใหม่ (Prestige)' };
        }
        const ticketsEarned = Math.max(1, stars - 1);
        this.goldenTickets += ticketsEarned;
        this.currentCity = targetCity;
        this.visitedCities.add(targetCity);
        this.initStarterPark();
        this.money = STARTING_MONEY + this.goldenTickets * 500;
        this.events.onToast?.(`🌍 เปิดสาขาใหม่ "${city.flag} ${city.name}"! รับ +${ticketsEarned} Golden Tickets (คูณรายได้ถาวร x${this.getPrestigeMultiplier()})`, 'good');
        this.launchFireworks(6);
        this.events.onWorldChange?.();
        return { ok: true, ticketsEarned };
    }
}
