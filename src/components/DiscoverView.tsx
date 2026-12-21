import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Clock,
  Filter,
  Flame,
  MapPin,
  Moon,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  Utensils,
  Zap,
} from 'lucide-react';
import {
  DISHES,
  IMG_BOWL,
  IMG_HERO,
  IMG_LIVE_BIRYANI,
  IMG_LIVE_HEARTH,
  IMG_MODERN_SPREAD,
  IMG_MOMO,
  IMG_THALI,
  IMG_TIFFIN,
  RESTAURANTS,
  STUDENT_SEGMENTS,
  STUDENT_ZONES,
  WEEKLY_MEAL_PLANS,
} from '../data/seed';
import { calculateTruePrice } from '../lib/pricing';
import type {
  DietaryLabel,
  Dish,
  LanguageCode,
  Restaurant,
  StudentSegmentId,
  StudentZoneId,
} from '../types/domain';
import { UI_COPY } from '../data/translations';

type DiscoverMode = 'all' | 'budget' | 'night' | 'tiffin' | 'new-in-town' | 'pickup';

interface DiscoverViewProps {
  studentName: string;
  segment: StudentSegmentId;
  zoneId: StudentZoneId;
  lowDataMode: boolean;
  language: LanguageCode;
  lastOrderName?: string | null;
  onSelectSegment: (seg: StudentSegmentId) => void;
  onSelectZone: (zone: StudentZoneId) => void;
  onOpenDish: (dish: Dish, restaurant: Restaurant) => void;
  onQuickAddSquad: (dish: Dish, restaurant: Restaurant, cookingNote?: string) => void;
  onQuickAddPantryItem: (title: string, price: number) => void;
  onSubscribePlan: (planTitle: string, weeklyPrice: number) => void;
  onOpenDemo: () => void;
}

const LOGGED_IN_CRAVINGS = [
  { id: 'dosa', label: 'Dosa & Idli', query: 'dosa', img: IMG_TIFFIN },
  { id: 'thali', label: 'Homestead Thali', query: 'thali', img: IMG_MODERN_SPREAD },
  { id: 'biryani', label: 'Biryani & Bowls', query: 'biryani', img: IMG_LIVE_BIRYANI },
  { id: 'khichdi', label: 'Night Khichdi', query: 'khichdi', img: IMG_LIVE_HEARTH },
  { id: 'protein', label: 'High-Protein Eggs', query: 'egg', img: IMG_BOWL },
  { id: 'jain', label: 'Jain Pure Veg', query: 'jain', img: IMG_THALI },
] as const;

const DORM_PANTRY_ITEMS = [
  { id: 'p_eggs', title: 'Boiled Eggs / Sprouts Pack', price: 18, note: '14g protein · Zero delivery fee' },
  { id: 'p_curd', title: 'Clay-Set Curd Cup (200g)', price: 14, note: 'Cooling probiotic side' },
  { id: 'p_khichdi', title: '5-Min Kettle Khichdi Mix', price: 28, note: 'Just add boiling water' },
  { id: 'p_chai', title: 'Ginger Cardamom Chai (2x)', price: 22, note: 'Low-sugar evening booster' },
] as const;

const PREP_NOTE_OPTIONS = [
  'Less Oil & Ghee',
  'Extra Coconut Chutney',
  'No Onion / Garlic Prep',
  'Hold Calmly at Gate',
] as const;

export function DiscoverView({
  studentName,
  segment,
  zoneId,
  lowDataMode,
  language,
  lastOrderName,
  onSelectSegment,
  onSelectZone,
  onOpenDish,
  onQuickAddSquad,
  onQuickAddPantryItem,
  onSubscribePlan,
  onOpenDemo,
}: DiscoverViewProps) {
  const [mode, setMode] = useState<DiscoverMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<DietaryLabel | 'all'>('all');
  const [ownKitchenOnly, setOwnKitchenOnly] = useState(false);
  const [digestionLightOnly, setDigestionLightOnly] = useState(false);
  const [hideAdsAndClones, setHideAdsAndClones] = useState(true);
  const [studyFocus3Mode, setStudyFocus3Mode] = useState(false);
  const [homeStateFilter, setHomeStateFilter] = useState<string>('all');
  const [mealGapActive, setMealGapActive] = useState(false);
  const [sortByProteinPerRupee, setSortByProteinPerRupee] = useState(false);
  const [selectedPrepNote, setSelectedPrepNote] = useState<string>('Less Oil & Ghee');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const copy = UI_COPY[language];
  const activeSegment = STUDENT_SEGMENTS.find((s) => s.id === segment) ?? STUDENT_SEGMENTS[0];
  const activeZone = STUDENT_ZONES.find((z) => z.id === zoneId) ?? STUDENT_ZONES[0];

  const restaurantMap = useMemo(() => {
    const map = new Map<string, Restaurant>();
    for (const r of RESTAURANTS) map.set(r.id, r);
    return map;
  }, []);

  const homeStates = useMemo(
    () => Array.from(new Set(RESTAURANTS.map((r) => r.homeStateCuisine))),
    []
  );

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = DISHES.filter((dish) => {
      const rest = restaurantMap.get(dish.restaurantId);
      if (!rest) return false;
      if (!rest.zoneIds.includes(zoneId)) return false;

      if (hideAdsAndClones && (rest.isSponsored || rest.kitchenType === 'Multi-Brand Kitchen')) {
        return false;
      }
      if (ownKitchenOnly && rest.kitchenType !== 'Own Kitchen' && rest.kitchenType !== 'Home Tiffin') {
        return false;
      }
      if (digestionLightOnly && !dish.digestionFriendly) return false;
      if (dietFilter !== 'all' && !dish.dietary.includes(dietFilter)) return false;
      if (homeStateFilter !== 'all' && rest.homeStateCuisine !== homeStateFilter) return false;

      if (mode === 'budget' && dish.basePrice > 105) return false;
      if (mode === 'night' && (!dish.isNightStudyFriendly || !rest.isOpenLateNight)) return false;
      if (mode === 'tiffin' && rest.kitchenType !== 'Home Tiffin') return false;
      if (mode === 'pickup' && !rest.supportsPickup) return false;
      if (mealGapActive && dish.basePrice > 110) return false;

      if (q) {
        const hay = `${dish.name} ${rest.name} ${rest.homeStateCuisine} ${dish.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted =
      sortByProteinPerRupee || mode === 'budget'
        ? [...list].sort((a, b) => b.proteinGrams / b.basePrice - a.proteinGrams / a.basePrice)
        : list;

    return studyFocus3Mode ? sorted.slice(0, 3) : sorted;
  }, [
    zoneId,
    hideAdsAndClones,
    ownKitchenOnly,
    digestionLightOnly,
    dietFilter,
    homeStateFilter,
    mode,
    mealGapActive,
    searchQuery,
    sortByProteinPerRupee,
    studyFocus3Mode,
    restaurantMap,
  ]);

  const zoneFavourites = useMemo(
    () =>
      DISHES.filter((d) => {
        const r = restaurantMap.get(d.restaurantId);
        return r && r.zoneIds.includes(zoneId) && d.zoneRank !== undefined;
      }).slice(0, 4),
    [zoneId, restaurantMap]
  );

  const zonePlans = useMemo(
    () => WEEKLY_MEAL_PLANS.filter((p) => p.zoneIds.includes(zoneId)),
    [zoneId]
  );

  return (
    <div className="space-y-8">
      {/* Hero Split — Domain-authentic editorial anchor */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-2xl p-6 sm:p-8 bg-white/80 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#7A4826] dark:text-[#E3A857]">
              {activeSegment.id} · {activeSegment.shortName} · {activeZone.name}
            </div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold tracking-tight text-[#1A241C] dark:text-[#FBF6EC]">
              Real kitchens. Zero hidden surge. Built for everyone.
            </h1>
            <p className="text-sm sm:text-base text-[#4E4738] dark:text-[#C9C2B2] max-w-2xl">
              {copy.tagline} Serving households, working professionals, and students—currently viewing for{' '}
              <strong className="text-[#162219] dark:text-[#FBF7EE]">
                {studentName} · {activeSegment.shortName} ({activeZone.areaType})
              </strong>.
            </p>
          </div>

          {/* Segment Switcher (demonstrates S1-S8 dynamically) */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-[#4E4738] dark:text-[#C9C2B2]">
              Switch Student Segment (S1–S8)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {STUDENT_SEGMENTS.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => onSelectSegment(seg.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                    segment === seg.id
                      ? 'bg-[#1F5134] text-[#FBF7EE] font-semibold'
                      : 'bg-black/5 dark:bg-[#0E1812] text-[#4E4738] dark:text-[#C9C2B2] hover:text-[#162219] dark:hover:text-[#FBF7EE]'
                  }`}
                >
                  {seg.id} {seg.shortName}
                </button>
              ))}
            </div>
            <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2] pt-1">
              Top fix for {activeSegment.id}: <span className="text-[#7A4826] dark:text-[#E3A857] font-medium">{activeSegment.keyFeature}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#5E3A22]/10 dark:border-white/10">
            <div className="flex items-center gap-2 flex-1 min-w-[220px]">
              <MapPin className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982] shrink-0" />
              <label htmlFor="zone-select" className="sr-only">
                Active Student Zone
              </label>
              <select
                id="zone-select"
                value={zoneId}
                onChange={(e) => onSelectZone(e.target.value as StudentZoneId)}
                className="w-full min-h-[44px] rounded-xl px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#0E1812] border border-[#5E3A22]/15 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5134]"
              >
                {STUDENT_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} · {z.areaType}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenDemo}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1F5134] text-[#FBF7EE] font-semibold text-xs sm:text-sm whitespace-nowrap hover:brightness-105"
            >
              {copy.demoButton}
            </button>
          </div>
        </div>

        {/* Hero Visual + Exam Surge Shield */}
        <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 flex flex-col justify-between">
          {!lowDataMode && !failedImages['hero'] ? (
            <div className="relative flex-1 min-h-[220px]">
              <img
                src={IMG_HERO}
                alt="Students sharing late-night bowls and chai while studying together"
                referrerPolicy="no-referrer"
                onError={() => setFailedImages((p) => ({ ...p, hero: true }))}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0E1812] via-[#0E1812]/30 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-[#FBF7EE]">
                <div className="text-xs text-[#E3A857] font-medium">
                  Handoff Point · {activeZone.handoffSpot}
                </div>
                <div className="text-sm font-semibold mt-0.5">
                  {activeZone.curfewHour24 !== null
                    ? `Gate curfew ${activeZone.curfewHour24}:00 · Zone Batching & Curfew ETA active`
                    : 'No curfew · ₹0 Library & Coaching Shelf Pickup ready'}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 flex-1 flex flex-col justify-center gap-2 text-[#FBF7EE]">
              <div className="text-xs font-semibold text-[#E3A857]">Low-Data Mode · Zero Image Overhead</div>
              <div className="text-lg font-bold">{activeZone.name}</div>
              <div className="text-xs text-[#C9C2B2]">Landmark: {activeZone.landmark}</div>
            </div>
          )}

          {/* Exam/Festival Surge Shield + Meal Gap Rescue Strip */}
          <div className="p-4 bg-[#0E1812] text-[#FBF7EE] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="font-semibold text-[#E3A857] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Exam Season Surge Shield Active (₹0 Surge)
              </div>
              <div className="text-[#C9C2B2]">
                {copy.darkPatternBadge}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMealGapActive((m) => !m)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl font-semibold transition-colors whitespace-nowrap ${
                mealGapActive
                  ? 'bg-[#1F5134] text-[#FBF7EE]'
                  : 'bg-white/10 text-[#FBF7EE] hover:bg-white/15'
              }`}
            >
              {mealGapActive ? 'Meal Gap Rescue ON' : copy.mealGapTitle}
            </button>
          </div>
        </div>
      </section>

      {/* Swiggy-Style Visual Cravings + 1-Tap Reorder + 10-Min Dorm Pantry */}
      <section className="space-y-4">
        <div className="rounded-2xl p-4 bg-[#F3ECDD] dark:bg-[#15241B] border border-[#5E3A22]/15 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <RotateCcw className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982] shrink-0" />
            <div>
              <div className="text-xs font-bold text-[#162219] dark:text-[#FBF7EE]">
                1-Tap Reorder Your Recent Homestead Meal
              </div>
              <div className="text-[11px] text-[#4E4738] dark:text-[#C9C2B2]">
                {lastOrderName || 'Home-Style Paneer & Dal Thali · Annapurna Maa Home Tiffin (₹89)'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const firstDish = DISHES[0];
              const firstRest = restaurantMap.get(firstDish.restaurantId)!;
              onQuickAddSquad(firstDish, firstRest, selectedPrepNote);
            }}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-bold whitespace-nowrap hover:brightness-110"
          >
            Reorder to Squad
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold">What&apos;s on your mind?</h2>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-semibold text-[#7A4826] dark:text-[#E3A857] hover:underline"
              >
                Clear Craving Filter
              </button>
            )}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {LOGGED_IN_CRAVINGS.map((c) => {
              const active = searchQuery.toLowerCase() === c.query;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSearchQuery(active ? '' : c.query)}
                  className={`rounded-xl p-2 border text-left transition-all ${
                    active
                      ? 'bg-[#1F5134] text-[#FBF7EE] border-[#6AC982]'
                      : 'bg-white/80 dark:bg-[#15241B] border-[#5E3A22]/15 dark:border-white/10 hover:border-[#1F5134]'
                  }`}
                >
                  {!lowDataMode && (
                    <img
                      src={c.img}
                      alt={c.label}
                      referrerPolicy="no-referrer"
                      className="w-full h-14 object-cover rounded-lg mb-1.5"
                    />
                  )}
                  <div className="text-xs font-bold truncate">{c.label}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl p-4 bg-white/80 dark:bg-[#15241B] border border-[#5E3A22]/15 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-[#7A4826] dark:text-[#E3A857] inline-flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              10-Min Pantry & Study Add-Ons (₹14–₹28 · Pairs with Any Order)
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-[#4E4738] dark:text-[#C9C2B2] font-semibold">Chef Note:</span>
              {PREP_NOTE_OPTIONS.map((note) => (
                <button
                  key={note}
                  type="button"
                  onClick={() => setSelectedPrepNote(note)}
                  className={`px-2 py-1 rounded-lg font-medium transition-colors ${
                    selectedPrepNote === note
                      ? 'bg-[#7A4826] text-[#FBF7EE] font-semibold'
                      : 'bg-[#F3ECDD] dark:bg-[#0E1812] text-[#4E4738] dark:text-[#C9C2B2]'
                  }`}
                >
                  {note}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {DORM_PANTRY_ITEMS.map((item) => (
              <div
                key={item.id}
                className="rounded-xl p-3 bg-[#FBF7EE] dark:bg-[#0E1812] border border-[#5E3A22]/15 dark:border-white/10 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{item.title}</div>
                  <div className="text-[10px] text-[#4E4738] dark:text-[#C9C2B2]">{item.note}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickAddPantryItem(item.title, item.price)}
                  className="shrink-0 min-h-[32px] px-2.5 py-1 rounded-lg bg-[#1F5134] text-[#FBF7EE] text-[11px] font-bold font-mono-num whitespace-nowrap hover:brightness-110"
                >
                  + ₹{item.price}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mode & Dietary Filters */}
      <section className="space-y-3" aria-label="Discovery modes and dietary filters">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'All Zone Kitchens', icon: Utensils },
              { id: 'budget', label: 'Budget Mode (≤₹105 & Protein/₹)', icon: Tag },
              { id: 'night', label: 'Night-Study & Late Hours', icon: Moon },
              { id: 'tiffin', label: 'Home-Style Tiffins', icon: Flame },
              { id: 'new-in-town', label: 'New-in-Town Finder', icon: Sparkles },
              { id: 'pickup', label: 'Library / Coaching Pickup (₹0 Fee)', icon: Clock },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  mode === item.id
                    ? 'bg-[#1F5134] text-[#FBF7EE]'
                    : 'bg-white/80 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10 hover:border-[#1F5134]/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4E4738] dark:text-[#C9C2B2]" />
            <label htmlFor="dish-search" className="sr-only">
              Search dishes, cuisines, or home kitchens
            </label>
            <input
              id="dish-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search thali, Jain, khichdi, Andhra, momos..."
              className="w-full min-h-[44px] rounded-xl pl-10 pr-4 py-2 text-sm bg-white dark:bg-[#15241B] border border-[#5E3A22]/15 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5134]"
            />
          </div>

          <div className="md:col-span-7 flex flex-wrap items-center gap-2">
            <Filter className="w-4 h-4 text-[#4E4738] dark:text-[#C9C2B2] shrink-0" />
            {(
              [
                { id: 'all', label: 'Any Diet' },
                { id: 'veg', label: 'Pure Veg' },
                { id: 'jain', label: 'Jain' },
                { id: 'no-onion-garlic', label: 'No Onion/Garlic' },
                { id: 'halal', label: 'Halal' },
                { id: 'high-protein', label: 'High Protein' },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDietFilter(d.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  dietFilter === d.id
                    ? 'bg-[#7A4826] text-[#FBF7EE] font-semibold'
                    : 'bg-white/70 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10'
                }`}
              >
                {d.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setOwnKitchenOnly((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                ownKitchenOnly
                  ? 'bg-[#7A4826] text-[#FBF7EE] font-semibold'
                  : 'bg-white/70 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10'
              }`}
            >
              Own / Home Kitchen Only
            </button>

            <button
              type="button"
              onClick={() => setDigestionLightOnly((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                digestionLightOnly
                  ? 'bg-[#7A4826] text-[#FBF7EE] font-semibold'
                  : 'bg-white/70 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10'
              }`}
            >
              Acidity / Digestion-Light
            </button>

            <button
              type="button"
              onClick={() => setHideAdsAndClones((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                hideAdsAndClones
                  ? 'bg-[#7A4826] text-[#FBF7EE] font-semibold'
                  : 'bg-white/70 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10'
              }`}
            >
              {hideAdsAndClones ? 'Ads & Clones Hidden' : 'Show Ads & Multi-Brand'}
            </button>

            <button
              type="button"
              onClick={() => setStudyFocus3Mode((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                studyFocus3Mode
                  ? 'bg-[#1F5134] text-[#FBF7EE] font-semibold'
                  : 'bg-white/70 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10'
              }`}
            >
              {studyFocus3Mode ? 'Study Focus: Top 3 Only' : 'Study Focus (3 Picks · No Scroll)'}
            </button>

            <button
              type="button"
              onClick={() => setSortByProteinPerRupee((v) => !v)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                sortByProteinPerRupee
                  ? 'bg-[#1F5134] text-[#FBF7EE] font-semibold'
                  : 'bg-white/70 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10'
              }`}
            >
              Sort: Protein/₹
            </button>
          </div>
        </div>

        {(mode === 'new-in-town' || homeStateFilter !== 'all') && (
          <div className="rounded-xl p-3.5 bg-white/75 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold">New-in-Town Home-State Finder (S5):</span>
            <button
              type="button"
              onClick={() => setHomeStateFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs ${
                homeStateFilter === 'all' ? 'bg-[#1F5134] text-[#FBF7EE] font-semibold' : 'bg-black/5 dark:bg-[#0E1812]'
              }`}
            >
              All Regions
            </button>
            {homeStates.map((hs) => (
              <button
                key={hs}
                type="button"
                onClick={() => setHomeStateFilter(hs)}
                className={`px-2.5 py-1 rounded-lg text-xs ${
                  homeStateFilter === hs ? 'bg-[#1F5134] text-[#FBF7EE] font-semibold' : 'bg-black/5 dark:bg-[#0E1812]'
                }`}
              >
                {hs}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Neighbourhood Favourites in Active Zone */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg sm:text-xl font-bold">
            Neighbourhood Favourites · {activeZone.areaType}
          </h2>
          <span className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
            Ranked by verified orders (never paid placement)
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {zoneFavourites.map((dish, idx) => {
            const rest = restaurantMap.get(dish.restaurantId)!;
            const tp = calculateTruePrice({
              itemPrice: dish.basePrice,
              quantity: 1,
              packagingFeePerItem: dish.packagingFee,
              restaurantMenuPrice: dish.restaurantMenuPrice,
              proteinGrams: dish.proteinGrams,
              isPoolJoined: true,
              isZoneBatched: true,
              isPickupMode: rest.supportsPickup,
              poolMemberCount: 3,
              surgeShieldActive: true,
            });
            return (
              <div
                key={`fav_${dish.id}`}
                className="rounded-2xl p-4 bg-white/80 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                    #{idx + 1} in Zone · {rest.kitchenType}
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenDish(dish, rest)}
                    className="text-left font-bold text-sm mt-1 hover:text-[#1F5134] dark:text-[#6AC982] transition-colors"
                  >
                    {dish.name}
                  </button>
                  <div className="text-xs text-[#4E4738] dark:text-[#C9C2B2] mt-0.5">
                    {rest.name} · {dish.proteinGrams}g protein
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#5E3A22]/10 dark:border-white/10">
                  <div className="font-mono-num">
                    <span className="text-base font-bold">₹{tp.totalWithFees}</span>{' '}
                    <span className="text-[11px] text-[#7A4826] dark:text-[#E3A857]">True Total</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickAddSquad(dish, rest, selectedPrepNote)}
                    className="min-h-[38px] px-3 py-1 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-semibold"
                  >
                    + Squad
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Dish Grid (showing upfront True Price Meter on every item) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-bold">
            Meals in {activeZone.name} ({filteredDishes.length})
          </h2>
          <span className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
            {copy.truePriceLabel}: includes packaging, ₹3 platform fee, batched delivery &amp; GST
          </span>
        </div>

        {filteredDishes.length === 0 ? (
          <div className="rounded-2xl p-8 text-center bg-white/70 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-2">
            <AlertCircle className="w-6 h-6 mx-auto text-[#1F5134] dark:text-[#6AC982]" />
            <p className="font-semibold">No dishes match those exact filters in this zone.</p>
            <button
              type="button"
              onClick={() => {
                setMode('all');
                setDietFilter('all');
                setOwnKitchenOnly(false);
                setDigestionLightOnly(false);
                setStudyFocus3Mode(false);
                setHomeStateFilter('all');
                setMealGapActive(false);
                setSearchQuery('');
              }}
              className="min-h-[40px] px-4 py-1.5 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDishes.slice(0, 24).map((dish) => {
              const rest = restaurantMap.get(dish.restaurantId)!;
              const tp = calculateTruePrice({
                itemPrice: dish.basePrice,
                quantity: 1,
                packagingFeePerItem: dish.packagingFee,
                restaurantMenuPrice: dish.restaurantMenuPrice,
                proteinGrams: dish.proteinGrams,
                isPoolJoined: false,
                isZoneBatched: true,
                isPickupMode: false,
                surgeShieldActive: true,
              });

              const healthText =
                dish.healthTier === 'balanced'
                  ? 'Balanced'
                  : dish.healthTier === 'moderate'
                    ? 'Moderate'
                    : 'Occasional';

              return (
                <article
                  key={dish.id}
                  className="rounded-2xl overflow-hidden bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div>
                    {!lowDataMode && !failedImages[dish.id] && (
                      <div className="relative h-44 bg-[#0E1812] overflow-hidden">
                        <img
                          src={dish.imageUrl}
                          alt={dish.name}
                          referrerPolicy="no-referrer"
                          onError={() => setFailedImages((p) => ({ ...p, [dish.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                        <div
                          className="h-1 w-full absolute bottom-0 left-0"
                          style={{ backgroundColor: rest.brandAccent || '#1F5C38' }}
                        />
                        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-white">
                          <span className="font-semibold">
                            {rest.signatureStyle || rest.kitchenType} · Hygiene {rest.hygieneGrade}
                          </span>
                          <span className="font-mono-num">{rest.etaWindowLabel}</span>
                        </div>
                      </div>
                    )}

                    <div className="p-4 space-y-2">
                      <div className="text-xs text-[#4E4738] dark:text-[#C9C2B2] flex items-center justify-between gap-2">
                        <span className="truncate">
                          {rest.name} {rest.isSponsored ? '· Ad (Labelled)' : ''}
                        </span>
                        <span
                          className={
                            dish.healthTier === 'balanced'
                              ? 'text-[#7A4826] dark:text-[#E3A857] font-semibold shrink-0'
                              : dish.healthTier === 'occasional'
                                ? 'text-[#1F5134] dark:text-[#6AC982] font-semibold shrink-0'
                                : 'font-semibold shrink-0'
                          }
                        >
                          {healthText}
                        </span>
                      </div>

                      <h3 className="text-base font-bold leading-snug">{dish.name}</h3>

                      <div className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                        {dish.portionGrams}g portion · {dish.proteinGrams}g protein · {dish.calories} kcal · ₹0 MOV
                        {rest.nightRelayRiderPool ? ' · Night Relay Guaranteed' : ''}
                        {rest.supportsPickup ? ' · Pickup ₹0' : ''}
                      </div>

                      {rest.parentKitchenName && (
                        <div className="text-[11px] text-[#1F5134] dark:text-[#6AC982]">
                          Disclosed: {rest.parentKitchenName}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-[#5E3A22]/10 dark:border-white/10 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono-num text-base font-bold">
                        ₹{tp.totalWithFees}{' '}
                        <span className="text-xs font-normal text-[#4E4738] dark:text-[#C9C2B2]">
                          (Base ₹{dish.basePrice})
                        </span>
                      </div>
                      <div className="text-[11px] text-[#7A4826] dark:text-[#E3A857]">
                        Saves ₹{tp.savingsVsNormalApp} vs standard apps
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDish(dish, rest)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold hover:bg-black/10 dark:hover:bg-white/10"
                      >
                        True Price
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickAddSquad(dish, rest, selectedPrepNote)}
                        aria-label={`Add ${dish.name} to Squad Room`}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-semibold hover:brightness-105"
                      >
                        + Squad
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Weekly Meal Plans & Home-Style Tiffins (A1 & A2) */}
      <section className="space-y-4 pt-2 border-t border-[#5E3A22]/10 dark:border-white/10">
        <div>
          <h2 className="text-lg sm:text-xl font-bold">
            Weekly Meal Plans &amp; Home-Style Tiffins (S2, S4, S6, S7)
          </h2>
          <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
            Lock predictable weekly meals from verified home kitchens and cut monthly food spend by 30%+.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {zonePlans.map((plan) => {
            const monthlySavings = (plan.dailyOrderEquivalent - plan.weeklyPrice) * 4;
            return (
              <div
                key={plan.id}
                className="rounded-2xl p-5 bg-white/80 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="text-xs text-[#7A4826] dark:text-[#E3A857] font-medium">
                    {plan.providerName} · Serves {plan.segmentsServed.join(', ')}
                  </div>
                  <h3 className="text-base font-bold">{plan.title}</h3>
                  <ul className="text-xs text-[#4E4738] dark:text-[#C9C2B2] space-y-1">
                    {plan.highlights.map((h) => (
                      <li key={h}>· {h}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#5E3A22]/10 dark:border-white/10 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-mono-num text-lg font-bold">₹{plan.weeklyPrice}/wk</div>
                    <div className="text-[11px] text-[#7A4826] dark:text-[#E3A857] font-semibold">
                      Saves ~₹{monthlySavings}/month vs daily orders
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSubscribePlan(plan.title, plan.weeklyPrice)}
                    className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#7A4826] text-[#FBF7EE] text-xs font-bold whitespace-nowrap hover:brightness-105"
                  >
                    Start Plan
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
