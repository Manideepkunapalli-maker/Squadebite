import type {
  Dish,
  DormMicroRecipe,
  ProblemCategoryAudit,
  Restaurant,
  SeedStudent,
  StudentSegment,
  StudentZone,
  WeeklyMealPlan,
} from '../types/domain';

export const IMG_HERO = '/src/assets/images/hero_student_squad_1797785259104.jpg';
export const IMG_THALI = '/src/assets/images/dish_paneer_thali_1797785256982.jpg';
export const IMG_BOWL = '/src/assets/images/dish_protein_bowl_1797785260077.jpg';
export const IMG_MOMO = '/src/assets/images/dish_midnight_momo_1797785258820.jpg';
export const IMG_TIFFIN = '/src/assets/images/dish_south_tiffin_1797785260516.jpg';
export const IMG_GATE = '/src/assets/images/zone_gate_handoff_1797785261125.jpg';

// New editorial real-world culinary photography (morning/afternoon/night + modern spread + crew table)
export const IMG_LIVE_DOSA = '/src/assets/images/hero_morning_dosa_live_1797845847641.jpg';
export const IMG_LIVE_BIRYANI = '/src/assets/images/hero_afternoon_biryani_handi_1797845848923.jpg';
export const IMG_LIVE_HEARTH = '/src/assets/images/hero_night_hearth_feast_1797845851098.jpg';
export const IMG_LIVE_IDLI = '/src/assets/images/hero_idli_steamer_morning_1797845851895.jpg';
export const IMG_MODERN_SPREAD = '/src/assets/images/hero_tiffin_modern_spread_1797845850772.jpg';
export const IMG_CREW_TABLE = '/src/assets/images/hero_campus_crew_table_1797845853206.jpg';

export const STUDENT_SEGMENTS: StudentSegment[] = [
  {
    id: 'S1',
    shortName: 'Hosteller',
    title: 'Hostellers (College or School Hostel)',
    livingContext: 'Gate curfews, fixed mess hours, shared rooms, late-night exam study',
    topPain: 'Gate handoff failures, 10 PM curfew panic, repetitive mess menu skips',
    keyFeature: 'Zone Batching + Curfew-Aware ETA + Meal Gap Rescue',
    personaName: 'Riya · B.Tech Year 2, Block C Hostel',
    personaStory: 'Orders with 4 floor-mates during exam week when mess dinner turns watery.',
  },
  {
    id: 'S2',
    shortName: 'PG & Flat',
    title: 'PG / Rented Room / Shared Flat',
    livingContext: 'No hostel mess, no full kitchen, narrow lane addresses',
    topPain: 'Daily delivery + packaging fees eating 30% of food allowance',
    keyFeature: 'Home-Style Weekly Tiffin Plans + Pool-to-Unlock',
    personaName: 'Aarav · BCA Year 3, Lakshmi PG Lane',
    personaStory: 'Saves ₹1,140/month by pooling dinner orders with 3 PG neighbors.',
  },
  {
    id: 'S3',
    shortName: 'Day Scholar',
    title: 'Day Scholars',
    livingContext: 'Short 35-minute lunch windows between classes near transit stops',
    topPain: 'Long delivery wait misses lunch break; paying delivery for 300m distance',
    keyFeature: 'Library / Gate Pickup Points (₹0 Delivery) + Study Mode',
    personaName: 'Sneha · B.Com Year 1, Transit Gate',
    personaStory: 'Pre-orders a ₹89 bowl for 1:15 PM pickup at Gate 2 with zero fee.',
  },
  {
    id: 'S4',
    shortName: 'Coaching & Exam',
    title: 'Coaching & Competitive-Exam Prep',
    livingContext: '12-hour study schedules, mock tests, heavy tiffin reliance in a new city',
    topPain: 'Phone rings during class/test; irregular lunch & midnight study hunger',
    keyFeature: 'Study Mode Hold + Coaching Pickup + Weekly Tiffins',
    personaName: 'Kabir · UPSC/GATE Prep, Study Hub North',
    personaStory: 'Rider holds quietly at Coaching Reception during 3-hour mock exams.',
  },
  {
    id: 'S5',
    shortName: 'New in Town',
    title: 'Students New to City / Away from Home',
    livingContext: 'Unfamiliar street food, homesickness, local language barriers',
    topPain: 'Cannot judge kitchen hygiene or find authentic home-state comfort food',
    keyFeature: 'New-in-Town Home-State Finder + Kitchen Transparency + Language Toggle',
    personaName: 'Ananya · M.Sc Year 1 from Bhubaneswar',
    personaStory: 'Found verified home-style Eastern dalma & rice in Telugu/Hindi UI.',
  },
  {
    id: 'S6',
    shortName: 'Budget Focus',
    title: 'Low-Budget & Scholarship Students',
    livingContext: 'Strict ₹2,500–₹3,500 monthly food ceiling, fee sensitivity',
    topPain: 'Minimum order value forces over-ordering; hidden fees break budget',
    keyFeature: 'True Price Meter + Budget Mode (Under ₹100 / Protein-per-₹) + Guardian',
    personaName: 'Vikram · Polytechnic Scholar, South Block',
    personaStory: 'Filters by protein-per-rupee and uses Budget Guardian cap alerts.',
  },
  {
    id: 'S7',
    shortName: 'Dietary Need',
    title: 'Strict Dietary (Veg, Jain, Halal, Allergies)',
    livingContext: 'Needs verified pure-veg, Jain, halal, or allergen-safe kitchens',
    topPain: 'Mislabeled cloud kitchens and accidental cross-contamination',
    keyFeature: 'Verified Dietary Badges + Own-Kitchen Filter + Order-Linked Photos',
    personaName: 'Mahira · Design Year 2 (Jain & Nut-Free)',
    personaStory: 'Orders only from verified Own Kitchens with explicit no-onion-garlic tags.',
  },
  {
    id: 'S8',
    shortName: 'Part-Time / Intern',
    title: 'Part-Time Workers & Interns',
    livingContext: 'Late shifts, 6 AM commutes, unpredictable break slots',
    topPain: 'Only junk snacks available after 11 PM or before 8 AM at surge prices',
    keyFeature: 'Irregular-Hours Mode + Night-Study Light Menu + Surge Shield',
    personaName: 'Dev · Final-Year Intern & Evening Tutor',
    personaStory: 'Gets balanced khichdi at 11:45 PM with zero exam/night surge markup.',
  },
];

export const STUDENT_ZONES: StudentZone[] = [
  {
    id: 'Z1',
    name: 'Kaveri & Narmada Hostel Cluster',
    areaType: 'Hostel Cluster',
    landmark: 'Main Gate Security Bay 2 (Bench & Floodlight)',
    handoffSpot: 'Block A–C Common Gate Counter',
    curfewHour24: 22,
    pickupFeeWaived: false,
    photoUrl: IMG_GATE,
  },
  {
    id: 'Z2',
    name: 'Vidya Nagar PG & Shared-Flat Street',
    areaType: 'PG & Flat Street',
    landmark: 'Corner Medical Store & Parcel Rack',
    handoffSpot: 'Ground-Floor PG Lobby Shelf',
    curfewHour24: 23,
    pickupFeeWaived: false,
    photoUrl: IMG_GATE,
  },
  {
    id: 'Z3',
    name: 'Sankalp Coaching & Test-Prep Hub',
    areaType: 'Coaching Hub',
    landmark: 'Reading Room Reception Desk',
    handoffSpot: 'Cycle Stand Pickup Locker B',
    curfewHour24: null,
    pickupFeeWaived: true,
    photoUrl: IMG_GATE,
  },
  {
    id: 'Z4',
    name: 'Central Reading Library & Study Arcade',
    areaType: 'Library & Study Centre',
    landmark: 'East Wing Chai Kiosk',
    handoffSpot: 'Library East Veranda Shelf',
    curfewHour24: null,
    pickupFeeWaived: true,
    photoUrl: IMG_GATE,
  },
  {
    id: 'Z5',
    name: 'Metro & Day-Scholar Transit Gate',
    areaType: 'Transit Gate',
    landmark: 'North Bus Bay & Locker Stand',
    handoffSpot: 'Transit Gate Pickup Booth',
    curfewHour24: null,
    pickupFeeWaived: true,
    photoUrl: IMG_GATE,
  },
];

const BASE_RESTAURANTS: Array<
  Omit<
    Restaurant,
    'etaWindowLabel' | 'separateVegJainLine' | 'nightRelayRiderPool' | 'noMinOrderValue' | 'blindFairnessRating'
  >
> = [
  {
    id: 'r1',
    name: 'Annapurna Maa Home Tiffin',
    zoneIds: ['Z1', 'Z2', 'Z3'],
    kitchenType: 'Home Tiffin',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 6,
    homeStateCuisine: 'North Home-Style',
    localLanguageNote: 'Hindi & English labels · Homemade low-oil',
    openHours: '07:30 – 22:30',
    isOpenLateNight: false,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Vidya Nagar Lane 3 Counter',
    reusableContainerPartner: true,
    avgEtaMinutes: 22,
    minOrderValue: 79,
    rating: 4.8,
    verifiedOrderCount: 642,
    isSponsored: false,
  },
  {
    id: 'r2',
    name: 'Udupi Dawn Tiffin Express',
    zoneIds: ['Z1', 'Z3', 'Z4', 'Z5'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 9,
    homeStateCuisine: 'South Indian',
    localLanguageNote: 'Tamil, Telugu & English menu · Fresh batter daily',
    openHours: '06:00 – 23:00',
    isOpenLateNight: false,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Library East Veranda Stall',
    reusableContainerPartner: true,
    avgEtaMinutes: 18,
    minOrderValue: 59,
    rating: 4.7,
    verifiedOrderCount: 819,
    isSponsored: false,
  },
  {
    id: 'r3',
    name: 'Millet & Macro Study Kitchen',
    zoneIds: ['Z1', 'Z2', 'Z3', 'Z4'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 4,
    homeStateCuisine: 'Balanced Bowls',
    localLanguageNote: 'Verified macro labels per batch',
    openHours: '10:00 – 01:30',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: true,
    pickupPointName: 'Coaching Hub Locker B',
    reusableContainerPartner: true,
    avgEtaMinutes: 24,
    minOrderValue: 99,
    rating: 4.6,
    verifiedOrderCount: 412,
    isSponsored: false,
  },
  {
    id: 'r4',
    name: 'Night-Owl Steamer & Broth',
    zoneIds: ['Z1', 'Z2', 'Z3'],
    kitchenType: 'Cloud Kitchen',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 12,
    homeStateCuisine: 'Himalayan & Pan-Asian',
    localLanguageNote: 'Steamed wheat options till 3 AM',
    openHours: '17:00 – 03:00',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: false,
    reusableContainerPartner: false,
    avgEtaMinutes: 27,
    minOrderValue: 89,
    rating: 4.5,
    verifiedOrderCount: 530,
    isSponsored: false,
  },
  {
    id: 'r5',
    name: 'Shreeji Pure Jain Rasoi',
    zoneIds: ['Z1', 'Z2', 'Z3', 'Z5'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 5,
    homeStateCuisine: 'Gujarati & Jain',
    localLanguageNote: '100% separate Jain utensils · Zero onion/garlic',
    openHours: '08:00 – 22:00',
    isOpenLateNight: false,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Transit Gate Booth',
    reusableContainerPartner: true,
    avgEtaMinutes: 25,
    minOrderValue: 85,
    rating: 4.9,
    verifiedOrderCount: 388,
    isSponsored: false,
  },
  {
    id: 'r6',
    name: 'Magadh Litti & Dal Ghar',
    zoneIds: ['Z1', 'Z2', 'Z3'],
    kitchenType: 'Home Tiffin',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 11,
    homeStateCuisine: 'Bihar & UP',
    localLanguageNote: 'Authentic sattu paratha & mustard-free options',
    openHours: '08:30 – 23:00',
    isOpenLateNight: false,
    isOpenEarlyMorning: false,
    supportsPickup: true,
    pickupPointName: 'PG Street Parcel Rack',
    reusableContainerPartner: true,
    avgEtaMinutes: 26,
    minOrderValue: 69,
    rating: 4.7,
    verifiedOrderCount: 294,
    isSponsored: false,
  },
  {
    id: 'r7',
    name: 'Nizam Student Biryani & Kebab',
    zoneIds: ['Z1', 'Z2', 'Z4'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 14,
    homeStateCuisine: 'Hyderabadi Halal',
    localLanguageNote: 'Certified Halal · Single-serve student portions',
    openHours: '11:30 – 01:00',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: true,
    pickupPointName: 'Library East Veranda',
    reusableContainerPartner: false,
    avgEtaMinutes: 28,
    minOrderValue: 99,
    rating: 4.6,
    verifiedOrderCount: 511,
    isSponsored: true,
  },
  {
    id: 'r8',
    name: 'Odisha & Bengal Home Pot',
    zoneIds: ['Z1', 'Z2', 'Z5'],
    kitchenType: 'Home Tiffin',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 7,
    homeStateCuisine: 'Eastern Home-Style',
    localLanguageNote: 'Pakhala, Dalma & Aloo Posto cooked fresh',
    openHours: '09:00 – 22:00',
    isOpenLateNight: false,
    isOpenEarlyMorning: false,
    supportsPickup: false,
    reusableContainerPartner: true,
    avgEtaMinutes: 29,
    minOrderValue: 85,
    rating: 4.8,
    verifiedOrderCount: 215,
    isSponsored: false,
  },
  {
    id: 'r9',
    name: 'Late-Shift Khichdi & Chai Co.',
    zoneIds: ['Z1', 'Z2', 'Z3', 'Z4'],
    kitchenType: 'Cloud Kitchen',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 8,
    homeStateCuisine: 'Comfort & Recovery',
    localLanguageNote: 'Light digestion late-night menu till 2:30 AM',
    openHours: '18:00 – 02:30',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: true,
    pickupPointName: 'Coaching Hub Desk',
    reusableContainerPartner: true,
    avgEtaMinutes: 20,
    minOrderValue: 69,
    rating: 4.6,
    verifiedOrderCount: 477,
    isSponsored: false,
  },
  {
    id: 'r10',
    name: 'Metro Transit Grab & Go',
    zoneIds: ['Z3', 'Z4', 'Z5'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 3,
    homeStateCuisine: 'Quick Wraps & Poha',
    localLanguageNote: 'Ready in 8 mins for break pickup',
    openHours: '06:30 – 21:30',
    isOpenLateNight: false,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Transit Gate Pickup Booth',
    reusableContainerPartner: true,
    avgEtaMinutes: 14,
    minOrderValue: 49,
    rating: 4.5,
    verifiedOrderCount: 702,
    isSponsored: false,
  },
  {
    id: 'r11',
    name: 'Spice Route Multi-Kitchen (Bowl Lab)',
    zoneIds: ['Z2', 'Z3'],
    kitchenType: 'Multi-Brand Kitchen',
    parentKitchenName: 'Operated by Apex Cloud Foods Hub #4',
    hygieneGrade: 'B+',
    lastInspectedDaysAgo: 21,
    homeStateCuisine: 'Fusion Bowls',
    localLanguageNote: 'Disclosed multi-brand facility (4 brands inside)',
    openHours: '11:00 – 02:00',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: false,
    reusableContainerPartner: false,
    avgEtaMinutes: 31,
    minOrderValue: 119,
    rating: 4.2,
    verifiedOrderCount: 198,
    isSponsored: true,
  },
  {
    id: 'r12',
    name: 'Guntur Mess & Andhra Tiffins',
    zoneIds: ['Z1', 'Z2', 'Z4'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 10,
    homeStateCuisine: 'Andhra & Telangana',
    localLanguageNote: 'Telugu menu support · Pesarattu & millet meals',
    openHours: '07:00 – 22:30',
    isOpenLateNight: false,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Library East Veranda',
    reusableContainerPartner: true,
    avgEtaMinutes: 23,
    minOrderValue: 75,
    rating: 4.7,
    verifiedOrderCount: 367,
    isSponsored: false,
  },
  {
    id: 'r13',
    name: 'Pahadi Rajma & Millet House',
    zoneIds: ['Z1', 'Z2'],
    kitchenType: 'Home Tiffin',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 9,
    homeStateCuisine: 'Uttarakhand & Himachal',
    localLanguageNote: 'Organic rajma chawal & madua roti',
    openHours: '11:00 – 22:00',
    isOpenLateNight: false,
    isOpenEarlyMorning: false,
    supportsPickup: false,
    reusableContainerPartner: true,
    avgEtaMinutes: 27,
    minOrderValue: 89,
    rating: 4.8,
    verifiedOrderCount: 184,
    isSponsored: false,
  },
  {
    id: 'r14',
    name: 'Punjabi Dhaba Student Annex',
    zoneIds: ['Z1', 'Z2', 'Z3', 'Z5'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 15,
    homeStateCuisine: 'Punjabi Home-Style',
    localLanguageNote: 'Whole wheat tandoori & lassi',
    openHours: '11:00 – 23:30',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: true,
    pickupPointName: 'PG Street Parcel Rack',
    reusableContainerPartner: false,
    avgEtaMinutes: 24,
    minOrderValue: 79,
    rating: 4.5,
    verifiedOrderCount: 590,
    isSponsored: false,
  },
  {
    id: 'r15',
    name: 'Marathi Katta Poha & Bhakri',
    zoneIds: ['Z2', 'Z3', 'Z5'],
    kitchenType: 'Home Tiffin',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 6,
    homeStateCuisine: 'Maharashtra',
    localLanguageNote: 'Kanda poha, pithla bhakri & thalipeeth',
    openHours: '06:30 – 21:30',
    isOpenLateNight: false,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Transit Gate Booth',
    reusableContainerPartner: true,
    avgEtaMinutes: 19,
    minOrderValue: 55,
    rating: 4.7,
    verifiedOrderCount: 318,
    isSponsored: false,
  },
  {
    id: 'r16',
    name: 'Eggitarian Protein Bar',
    zoneIds: ['Z1', 'Z2', 'Z3', 'Z4'],
    kitchenType: 'Cloud Kitchen',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 8,
    homeStateCuisine: 'High-Protein Eggs',
    localLanguageNote: 'Boiled-egg bowls & omelette wraps till 1 AM',
    openHours: '07:00 – 01:00',
    isOpenLateNight: true,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Coaching Hub Locker B',
    reusableContainerPartner: true,
    avgEtaMinutes: 17,
    minOrderValue: 65,
    rating: 4.6,
    verifiedOrderCount: 445,
    isSponsored: false,
  },
  {
    id: 'r17',
    name: 'Kovai Filter Coffee & Idli Bay',
    zoneIds: ['Z3', 'Z4', 'Z5'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 5,
    homeStateCuisine: 'Tamil Nadu',
    localLanguageNote: 'Tamil menu · Low-sugar filter kaapi & pongal',
    openHours: '06:00 – 22:00',
    isOpenLateNight: false,
    isOpenEarlyMorning: true,
    supportsPickup: true,
    pickupPointName: 'Library East Veranda Stall',
    reusableContainerPartner: true,
    avgEtaMinutes: 15,
    minOrderValue: 49,
    rating: 4.8,
    verifiedOrderCount: 523,
    isSponsored: false,
  },
  {
    id: 'r18',
    name: 'Rajasthani Dal Baati Student Mess',
    zoneIds: ['Z1', 'Z2', 'Z3'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A',
    lastInspectedDaysAgo: 13,
    homeStateCuisine: 'Rajasthani',
    localLanguageNote: 'Gatte ki sabzi & bajra roti specials',
    openHours: '11:30 – 22:30',
    isOpenLateNight: false,
    isOpenEarlyMorning: false,
    supportsPickup: false,
    reusableContainerPartner: false,
    avgEtaMinutes: 28,
    minOrderValue: 89,
    rating: 4.5,
    verifiedOrderCount: 240,
    isSponsored: false,
  },
  {
    id: 'r19',
    name: 'Chai & Sprouts Study Corner',
    zoneIds: ['Z1', 'Z3', 'Z4'],
    kitchenType: 'Own Kitchen',
    hygieneGrade: 'A+',
    lastInspectedDaysAgo: 4,
    homeStateCuisine: 'Study Snacks',
    localLanguageNote: 'Zero-caffeine herbal tea & roasted makhana bowls',
    openHours: '08:00 – 02:00',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: true,
    pickupPointName: 'Library East Veranda',
    reusableContainerPartner: true,
    avgEtaMinutes: 16,
    minOrderValue: 45,
    rating: 4.7,
    verifiedOrderCount: 391,
    isSponsored: false,
  },
  {
    id: 'r20',
    name: 'Midnight Roll Factory (Multi-Kitchen)',
    zoneIds: ['Z1', 'Z2'],
    kitchenType: 'Multi-Brand Kitchen',
    parentKitchenName: 'Operated by Metro Eats Hub #2',
    hygieneGrade: 'B+',
    lastInspectedDaysAgo: 19,
    homeStateCuisine: 'Rolls & Wraps',
    localLanguageNote: 'Disclosed multi-brand hub · Open till 3 AM',
    openHours: '16:00 – 03:00',
    isOpenLateNight: true,
    isOpenEarlyMorning: false,
    supportsPickup: false,
    reusableContainerPartner: false,
    avgEtaMinutes: 30,
    minOrderValue: 99,
    rating: 4.1,
    verifiedOrderCount: 276,
    isSponsored: false,
  },
];

const RESTAURANT_PALETTE = [
  { color: '#B8652B', style: 'Copper Tiffin House' },
  { color: '#2F6E49', style: 'Banana-Leaf Tawa Bar' },
  { color: '#8A7332', style: 'Macro Grain Kitchen' },
  { color: '#7E629C', style: 'Bamboo Steamer Cafe' },
  { color: '#3E6B52', style: 'Pure Sattvic Rasoi' },
  { color: '#A3522E', style: 'Charcoal Clay Oven' },
  { color: '#9E3A2D', style: 'Royal Handi Courtyard' },
  { color: '#2A6363', style: 'Coastal Home Pot' },
  { color: '#9C6B28', style: 'Midnight Comfort Shed' },
  { color: '#4E6E3A', style: 'Fresh Express Counter' },
  { color: '#6E5A4F', style: 'Multi-Brand Food Hub' },
  { color: '#C2592E', style: 'Spicy Guntur Veranda' },
  { color: '#4F6348', style: 'Mountain Millet House' },
  { color: '#B34D29', style: 'Tandoori Courtyard' },
  { color: '#8A5B2A', style: 'Heritage Poha Katta' },
  { color: '#9A6F26', style: 'Cast-Iron Protein Grill' },
  { color: '#2B5B3B', style: 'Brass Filter Coffee Bay' },
  { color: '#A84B28', style: 'Sandstone Thali Mess' },
  { color: '#5C6F3E', style: 'Kettle & Chai Corner' },
  { color: '#5E534C', style: 'Late-Shift Roll Hub' },
] as const;

export const RESTAURANTS: Restaurant[] = BASE_RESTAURANTS.map((r, idx) => ({
  ...r,
  etaWindowLabel: `${Math.max(12, r.avgEtaMinutes - 3)}–${r.avgEtaMinutes + 6} min`,
  separateVegJainLine: r.kitchenType !== 'Multi-Brand Kitchen' && r.id !== 'r7' && r.id !== 'r16',
  nightRelayRiderPool: r.isOpenLateNight,
  noMinOrderValue: true,
  blindFairnessRating: true,
  brandAccent: RESTAURANT_PALETTE[idx % RESTAURANT_PALETTE.length].color,
  signatureStyle: RESTAURANT_PALETTE[idx % RESTAURANT_PALETTE.length].style,
}));

const DISH_TEMPLATES: Array<{
  suffix: string;
  category: Dish['category'];
  price: number;
  menuDelta: number;
  protein: number;
  calories: number;
  oil: Dish['oilHint'];
  sugar: Dish['sugarHint'];
  health: Dish['healthTier'];
  img: string;
  nightOk: boolean;
}> = [
  {
    suffix: 'Student Value Thali',
    category: 'Thali & Tiffin',
    price: 89,
    menuDelta: 10,
    protein: 20,
    calories: 540,
    oil: 'Low oil',
    sugar: 'No added sugar',
    health: 'balanced',
    img: IMG_THALI,
    nightOk: true,
  },
  {
    suffix: 'High-Protein Grain Bowl',
    category: 'Bowls & Meals',
    price: 129,
    menuDelta: 15,
    protein: 28,
    calories: 480,
    oil: 'Low oil',
    sugar: 'Low sugar',
    health: 'balanced',
    img: IMG_BOWL,
    nightOk: true,
  },
  {
    suffix: 'Light Study Supper',
    category: 'Night Study',
    price: 75,
    menuDelta: 5,
    protein: 14,
    calories: 340,
    oil: 'Low oil',
    sugar: 'No added sugar',
    health: 'balanced',
    img: IMG_MOMO,
    nightOk: true,
  },
  {
    suffix: 'Morning Tiffin Combo',
    category: 'Breakfast',
    price: 65,
    menuDelta: 5,
    protein: 13,
    calories: 390,
    oil: 'Medium oil',
    sugar: 'Low sugar',
    health: 'moderate',
    img: IMG_TIFFIN,
    nightOk: false,
  },
];

const SPECIFIC_DISH_NAMES: Record<string, [string, string, string, string]> = {
  r1: ['Home-Style Paneer & Dal Thali', 'Rajma Chawal Protein Bowl', 'Moong Dal Khichdi & Curd', 'Aloo Paratha & Curd Combo'],
  r2: ['Mini Idli Sambar Tiffin', 'Millet Pongal & Vada Bowl', 'Steamed Idiappam Light Plate', 'Crispy Masala Dosa Set'],
  r3: ['Tandoori Paneer Quinoa Bowl', 'Soya & Chickpea Macro Thali', 'Roasted Herb Tofu Soup Bowl', 'Oats & Peanut Protein Breakfast'],
  r4: ['Whole-Wheat Veg Momos (8 pcs)', 'Clear Thukpa Noodle Bowl', 'Steamed Mushroom Bao Trio', 'Ginger Lemon Broth & Buns'],
  r5: ['Jain Dal Dhokli & Phulka Thali', 'No-Onion-Garlic Khichdi Bowl', 'Steamed Handvo & Chutney', 'Jain Methi Thepla Breakfast'],
  r6: ['Baked Sattu Litti Chokha (3 pcs)', 'Chana Dal & Rice Student Thali', 'Roasted Sattu Cool Drink & Toast', 'Dhuska & Aloo Curry Plate'],
  r7: ['Single-Serve Chicken Dum Biryani', 'Halal Grilled Tikka Rice Bowl', 'Shami Kebab & Roomali Light Plate', 'Keema Bun & Mint Chai'],
  r8: ['Odia Dalma & Steamed Rice Thali', 'Bengali Moong Dal Khichuri Bowl', 'Chhena Tarkari Light Dinner', 'Luchi & Cholar Dal Morning Set'],
  r9: ['Ghee Tadka Moong Khichdi', 'Masala Oats & Roasted Paneer Cup', 'Tulsi Ginger Chai + Bun Maska', 'Warm Daliya Porridge Bowl'],
  r10: ['Kanda Poha & Peanuts Bowl', 'Grilled Paneer Multigrain Wrap', 'Sprouts Chaat Study Box', 'Banana & Oats Smoothie Cup'],
  r11: ['Peri-Peri Paneer Rice Box', 'Loaded Cheesy Chipotle Bowl', 'Crispy Corn & Mayo Crunch', 'Waffle & Cold Coffee Combo'],
  r12: ['Andhra Pappu & Rice Value Meal', 'Pesarattu Upma Protein Dosa', 'Ragi Sangati Light Supper', 'Guntur Idli & Ghee Karam'],
  r13: ['Pahadi Rajma & Madua Roti Thali', 'Bhatt Ki Dal & Rice Bowl', 'Roasted Kala Chana Salad Box', 'Buckwheat Chilla Breakfast'],
  r14: ['Dal Makhani & 2 Tandoori Roti', 'Chole & Jeera Rice Student Box', 'Amritsari Kulcha Light Plate', 'Sweet Lassi & Paneer Bhurji'],
  r15: ['Pithla & Jowar Bhakri Thali', 'Sabudana Khichdi Fasting Bowl', 'Kothimbir Vadi Evening Plate', 'Indori Poha & Sev Breakfast'],
  r16: ['4-Egg Masala Bhurji & 2 Rotis', 'Boiled Egg & Millet Power Bowl', 'Spinach Omelette Study Wrap', '3-Egg White Toast Combo'],
  r17: ['3 Soft Idlis & Filter Kaapi', 'Ven Pongal & Sambar Bowl', 'Rava Upma Light Night Plate', 'Adai Avial Protein Dosa'],
  r18: ['Baked Dal Baati & Churma Mini', 'Besan Gatte & Bajra Roti Meal', 'Moong Dal Cheela Light Plate', 'Kachori & Tamarind Morning Set'],
  r19: ['Masala Chai & Roasted Makhana', 'High-Protein Sprout Bhel Bowl', 'Chamomile Tea & Almond Dates', 'Poha & Boiled Peanut Cup'],
  r20: ['Double Paneer Tikka Roll', 'Crispy Veg Schezwan Wrap', 'Loaded Fries & Garlic Dip', 'Cold Brew & Chocolate Brownie'],
};

export const DISHES: Dish[] = RESTAURANTS.flatMap((rest, rIdx) => {
  const customNames = SPECIFIC_DISH_NAMES[rest.id];
  return DISH_TEMPLATES.map((tpl, dIdx) => {
    const isJain = rest.id === 'r5';
    const isHalal = rest.id === 'r7';
    const isEgg = rest.id === 'r16' || (rest.id === 'r7' && dIdx < 2);
    const dietary: Dish['dietary'] = [];
    if (!isEgg && rest.id !== 'r7') dietary.push('veg');
    if (isJain) {
      dietary.push('jain', 'no-onion-garlic');
    }
    if (isHalal) dietary.push('halal');
    if (isEgg) dietary.push('egg');
    if (tpl.protein >= 20) dietary.push('high-protein');

    const basePrice = Math.max(45, tpl.price + ((rIdx % 4) * 10) - (dIdx === 2 ? 6 : 0));
    const imageMap = [IMG_THALI, IMG_BOWL, IMG_MOMO, IMG_TIFFIN];
    const imageUrl =
      rest.id === 'r2' || rest.id === 'r12' || rest.id === 'r17'
        ? IMG_TIFFIN
        : rest.id === 'r4' || rest.id === 'r9' || rest.id === 'r19'
          ? dIdx % 2 === 0
            ? IMG_MOMO
            : IMG_BOWL
          : imageMap[dIdx];

    const allergens: string[] = [];
    if (tpl.suffix.includes('Bowl') || customNames[dIdx].includes('Paneer') || customNames[dIdx].includes('Curd')) {
      allergens.push('Dairy');
    }
    if (customNames[dIdx].includes('Roti') || customNames[dIdx].includes('Paratha') || customNames[dIdx].includes('Dosa') === false && customNames[dIdx].includes('Wrap')) {
      allergens.push('Gluten');
    }
    if (customNames[dIdx].includes('Peanut') || customNames[dIdx].includes('Almond')) {
      allergens.push('Nuts');
    }

    const isUnhealthy = rest.id === 'r11' || rest.id === 'r20';
    const dishName = customNames[dIdx];
    const digestionFriendly =
      !isUnhealthy &&
      (dishName.toLowerCase().includes('khichdi') ||
        dishName.toLowerCase().includes('idli') ||
        dishName.toLowerCase().includes('curd') ||
        dishName.toLowerCase().includes('dal') ||
        dishName.toLowerCase().includes('poha') ||
        dishName.toLowerCase().includes('soup') ||
        dishName.toLowerCase().includes('steamed'));

    const ingredients: string[] = [];
    if (dishName.includes('Paneer')) ingredients.push('Fresh Cottage Cheese', 'Spices');
    if (dishName.includes('Dal') || dishName.includes('Khichdi') || dishName.includes('Khichuri')) {
      ingredients.push('Split Moong/Toor Lentils', 'Basmati/Sonamasoori Rice', 'Turmeric', 'Cumin');
    }
    if (dishName.includes('Idli') || dishName.includes('Dosa') || dishName.includes('Pongal')) {
      ingredients.push('Fermented Rice & Urad Batter', 'Lentil Sambar', 'Coconut Chutney');
    }
    if (dishName.includes('Egg')) ingredients.push('Farm Eggs', 'Whole-Wheat/Millet Base', 'Black Pepper');
    if (dishName.includes('Chicken') || dishName.includes('Keema')) ingredients.push('Halal Poultry', 'Long-Grain Rice', 'Whole Spices');
    if (ingredients.length === 0) ingredients.push('Whole Grains', 'Seasonal Vegetables', 'Roasted Spices');

    const oilType = isUnhealthy
      ? 'Refined Vegetable Blend'
      : rest.homeStateCuisine.includes('South') || rest.homeStateCuisine.includes('Tamil')
        ? 'Cold-Pressed Groundnut / Ghee'
        : 'Cold-Pressed Mustard / Pure Cow Ghee (Never Reused)';

    return {
      id: `d_${rest.id}_${dIdx + 1}`,
      restaurantId: rest.id,
      name: dishName,
      description: `${rest.homeStateCuisine} · Prepared fresh at ${rest.name}. Zero hidden markups.`,
      category: tpl.category,
      basePrice,
      restaurantMenuPrice: Math.max(35, basePrice - tpl.menuDelta),
      packagingFee: rest.reusableContainerPartner ? 4 : 10,
      portionGrams: dIdx === 0 ? 480 : dIdx === 1 ? 420 : 320,
      hasLightHalfPortion: basePrice >= 75,
      proteinGrams: isUnhealthy ? 11 : tpl.protein + (rIdx % 3) * 2,
      calories: isUnhealthy ? 690 : tpl.calories,
      oilHint: isUnhealthy ? 'Rich' : tpl.oil,
      oilType,
      sugarHint: isUnhealthy && dIdx === 3 ? 'Sweet' : tpl.sugar,
      healthTier: isUnhealthy ? 'occasional' : tpl.health,
      digestionFriendly,
      ingredients,
      dietary,
      allergens,
      isNightStudyFriendly: !isUnhealthy && (tpl.nightOk || rest.isOpenLateNight),
      isBudgetHero: basePrice <= 99,
      imageUrl,
      zoneRank: rIdx < 6 && dIdx === 0 ? rIdx + 1 : undefined,
      reviews: [
        {
          id: `rev_${rest.id}_${dIdx}_1`,
          orderId: `ORD-${1040 + rIdx * 4 + dIdx}`,
          studentName: rIdx % 2 === 0 ? 'Riya S.' : 'Aarav M.',
          segment: rIdx % 2 === 0 ? 'S1' : 'S2',
          rating: isUnhealthy ? 4.1 : 4.8,
          comment:
            dIdx === 0
              ? 'Portion actually matched the photo and came hot in steel tiffin without soggy plastic.'
              : 'Balanced and filling under budget; kept me awake during 11 PM revision without heaviness.',
          hasActualFoodPhoto: true,
          photoHint: 'Order-linked student photo verified',
          createdAt: '2 days ago',
        },
      ],
    };
  });
});

export const WEEKLY_MEAL_PLANS: WeeklyMealPlan[] = [
  {
    id: 'wp1',
    title: 'Home-Style Dinner Tiffin (6 Dinners / Week)',
    providerName: 'Annapurna Maa Home Tiffin',
    restaurantId: 'r1',
    zoneIds: ['Z1', 'Z2', 'Z3'],
    mealsPerWeek: 6,
    weeklyPrice: 468,
    dailyOrderEquivalent: 760,
    dietary: ['veg'],
    segmentsServed: ['S2', 'S4', 'S6'],
    highlights: ['₹78/meal all-inclusive', 'Reusable steel dabba swap', 'Pause anytime on exam holidays'],
  },
  {
    id: 'wp2',
    title: 'Coaching Power Lunch + Breakfast Pass (12 Meals)',
    providerName: 'Udupi Dawn Tiffin Express',
    restaurantId: 'r2',
    zoneIds: ['Z3', 'Z4', 'Z5'],
    mealsPerWeek: 12,
    weeklyPrice: 744,
    dailyOrderEquivalent: 1180,
    dietary: ['veg'],
    segmentsServed: ['S3', 'S4', 'S6'],
    highlights: ['₹62/meal at Pickup Shelf', 'Zero delivery fees', 'Ready at 8:15 AM & 1:15 PM break'],
  },
  {
    id: 'wp3',
    title: 'Pure Jain No-Onion-Garlic Weekly Dabba (6 Meals)',
    providerName: 'Shreeji Pure Jain Rasoi',
    restaurantId: 'r5',
    zoneIds: ['Z1', 'Z2', 'Z3', 'Z5'],
    mealsPerWeek: 6,
    weeklyPrice: 510,
    dailyOrderEquivalent: 790,
    dietary: ['veg', 'jain', 'no-onion-garlic'],
    segmentsServed: ['S2', 'S5', 'S7'],
    highlights: ['Separate Jain kitchen line', '₹85/meal fixed', 'No festival surge hikes'],
  },
];

const FIRST_NAMES = [
  'Aarav', 'Diya', 'Kabir', 'Riya', 'Sneha', 'Vikram', 'Ananya', 'Mahira', 'Dev', 'Rohan',
  'Priya', 'Arjun', 'Meera', 'Ishaan', 'Tanvi', 'Siddharth', 'Neha', 'Karan', 'Pooja', 'Harsh',
  'Nandini', 'Aditya', 'Shruti', 'Pranav', 'Keerthi', 'Varun', 'Zoya', 'Manish', 'Kavya', 'Nikhil',
  'Aisha', 'Suresh', 'Lakshmi', 'Gaurav', 'Bhavna', 'Tarun', 'Divya', 'Yash', 'Swati', 'Omkar',
];

const HOME_STATES = ['Bihar', 'Odisha', 'Maharashtra', 'Tamil Nadu', 'Telangana', 'Gujarat', 'Punjab', 'Kerala'];
const VERIF_TYPES: SeedStudent['verificationType'][] = ['College Email', 'Student ID', 'Coaching ID'];

export const SEED_STUDENTS: SeedStudent[] = FIRST_NAMES.map((name, idx) => {
  const seg = STUDENT_SEGMENTS[idx % STUDENT_SEGMENTS.length].id;
  const zone = STUDENT_ZONES[idx % STUDENT_ZONES.length].id;
  return {
    id: `stu_${idx + 1}`,
    name,
    segment: seg,
    zoneId: zone,
    verificationType: VERIF_TYPES[idx % VERIF_TYPES.length],
    homeState: HOME_STATES[idx % HOME_STATES.length],
    dietaryNeed: seg === 'S7' ? 'Jain / Strict Veg' : idx % 5 === 0 ? 'High-Protein' : 'Standard',
  };
});

export const DORM_MICRO_RECIPES: DormMicroRecipe[] = [
  {
    id: 'dmr1',
    title: '5-Min Hostel Kettle Moong Oats Khichdi',
    equipment: 'Kettle Only',
    prepMinutes: 6,
    costRupees: 24,
    proteinGrams: 14,
    steps: [
      'Rinse 3 tbsp rolled oats + 2 tbsp yellow moong dal in a mug.',
      'Simmer in electric kettle water with a pinch of turmeric, salt, and roasted cumin for 5 min.',
      'Top with a spoon of curd or ghee—warm, gentle on acidity, and zero delivery wait.',
    ],
    whyItHelps: 'Replaces ₹180 midnight junk orders and builds simple self-cooking habits.',
  },
  {
    id: 'dmr2',
    title: 'No-Stove Kala Chana, Peanut & Curd Bowl',
    equipment: 'No-Stove Bowl',
    prepMinutes: 4,
    costRupees: 28,
    proteinGrams: 19,
    steps: [
      'Keep soaked kala chana or sprouts ready in a steel box.',
      'Toss with chopped cucumber, lemon, roasted peanuts, and 2 tbsp thick curd.',
      'Eat before 8 AM classes so you never skip breakfast.',
    ],
    whyItHelps: 'Solves skipped breakfasts and protein deficiency under ₹30.',
  },
  {
    id: 'dmr3',
    title: 'Mess Dal Protein & Fibre Upgrade',
    equipment: 'Mess Upgrade',
    prepMinutes: 2,
    costRupees: 15,
    proteinGrams: 12,
    steps: [
      'Eat together in the hostel mess or canteen instead of isolating in your room.',
      'Add 2 boiled eggs or 40g roasted soya/paneer cubes to standard mess dal.',
      'Keep your monthly delivery spend exclusively for genuine meal gaps.',
    ],
    whyItHelps: 'Preserves social dining in mess/canteen while fixing protein gaps cheaply.',
  },
];

export const COMPREHENSIVE_PROBLEM_AUDIT: ProblemCategoryAudit[] = [
  {
    category: '1. Money & Hidden Fees',
    problemsCovered: [
      'Stacked delivery, platform, packaging, rain & small-order fees',
      'Minimum order values, vanishing promo codes, bad subscriptions',
      'Exam/festival/rain surge, inflated menu prices, tip pressure',
      'Allowance drain, failed UPI deducts, missing split payments',
    ],
    howSquadBiteSolvesIt:
      'True Price Meter upfront (₹0 rain/small-order/surge fee), ₹0 MOV + Pool-to-Unlock, Walk-in + Cross-App price comparison, Pay-as-you-go + Pauseable Tiffins, ₹0 tip default, UPI Escrow auto-release, and Hamilton exact Squad Split.',
    whereToTestInApp: 'Discover · True Price Modal · Squads · Checkout · Budget Guardian',
  },
  {
    category: '2. Hostel, PG & Campus Zone Logistics',
    problemsCovered: [
      'Poor coverage, gate curfews, no inside-gate entry, dark walks',
      'Bad GPS landmarks, missing block/floor/room, hostel address mix-ups',
      'Calls during lectures/exams, mass hostel peak delays, soggy food, poor mess',
    ],
    howSquadBiteSolvesIt:
      '5 Student Zones with illuminated Gate Bays, Structured Block/Floor/Room + Anti-Mixup Bag Tag, Curfew-Aware ETA, Study Mode Silent Gate Hold, Scheduled Break Pickup Shelf (₹0), Zone Batching, and Meal Gap Rescue.',
    whereToTestInApp: 'Discover · Checkout · Live Orders',
  },
  {
    category: '3. Late-Night & Study-Time Pain',
    problemsCovered: [
      'Sparse/costly midnight kitchens, night rider cancellations',
      'Only fried junk at night, endless scrolling distraction, pre-exam missed meals',
    ],
    howSquadBiteSolvesIt:
      'Guaranteed Night-Study Relay rider pool, ₹0 Night Surge Shield, 3-Meal Study Focus Mode (zero endless scroll), light digestion menus till 3 AM, and break-window pre-booking.',
    whereToTestInApp: 'Discover (Night-Study & Focus Study Picks)',
  },
  {
    category: '4. Health, Nutrition & Hygiene',
    problemsCovered: [
      'Regular junk food, skipped breakfast, acidity/weight gain, high healthy meal costs',
      'Cloud kitchen hygiene & food poisoning, wrong veg/Jain/allergen labels',
      'Missing calories/ingredients/oil info, zero cooking habits, eating alone',
    ],
    howSquadBiteSolvesIt:
      'Protein-per-₹ ranking, Acidity/Digestion-Light filter, full Calories/Ingredients/Oil Type + Separate-Utensils Audit, Food Safety Illness Auto-Quarantine, Open Common-Room Table (vs isolation), and 5-Min Dorm Kettle Recipes.',
    whereToTestInApp: 'Discover · True Price Modal · Budget & Wellness · Squads',
  },
  {
    category: '5. Food Quality, Portions & Brand Clones',
    problemsCovered: [
      'Shrunk portions vs stock photos, missing/spilled/stale/cold items',
      'Fake reviews, multi-brand cloud kitchen clones, silent substitutions',
    ],
    howSquadBiteSolvesIt:
      'Portion weight (g) + Light Half-Portion, Order-Linked Photo Reviews only, Multi-Brand Parent Disclosure + Hide Shadow Clones toggle, Freshness Prep Timestamp, and Zero Silent Substitution rule.',
    whereToTestInApp: 'Discover · True Price Modal · Checkout · Orders',
  },
  {
    category: '6. Customer Support & Fair Refunds',
    problemsCovered: [
      'Endless chatbots, denied/credit-only refunds, account "too many refunds" flags',
      'Blame-passing across app/rider/kitchen, fake "Delivered" when never arrived',
    ],
    howSquadBiteSolvesIt:
      'Instant UPI Refunds (never forced app credits), Direct Human Agent queue (~90s), No-Penalty Refund Shield on photo/OTP proof, Single Accountability, and OTP-Locked Delivery preventing fake "Delivered".',
    whereToTestInApp: 'Orders · Fast-Track Support Panel',
  },
  {
    category: '7. Privacy, Women Safety & Anti-Scam',
    problemsCovered: [
      'Excessive personal tracking, exposed phone numbers, night safety worries',
      'Rider harassment, OTP/refund phishing scams, spam notifications',
    ],
    howSquadBiteSolvesIt:
      'Masked virtual numbers, 4-digit Gate OTP + Share-ETA link, 1-Tap Block Rider & Harassment Escalation, Scam Shield banner, 7-day Auto-Purge Minimal Data mode, and Exam/Midnight Notification Block.',
    whereToTestInApp: 'Checkout · Orders · Profile & Privacy Center',
  },
  {
    category: '8. Honest App Design & Reliability',
    problemsCovered: [
      'Sponsored restaurants boosted first, weak budget filters, dark patterns',
      'Peak-hour crashes, failing promo codes, regional language gaps, optimistic ETAs',
    ],
    howSquadBiteSolvesIt:
      'Hide Sponsored Ads toggle (default ON), Budget <=₹105 & Protein/₹ sort, Zero dark patterns, Low-Data crash-free mode, 4 Indian languages (EN/HI/TE/TA), and honest P90 ETA windows.',
    whereToTestInApp: 'Top Toolbar · Discover · Profile',
  },
  {
    category: '9. Social, Lifestyle & Hidden Patterns',
    problemsCovered: [
      'Peer pressure to order, guilt & stress, dynamic device pricing, fake inflated discounts',
      'No hostel bulk pricing, rider retaliation ratings, food waste & plastic waste',
    ],
    howSquadBiteSolvesIt:
      'Social/Budget ₹0 Opt-Out in Squad Rooms, Blind Fairness Ratings (riders cannot see who rated them), Flat Device Pricing, Half-Portions (less food waste), and No-Cutlery + Reusable Steel Dabba return racks.',
    whereToTestInApp: 'Squads · True Price Modal · Budget & Sustainability · Profile',
  },
];
