import { BuildingDef, BuildingType, WorldTheme } from '../types.js';

export const PATH_FLOOR_TYPES: readonly BuildingType[] = [
  'path',
  'path_marble',
  'path_wood',
  'path_sakura',
  'path_sand',
  'path_brick',
  'path_neon',
  'path_aqua',
  'path_gold',
];

export function isPathFloorType(type: BuildingType): boolean {
  return (
    type === 'path' ||
    type === 'path_marble' ||
    type === 'path_wood' ||
    type === 'path_sakura' ||
    type === 'path_sand' ||
    type === 'path_brick' ||
    type === 'path_neon' ||
    type === 'path_aqua' ||
    type === 'path_gold'
  );
}

function makeFloor(
  type: BuildingType,
  name: string,
  theme: WorldTheme,
  cost: number,
  description: string
): BuildingDef {
  return {
    type,
    name,
    category: 'path',
    theme,
    width: 1,
    height: 1,
    cost,
    upkeep: 0,
    ticketPrice: 0,
    capacity: 99,
    duration: 0,
    funGain: 0,
    hungerDelta: 0,
    energyDelta: 0,
    beautyRadius: 1,
    beautyScore: type === 'path_gold' ? 4 : type === 'path_marble' || type === 'path_sakura' ? 3 : 2,
    cleanRadius: 0,
    lightRadius: type === 'path_neon' ? 2.2 : type === 'path_gold' ? 1.5 : 0,
    walkable: true,
    removable: true,
    movable: false,
    rotatable: false,
    description,
  };
}

function makeRide(
  type: BuildingType,
  name: string,
  theme: WorldTheme,
  width: number,
  height: number,
  cost: number,
  ticketPrice: number,
  capacity: number,
  funGain: number,
  description: string,
  opts?: { indoor?: boolean; unlockStars?: number; lightRadius?: number; beautyScore?: number }
): BuildingDef {
  return {
    type,
    name,
    category: 'ride',
    theme,
    width,
    height,
    cost,
    upkeep: Math.max(12, Math.round(cost * 0.024)),
    ticketPrice,
    capacity,
    duration: 5.5 + (width >= 4 ? 1.8 : 0.8),
    funGain,
    hungerDelta: 9 + Math.round(width * 1.5),
    energyDelta: -10 - Math.round(width * 2),
    beautyRadius: width >= 4 ? 5 : 4,
    beautyScore: opts?.beautyScore ?? (width >= 4 ? 26 : 16),
    cleanRadius: 0,
    lightRadius: opts?.lightRadius ?? (width >= 4 ? 4.5 : 3.5),
    indoor: opts?.indoor,
    unlockStars: opts?.unlockStars ?? 1,
    walkable: false,
    removable: true,
    movable: true,
    rotatable: true,
    description,
  };
}

function makeDecor(
  type: BuildingType,
  name: string,
  theme: WorldTheme,
  cost: number,
  beautyScore: number,
  description: string,
  lightRadius = 0
): BuildingDef {
  return {
    type,
    name,
    category: 'decor',
    theme,
    width: 1,
    height: 1,
    cost,
    upkeep: lightRadius > 0 ? 1 : 0,
    ticketPrice: 0,
    capacity: 0,
    duration: 0,
    funGain: 0,
    hungerDelta: 0,
    energyDelta: 0,
    beautyRadius: 3,
    beautyScore,
    cleanRadius: 0,
    lightRadius,
    walkable: false,
    removable: true,
    movable: true,
    rotatable: true,
    description,
  };
}

export const MEGA_CATALOG: Partial<Record<BuildingType, BuildingDef>> = {
  // ===== 8 NEW FLOOR / PATH STYLES =====
  path_marble: makeFloor('path_marble', 'พื้นหินอ่อนพระราชวัง', 'europe', 24, 'พื้นหินอ่อนขาวลายหรู เชื่อมต่อทางเดินและคิวได้เหมือนทางเดินหลัก'),
  path_wood: makeFloor('path_wood', 'พื้นไม้กระดานอบอุ่น', 'classic', 18, 'ทางเดินไม้สไตล์ Stardew Valley อบอุ่นเป็นธรรมชาติ'),
  path_sakura: makeFloor('path_sakura', 'ทางเดินหินซากุระ', 'japan', 22, 'แผ่นหินสวนญี่ปุ่นโรยกลีบซากุระสีชมพูอ่อน'),
  path_sand: makeFloor('path_sand', 'พื้นทรายโอเอซิส', 'egypt', 16, 'ทางเดินทรายทองอบอุ่น เข้ากับโซนอียิปต์และทะเล'),
  path_brick: makeFloor('path_brick', 'ทางเดินอิฐแดงยุโรป', 'europe', 20, 'ถนนอิฐแดงคลาสสิกสไตล์ Main Street'),
  path_neon: makeFloor('path_neon', 'พื้นนีออนไซเบอร์', 'usa', 28, 'ทางเดินไฟนีออนเรืองแสงสุดล้ำ สวยเด่นยามค่ำคืน'),
  path_aqua: makeFloor('path_aqua', 'กระเบื้องสวนน้ำ', 'water', 22, 'กระเบื้องสีฟ้ากันลื่นสไตล์รีสอร์ตสวนน้ำ'),
  path_gold: makeFloor('path_gold', 'พื้นทองคำฟาโรห์', 'egypt', 35, 'ลานหินทรายขลิบทองอร่าม หรูหราที่สุดในสวน'),

  // ===== 40 NEW UNIQUE WORLD RIDES =====
  // Classic & Coasters (10)
  looping_star: makeRide('looping_star', 'ลูปปิ้งสตาร์ โคสเตอร์', 'classic', 4, 2, 1650, 88, 8, 82, 'รถไฟเหาะรางฟ้าตีลังกาวงแหวนดาวคู่ เห็นรางและหมอนไม้ชัดเป๊ะ!'),
  flying_dutchman: makeRide('flying_dutchman', 'เรือผีฟลายอิ้งดัตช์แมน', 'usa', 3, 2, 1180, 68, 6, 70, 'เรือใบโจรสลัดลอยฟ้าเหวี่ยงเหนือน้ำตกหมอก'),
  timber_wolf: makeRide('timber_wolf', 'รถไฟเหาะไม้ทิมเบอร์วูล์ฟ', 'usa', 4, 2, 1780, 94, 8, 86, 'รถไฟเหาะไม้คลาสสิกโครงถักสีน้ำตาลอบอุ่นสไตล์ Stardew'),
  sky_diver: makeRide('sky_diver', 'หอคอยเหินเวหาสกายไดฟ์', 'classic', 2, 2, 920, 56, 6, 64, 'กระเช้าหมุนสูงขึ้นไปชมวิว 360° แล้วดิ่งลงเบาๆ'),
  hyperion_coaster: makeRide('hyperion_coaster', 'ไฮเปอเรียน เมกะโคสเตอร์', 'usa', 5, 3, 3400, 155, 12, 99, 'รถไฟเหาะเหล็กสีส้ม-ดำสูงเสียดฟ้า รางคู่สุดอลังการ!', { unlockStars: 2, lightRadius: 6 }),
  dive_coaster: makeRide('dive_coaster', 'ไดฟ์โคสเตอร์ดิ่ง 90°', 'europe', 4, 3, 2350, 118, 10, 92, 'ค้างขอบฟ้าแล้วทิ้งดิ่งแนวดิ่ง 90 องศา สุดระทึก!', { unlockStars: 2 }),
  inverted_raptor: makeRide('inverted_raptor', 'แรปเตอร์ โคสเตอร์ห้อยขา', 'usa', 4, 2, 2100, 108, 8, 90, 'รถไฟเหาะห้อยขาใต้รางสีเขียวนีออน เร็วแรงสะใจ!', { unlockStars: 1 }),
  mine_train: makeRide('mine_train', 'รถไฟเหมืองทองคำ', 'classic', 3, 2, 1240, 70, 8, 72, 'ขบวนรถไฟเหมืองไม้พุ่งผ่านภูเขาหินและอุโมงค์ทอง'),
  monorail_express: makeRide('monorail_express', 'โมโนเรลชมเมือง', 'japan', 4, 2, 1500, 78, 10, 74, 'รถไฟรางเดี่ยวยกระดับวิ่งวนรอบสวนชมวิวสุดชิล'),
  gondola_skyway: makeRide('gondola_skyway', 'กระเช้าลอยฟ้าสกายเวย์', 'europe', 4, 2, 1420, 76, 8, 72, 'กระเช้าสีสันสดใสลอยข้ามยอดไม้แบบพาโนรามา'),

  // Thailand Zone (5)
  neon_wheel: makeRide('neon_wheel', 'ชิงช้าสวรรค์นีออนยักษ์', 'thai', 3, 3, 1380, 74, 8, 72, '🇹🇭 ชิงช้าไฟนีออนไล่สีเต็มวง สวยสะกดทุกสายตายามค่ำคืน', { lightRadius: 5.5 }),
  thai_elephant_parade: makeRide('thai_elephant_parade', 'ขบวนช้างทรงเครื่อง', 'thai', 3, 2, 790, 48, 6, 56, '🇹🇭 ช้างไทยประดับทองเดินวนรอบลานดอกบัวสุดน่ารัก'),
  floating_market_ride: makeRide('floating_market_ride', 'ล่องเรือตลาดน้ำ', 'thai', 3, 2, 860, 52, 8, 58, '🇹🇭 พายเรือผ่านซุ้มผลไม้ไทยและโคมกระดาษอบอุ่น'),
  haunted_manor: makeRide('haunted_manor', 'คฤหาสน์ผีสิงโบราณ', 'thai', 2, 2, 820, 54, 6, 62, '🇹🇭 บ้านผีสิงคฤหาสน์ไม้สักเก่า เล่นได้แม้ฝนตก', { indoor: true }),
  lantern_boat: makeRide('lantern_boat', 'เรือลอยโคมยี่เป็ง', 'thai', 3, 2, 960, 58, 6, 66, '🇹🇭 เรือไม้กลางสระน้ำที่เต็มไปด้วยโคมไฟลอยสว่างไสว', { lightRadius: 5 }),

  // Japan Zone (4)
  samurai_duel: makeRide('samurai_duel', 'โรงละครซามูไรดูเอล', 'japan', 2, 2, 780, 50, 6, 60, '🇯🇵 ชมการแสดงดาบซามูไรและเอฟเฟกต์แสงสีในร่ม', { indoor: true }),
  sakura_swing: makeRide('sakura_swing', 'ชิงช้าซากุระหมุน', 'japan', 2, 2, 680, 46, 6, 54, '🇯🇵 ชิงช้าเหวี่ยงกลีบดอกซากุระสีชมพูพริ้วไหว'),
  kaiju_drop: makeRide('kaiju_drop', 'หอคอยไคจูสไตร์ค', 'japan', 2, 2, 1620, 92, 6, 86, '🇯🇵 ทิ้งดิ่งหนีสัตว์ประหลาดยักษ์กลางเมืองโตเกียว!', { unlockStars: 2 }),
  louvre_laser: makeRide('louvre_laser', 'พิพิธภัณฑ์เลเซอร์อาร์ต', 'europe', 2, 2, 940, 58, 6, 64, '🇪🇺 โชว์แสงเลเซอร์เรืองแสงในพีระมิดกระจกในร่ม', { indoor: true, lightRadius: 4.5 }),

  // Europe Zone (4)
  eiffel_gyro: makeRide('eiffel_gyro', 'ไจโรดรอปปารีส', 'europe', 2, 2, 1520, 88, 6, 84, '🇪🇺 วงแหวนชมวิวหมุนขึ้นยอดหอคอยแล้วทิ้งดิ่งสุดมันส์'),
  colosseum_chariot: makeRide('colosseum_chariot', 'ศึกม้ารถม้าโคลอสเซียม', 'europe', 3, 2, 1280, 74, 8, 74, '🇪🇺 แข่งรถม้าโรมันวนรอบสนามหินอ่อนสุดอลังการ'),
  alps_toboggan: makeRide('alps_toboggan', 'รถเลื่อนหิมะเทือกเขาแอลป์', 'europe', 4, 2, 1480, 82, 8, 78, '🇪🇺 รางรถเลื่อนหิมะคดเคี้ยวบนภูเขาน้ำแข็งสีขาว'),
  viking_longship: makeRide('viking_longship', 'เรือรบไวกิ้งทะเลเหนือ', 'europe', 3, 2, 1080, 64, 8, 68, '🇪🇺 เรือไวกิ้งหัวมังกรแกว่งข้ามคลื่นน้ำทะเลเย็น'),

  // USA Zone (5)
  hollywood_stunt: makeRide('hollywood_stunt', 'โชว์สตั๊นท์ฮอลลีวูด', 'usa', 3, 2, 1150, 68, 8, 72, '🇺🇸 สนามโชว์รถระเบิดเอฟเฟกต์และคัตฉากหนังแอ็กชัน'),
  wild_west_train: makeRide('wild_west_train', 'รถไฟคาวบอยแคนยอน', 'usa', 4, 2, 1460, 80, 8, 76, '🇺🇸 รถไฟไอน้ำวิ่งผ่านหุบเขาหินแดงสไตล์ตะวันตก'),
  space_shuttle: makeRide('space_shuttle', 'กระสวยอวกาศนาซ่า', 'usa', 3, 3, 2150, 112, 8, 92, '🇺🇸 ปล่อยกระสวยอวกาศทะยานสู่ดวงดาวพร้อมควันไอพ่น!', { unlockStars: 2, lightRadius: 5 }),
  monster_truck: makeRide('monster_truck', 'สนามมอนสเตอร์ทรัค', 'usa', 3, 2, 1190, 70, 6, 72, '🇺🇸 รถบรรทุกยักษ์วิ่งกระโดดข้ามเนินดินสุดมันส์'),
  route66_diner_ride: makeRide('route66_diner_ride', 'จานหมุนโรลเลอร์ไดเนอร์', 'usa', 2, 2, 720, 48, 6, 56, '🇺🇸 รถคลาสสิกสีพาสเทลหมุนบนลานดนตรีร็อกแอนด์โรล'),

  // Egypt Zone (5)
  sphinx_labyrinth: makeRide('sphinx_labyrinth', 'เขาวงกตสฟิงซ์ต้องคำสาป', 'egypt', 2, 2, 890, 56, 6, 62, '🇪🇬 ตามหาสมบัติทองคำในเขาวงกตหินทรายในร่ม', { indoor: true }),
  pharaoh_rapid: makeRide('pharaoh_rapid', 'ล่องแก่งฟาโรห์', 'egypt', 3, 2, 1340, 76, 8, 76, '🇪🇬 ล่องแพยางหมุนผ่านน้ำตกวิหารอียิปต์โบราณ'),
  nile_cruise: makeRide('nile_cruise', 'เรือสำราญแม่น้ำไนล์', 'egypt', 3, 2, 1100, 64, 8, 66, '🇪🇬 เรือสำราญสีทองล่องชมสองฝั่งทะเลทรายสุดหรู'),
  obelisk_drop: makeRide('obelisk_drop', 'เสาโอเบลิสก์เหินเวหา', 'egypt', 2, 2, 1580, 90, 6, 85, '🇪🇬 ดิ่งพสุธาจากยอดเสาโอเบลิสก์ทองคำ!'),
  oasis_carousel: makeRide('oasis_carousel', 'ม้าหมุนโอเอซิสทองคำ', 'egypt', 2, 2, 760, 48, 6, 58, '🇪🇬 ม้าหมุนธีมทะเลทรายประดับอัญมณีสีฟ้าและทอง'),

  // Water Park Zone (7)
  tsunami_bowl: makeRide('tsunami_bowl', 'สไลเดอร์ชามยักษ์สึนามิ', 'water', 3, 3, 1450, 82, 8, 82, '🏖️ สไลเดอร์กรวยยักษ์หมุนวนลงบ่อน้ำใสกลางสวน'),
  lazy_lagoon: makeRide('lazy_lagoon', 'ทะเลสาบลากูนน้ำใส', 'water', 3, 2, 1020, 60, 8, 64, '🏖️ สระว่ายน้ำสีมรกตพร้อมชิงช้ากลางน้ำ'),
  aqua_loop: makeRide('aqua_loop', 'อะควาลูปตีลังกา', 'water', 3, 2, 1380, 78, 6, 80, '🏖️ ท่อสไลเดอร์โปร่งแสงพุ่งตีลังกา 360°!'),
  surfing_sim: makeRide('surfing_sim', 'เครื่องจำลองโต้คลื่น', 'water', 2, 2, 950, 58, 6, 66, '🏖️ กระแสน้ำแรงดันสูงสำหรับคนรักการเซิร์ฟ'),
  coral_sub: makeRide('coral_sub', 'เรือดำน้ำแนวปะการัง', 'water', 3, 2, 1290, 74, 8, 74, '🏖️ นั่งเรือดำน้ำสีเหลืองชมปลาและปะการังใต้ทะเล'),
  penguin_slide: makeRide('penguin_slide', 'สไลเดอร์เพนกวินน้ำแข็ง', 'water', 2, 2, 880, 54, 6, 64, '🏖️ สวนน้ำโซนหิมะสุดคิ้วท์พร้อมเพนกวินลื่นสไลด์'),
  pirate_splash: makeRide('pirate_splash', 'เรือโจรสลัดปืนฉีดน้ำ', 'water', 3, 2, 1220, 72, 8, 76, '🏖️ สู้ศึกปืนฉีดน้ำบนเรือโจรสลัดสุดฮา!'),

  // ===== 20 NEW UNIQUE WORLD DECORATIONS =====
  jp_lantern: makeDecor('jp_lantern', 'โคมหินญี่ปุ่น (Toro)', 'japan', 95, 9, '🇯🇵 โคมหินมอสเขียวให้แสงอุ่นละมุนยามค่ำคืน', 3.2),
  sakura_arch: makeDecor('sakura_arch', 'ซุ้มดอกซากุระ', 'japan', 160, 14, '🇯🇵 ซุ้มโค้งต้นซากุระบานสะพรั่งถ่ายรูปสวยมาก'),
  moss_rock: makeDecor('moss_rock', 'สวนหินมอสเซ็น', 'japan', 70, 7, '🇯🇵 ก้อนหินธรรมชาติคลุมมอสเขียวสบายตา'),
  bamboo_fence: makeDecor('bamboo_fence', 'รั้วกอไผ่สีเขียว', 'japan', 65, 6, '🇯🇵 แนวกอไผ่สดใสสไตล์หมู่บ้านเกียวโต'),
  thai_garuda: makeDecor('thai_garuda', 'รูปปั้นครุฑทองคำ', 'thai', 210, 15, '🇹🇭 ประติมากรรมทองอร่ามสง่างามหน้าโซนไทย', 2.5),
  golden_lotus: makeDecor('golden_lotus', 'อ่างบัวหลวงสีทอง', 'thai', 120, 11, '🇹🇭 บ่อดอกบัวสีชมพูกลางอ่างทองสุดมงคล'),
  rose_arch: makeDecor('rose_arch', 'ซุ้มกุหลาบแดงยุโรป', 'europe', 145, 13, '🇪🇺 ซุ้มไม้เลื้อยกุหลาบแดงโรแมนติก'),
  cafe_table: makeDecor('cafe_table', 'โต๊ะคาเฟ่ปารีส', 'europe', 110, 10, '🇪🇺 โต๊ะน้ำชาพร้อมร่มสนามน่ารักสไตล์ Stardew'),
  marble_statue: makeDecor('marble_statue', 'รูปปั้นหินอ่อน', 'europe', 180, 14, '🇪🇺 ประติมากรรมคลาสสิกประดับลานน้ำพุ'),
  topiary_swan: makeDecor('topiary_swan', 'พุ่มไม้ดัดรูปหงส์', 'europe', 130, 11, '🇪🇺 งานศิลป์ตัดแต่งพุ่มไม้สุดประณีต'),
  phone_booth: makeDecor('phone_booth', 'ตู้โทรศัพท์สีแดง', 'europe', 105, 9, '🇪🇺 แลนด์มาร์กคลาสสิกให้ลูกค้าแวะถ่ายรูป'),
  jukebox_prop: makeDecor('jukebox_prop', 'ตู้เพลงเรโทร', 'usa', 125, 10, '🇺🇸 ตู้เพลงไฟนีออนสีสดยุค 50s', 3.0),
  cowboy_wagon: makeDecor('cowboy_wagon', 'เกวียนคาวบอย', 'usa', 135, 11, '🇺🇸 เกวียนไม้คลาสสิกเข้ากับโซนตะวันตก'),
  rocket_model: makeDecor('rocket_model', 'โมเดลจรวดจิ๋ว', 'usa', 190, 14, '🇺🇸 หุ่นจำลองจรวดอวกาศสีขาว-แดงสุดเท่'),
  golden_anubis: makeDecor('golden_anubis', 'รูปปั้นอนูบิสทอง', 'egypt', 220, 15, '🇪🇬 รูปปั้นเทพเจ้าแห่งอียิปต์ประดับทองคำ'),
  palm_oasis: makeDecor('palm_oasis', 'สระน้ำโอเอซิสน้อย', 'egypt', 150, 12, '🇪🇬 แอ่งน้ำสีฟ้าใสล้อมรอบด้วยต้นปาล์มเล็ก'),
  lifeguard_chair: makeDecor('lifeguard_chair', 'หอสังเกตการณ์ไลฟ์การ์ด', 'water', 115, 10, '🏖️ เก้าอี้ไลฟ์การ์ดสีขาว-แดงริมสระน้ำ'),
  surfboard_rack: makeDecor('surfboard_rack', 'ชั้นวางเซิร์ฟบอร์ด', 'water', 95, 9, '🏖️ กระดานโต้คลื่นสีรุ้งเรียงสวยริมชายหาด'),
  giant_tiki: makeDecor('giant_tiki', 'โทเทมติกิยักษ์', 'water', 140, 12, '🏖️ เสาแกะสลักติกิพร้อมคบไฟฮาวาย', 3.0),
  coral_statue: makeDecor('coral_statue', 'ประติมากรรมปะการัง', 'water', 130, 11, '🏖️ ปะการังสีสันสดใสและหอยมุกกลางสวน'),
};

export const MEGA_LIST: BuildingDef[] = Object.values(MEGA_CATALOG) as BuildingDef[];
