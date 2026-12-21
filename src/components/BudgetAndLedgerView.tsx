import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, CheckCircle2, EyeOff, Flame, Leaf, ShieldCheck, Wallet } from 'lucide-react';
import { DORM_MICRO_RECIPES } from '../data/seed';
import { calculateSettlementTransfers, calculateSquadSplit, calculateTruePrice } from '../lib/pricing';
import type { SquadRoomState } from '../types/domain';

interface BudgetAndLedgerViewProps {
  monthlyBudget: number;
  monthlySpent: number;
  totalFeesSaved: number;
  plasticSavedGrams: number;
  xpPoints: number;
  room: SquadRoomState | null;
  onUpdateBudget: (newBudget: number) => void;
  onSettleTransfer: (memberId: string) => void;
}

export function BudgetAndLedgerView({
  monthlyBudget,
  monthlySpent,
  totalFeesSaved,
  plasticSavedGrams,
  xpPoints,
  room,
  onUpdateBudget,
  onSettleTransfer,
}: BudgetAndLedgerViewProps) {
  const [guardianCap, setGuardianCap] = useState(2000);
  const [guardianCanSeeBalanceOnly, setGuardianCanSeeBalanceOnly] = useState(true);
  const [settledToast, setSettledToast] = useState<string | null>(null);

  const remaining = Math.max(0, monthlyBudget - monthlySpent);
  const spentPct = Math.min(100, Math.round((monthlySpent / Math.max(1, monthlyBudget)) * 100));
  const nearCap = spentPct >= 85;

  // Compute live "Who owes whom" from the active Squad Room
  const transfers = (() => {
    if (!room || room.items.length === 0) return [];
    const foodTotal = room.items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
    const pkgTotal = room.items.reduce((acc, i) => acc + i.packagingFee * i.quantity, 0);
    const tp = calculateTruePrice({
      itemPrice: Math.max(1, foodTotal),
      quantity: 1,
      packagingFeePerItem: pkgTotal,
      restaurantMenuPrice: Math.max(1, foodTotal - 20),
      proteinGrams: 30,
      isPoolJoined: room.poolJoined,
      isZoneBatched: room.zoneBatched,
      isPickupMode: room.pickupMode,
      poolMemberCount: Math.max(2, room.members.length),
      surgeShieldActive: room.surgeShieldActive,
    });
    const sharedFee = tp.packagingFee + tp.platformFee + tp.deliveryFee + tp.gst;
    const splits = calculateSquadSplit(room.items, room.members, room.splitMode, sharedFee);
    return calculateSettlementTransfers(splits, room.hostMemberId);
  })();

  const handleSettle = (fromMemberId: string, fromName: string, amount: number) => {
    onSettleTransfer(fromMemberId);
    setSettledToast(`Settled ₹${amount} from ${fromName} via simulated UPI!`);
    window.setTimeout(() => setSettledToast(null), 3000);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      confetti({
        particleCount: 55,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">
          Budget Guardian, Flexible Wallet &amp; Settle-Up Ledger
        </h1>
        <p className="text-xs sm:text-sm text-[#4E4738] dark:text-[#C9C2B2]">
          Stay inside your monthly food allowance, settle squad splits without chasing friends, and earn guardrailed healthy XP.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget Guardian + Flexible Wallet */}
        <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold inline-flex items-center gap-2">
              <Wallet className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982]" />
              Budget Guardian
            </h2>
            <span className="font-mono-num text-xs font-semibold text-[#7A4826] dark:text-[#E3A857]">
              ₹{remaining} left of ₹{monthlyBudget}
            </span>
          </div>

          <div className="space-y-2">
            <div className="h-3 rounded-full bg-black/10 dark:bg-[#0E1812] overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  nearCap ? 'bg-[#1F5134] dark:bg-[#6AC982]' : 'bg-[#7A4826] dark:bg-[#E3A857]'
                }`}
                style={{ width: `${spentPct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-mono-num text-[#4E4738] dark:text-[#C9C2B2]">
              <span>Spent: ₹{monthlySpent} ({spentPct}%)</span>
              <span>Fees Saved This Month: ₹{totalFeesSaved}</span>
            </div>
          </div>

          {nearCap && (
            <div className="rounded-xl p-3 bg-[#1F5134]/15 border border-[#1F5134]/40 text-xs text-[#1F5134] dark:text-[#6AC982]">
              Soft Budget Alert: You reached {spentPct}% of your monthly cap. Rewards XP pauses automatically so you are never nudged to overspend.
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <label htmlFor="budget-slider" className="text-xs font-medium">
              Monthly Food Cap (₹):
            </label>
            <input
              id="budget-slider"
              type="range"
              min={1500}
              max={6000}
              step={250}
              value={monthlyBudget}
              onChange={(e) => onUpdateBudget(Number(e.target.value))}
              className="flex-1 accent-[#1F5134]"
            />
            <span className="font-mono-num text-xs font-bold w-14 text-right">₹{monthlyBudget}</span>
          </div>

          {/* Flexible Wallet (A6) */}
          <div className="rounded-xl p-4 bg-black/5 dark:bg-[#0E1812] space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#E3A857]" />
                Flexible Student Wallet (Optional Guardian Top-Up)
              </span>
              <span className="font-mono-num font-bold">Cap: ₹{guardianCap}/mo</span>
            </div>
            <p className="text-[#4E4738] dark:text-[#C9C2B2]">
              Parents or guardians can top up up to ₹{guardianCap}/month. You control visibility:
            </p>
            <label className="flex items-center justify-between gap-2 cursor-pointer pt-1">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <EyeOff className="w-3.5 h-3.5 text-[#7A4826] dark:text-[#E3A857]" />
                Zero Meal Surveillance (Guardian sees balance only, never dishes or order times)
              </span>
              <input
                type="checkbox"
                checked={guardianCanSeeBalanceOnly}
                onChange={(e) => setGuardianCanSeeBalanceOnly(e.target.checked)}
                className="w-4 h-4 accent-[#7A4826]"
              />
            </label>
            <div className="flex items-center gap-2 pt-1">
              {[1500, 2000, 3000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setGuardianCap(amt)}
                  className={`px-2.5 py-1 rounded-lg font-mono-num ${
                    guardianCap === amt
                      ? 'bg-[#1F5134] text-[#FBF7EE] font-bold'
                      : 'bg-white dark:bg-[#15241B]'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Settle-Up Ledger */}
        <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold">Settle-Up Ledger (Who Owes Whom)</h2>
            <span className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
              Room {room?.code ?? 'EXAM5'}
            </span>
          </div>

          {settledToast && (
            <div className="rounded-xl p-3 bg-[#7A4826]/20 text-[#7A4826] dark:text-[#E3A857] text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{settledToast}</span>
            </div>
          )}

          {transfers.length === 0 ? (
            <div className="rounded-xl p-6 text-center bg-black/5 dark:bg-[#0E1812] text-xs space-y-1">
              <CheckCircle2 className="w-6 h-6 mx-auto text-[#E3A857]" />
              <div className="font-semibold">All Squad Room balances are settled!</div>
              <div className="text-[#4E4738] dark:text-[#C9C2B2]">
                Add items in Squads or toggle a member to unpaid to test 1-tap UPI settlement.
              </div>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {transfers.map((tr) => (
                <li
                  key={tr.fromMemberId}
                  className="p-3.5 rounded-xl bg-black/5 dark:bg-[#0E1812] flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-semibold text-sm">
                      {tr.fromName} owes {tr.toName}
                    </div>
                    <div className="text-[#4E4738] dark:text-[#C9C2B2]">
                      Exact split incl. shared fees · Zero manual calculator
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono-num text-base font-bold">₹{tr.amount}</span>
                    <button
                      type="button"
                      onClick={() => handleSettle(tr.fromMemberId, tr.fromName, tr.amount)}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#7A4826] text-[#FBF7EE] font-bold hover:brightness-105"
                    >
                      Settle UPI
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Guardrailed Rewards & Sustainability */}
          <div className="rounded-xl p-4 bg-black/5 dark:bg-[#0E1812] space-y-3 pt-4 border-t border-[#5E3A22]/10 dark:border-white/10">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#E3A857]" />
                Guardrailed Wellness &amp; Pooling XP
              </span>
              <span className="font-mono-num font-bold text-[#7A4826] dark:text-[#E3A857]">
                {xpPoints} XP {nearCap ? '(Paused near budget cap)' : ''}
              </span>
            </div>
            <p className="text-[11px] text-[#4E4738] dark:text-[#C9C2B2]">
              Earned only from balanced meals, Pool-to-Unlock, and No-Cutlery orders. Zero streak-loss punishment—miss days freely during home visits or exams.
            </p>
            <div className="flex items-center justify-between text-xs pt-2 border-t border-[#5E3A22]/10 dark:border-white/10">
              <span className="inline-flex items-center gap-1.5 text-[#7A4826] dark:text-[#E3A857] font-semibold">
                <Leaf className="w-4 h-4" />
                Single-Use Plastic Saved
              </span>
              <span className="font-mono-num font-bold">{plasticSavedGrams}g avoided (~{Math.round(plasticSavedGrams / 22)} orders)</span>
            </div>
            <div className="text-[11px] text-[#4E4738] dark:text-[#C9C2B2]">
              Monthly Meal Balance: <strong>82% Balanced / Home-Style</strong> · 18% Occasional Treats (digestion-safe cadence).
            </div>
          </div>
        </section>
      </div>

      {/* 5-Minute Dorm / PG Kettle Recipes & Mess Upgrade (prevents junk delivery dependence) */}
      <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold inline-flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982]" />
              5-Minute Dorm Kettle Meals &amp; Mess Upgrades (Beat Delivery Dependence)
            </h2>
            <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
              No kitchen needed—simple ₹15–₹28 protein habits so you save pocket money and eat together in the mess/canteen.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DORM_MICRO_RECIPES.map((rec) => (
            <div
              key={rec.id}
              className="rounded-xl p-4 bg-black/5 dark:bg-[#0E1812] space-y-2 text-xs"
            >
              <div className="flex items-center justify-between text-[#7A4826] dark:text-[#E3A857] font-semibold">
                <span>{rec.equipment} · {rec.prepMinutes} min</span>
                <span className="font-mono-num">₹{rec.costRupees} · {rec.proteinGrams}g protein</span>
              </div>
              <h3 className="text-sm font-bold text-[#162219] dark:text-[#FBF7EE]">{rec.title}</h3>
              <ol className="space-y-1 text-[#4E4738] dark:text-[#C9C2B2]">
                {rec.steps.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ol>
              <p className="text-[11px] font-medium text-[#1F5134] dark:text-[#6AC982] pt-1">{rec.whyItHelps}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
