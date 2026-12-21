export type StudentSegmentId = 'S1' | 'S2' | 'S3' | 'S4' | 'S5' | 'S6' | 'S7' | 'S8';

export interface StudentSegment {
  id: StudentSegmentId;
  shortName: string;
  title: string;
  livingContext: string;
  topPain: string;
  keyFeature: string;
  personaName: string;
  personaStory: string;
}

export type StudentZoneId = 'Z1' | 'Z2' | 'Z3' | 'Z4' | 'Z5';

export interface StudentZone {
  id: StudentZoneId;
  name: string;
  areaType: 'Hostel Cluster' | 'PG & Flat Street' | 'Coaching Hub' | 'Library & Study Centre' | 'Transit Gate';
  landmark: string;
  handoffSpot: string;
  curfewHour24: number | null; // null means no curfew
  pickupFeeWaived: boolean;
  photoUrl: string;
}

export type KitchenType = 'Own Kitchen' | 'Home Tiffin' | 'Cloud Kitchen' | 'Multi-Brand Kitchen';

export type HealthTier = 'balanced' | 'moderate' | 'occasional';

export type DietaryLabel = 'veg' | 'jain' | 'halal' | 'no-onion-garlic' | 'high-protein' | 'egg';

export interface Restaurant {
  id: string;
  name: string;
  zoneIds: StudentZoneId[];
  kitchenType: KitchenType;
  parentKitchenName?: string; // shown transparently when Multi-Brand Kitchen
  hygieneGrade: 'A+' | 'A' | 'B+';
  lastInspectedDaysAgo: number;
  homeStateCuisine: string; // e.g., 'South Indian', 'North Home-Style', 'Bihar & UP', 'Bengali', 'Gujarati', 'Pan-Asian'
  localLanguageNote: string;
  openHours: string;
  isOpenLateNight: boolean;
  isOpenEarlyMorning: boolean;
  supportsPickup: boolean;
  pickupPointName?: string;
  reusableContainerPartner: boolean;
  avgEtaMinutes: number;
  etaWindowLabel: string; // Honest P90 ETA range (never optimistic single number)
  minOrderValue: number;
  separateVegJainLine: boolean;
  nightRelayRiderPool: boolean;
  noMinOrderValue: boolean;
  blindFairnessRating: boolean;
  rating: number;
  verifiedOrderCount: number;
  isSponsored: boolean; // always explicitly labelled if true
  brandAccent?: string; // restaurant-native color accent
  signatureStyle?: string; // distinct culinary atmosphere
}

export interface VerifiedReview {
  id: string;
  orderId: string;
  studentName: string;
  segment: StudentSegmentId;
  rating: number;
  comment: string;
  hasActualFoodPhoto: boolean;
  photoHint: string;
  createdAt: string;
}

export interface Dish {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  category: 'Thali & Tiffin' | 'Bowls & Meals' | 'Night Study' | 'Snacks & Chai' | 'Breakfast';
  basePrice: number;
  restaurantMenuPrice: number; // crowd-reported walk-in menu price
  packagingFee: number;
  portionGrams: number;
  hasLightHalfPortion: boolean;
  proteinGrams: number;
  calories: number;
  oilHint: 'Low oil' | 'Medium oil' | 'Rich';
  oilType: string;
  sugarHint: 'No added sugar' | 'Low sugar' | 'Sweet';
  healthTier: HealthTier;
  digestionFriendly: boolean;
  ingredients: string[];
  dietary: DietaryLabel[];
  allergens: string[];
  isNightStudyFriendly: boolean;
  isBudgetHero: boolean;
  imageUrl: string;
  zoneRank?: number;
  reviews: VerifiedReview[];
}

export interface DormMicroRecipe {
  id: string;
  title: string;
  equipment: 'Kettle Only' | 'No-Stove Bowl' | 'Mess Upgrade';
  prepMinutes: number;
  costRupees: number;
  proteinGrams: number;
  steps: string[];
  whyItHelps: string;
}

export interface ProblemCategoryAudit {
  category: string;
  problemsCovered: string[];
  howSquadBiteSolvesIt: string;
  whereToTestInApp: string;
}

export interface WeeklyMealPlan {
  id: string;
  title: string;
  providerName: string;
  restaurantId: string;
  zoneIds: StudentZoneId[];
  mealsPerWeek: number;
  weeklyPrice: number;
  dailyOrderEquivalent: number;
  dietary: DietaryLabel[];
  segmentsServed: StudentSegmentId[];
  highlights: string[];
}

export interface SeedStudent {
  id: string;
  name: string;
  segment: StudentSegmentId;
  zoneId: StudentZoneId;
  verificationType: 'College Email' | 'Student ID' | 'Coaching ID';
  homeState: string;
  dietaryNeed: string;
}

export interface SquadMember {
  id: string;
  name: string;
  segment: StudentSegmentId;
  isHost: boolean;
  hasPaidShare: boolean;
  socialOptOut?: boolean;
}

export interface SquadCartItem {
  id: string;
  dishId: string;
  dishName: string;
  restaurantId: string;
  restaurantName: string;
  unitPrice: number;
  packagingFee: number;
  quantity: number;
  memberId: string;
  memberName: string;
  noCutlery: boolean;
  portionScale?: 'half' | 'standard';
}

export type SplitMode = 'per-item' | 'equal';

export interface SquadRoomState {
  code: string;
  title: string;
  zoneId: StudentZoneId;
  hostMemberId: string;
  locked: boolean;
  splitMode: SplitMode;
  poolJoined: boolean;
  zoneBatched: boolean;
  pickupMode: boolean;
  surgeShieldActive: boolean;
  openTableMode?: boolean;
  members: SquadMember[];
  items: SquadCartItem[];
  updatedAt: number;
  lastEventSummary: string;
}

export interface MemberSplitResult {
  memberId: string;
  memberName: string;
  foodSubtotal: number;
  feeShare: number;
  totalOwed: number;
  hasPaidShare: boolean;
  socialOptOut?: boolean;
}

export interface SettlementTransfer {
  fromMemberId: string;
  fromName: string;
  toMemberId: string;
  toName: string;
  amount: number;
}

export interface OrderRecord {
  id: string;
  roomCode: string | null;
  restaurantName: string;
  zoneId: StudentZoneId;
  addressLabel: string;
  bagTag: string;
  preparedAtLabel: string;
  substitutionPolicy: 'Auto-Refund if unavailable' | 'Ping via masked chat first';
  upiProtectionMode: 'Instant UPI Escrow (15s auto-release)' | 'Pay on Gate OTP';
  breakSlotLabel: string;
  totalAmount: number;
  feesSaved: number;
  plasticSavedGrams: number;
  studyModeEnabled: boolean;
  womenSafetyEnabled: boolean;
  handoffOtp: string;
  status: 'Preparing' | 'Rider Batched' | 'At Gate · Walk Down' | 'Delivered' | 'Refunded';
  etaMinutes: number;
  curfewNote: string;
  createdAt: string;
  refundStatus?: 'None' | 'Auto-Approved to UPI' | 'Human Review' | 'Food Safety Escalated';
  refundReason?: string;
  blockedRider?: boolean;
  safetyReported?: boolean;
}

export interface TruePriceInput {
  itemPrice: number;
  quantity: number;
  packagingFeePerItem: number;
  restaurantMenuPrice: number;
  proteinGrams: number;
  isPoolJoined: boolean;
  isZoneBatched: boolean;
  isPickupMode: boolean;
  poolMemberCount?: number;
  surgeShieldActive?: boolean;
  portionScale?: 'half' | 'standard';
}

export interface TruePriceBreakdown {
  foodSubtotal: number;
  packagingFee: number;
  platformFee: number;
  deliveryFee: number;
  rainOrSmallOrderFee: number;
  surgeFee: number;
  gst: number;
  totalWithFees: number;
  normalAppTotal: number;
  appBCompareTotal: number;
  savingsVsNormalApp: number;
  menuDelta: number; // positive means online price markup over walk-in menu
  proteinPer100Rupees: number;
}

export type LanguageCode = 'en' | 'hi' | 'te' | 'ta';

export interface SurveyCsvRow {
  segment: string;
  weeklyOrders: number;
  monthlySpend: number;
  topPain: string;
  willingnessScore: number; // 1-5
}

export interface SurveySummary {
  totalResponses: number;
  avgWeeklyOrders: number;
  avgMonthlySpend: number;
  avgWillingness: number;
  bySegment: Record<string, number>;
  topPains: Array<{ pain: string; count: number }>;
}
