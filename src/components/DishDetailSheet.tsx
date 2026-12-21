import { useState } from 'react';
import { AlertTriangle, Check, Leaf, ShieldAlert, ShieldCheck, Users, X } from 'lucide-react';
import { calculateTruePrice, evaluateImpulseCheck } from '../lib/pricing';
import type { Dish, Restaurant } from '../types/domain';

interface DishDetailSheetProps {
  dish: Dish | null;
  restaurant: Restaurant | null;
  lowDataMode: boolean;
  isPoolJoined: boolean;
  isZoneBatched: boolean;
  spentPct?: number;
  antiImpulseEnabled?: boolean;
  onClose: () => void;
  onAddPersonal: (
    dish: Dish,
    restaurant: Restaurant,
    qty: number,
    noCutlery: boolean,
    pickupMode: boolean,
    portionScale: 'half' | 'standard'
  ) => void;
  onAddSquad: (
    dish: Dish,
    restaurant: Restaurant,
    qty: number,
    noCutlery: boolean,
    portionScale: 'half' | 'standard'
  ) => void;
}

export function DishDetailSheet({
  dish,
  restaurant,
  lowDataMode,
  isPoolJoined,
  isZoneBatched,
  spentPct = 40,
  antiImpulseEnabled = true,
  onClose,
  onAddPersonal,
  onAddSquad,
}: DishDetailSheetProps) {
  const [quantity, setQuantity] = useState(1);
  const [noCutlery, setNoCutlery] = useState(true);
  const [pickupMode, setPickupMode] = useState(false);
  const [portionScale, setPortionScale] = useState<'standard' | 'half'>('standard');

  if (!dish || !restaurant) return null;

  const scaleFactor = portionScale === 'half' ? 0.6 : 1;
  const breakdown = calculateTruePrice({
    itemPrice: dish.basePrice,
    quantity,
    packagingFeePerItem: dish.packagingFee,
    restaurantMenuPrice: dish.restaurantMenuPrice,
    proteinGrams: dish.proteinGrams,
    isPoolJoined,
    isZoneBatched,
    isPickupMode: pickupMode && restaurant.supportsPickup,
    poolMemberCount: 4,
    surgeShieldActive: true,
    portionScale,
  });

  const impulse = evaluateImpulseCheck({
    hour24: new Date().getHours(),
    spentPct,
    healthTier: dish.healthTier,
    antiImpulseEnabled,
  });

  const healthLabel =
    dish.healthTier === 'balanced'
      ? 'Balanced Choice'
      : dish.healthTier === 'moderate'
        ? 'Moderate Fuel'
        : 'Occasional Treat';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-detail-title"
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-[#FBF7EE] dark:bg-[#15241B] text-[#162219] dark:text-[#FBF7EE] border border-[#5E3A22]/15 dark:border-white/15 shadow-2xl">
        {!lowDataMode && (
          <div className="relative h-48 sm:h-56 w-full bg-[#0E1812] overflow-hidden">
            <img
              src={dish.imageUrl}
              alt={dish.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dish details"
              className="absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-xl bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="absolute bottom-3 left-4 right-4 text-white">
              <div className="text-xs text-[#C9C2B2]">
                {restaurant.name} · {restaurant.kitchenType} · Hygiene {restaurant.hygieneGrade} · ETA {restaurant.etaWindowLabel}
              </div>
              <h2 id="dish-detail-title" className="text-xl font-bold mt-0.5">
                {dish.name}
              </h2>
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6 space-y-5">
          {lowDataMode && (
            <div className="flex items-start justify-between gap-4 border-b border-[#5E3A22]/10 dark:border-white/10 pb-3">
              <div>
                <div className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                  {restaurant.name} · {restaurant.kitchenType} · Hygiene {restaurant.hygieneGrade}
                </div>
                <h2 id="dish-detail-title" className="text-xl font-bold mt-0.5">
                  {dish.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dish details"
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#5E3A22]/15 dark:border-white/15 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {restaurant.parentKitchenName && (
            <div className="rounded-xl p-3 bg-[#1F5134]/15 border border-[#1F5134]/40 text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Kitchen Transparency Disclosure:</span>{' '}
                {restaurant.parentKitchenName}. Listed clearly so you never mistake a multi-brand hub for a solo kitchen.
              </div>
            </div>
          )}

          {impulse.shouldPause && (
            <div className="rounded-xl p-3 bg-[#1F5134]/15 border border-[#1F5134]/40 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Mindful Spend &amp; Digestion Pause:</span> {impulse.reason}
              </div>
            </div>
          )}

          {/* Portion Selector (prevents food waste & over-ordering) */}
          {dish.hasLightHalfPortion && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold">Portion Size (Prevent Food Waste &amp; Cut Spend):</span>
              <div className="flex items-center gap-1 p-1 rounded-xl bg-black/5 dark:bg-[#0E1812]">
                <button
                  type="button"
                  onClick={() => setPortionScale('standard')}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    portionScale === 'standard'
                      ? 'bg-[#1F5134] text-[#FBF7EE]'
                      : 'text-[#4E4738] dark:text-[#C9C2B2]'
                  }`}
                >
                  Full ({dish.portionGrams}g)
                </button>
                <button
                  type="button"
                  onClick={() => setPortionScale('half')}
                  className={`px-3 py-1.5 rounded-lg font-semibold ${
                    portionScale === 'half'
                      ? 'bg-[#7A4826] text-[#FBF7EE]'
                      : 'text-[#4E4738] dark:text-[#C9C2B2]'
                  }`}
                >
                  Light Half ({Math.round(dish.portionGrams * 0.6)}g · 0.6x)
                </button>
              </div>
            </div>
          )}

          {/* True Price Meter X-Ray */}
          <section className="rounded-xl p-4 bg-white/80 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold">True Price Meter (Locked Quote · Zero Vanishing Offers)</h3>
                <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                  No subscriptions needed · ₹0 MOV · Flat device pricing (same ₹ for every phone)
                </p>
              </div>
              <div className="text-right font-mono-num">
                <div className="text-2xl font-bold text-[#162219] dark:text-[#FBF7EE]">
                  ₹{breakdown.totalWithFees}
                </div>
                <div className="text-xs font-semibold text-[#7A4826] dark:text-[#E3A857]">
                  Save ₹{breakdown.savingsVsNormalApp}
                </div>
              </div>
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1.5 text-xs pt-2 border-t border-[#5E3A22]/10 dark:border-white/10 font-mono-num">
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">Dish ({quantity}x)</dt>
                <dd>₹{breakdown.foodSubtotal}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">Packaging</dt>
                <dd>₹{breakdown.packagingFee}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">Platform</dt>
                <dd>₹{breakdown.platformFee}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">Delivery</dt>
                <dd className={breakdown.deliveryFee === 0 ? 'text-[#7A4826] dark:text-[#E3A857] font-semibold' : ''}>
                  ₹{breakdown.deliveryFee}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">Rain/Small Order</dt>
                <dd className="text-[#7A4826] dark:text-[#E3A857]">₹{breakdown.rainOrSmallOrderFee}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">Exam/Night Surge</dt>
                <dd className="text-[#7A4826] dark:text-[#E3A857]">₹{breakdown.surgeFee}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">GST (5%)</dt>
                <dd>₹{breakdown.gst}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4E4738] dark:text-[#C9C2B2]">Forced Tip</dt>
                <dd>₹0</dd>
              </div>
            </dl>

            {/* Cross-App & Walk-in Price Compare */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#5E3A22]/10 dark:border-white/10 text-[11px]">
              <div className="rounded-lg p-2 bg-black/5 dark:bg-white/5">
                <div className="text-[#4E4738] dark:text-[#C9C2B2]">Walk-In / Canteen</div>
                <div className="font-mono-num font-bold">₹{Math.round(dish.restaurantMenuPrice * scaleFactor * quantity)}</div>
              </div>
              <div className="rounded-lg p-2 bg-[#7A4826]/15 border border-[#7A4826]/30">
                <div className="text-[#7A4826] dark:text-[#E3A857] font-semibold">SquadBite True Total</div>
                <div className="font-mono-num font-bold">₹{breakdown.totalWithFees}</div>
              </div>
              <div className="rounded-lg p-2 bg-black/5 dark:bg-white/5">
                <div className="text-[#4E4738] dark:text-[#C9C2B2]">App A (w/ Fees)</div>
                <div className="font-mono-num font-bold text-[#1F5134] dark:text-[#6AC982]">₹{breakdown.normalAppTotal}</div>
              </div>
              <div className="rounded-lg p-2 bg-black/5 dark:bg-white/5">
                <div className="text-[#4E4738] dark:text-[#C9C2B2]">App B (Rain/Small)</div>
                <div className="font-mono-num font-bold text-[#1F5134] dark:text-[#6AC982]">₹{breakdown.appBCompareTotal}</div>
              </div>
            </div>

            <div className="text-xs pt-2 border-t border-[#5E3A22]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[#4E4738] dark:text-[#C9C2B2]">
              <span>Online menu markup vs walk-in: +₹{breakdown.menuDelta} (Zero inflated fake discounts)</span>
              {restaurant.supportsPickup && (
                <button
                  type="button"
                  onClick={() => setPickupMode((p) => !p)}
                  className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    pickupMode
                      ? 'bg-[#7A4826] text-[#FBF7EE]'
                      : 'bg-black/5 dark:bg-white/10 text-[#162219] dark:text-[#FBF7EE]'
                  }`}
                >
                  {pickupMode
                    ? `Pickup Selected (${restaurant.pickupPointName}) · ₹0 Delivery`
                    : `Switch to Pickup (${restaurant.pickupPointName}) · Save Delivery`}
                </button>
              )}
            </div>
          </section>

          {/* Nutrition, Ingredients & Kitchen Hygiene Audit */}
          <section className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl p-3 bg-white/60 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10">
                <div className="text-[#4E4738] dark:text-[#C9C2B2]">Health &amp; Calories</div>
                <div className="font-semibold mt-0.5 text-[#7A4826] dark:text-[#E3A857]">
                  {healthLabel} · {Math.round(dish.calories * scaleFactor)} kcal
                </div>
              </div>
              <div className="rounded-xl p-3 bg-white/60 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10">
                <div className="text-[#4E4738] dark:text-[#C9C2B2]">Protein / 100₹</div>
                <div className="font-semibold font-mono-num mt-0.5">
                  {Math.round(dish.proteinGrams * scaleFactor)}g ({breakdown.proteinPer100Rupees}g/₹100)
                </div>
              </div>
              <div className="rounded-xl p-3 bg-white/60 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10">
                <div className="text-[#4E4738] dark:text-[#C9C2B2]">Oil &amp; Sugar</div>
                <div className="font-semibold mt-0.5">
                  {dish.oilHint} · {dish.sugarHint}
                </div>
              </div>
              <div className="rounded-xl p-3 bg-white/60 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10">
                <div className="text-[#4E4738] dark:text-[#C9C2B2]">Allergens</div>
                <div className="font-semibold mt-0.5">
                  {dish.allergens.length > 0 ? dish.allergens.join(', ') : 'None declared'}
                </div>
              </div>
            </div>

            <div className="rounded-xl p-3.5 bg-white/60 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10 text-xs space-y-1">
              <div>
                <span className="font-semibold">Declared Ingredients:</span> {dish.ingredients.join(', ')}
              </div>
              <div>
                <span className="font-semibold">Cooking Fat:</span> {dish.oilType}
              </div>
              <div className="text-[#7A4826] dark:text-[#E3A857] font-medium">
                Hygiene Audit: Inspected {restaurant.lastInspectedDaysAgo} days ago (Grade {restaurant.hygieneGrade}) ·{' '}
                {restaurant.separateVegJainLine
                  ? 'Verified separate Veg / Jain prep utensils'
                  : 'Labeled Veg/Non-Veg zones'}
              </div>
            </div>
          </section>

          {/* Sustainability Toggle & Quantity */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2.5 text-sm cursor-pointer min-h-[44px]">
              <input
                type="checkbox"
                checked={noCutlery}
                onChange={(e) => setNoCutlery(e.target.checked)}
                className="w-4 h-4 accent-[#7A4826]"
              />
              <Leaf className="w-4 h-4 text-[#7A4826] dark:text-[#E3A857]" />
              <span>Skip plastic cutlery (saves ~22g plastic + 15 XP)</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#5E3A22]/15 dark:border-white/15 font-bold"
              >
                -
              </button>
              <span className="w-8 text-center font-mono-num font-semibold">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="min-h-[44px] min-w-[44px] rounded-xl border border-[#5E3A22]/15 dark:border-white/15 font-bold"
              >
                +
              </button>
            </div>
          </div>

          {/* Verified Order-Linked Reviews */}
          <section className="space-y-2 pt-2 border-t border-[#5E3A22]/10 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#7A4826] dark:text-[#E3A857]">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Order-Linked Reviews Only (Real Portion Photos · Blind Fairness Rating)</span>
            </div>
            {dish.reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl p-3 bg-white/60 dark:bg-[#0E1812] text-xs space-y-1 border border-[#5E3A22]/10 dark:border-white/10"
              >
                <div className="flex items-center justify-between text-[#4E4738] dark:text-[#C9C2B2]">
                  <span>
                    {rev.studentName} · {rev.segment} · Order {rev.orderId}
                  </span>
                  <span className="font-mono-num font-semibold text-[#162219] dark:text-[#FBF7EE]">
                    {rev.rating}/5 ★
                  </span>
                </div>
                <p>{rev.comment}</p>
                <p className="text-[11px] text-[#7A4826] dark:text-[#E3A857]">{rev.photoHint}</p>
              </div>
            ))}
          </section>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => onAddPersonal(dish, restaurant, quantity, noCutlery, pickupMode, portionScale)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/20 font-semibold text-sm inline-flex items-center justify-center gap-2 hover:border-[#1F5134]"
            >
              <Check className="w-4 h-4" />
              Add to Solo Bag (₹{breakdown.totalWithFees})
            </button>
            <button
              type="button"
              onClick={() => onAddSquad(dish, restaurant, quantity, noCutlery, portionScale)}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#1F5134] text-[#FBF7EE] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:brightness-105"
            >
              <Users className="w-4 h-4" />
              Add to Live Squad Room (₹{breakdown.foodSubtotal})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
