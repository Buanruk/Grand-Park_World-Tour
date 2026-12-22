export type BuildingCategory = 'system' | 'path' | 'ride' | 'shop' | 'decor';

export type WorldTheme = 'classic' | 'thai' | 'japan' | 'europe' | 'usa' | 'egypt' | 'water';

export type BuildingType =
  | 'entrance'
  | 'path'
  | 'queue'
  // 8 New Floor/Path Styles
  | 'path_marble'
  | 'path_wood'
  | 'path_sakura'
  | 'path_sand'
  | 'path_brick'
  | 'path_neon'
  | 'path_aqua'
  | 'path_gold'
  // Original Rides (36)
  | 'carousel'
  | 'ferris'
  | 'coaster'
  | 'dragon_coaster'
  | 'mega_coaster'
  | 'boomerang_coaster'
  | 'haunted_temple'
  | 'teacups'
  | 'shinkansen'
  | 'balloon'
  | 'pirate_ship'
  | 'drop_tower'
  | 'pyramid_coaster'
  | 'water_slide'
  | 'wave_pool'
  | 'lazy_river'
  | 'bumper_cars'
  | 'swing_carousel'
  | 'go_karts'
  | 'mini_golf'
  | 'cinema_4d'
  | 'longtail_boat'
  | 'tuk_tuk_rally'
  | 'thai_puppet'
  | 'ninja_maze'
  | 'sumo_ring'
  | 'onsen_spa'
  | 'castle_tour'
  | 'venice_gondola'
  | 'eiffel_view'
  | 'space_rocket'
  | 'rodeo_bull'
  | 'ufo_spinner'
  | 'magic_carpet'
  | 'camel_safari'
  | 'aqua_coaster'
  // 40 NEW Unique World Rides (Total 76 Rides!)
  | 'looping_star'
  | 'flying_dutchman'
  | 'timber_wolf'
  | 'sky_diver'
  | 'hyperion_coaster'
  | 'dive_coaster'
  | 'inverted_raptor'
  | 'mine_train'
  | 'monorail_express'
  | 'gondola_skyway'
  | 'neon_wheel'
  | 'haunted_manor'
  | 'samurai_duel'
  | 'lantern_boat'
  | 'sakura_swing'
  | 'kaiju_drop'
  | 'eiffel_gyro'
  | 'colosseum_chariot'
  | 'alps_toboggan'
  | 'viking_longship'
  | 'louvre_laser'
  | 'hollywood_stunt'
  | 'wild_west_train'
  | 'space_shuttle'
  | 'monster_truck'
  | 'route66_diner_ride'
  | 'sphinx_labyrinth'
  | 'pharaoh_rapid'
  | 'nile_cruise'
  | 'obelisk_drop'
  | 'oasis_carousel'
  | 'tsunami_bowl'
  | 'lazy_lagoon'
  | 'aqua_loop'
  | 'surfing_sim'
  | 'coral_sub'
  | 'penguin_slide'
  | 'pirate_splash'
  | 'thai_elephant_parade'
  | 'floating_market_ride'
  // Shops (8)
  | 'shaved_ice'
  | 'popcorn'
  | 'umbrella_shop'
  | 'thai_tea'
  | 'takoyaki'
  | 'gelato'
  | 'burger'
  | 'coconut_bar'
  // Amenities & World Decor (24 + 20 NEW = 44!)
  | 'bench'
  | 'trash'
  | 'lamp'
  | 'tree'
  | 'flower'
  | 'thai_sala'
  | 'sakura_tree'
  | 'torii'
  | 'fountain'
  | 'cactus'
  | 'sphinx'
  | 'palm_tree'
  | 'beach_umbrella'
  | 'duck_pond'
  | 'clock_tower'
  | 'arch_lights'
  | 'statue_globe'
  | 'hedge_maze'
  | 'balloon_stand'
  | 'banner_flag'
  | 'koi_pond'
  | 'waterfall_rock'
  | 'fire_brazier'
  | 'neon_sign'
  // 20 NEW Unique World Decorations
  | 'jp_lantern'
  | 'sakura_arch'
  | 'moss_rock'
  | 'bamboo_fence'
  | 'thai_garuda'
  | 'golden_lotus'
  | 'rose_arch'
  | 'cafe_table'
  | 'marble_statue'
  | 'topiary_swan'
  | 'phone_booth'
  | 'jukebox_prop'
  | 'cowboy_wagon'
  | 'rocket_model'
  | 'golden_anubis'
  | 'palm_oasis'
  | 'lifeguard_chair'
  | 'surfboard_rack'
  | 'giant_tiki'
  | 'coral_statue';

export type CityId = 'bangkok' | 'tokyo' | 'paris' | 'dubai' | 'orlando';

export type TechId =
  | 'turbo_tracks'
  | 'titanium_bolts'
  | 'fast_maintenance'
  | 'eco_cleaning'
  | 'luxury_queues'
  | 'neon_marketing'
  | 'golden_tickets'
  | 'solar_power'
  | 'hyper_thrill'
  | 'master_architect';

export interface TechDef {
  id: TechId;
  name: string;
  branch: 'engineering' | 'operations' | 'guest';
  cost: number;
  icon: string;
  description: string;
  requires?: TechId;
}

export interface CityDef {
  id: CityId;
  name: string;
  flag: string;
  themeBonus: WorldTheme;
  incomeBonusPct: number;
  rainChanceMult: number;
  grassLight: string;
  grassDark: string;
  grassHiLight: string;
  grassHiDark: string;
  grassShLight: string;
  grassShDark: string;
  borderOuter: string;
  description: string;
}

export interface DailyQuestProgress {
  id: string;
  title: string;
  description: string;
  reward: number;
  current: number;
  target: number;
  completed: boolean;
  claimed: boolean;
}

export interface AchievementDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  reward: number;
}

export interface AchievementProgress extends AchievementDef {
  unlocked: boolean;
  claimed: boolean;
}

export interface WalkAvatarState {
  active: boolean;
  x: number;
  y: number;
  facing: 1 | -1;
  walkPhase: number;
  ridingBuildingId: string | null;
  rideTimer: number;
  handsUpTimer?: number;
}

export interface RideCamTelemetry {
  active: boolean;
  building: BuildingInstance | null;
  speedKmh: number;
  gForce: number;
  phaseLabel: string;
  actionLabel: string;
  handsUp: boolean;
}

export type Rotation = 0 | 1 | 2 | 3; // 0°, 90°, 180°, 270°

export type LandPlotId = 'west' | 'east' | 'south';

export interface LandPlotDef {
  id: LandPlotId;
  name: string;
  cost: number;
  x: number;
  y: number;
  width: number;
  height: number;
  description: string;
}

export interface BuildingDef {
  type: BuildingType;
  name: string;
  category: BuildingCategory;
  theme: WorldTheme;
  width: number;
  height: number;
  cost: number;
  upkeep: number;
  ticketPrice: number;
  capacity: number;
  duration: number;
  funGain: number;
  hungerDelta: number;
  energyDelta: number;
  beautyRadius: number;
  beautyScore: number;
  cleanRadius: number;
  lightRadius?: number; // emits warm glow at night
  indoor?: boolean; // stays popular in rain
  sellsUmbrella?: boolean;
  unlockStars?: number; // required park star rating (default 1)
  walkable: boolean;
  isQueue?: boolean;
  removable: boolean;
  movable: boolean;
  rotatable?: boolean;
  hotkey?: string;
  description: string;
}

export type RideLifecyclePhase = 'boarding' | 'launching' | 'running' | 'braking';

export interface BuildingInstance {
  id: string;
  type: BuildingType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: Rotation;
  level: 1 | 2 | 3;
  price: number;
  condition: number; // 0..100 for rides
  broken: boolean;
  occupants: string[];
  queueGuestIds: string[];
  totalRevenue: number;
  totalVisits: number;
  animOffset: number;
  // Real Ride Lifecycle & Ride Cam state
  ridePhase: RideLifecyclePhase;
  rideSpeed: number;
  rideAnimTime: number;
  boardingTimer: number;
  playerRiding: boolean;
  boostTimer: number;
}

export interface GridPoint {
  x: number;
  y: number;
}

export interface LitterItem {
  id: string;
  x: number;
  y: number;
  offsetX: number;
  offsetY: number;
  variant: 0 | 1 | 2;
}

export type StaffType = 'janitor' | 'mechanic' | 'mascot';

export interface StaffDef {
  type: StaffType;
  name: string;
  hireCost: number;
  wage: number;
  speed: number;
  color: string;
  description: string;
}

export type StaffState = 'patrolling' | 'moving_to_job' | 'working';

export interface StaffMember {
  id: string;
  type: StaffType;
  name: string;
  x: number;
  y: number;
  path: GridPoint[];
  pathIndex: number;
  state: StaffState;
  targetId: string | null;
  workTimer: number;
  facing: 1 | -1;
  walkPhase: number;
  patrolZone: number[];
  jobsDone: number;
}

export type GuestState =
  | 'entering'
  | 'wandering'
  | 'walking_to_target'
  | 'queuing'
  | 'using_building'
  | 'leaving';

export type MoodIcon =
  | 'happy'
  | 'hungry'
  | 'bored'
  | 'tired'
  | 'dirty'
  | 'expensive'
  | 'rain'
  | 'vip'
  | null;

export interface Guest {
  id: string;
  name: string;
  isVip: boolean;
  hasUmbrella: boolean;
  umbrellaColor: string;
  x: number;
  y: number;
  path: GridPoint[];
  pathIndex: number;
  state: GuestState;
  targetBuildingId: string | null;
  useTimer: number;
  waitTimer: number;
  queueWaitTime: number;
  hasTrash: boolean;
  trashTimer: number;
  happiness: number;
  hunger: number;
  energy: number;
  fun: number;
  mood: MoodIcon;
  moodTimer: number;
  shirtColor: string;
  hairColor: string;
  skinColor: string;
  facing: 1 | -1;
  walkPhase: number;
  speed: number;
  ridesTaken: number;
  recentBuildings: string[];
  timeInPark: number;
  maxTimeInPark: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface FireworkParticle {
  x: number; // world tile float coords
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export type WeatherType = 'sunny' | 'rainy';

export type SeasonEvent = 'normal' | 'sakura' | 'songkran' | 'halloween';

export interface ParadeUnit {
  id: string;
  x: number;
  y: number;
  path: GridPoint[];
  pathIndex: number;
  color: string;
  variant: 0 | 1 | 2;
  facing: 1 | -1;
  walkPhase: number;
  cheerCooldown: number;
}

export interface LeaderboardEntry {
  username: string;
  role: 'admin' | 'player';
  starRating: number;
  money: number;
  guestCount: number;
  buildingCount: number;
  likesCount: number;
  updatedAt: string;
}

export interface VisitState {
  username: string;
  starRating: number;
  likesCount: number;
  liked: boolean;
}

export type MarketingType = 'flyers' | 'tv_world';

export interface ActiveCampaign {
  type: MarketingType;
  name: string;
  remaining: number;
  duration: number;
  spawnBoost: number;
  extraCap: number;
}

export interface DailyFinanceRecord {
  day: number;
  income: number;
  expenses: number;
  net: number;
}

export interface QuestProgress {
  id: string;
  title: string;
  description: string;
  reward: number;
  current: number;
  target: number;
  completed: boolean;
  claimed: boolean;
}

export type ToolMode =
  | { kind: 'select' }
  | { kind: 'build'; buildingType: BuildingType; rotation: Rotation }
  | { kind: 'move'; pickedBuildingId: string | null; rotation: Rotation }
  | { kind: 'delete' }
  | { kind: 'patrol'; staffId: string; erase: boolean };

export type SpeedMode = 0 | 1 | 2;

export interface ParkStats {
  money: number;
  isAdmin: boolean;
  loanBalance: number;
  admissionFee: number;
  day: number;
  timeOfDay: number; // 0..1 (0.0-0.55 day, 0.55-0.70 sunset, 0.70-0.90 night, 0.90-1.0 dawn)
  isNight: boolean;
  weather: WeatherType;
  season: SeasonEvent;
  paradeActive: boolean;
  upkeepProgress: number;
  upkeepPerCycle: number;
  staffWagesPerCycle: number;
  loanInterestPerCycle: number;
  guestCount: number;
  vipActive: boolean;
  vipReviewsPassed: number;
  staffCount: number;
  litterCount: number;
  brokenRidesCount: number;
  cleanliness: number;
  satisfaction: number;
  starRating: number; // 1..5
  starScore: number; // 0..100
  activeThemesCount: number;
  synergyBuildingsCount: number;
  unclaimedQuestsCount: number;
  // Long-Term Progression
  currentCity: CityId;
  goldenTickets: number;
  prestigeMultiplier: number;
  unlockedTechsCount: number;
  unlockedAchievementsCount: number;
  dailyQuestsReadyCount: number;
  activeCampaign: ActiveCampaign | null;
  todayIncome: number;
  todayExpenses: number;
  totalEarned: number;
  totalUpkeepPaid: number;
  connectedToEntrance: boolean;
}

export interface UserAccount {
  username: string;
  password: string;
  role: 'admin' | 'player';
  createdAt: string;
}

export interface SaveData {
  version: number;
  money: number;
  loanBalance?: number;
  admissionFee?: number;
  day: number;
  timeOfDay?: number;
  weather?: WeatherType;
  upkeepTimer: number;
  totalEarned: number;
  totalUpkeepPaid: number;
  vipReviewsPassed?: number;
  unlockedPlots?: LandPlotId[];
  claimedQuests?: string[];
  financeHistory?: DailyFinanceRecord[];
  // Long-Term Progression Save Fields
  currentCity?: CityId;
  goldenTickets?: number;
  unlockedTechs?: TechId[];
  claimedAchievements?: string[];
  dailyQuestDay?: number;
  dailyQuestBaseline?: { earned: number; visits: number; buildings: number; day: number };
  claimedDailyQuests?: string[];
  visitedCities?: CityId[];
  buildings: Array<{
    id: string;
    type: BuildingType;
    x: number;
    y: number;
    rotation?: Rotation;
    level?: 1 | 2 | 3;
    price?: number;
    condition?: number;
    broken?: boolean;
    totalRevenue: number;
    totalVisits: number;
  }>;
  staff?: Array<{
    id: string;
    type: StaffType;
    name: string;
    x: number;
    y: number;
    patrolZone: number[];
    jobsDone: number;
  }>;
  litter?: LitterItem[];
}
