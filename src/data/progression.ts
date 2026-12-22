import { AchievementDef, CityDef, CityId, TechDef, TechId } from '../types.js';

export const TECH_TREE: TechDef[] = [
  // Engineering Branch
  {
    id: 'titanium_bolts',
    name: 'สลักไทเทเนียม',
    branch: 'engineering',
    cost: 450,
    icon: '🔩',
    description: 'เครื่องเล่นทุกชนิดเสื่อมสภาพช้าลง 35%',
  },
  {
    id: 'turbo_tracks',
    name: 'รางความเร็วเทอร์โบ',
    branch: 'engineering',
    cost: 850,
    icon: '⚡',
    requires: 'titanium_bolts',
    description: 'รอบการเล่นเร็วขึ้น +20% ทำเงินต่อนาทีมากขึ้น',
  },
  {
    id: 'hyper_thrill',
    name: 'วิศวกรรมความเสียวขั้นสุด',
    branch: 'engineering',
    cost: 1500,
    icon: '🎢',
    requires: 'turbo_tracks',
    description: 'เพิ่มความสนุกเครื่องเล่นทุกชิ้น +25% และค่าตั๋วที่ลูกค้ายอมจ่าย +15%',
  },
  // Operations Branch
  {
    id: 'fast_maintenance',
    name: 'ชุดช่างมือโปร',
    branch: 'operations',
    cost: 420,
    icon: '🧰',
    description: 'ช่างซ่อมบำรุงทำงานเร็วขึ้น +40% และค่าบำรุงรักษาลดลง 15%',
  },
  {
    id: 'eco_cleaning',
    name: 'ถังขยะรีไซเคิลอัจฉริยะ',
    branch: 'operations',
    cost: 680,
    icon: '♻️',
    requires: 'fast_maintenance',
    description: 'ลูกค้าทิ้งขยะลดลง 45% และภารโรงเดินเร็วขึ้น +25%',
  },
  {
    id: 'solar_power',
    name: 'แผงโซลาร์ทั้งสวน',
    branch: 'operations',
    cost: 1200,
    icon: '☀️',
    requires: 'eco_cleaning',
    description: 'ลดค่าใช้จ่ายประจำวัน (ค่าบำรุง+ค่าจ้าง) ลงอีก 25%',
  },
  // Guest Experience Branch
  {
    id: 'luxury_queues',
    name: 'ลานคิวแอร์เย็นฉ่ำ',
    branch: 'guest',
    cost: 480,
    icon: '❄️',
    description: 'ลูกค้ายืนรอคิวไม่เบื่อง่าย และความสุขเพิ่มขึ้นเรื่อยๆ',
  },
  {
    id: 'neon_marketing',
    name: 'การตลาดไวรัลโลก',
    branch: 'guest',
    cost: 900,
    icon: '📣',
    requires: 'luxury_queues',
    description: 'เพดานนักท่องเที่ยวสูงสุด +18 คน และเดินเข้าสวนเร็วขึ้น',
  },
  {
    id: 'golden_tickets',
    name: 'บัตรผ่าน VIP พรีเมียม',
    branch: 'guest',
    cost: 1450,
    icon: '🎫',
    requires: 'neon_marketing',
    description: 'รายได้จากทุกเครื่องเล่นและร้านค้าคูณเพิ่ม +25%',
  },
  {
    id: 'master_architect',
    name: 'สถาปนิกสวนสนุกในตำนาน',
    branch: 'guest',
    cost: 2200,
    icon: '🏛️',
    requires: 'golden_tickets',
    description: 'โบนัสความสวยงามของของตกแต่งทุกชิ้น +50% และลูกค้ามาไม่ขาดสาย!',
  },
];

export const TECH_MAP: Record<TechId, TechDef> = Object.fromEntries(
  TECH_TREE.map((t) => [t.id, t])
) as Record<TechId, TechDef>;

export const WORLD_CITIES: CityDef[] = [
  {
    id: 'bangkok',
    name: 'กรุงเทพฯ',
    flag: '🇹🇭',
    themeBonus: 'thai',
    incomeBonusPct: 20,
    rainChanceMult: 1.0,
    grassLight: '#76bd5a',
    grassDark: '#64ab4d',
    grassHiLight: '#8fd16f',
    grassHiDark: '#78bf5f',
    grassShLight: '#5c9c45',
    grassShDark: '#4f8c3c',
    borderOuter: '#447039',
    description: 'เมืองเริ่มต้นบรรยากาศอบอุ่น โบนัสรายได้โซนไทย +20%',
  },
  {
    id: 'tokyo',
    name: 'โตเกียว ซากุระ',
    flag: '🇯🇵',
    themeBonus: 'japan',
    incomeBonusPct: 30,
    rainChanceMult: 0.9,
    grassLight: '#7fc270',
    grassDark: '#6cb061',
    grassHiLight: '#a0db8f',
    grassHiDark: '#87c97a',
    grassShLight: '#619e57',
    grassShDark: '#528c49',
    borderOuter: '#48734d',
    description: 'ฤดูใบไม้ผลิสุดสดใสสไตล์ Stardew โบนัสโซนญี่ปุ่น +30%',
  },
  {
    id: 'paris',
    name: 'ปารีส เมืองศิลปะ',
    flag: '🇪🇺',
    themeBonus: 'europe',
    incomeBonusPct: 35,
    rainChanceMult: 1.15,
    grassLight: '#74b86a',
    grassDark: '#61a358',
    grassHiLight: '#8fcf82',
    grassHiDark: '#78ba6c',
    grassShLight: '#56944e',
    grassShDark: '#488242',
    borderOuter: '#3f6e44',
    description: 'สวนยุโรปสุดโรแมนติก โบนัสโซนยุโรป +35%',
  },
  {
    id: 'dubai',
    name: 'ดูไบ โอเอซิส',
    flag: '🇪🇬',
    themeBonus: 'egypt',
    incomeBonusPct: 40,
    rainChanceMult: 0.25,
    grassLight: '#a8c25d',
    grassDark: '#96b04d',
    grassHiLight: '#c4db76',
    grassHiDark: '#b0c963',
    grassShLight: '#8c9e47',
    grassShDark: '#7a8c3c',
    borderOuter: '#787039',
    description: 'แดดออกเกือบทั้งปี! โบนัสโซนอียิปต์ +40%',
  },
  {
    id: 'orlando',
    name: 'ออร์แลนโด สวนน้ำโลก',
    flag: '🇺🇸',
    themeBonus: 'water',
    incomeBonusPct: 45,
    rainChanceMult: 0.85,
    grassLight: '#69bf6e',
    grassDark: '#57ab5d',
    grassHiLight: '#84d988',
    grassHiDark: '#6fc775',
    grassShLight: '#4e9c54',
    grassShDark: '#418a47',
    borderOuter: '#366e46',
    description: 'เมืองหลวงแห่งรถไฟเหาะและสวนน้ำ โบนัสสวนน้ำ +45%',
  },
];

export const CITY_MAP: Record<CityId, CityDef> = Object.fromEntries(
  WORLD_CITIES.map((c) => [c.id, c])
) as Record<CityId, CityDef>;

export interface DailyQuestTemplate {
  id: string;
  title: string;
  description: string;
  metric: 'earned' | 'visits' | 'buildings' | 'happiness';
  target: number;
  reward: number;
}

export const DAILY_QUEST_TEMPLATES: DailyQuestTemplate[] = [
  {
    id: 'dq_earn_small',
    title: 'ยอดขายวันสดใส',
    description: 'ทำรายได้เพิ่มในวันนี้ครบ ฿600',
    metric: 'earned',
    target: 600,
    reward: 250,
  },
  {
    id: 'dq_earn_big',
    title: 'วันทองของสวนสนุก',
    description: 'ทำรายได้เพิ่มในวันนี้ครบ ฿1,800',
    metric: 'earned',
    target: 1800,
    reward: 550,
  },
  {
    id: 'dq_visits_15',
    title: 'เครื่องเล่นฮิตติดลมบน',
    description: 'ต้อนรับลูกค้าเล่นเครื่องเล่น/ซื้อของเพิ่ม 15 ครั้ง',
    metric: 'visits',
    target: 15,
    reward: 320,
  },
  {
    id: 'dq_visits_35',
    title: 'คิวยาวทะลุซอย',
    description: 'ต้อนรับลูกค้าเล่นเครื่องเล่น/ซื้อของเพิ่ม 35 ครั้ง',
    metric: 'visits',
    target: 35,
    reward: 650,
  },
  {
    id: 'dq_build_3',
    title: 'ต่อเติมมุมใหม่',
    description: 'สร้างสิ่งปลูกสร้างหรือของตกแต่งเพิ่ม 3 ชิ้น',
    metric: 'buildings',
    target: 3,
    reward: 280,
  },
  {
    id: 'dq_build_8',
    title: 'ขยายแลนด์มาร์ก',
    description: 'สร้างสิ่งปลูกสร้างหรือของตกแต่งเพิ่ม 8 ชิ้น',
    metric: 'buildings',
    target: 8,
    reward: 600,
  },
  {
    id: 'dq_happy_85',
    title: 'รอยยิ้มเต็มสวน',
    description: 'รักษาความพึงพอใจรวมอย่างน้อย 85%',
    metric: 'happiness',
    target: 85,
    reward: 350,
  },
  {
    id: 'dq_happy_92',
    title: 'สวนในฝันระดับโลก',
    description: 'รักษาความพึงพอใจรวมอย่างน้อย 92%',
    metric: 'happiness',
    target: 92,
    reward: 700,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'ach_first_ride', name: 'ก้าวแรกสู่อาณาจักร', icon: '🎠', description: 'มีเครื่องเล่นอย่างน้อย 3 ชิ้นในสวน', reward: 200 },
  { id: 'ach_coaster_fan', name: 'คลั่งไคล้รถไฟเหาะ', icon: '🎢', description: 'มีเครื่องเล่นครบ 10 ชิ้น', reward: 450 },
  { id: 'ach_mega_builder', name: 'เจ้าพ่อสวนสนุกระดับโลก', icon: '🏰', description: 'มีเครื่องเล่นครบ 25 ชิ้น', reward: 1200 },
  { id: 'ach_decor_artist', name: 'นักจัดสวนสไตล์ Stardew', icon: '🌸', description: 'วางของตกแต่งครบ 20 ชิ้น', reward: 400 },
  { id: 'ach_path_master', name: 'สถาปนิกทางเดิน', icon: '🧱', description: 'วางพื้นทางเดินครบ 40 ช่อง', reward: 300 },
  { id: 'ach_money_10k', name: 'เศรษฐีหมื่นแรก', icon: '💰', description: 'ทำรายได้สะสมครบ ฿10,000', reward: 500 },
  { id: 'ach_money_50k', name: 'มหาเศรษฐีห้าหมื่น', icon: '💎', description: 'ทำรายได้สะสมครบ ฿50,000', reward: 1500 },
  { id: 'ach_tech_1', name: 'นักวิจัยมือใหม่', icon: '🔬', description: 'วิจัยเทคโนโลยีครบ 1 อย่าง', reward: 250 },
  { id: 'ach_tech_5', name: 'ห้องแล็บอัจฉริยะ', icon: '🧪', description: 'วิจัยเทคโนโลยีครบ 5 อย่าง', reward: 800 },
  { id: 'ach_tech_all', name: 'เทคโนโลยีแห่งอนาคต', icon: '🚀', description: 'วิจัยเทคโนโลยีครบทั้ง 10 อย่าง', reward: 2000 },
  { id: 'ach_staff_3', name: 'ทีมงานมือโปร', icon: '👷', description: 'จ้างพนักงานครบ 3 คน', reward: 300 },
  { id: 'ach_star_3', name: 'สวนสนุกสามดาว', icon: '⭐', description: 'พาเรตติ้งสวนสนุกถึง ★3 ดาว', reward: 500 },
  { id: 'ach_star_5', name: 'ตำนานห้าดาว', icon: '🌟', description: 'พาเรตติ้งสวนสนุกถึง ★5 ดาว', reward: 1800 },
  { id: 'ach_world_themes', name: 'ผู้พิชิต 6 โซนโลก', icon: '🌐', description: 'เปิดใช้งานโซนประเทศครบ 6 ธีม', reward: 900 },
  { id: 'ach_prestige_1', name: 'เปิดสาขาแรกสำเร็จ', icon: '🎫', description: 'ได้รับ Golden Ticket จาก Prestige ครั้งแรก', reward: 1000 },
  { id: 'ach_vip_3', name: 'ขวัญใจนักรีวิว VIP', icon: '👑', description: 'ผ่านการรีวิวจากนักรีวิว VIP ครบ 3 ครั้ง', reward: 900 },
];
