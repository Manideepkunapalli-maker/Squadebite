import type { StudentSegmentId, StudentZoneId } from '../types/domain';

export type VillageTimeSlot = 'morning' | 'afternoon' | 'night';

export type CulinarySceneVariant =
  | 'ghee_dosa'
  | 'pesarattu_millet'
  | 'idli_uthappam'
  | 'dum_biryani'
  | 'banana_thali'
  | 'bamboo_grill'
  | 'khichdi_tadka'
  | 'bhakri_roast'
  | 'kulhad_litti';

export interface CulinaryPhase {
  index: number;
  startSec: number;
  endSec: number;
  label: string;
  detail: string;
}

export interface VillageCulinaryMoment {
  id: string;
  dayIndex: number; // 0 = Sunday ... 6 = Saturday
  dayName: string;
  shortDay: string;
  slot: VillageTimeSlot;
  slotLabel: string;
  timeWindow: string;
  sceneVariant: CulinarySceneVariant;
  dishTitle: string;
  kitchenName: string;
  villageNote: string;
  eateryStyle: string;
  studentPrice: number;
  marketPrice: number;
  proteinGrams: number;
  calories: number;
  accentHex: string;
  skyHex: string;
  fogHex: string;
  photoUrl: string;
  atmosphere: 'steam' | 'ember' | 'golden';
  durationSeconds: number;
  phases: [CulinaryPhase, CulinaryPhase, CulinaryPhase, CulinaryPhase];
}

const VARIANT_MEDIA: Record<CulinarySceneVariant, { photoUrl: string; atmosphere: 'steam' | 'ember' | 'golden' }> = {
  ghee_dosa: { photoUrl: '/src/assets/images/hero_morning_dosa_live_1797845847641.jpg', atmosphere: 'steam' },
  pesarattu_millet: { photoUrl: '/src/assets/images/hero_morning_dosa_live_1797845847641.jpg', atmosphere: 'golden' },
  idli_uthappam: { photoUrl: '/src/assets/images/hero_idli_steamer_morning_1797845851895.jpg', atmosphere: 'steam' },
  dum_biryani: { photoUrl: '/src/assets/images/hero_afternoon_biryani_handi_1797845848923.jpg', atmosphere: 'steam' },
  banana_thali: { photoUrl: '/src/assets/images/hero_tiffin_modern_spread_1797845850772.jpg', atmosphere: 'golden' },
  bamboo_grill: { photoUrl: '/src/assets/images/hero_tiffin_modern_spread_1797845850772.jpg', atmosphere: 'ember' },
  khichdi_tadka: { photoUrl: '/src/assets/images/hero_night_hearth_feast_1797845851098.jpg', atmosphere: 'steam' },
  bhakri_roast: { photoUrl: '/src/assets/images/hero_night_hearth_feast_1797845851098.jpg', atmosphere: 'ember' },
  kulhad_litti: { photoUrl: '/src/assets/images/hero_campus_crew_table_1797845853206.jpg', atmosphere: 'golden' },
};

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function getTimeSlotFromHour(hour24: number): VillageTimeSlot {
  const h = ((Math.floor(hour24) % 24) + 24) % 24;
  if (h >= 5 && h < 12) return 'morning';
  if (h >= 12 && h < 18) return 'afternoon';
  return 'night';
}

const PHASE_LIBRARY: Record<CulinarySceneVariant, [CulinaryPhase, CulinaryPhase, CulinaryPhase, CulinaryPhase]> = {
  ghee_dosa: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Wood Flames & Seasoned Tawa', detail: 'Tamarind wood flames lick beneath heavy cast-iron tawa.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Spiral Batter & Spiced Masala', detail: 'Fermented batter swirls crisp golden rings around potato masala.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Pure Desi Ghee & Kaapi Froth', detail: 'Brass ladle pours sizzling cow ghee while filter coffee brews.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Plate with Dual Chutneys', detail: 'Folded onto fresh banana leaf beside coconut & tomato chutneys.' },
  ],
  pesarattu_millet: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Hearth Glow & Iron Griddle', detail: 'Crackling mud-chulha wood fire warms the heavy stone-rubbed griddle.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Stone-Ground Green / Millet Roast', detail: 'Whole sprouted green gram or ragi batter spreads thin and lacy.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Ginger Tempering & Oil Glaze', detail: 'Finely chopped ginger, cumin, and mustard sizzle in warm ghee.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Serve with Ginger Chutney & Davara', detail: 'Plated crisp alongside fiery allam chutney & steaming brass kaapi.' },
  ],
  idli_uthappam: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Brass Steamer Over Open Flame', detail: 'Wood fire boils water beneath a traditional hammered-brass idli pot.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Lift Steaming Idli & Uthappam', detail: 'Plump fermented rice cakes and onion-studded uthappam roast hot.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Pour Curry-Leaf Sambar Tadka', detail: 'Mustard seeds and curry leaves crackle straight into hot lentil sambar.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Complete Breakfast Veranda Spread', detail: 'Steaming idlis, coconut chutney, sambar, and filter kaapi served fresh.' },
  ],
  dum_biryani: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Glowing Wood Coals Under Handi', detail: 'Sealed terracotta matka rests over live embers on the brick chulha.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Break Dough Seal & Release Steam', detail: 'Clay lid lifts—releasing fragrant saffron, kewra, and cardamom plumes.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Ladle Long Saffron Basmati', detail: 'Brass serving spoon cascades fluffy spiced grains onto banana leaf.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Mirchi Salan & Chilled Raita', detail: 'Finished with crisp shallots, mint sprigs, salan, and curd raita.' },
  ],
  banana_thali: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Simmer Clay Curry Pots', detail: 'Multiple earthenware handis bubble gently over twin wood-fire burners.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Ladle Hot Rice Onto Plantain Leaf', detail: 'Fresh-washed banana leaf receives steaming mound of hand-pounded rice.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Pour Golden Dal & Ghee', detail: 'Hot toor dal, seasonal sabzi, and farm-churned ghee fill brass katoris.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Crown with Papad, Curd & Pickle', detail: 'Full 6-katori village homestead thali served piping hot.' },
  ],
  bamboo_grill: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Charcoal Ember Bed & Bamboo Steam', detail: 'Hollow green bamboo tubes & skewers sear over glowing wood coals.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Smoke Skewers & Forest Herb Rice', detail: 'Skewered spiced paneer & garden veg blister over open hearth flames.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Brush Herb Ghee Basting', detail: 'Coriander-mint butter glistens on smoky charred bites and spiced rice.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Plate Bamboo Biryani & Pachadi', detail: 'Poured steaming beside earthen curd-onion pachadi and roasted papad.' },
  ],
  khichdi_tadka: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Lantern Glow & Wood-Fire Simmer', detail: 'Brass oil lantern swings gently as khichdi simmers in clay handi.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Heat Copper Tadka Karandi', detail: 'Forged copper spoon holds farm ghee, cumin & red chillies over flames.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Sizzling Cumin-Hing Pour', detail: 'Golden tempering splashes into the pot with aromatic steam burst.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Pack Zero-Plastic Steel Dabba', detail: 'Portioned warm with spiced buttermilk kulhad for peaceful night study.' },
  ],
  bhakri_roast: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Fire Clay Tawa & Iron Jali', detail: 'Live wood embers warm the iron wire grill beside a bubbling dal handi.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Flip Hand-Patted Bhakri / Phulka', detail: 'Fresh jowar bhakri or wheat phulka sears with authentic blister spots.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Puff Over Direct Wood Flames', detail: 'Flatbread swells dramatically over glowing embers and sparks.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Serve with Clay-Handi Dal & Ghee', detail: 'Brushed with warm ghee beside earthen-pot dal & sliced onion.' },
  ],
  kulhad_litti: [
    { index: 0, startSec: 0, endSec: 4.5, label: '01 · Roast Littis on Glowing Charcoal', detail: 'Sattu-stuffed wheat globes roast over crackling wood embers.' },
    { index: 1, startSec: 4.5, endSec: 9.5, label: '02 · Boil Brass Saffron Milk Kettle', detail: 'Thick village milk simmers with crushed cardamom, almond & saffron.' },
    { index: 2, startSec: 9.5, endSec: 14, label: '03 · Dip Hot Litti in Pure Ghee Bowl', detail: 'Charred litti gets bathed in melted desi ghee beside roasted chokha.' },
    { index: 3, startSec: 14, endSec: 18, label: '04 · Pour Frothy Clay Kulhad Milk', detail: 'Steaming saffron milk cascades into baked terracotta kulhad cups.' },
  ],
};

const MORNING_DISHES = [
  {
    sceneVariant: 'ghee_dosa' as CulinarySceneVariant,
    eateryStyle: 'Mud-Veranda Tawa Corner',
    dishTitle: 'Crispy Village Ghee Roast Masala Dosa & Stone-Ground Chutney',
    kitchenName: 'Amma Courtyard Tawa · Udupi Homestead',
    villageNote: 'Fermented overnight in earthen matkas, swirled with farm-churned cow ghee on cast iron.',
    studentPrice: 64,
    marketPrice: 138,
    proteinGrams: 14,
    calories: 390,
  },
  {
    sceneVariant: 'pesarattu_millet' as CulinarySceneVariant,
    eateryStyle: 'Godavari Griddle Stall',
    dishTitle: 'Sprouted Moong Pesarattu Dosa & Ginger Allam Chutney',
    kitchenName: 'Godavari Veranda Kitchen',
    villageNote: 'Whole green gram batter ground fresh at dawn with cumin, curry leaf & raw ginger.',
    studentPrice: 68,
    marketPrice: 145,
    proteinGrams: 19,
    calories: 370,
  },
  {
    sceneVariant: 'pesarattu_millet' as CulinarySceneVariant,
    eateryStyle: 'Millet Homestead Chulha',
    dishTitle: 'Ragi Millet Crisp Dosa & Roasted Peanut Chutney',
    kitchenName: 'Millet Homestead Tiffins',
    villageNote: 'Iron-rich finger millet crepe toasted golden over tamarind-wood embers.',
    studentPrice: 62,
    marketPrice: 134,
    proteinGrams: 16,
    calories: 350,
  },
  {
    sceneVariant: 'ghee_dosa' as CulinarySceneVariant,
    eateryStyle: 'Chettinad Clay-Stove Eatery',
    dishTitle: 'Chettinad Kara Ghee Dosa & Fresh Coconut Chutney',
    kitchenName: 'Kaveri Clay-Stove Rasoi',
    villageNote: 'Brushed with red-chilli garlic paste and slow-clarified village ghee on sizzling iron.',
    studentPrice: 72,
    marketPrice: 152,
    proteinGrams: 15,
    calories: 410,
  },
  {
    sceneVariant: 'idli_uthappam' as CulinarySceneVariant,
    eateryStyle: 'Brass-Steamer Courtyard',
    dishTitle: 'Set Dosa Trio & Steaming Soft Idli with Sagu',
    kitchenName: 'Mysore Courtyard Homestay',
    villageNote: 'Soft fermented spongy dosas & idlis steamed under brass lids with farm vegetable sagu.',
    studentPrice: 66,
    marketPrice: 140,
    proteinGrams: 15,
    calories: 400,
  },
  {
    sceneVariant: 'idli_uthappam' as CulinarySceneVariant,
    eateryStyle: 'Annapurna Hearth Tiffins',
    dishTitle: 'Onion & Curry-Leaf Uthappam Roast with Split Dal Chutney',
    kitchenName: 'Annapurna Homestead Tiffins',
    villageNote: 'Thick hearth uthappam studded with crisp shallots, mustard tempering & white chutney.',
    studentPrice: 69,
    marketPrice: 146,
    proteinGrams: 16,
    calories: 420,
  },
  {
    sceneVariant: 'idli_uthappam' as CulinarySceneVariant,
    eateryStyle: 'Saturday Festival Tiffin Hut',
    dishTitle: 'Steaming Kanchipuram Idli, Masala Roast & Drumstick Sambar',
    kitchenName: 'Kaveri Mud-Hearth Kitchen',
    villageNote: 'Weekend golden breakfast served beside a steaming copper drumstick sambar vessel.',
    studentPrice: 74,
    marketPrice: 158,
    proteinGrams: 17,
    calories: 445,
  },
] as const;

const AFTERNOON_DISHES = [
  {
    sceneVariant: 'dum_biryani' as CulinarySceneVariant,
    eateryStyle: 'Earthen Matka Dum Courtyard',
    dishTitle: 'Sunday Village Earthen Handi Dum Biryani & Mirchi Salan',
    kitchenName: 'Deccan Matka Biryani Courtyard',
    villageNote: 'Aged basmati sealed under wheat dough in clay handi; served piping hot onto fresh banana leaf.',
    studentPrice: 118,
    marketPrice: 224,
    proteinGrams: 26,
    calories: 610,
  },
  {
    sceneVariant: 'banana_thali' as CulinarySceneVariant,
    eateryStyle: 'Banyan-Shade Banana-Leaf Mess',
    dishTitle: 'Homestead Banana-Leaf Thali (6 Katoris, Dal & Hand-Pounded Rice)',
    kitchenName: 'Banyan Shade Home Kitchen',
    villageNote: 'Farm dal, seasonal subzi, sambar, curd, and crisp papad served hot on washed plantain leaf.',
    studentPrice: 96,
    marketPrice: 188,
    proteinGrams: 22,
    calories: 560,
  },
  {
    sceneVariant: 'bamboo_grill' as CulinarySceneVariant,
    eateryStyle: 'Smoky Charcoal & Bamboo Hut',
    dishTitle: 'Charcoal Paneer Tikka Skewers & Herb Handi Pulao',
    kitchenName: 'Guntur Homestead Grill',
    villageNote: 'Cottage cheese & bell-peppers blistered over tamarind embers alongside saffron herb rice.',
    studentPrice: 116,
    marketPrice: 218,
    proteinGrams: 28,
    calories: 590,
  },
  {
    sceneVariant: 'bamboo_grill' as CulinarySceneVariant,
    eateryStyle: 'Araku Bamboo-Fire Kitchen',
    dishTitle: 'Bamboo-Infused Forest Herb Biryani & Curd Onion Pachadi',
    kitchenName: 'Araku Clay-Pot Co-op',
    villageNote: 'Steamed in green bamboo & clay with whole cardamom, bay leaf, and crispy birista.',
    studentPrice: 112,
    marketPrice: 210,
    proteinGrams: 23,
    calories: 560,
  },
  {
    sceneVariant: 'dum_biryani' as CulinarySceneVariant,
    eateryStyle: 'Seeraga Samba Handi Veranda',
    dishTitle: 'Ambur Seeraga Samba Biryani (Halal) & Brinjal Gothsu',
    kitchenName: 'Noor Homestead Biryani',
    villageNote: 'Short-grain fragrant rice simmered over low wood embers, ladled hot onto clean leaf.',
    studentPrice: 122,
    marketPrice: 232,
    proteinGrams: 30,
    calories: 620,
  },
  {
    sceneVariant: 'banana_thali' as CulinarySceneVariant,
    eateryStyle: 'Kaveri Clay-Pot Dining Stall',
    dishTitle: 'Friday Heritage Feast Thali & Jackfruit Saffron Curry',
    kitchenName: 'Kaveri Heritage Handi',
    villageNote: 'Tender braised jackfruit, rasam, dal fry, rice & ghee on a gleaming village banana leaf.',
    studentPrice: 108,
    marketPrice: 205,
    proteinGrams: 21,
    calories: 545,
  },
  {
    sceneVariant: 'bamboo_grill' as CulinarySceneVariant,
    eateryStyle: 'Malabar Coastal Charcoal Shed',
    dishTitle: 'Malabar Thalassery Clay-Pot Biryani & Charred Veg Skewers',
    kitchenName: 'Malabar Courtyard Kitchen',
    villageNote: 'Fragrant jeerakasala rice topped with roasted cashews, smoky grill & pineapple raita.',
    studentPrice: 115,
    marketPrice: 216,
    proteinGrams: 24,
    calories: 585,
  },
] as const;

const NIGHT_DISHES = [
  {
    sceneVariant: 'khichdi_tadka' as CulinarySceneVariant,
    eateryStyle: 'Lantern-Lit Night Hearth',
    dishTitle: 'Lantern-Lit Moong Dal Khichdi with Copper Tadka Ghee',
    kitchenName: 'Village Night Hearth Collective',
    villageNote: 'Gentle, digestion-safe dinner finished with sizzling cumin-hing ghee poured from a copper karandi.',
    studentPrice: 76,
    marketPrice: 154,
    proteinGrams: 18,
    calories: 390,
  },
  {
    sceneVariant: 'bhakri_roast' as CulinarySceneVariant,
    eateryStyle: 'Wood-Ember Tawa & Jali Chulha',
    dishTitle: 'Flame-Puffed Jowar Bhakri & Clay-Handi Zunka Pitla',
    kitchenName: 'Sahyadri Mud-Chulha Kitchen',
    villageNote: 'Hand-patted sorghum flatbread puffed over glowing wood embers under lantern warmth.',
    studentPrice: 79,
    marketPrice: 162,
    proteinGrams: 17,
    calories: 415,
  },
  {
    sceneVariant: 'khichdi_tadka' as CulinarySceneVariant,
    eateryStyle: 'Kaveri Evening Veranda',
    dishTitle: 'Ghee-Tempered Lentil Pongal & Warm Coconut Pepper Stew',
    kitchenName: 'Kaveri Evening Veranda',
    villageNote: 'Slow-simmered protein-rich comfort pot—zero midnight acidity for night-study hours.',
    studentPrice: 82,
    marketPrice: 168,
    proteinGrams: 16,
    calories: 375,
  },
  {
    sceneVariant: 'kulhad_litti' as CulinarySceneVariant,
    eateryStyle: 'Charcoal Pit & Brass Milk Kettle',
    dishTitle: 'Ember-Baked Litti Chokha & Kulhad Saffron Masala Milk',
    kitchenName: 'Magadh Chulha Homestead',
    villageNote: 'Smoky sattu-stuffed wheat spheres baked on glowing embers with saffron kulhad milk.',
    studentPrice: 84,
    marketPrice: 172,
    proteinGrams: 22,
    calories: 460,
  },
  {
    sceneVariant: 'bhakri_roast' as CulinarySceneVariant,
    eateryStyle: 'Dedicated Jain Flame Kitchen',
    dishTitle: 'Jain No-Onion-Garlic Dal Handi & Flame-Puffed Phulka Dabba',
    kitchenName: 'Shreeji Village Rasoi',
    villageNote: 'Slow-cooked yellow toor dal in clay pot with live flame-puffed rotis, zero onion or garlic.',
    studentPrice: 85,
    marketPrice: 174,
    proteinGrams: 20,
    calories: 430,
  },
  {
    sceneVariant: 'khichdi_tadka' as CulinarySceneVariant,
    eateryStyle: 'Marwar Courtyard Chulha',
    dishTitle: 'Bajra Khichda & Spiced Buttermilk Earthen Pot',
    kitchenName: 'Marwar Courtyard Chulha',
    villageNote: 'Cracked pearl millet simmered warm with cow ghee tadka for late-night study comfort.',
    studentPrice: 78,
    marketPrice: 159,
    proteinGrams: 19,
    calories: 410,
  },
  {
    sceneVariant: 'kulhad_litti' as CulinarySceneVariant,
    eateryStyle: 'Night-Owl Brass Kettle Shed',
    dishTitle: 'Village Pepper Rasam, Soft Idli & Hot Saffron Kulhad Milk',
    kitchenName: 'Night-Owl Homestead Kitchen',
    villageNote: 'Soothing black-pepper rasam boiled over embers alongside frothy clay-cup masala milk.',
    studentPrice: 74,
    marketPrice: 150,
    proteinGrams: 16,
    calories: 345,
  },
] as const;

export const VILLAGE_CULINARY_SCHEDULE: VillageCulinaryMoment[] = DAY_NAMES.flatMap((dayName, dayIndex) => {
  const shortDay = SHORT_DAY_NAMES[dayIndex];
  const morningItem = MORNING_DISHES[dayIndex];
  const afternoonItem = AFTERNOON_DISHES[dayIndex];
  const nightItem = NIGHT_DISHES[dayIndex];

  return [
    {
      id: `d${dayIndex}_morning`,
      dayIndex,
      dayName,
      shortDay,
      slot: 'morning',
      slotLabel: 'Morning Breakfast',
      timeWindow: '06:00 – 11:59',
      ...morningItem,
      accentHex: '#D99B26',
      skyHex: '#D8E3CF',
      fogHex: '#CBD8C0',
      photoUrl: VARIANT_MEDIA[morningItem.sceneVariant].photoUrl,
      atmosphere: VARIANT_MEDIA[morningItem.sceneVariant].atmosphere,
      durationSeconds: 18,
      phases: PHASE_LIBRARY[morningItem.sceneVariant],
    },
    {
      id: `d${dayIndex}_afternoon`,
      dayIndex,
      dayName,
      shortDay,
      slot: 'afternoon',
      slotLabel: 'Afternoon Feast',
      timeWindow: '12:00 – 17:59',
      ...afternoonItem,
      accentHex: '#B86628',
      skyHex: '#E0D6BC',
      fogHex: '#CFC3A6',
      photoUrl: VARIANT_MEDIA[afternoonItem.sceneVariant].photoUrl,
      atmosphere: VARIANT_MEDIA[afternoonItem.sceneVariant].atmosphere,
      durationSeconds: 18,
      phases: PHASE_LIBRARY[afternoonItem.sceneVariant],
    },
    {
      id: `d${dayIndex}_night`,
      dayIndex,
      dayName,
      shortDay,
      slot: 'night',
      slotLabel: 'Night Hearth',
      timeWindow: '18:00 – 05:59',
      ...nightItem,
      accentHex: '#E3A857',
      skyHex: '#0A130D',
      fogHex: '#101E15',
      photoUrl: VARIANT_MEDIA[nightItem.sceneVariant].photoUrl,
      atmosphere: VARIANT_MEDIA[nightItem.sceneVariant].atmosphere,
      durationSeconds: 18,
      phases: PHASE_LIBRARY[nightItem.sceneVariant],
    },
  ];
});

export function getVillageCulinaryMoment(dayIndex: number, slot: VillageTimeSlot): VillageCulinaryMoment {
  const normalizedDay = ((Math.floor(dayIndex) % 7) + 7) % 7;
  return (
    VILLAGE_CULINARY_SCHEDULE.find((m) => m.dayIndex === normalizedDay && m.slot === slot) ??
    VILLAGE_CULINARY_SCHEDULE[0]
  );
}

export function getActiveCulinaryPhase(moment: VillageCulinaryMoment, elapsedInLoop: number): CulinaryPhase {
  const t = ((elapsedInLoop % moment.durationSeconds) + moment.durationSeconds) % moment.durationSeconds;
  return moment.phases.find((p) => t >= p.startSec && t < p.endSec) ?? moment.phases[0];
}

export interface AuthValidationInput {
  mode: 'login' | 'signup';
  name: string;
  handle: string;
  password: string;
  segment: StudentSegmentId;
  zoneId: StudentZoneId;
}

export interface AuthValidationResult {
  valid: boolean;
  error: string | null;
}

export function validateAuthCredentials(input: AuthValidationInput): AuthValidationResult {
  const handle = input.handle.trim();
  const password = input.password.trim();
  const name = input.name.trim();

  if (input.mode === 'signup' && name.length < 2) {
    return { valid: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (handle.length < 4) {
    return {
      valid: false,
      error: 'Enter your valid college email, student ID, or coaching roll number.',
    };
  }
  if (password.length < 4) {
    return { valid: false, error: 'Enter a passcode of at least 4 characters.' };
  }
  if (!input.segment || !input.zoneId) {
    return { valid: false, error: 'Select your student segment and delivery zone.' };
  }
  return { valid: true, error: null };
}
