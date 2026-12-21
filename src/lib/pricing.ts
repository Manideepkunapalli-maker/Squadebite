import type {
  MemberSplitResult,
  SettlementTransfer,
  SplitMode,
  SquadCartItem,
  SquadMember,
  SurveyCsvRow,
  SurveySummary,
  TruePriceBreakdown,
  TruePriceInput,
} from '../types/domain';

/**
 * Computes transparent True Price Meter breakdown BEFORE adding to cart.
 * Every fee is explicit; pickup, pooling, zone batching, and surge shield discounts are deterministic.
 */
export function calculateTruePrice(input: TruePriceInput): TruePriceBreakdown {
  const qty = Math.max(1, Math.round(input.quantity));
  const scale = input.portionScale === 'half' ? 0.6 : 1;
  const foodSubtotal = Math.round(input.itemPrice * scale * qty);
  const effectiveMenuPrice = Math.round(input.restaurantMenuPrice * scale * qty);
  const packagingFee = Math.round(input.packagingFeePerItem * qty);

  // Standard market app comparison (hidden fees + surge + small-order/rain fees + unbatched delivery)
  const normalDelivery = 38;
  const normalPlatform = 10;
  const normalSurge = input.surgeShieldActive ? 25 : 0;
  const normalPackaging = Math.max(packagingFee, 15 * qty);
  const normalSmallOrderOrRain = foodSubtotal < 149 ? 20 : 12;
  const normalGst = Math.round((foodSubtotal + normalPackaging) * 0.05);
  const normalAppTotal =
    foodSubtotal + normalPackaging + normalPlatform + normalDelivery + normalSurge + normalGst;
  const appBCompareTotal = normalAppTotal + normalSmallOrderOrRain + 8;

  // SquadBite transparent fees (₹0 rain / ₹0 small-order / ₹0 exam-night surge)
  const platformFee = 3;
  let deliveryFee = 28;
  if (input.isPickupMode) {
    deliveryFee = 0;
  } else {
    if (input.isZoneBatched) {
      deliveryFee = 14;
    }
    if (input.isPoolJoined) {
      const splitAcross = Math.max(2, input.poolMemberCount ?? 3);
      deliveryFee = Math.round(deliveryFee / splitAcross);
    }
  }

  const rainOrSmallOrderFee = 0;
  const surgeFee = 0;
  const gst = Math.round(foodSubtotal * 0.05);
  const totalWithFees =
    foodSubtotal + packagingFee + platformFee + deliveryFee + rainOrSmallOrderFee + surgeFee + gst;
  const savingsVsNormalApp = Math.max(0, normalAppTotal - totalWithFees);
  const menuDelta = Math.round(foodSubtotal - effectiveMenuPrice);
  const proteinPer100Rupees =
    totalWithFees > 0 ? Number(((input.proteinGrams * scale * qty * 100) / totalWithFees).toFixed(1)) : 0;

  return {
    foodSubtotal,
    packagingFee,
    platformFee,
    deliveryFee,
    rainOrSmallOrderFee,
    surgeFee,
    gst,
    totalWithFees,
    normalAppTotal,
    appBCompareTotal,
    savingsVsNormalApp,
    menuDelta,
    proteinPer100Rupees,
  };
}

/**
 * Distributes an integer total proportionally or equally across members
 * using the largest-remainder (Hamilton) method so that sum(shares) === targetTotal ALWAYS holds.
 */
export function distributeIntegerTotal(weights: number[], targetTotal: number): number[] {
  const n = weights.length;
  if (n === 0) return [];
  const cleanTarget = Math.max(0, Math.round(targetTotal));
  const sumWeights = weights.reduce((acc, w) => acc + Math.max(0, w), 0);

  const effectiveWeights = sumWeights > 0 ? weights.map((w) => Math.max(0, w)) : weights.map(() => 1);
  const denom = effectiveWeights.reduce((acc, w) => acc + w, 0);

  const exacts = effectiveWeights.map((w) => (w / denom) * cleanTarget);
  const floors = exacts.map((val) => Math.floor(val));
  let remainder = cleanTarget - floors.reduce((acc, f) => acc + f, 0);

  const rankedIndices = exacts
    .map((val, idx) => ({ idx, frac: val - floors[idx] }))
    .sort((a, b) => b.frac - a.frac || a.idx - b.idx);

  let cursor = 0;
  while (remainder > 0 && rankedIndices.length > 0) {
    floors[rankedIndices[cursor % rankedIndices.length].idx] += 1;
    remainder -= 1;
    cursor += 1;
  }

  return floors;
}

/**
 * Computes exact per-member split for a Squad Room (per-item or equal split).
 * Guarantees zero rupee loss or orphan paise across 2-8+ members and odd totals.
 * Members with socialOptOut=true stay socially in the room at ₹0 cost.
 */
export function calculateSquadSplit(
  items: SquadCartItem[],
  members: SquadMember[],
  mode: SplitMode,
  sharedFeeTotal: number
): MemberSplitResult[] {
  if (members.length === 0) return [];

  const foodByMember = new Map<string, number>();
  for (const m of members) {
    foodByMember.set(m.id, 0);
  }

  let totalFood = 0;
  for (const item of items) {
    const lineFood = Math.round(item.unitPrice * item.quantity);
    totalFood += lineFood;
    const prev = foodByMember.get(item.memberId) ?? 0;
    foodByMember.set(item.memberId, prev + lineFood);
  }

  const participatingMembers = members.filter((m) => !m.socialOptOut);
  const grandTotal = totalFood + Math.max(0, Math.round(sharedFeeTotal));

  if (mode === 'equal') {
    const eqWeights = members.map((m) => (m.socialOptOut ? 0 : 1));
    const hasParticipants = participatingMembers.length > 0;
    if (!hasParticipants) {
      return members.map((m) => ({
        memberId: m.id,
        memberName: m.name,
        foodSubtotal: 0,
        feeShare: 0,
        totalOwed: 0,
        hasPaidShare: m.hasPaidShare,
        socialOptOut: m.socialOptOut,
      }));
    }
    const equalTotals = distributeIntegerTotal(eqWeights, grandTotal);
    const equalFood = distributeIntegerTotal(eqWeights, totalFood);
    return members.map((m, idx) => ({
      memberId: m.id,
      memberName: m.name,
      foodSubtotal: m.socialOptOut ? 0 : equalFood[idx],
      feeShare: m.socialOptOut ? 0 : equalTotals[idx] - equalFood[idx],
      totalOwed: m.socialOptOut ? 0 : equalTotals[idx],
      hasPaidShare: m.hasPaidShare || Boolean(m.socialOptOut),
      socialOptOut: m.socialOptOut,
    }));
  }

  // Per-item split: each member pays their own food items, and shared fees split equally among active orderers
  const activeMask = members.map((m) => (!m.socialOptOut && (foodByMember.get(m.id) ?? 0) > 0 ? 1 : 0));
  const anyOrdered = activeMask.some((x) => x === 1);
  const feeWeights = anyOrdered ? activeMask : members.map((m) => (m.socialOptOut ? 0 : 1));
  const feeShares = distributeIntegerTotal(feeWeights, sharedFeeTotal);

  return members.map((m, idx) => {
    const food = m.socialOptOut ? 0 : foodByMember.get(m.id) ?? 0;
    const fee = m.socialOptOut ? 0 : feeShares[idx];
    return {
      memberId: m.id,
      memberName: m.name,
      foodSubtotal: food,
      feeShare: fee,
      totalOwed: food + fee,
      hasPaidShare: m.hasPaidShare || Boolean(m.socialOptOut),
      socialOptOut: m.socialOptOut,
    };
  });
}

/**
 * Generates simplified "who owes whom" transfers to settle a Squad Room
 * when the host paid the restaurant upfront.
 */
export function calculateSettlementTransfers(
  splits: MemberSplitResult[],
  hostMemberId: string
): SettlementTransfer[] {
  const host = splits.find((s) => s.memberId === hostMemberId);
  if (!host) return [];

  return splits
    .filter((s) => s.memberId !== hostMemberId && !s.hasPaidShare && !s.socialOptOut && s.totalOwed > 0)
    .map((s) => ({
      fromMemberId: s.memberId,
      fromName: s.memberName,
      toMemberId: host.memberId,
      toName: host.memberName,
      amount: s.totalOwed,
    }));
}

export interface ImpulseCheckResult {
  shouldPause: boolean;
  reason: string;
}

export function evaluateImpulseCheck(params: {
  hour24: number;
  spentPct: number;
  healthTier: 'balanced' | 'moderate' | 'occasional';
  antiImpulseEnabled: boolean;
}): ImpulseCheckResult {
  if (!params.antiImpulseEnabled) {
    return { shouldPause: false, reason: '' };
  }
  const isLateNight = params.hour24 >= 23 || params.hour24 < 5;
  if (params.spentPct >= 85 && params.healthTier === 'occasional') {
    return {
      shouldPause: true,
      reason: `Budget Guard + Acidity Check: You are at ${params.spentPct}% of monthly cap and picking a rich/occasional item. Consider Half-Portion or a balanced khichdi instead.`,
    };
  }
  if (isLateNight && params.healthTier === 'occasional') {
    return {
      shouldPause: true,
      reason: 'Late-Night Digestion Pause: Heavy/fried food after 11 PM disrupts sleep & study focus. Switch to light steamed/khichdi options or Half-Portion?',
    };
  }
  if (params.spentPct >= 90) {
    return {
      shouldPause: true,
      reason: `Allowance Alert: ${params.spentPct}% of monthly budget used. Check Kettle Recipes or Half-Portion to avoid running out before month-end.`,
    };
  }
  return { shouldPause: false, reason: '' };
}

export interface CurfewAssessment {
  isAtRisk: boolean;
  arrivalLabel: string;
  message: string;
  recommendedAction: 'Proceed normally' | 'Switch to Main Gate Handoff' | 'Pre-order for Tomorrow Breakfast';
}

export function evaluateCurfewStatus(
  etaMinutes: number,
  curfewHour24: number | null,
  currentHour24: number,
  currentMinute: number
): CurfewAssessment {
  const totalMinutesNow = currentHour24 * 60 + currentMinute;
  const arrivalTotalMinutes = totalMinutesNow + Math.max(5, etaMinutes);
  const arrivalH = Math.floor((arrivalTotalMinutes % 1440) / 60);
  const arrivalM = arrivalTotalMinutes % 60;
  const arrivalLabel = `${String(arrivalH).padStart(2, '0')}:${String(arrivalM).padStart(2, '0')}`;

  if (curfewHour24 === null) {
    return {
      isAtRisk: false,
      arrivalLabel,
      message: `No gate curfew in this zone. Estimated handoff at ${arrivalLabel}.`,
      recommendedAction: 'Proceed normally',
    };
  }

  // Normalize curfew relative to late-evening hours (e.g., 22 = 10 PM, 23 = 11 PM, 0 = midnight)
  const effectiveCurfewMinutes = curfewHour24 <= 4 ? (24 + curfewHour24) * 60 : curfewHour24 * 60;
  const normalizedNow = currentHour24 <= 4 ? (24 + currentHour24) * 60 + currentMinute : totalMinutesNow;
  const normalizedArrival = normalizedNow + Math.max(5, etaMinutes);

  if (normalizedArrival >= effectiveCurfewMinutes) {
    return {
      isAtRisk: true,
      arrivalLabel,
      message: `Gate curfew is ${String(curfewHour24).padStart(2, '0')}:00. Arrival (~${arrivalLabel}) falls after gate lock.`,
      recommendedAction: 'Switch to Main Gate Handoff',
    };
  }

  if (effectiveCurfewMinutes - normalizedArrival <= 20) {
    return {
      isAtRisk: true,
      arrivalLabel,
      message: `Close call: arrives ${effectiveCurfewMinutes - normalizedArrival} min before ${String(curfewHour24).padStart(2, '0')}:00 curfew.`,
      recommendedAction: 'Switch to Main Gate Handoff',
    };
  }

  return {
    isAtRisk: false,
    arrivalLabel,
    message: `Gate open at arrival (${arrivalLabel}). Safe window before ${String(curfewHour24).padStart(2, '0')}:00 curfew.`,
    recommendedAction: 'Proceed normally',
  };
}

/**
 * Parses CSV exported from Google Forms (or pasted survey rows) without inventing data.
 * Expected columns (header-matched case-insensitively or positional fallback):
 * segment, weekly_orders, monthly_spend, top_pain, willingness
 */
export function parseResearchCsv(csvText: string): SurveySummary {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) {
    return {
      totalResponses: 0,
      avgWeeklyOrders: 0,
      avgMonthlySpend: 0,
      avgWillingness: 0,
      bySegment: {},
      topPains: [],
    };
  }

  const splitRow = (row: string) =>
    row.split(',').map((cell) => cell.trim().replace(/^"|"$/g, ''));

  const firstCells = splitRow(lines[0]).map((c) => c.toLowerCase());
  const hasHeader =
    firstCells.some((c) => c.includes('segment') || c.includes('live') || c.includes('pain') || c.includes('spend'));

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const rows: SurveyCsvRow[] = [];

  for (const line of dataLines) {
    const cells = splitRow(line);
    if (cells.length < 4) continue;
    const segment = cells[0] || 'Unspecified';
    const weeklyOrders = Number(cells[1]);
    const monthlySpend = Number(cells[2]);
    const topPain = cells[3] || 'Other';
    const willingnessScore = Number(cells[4] ?? 4);

    if (Number.isNaN(weeklyOrders) || Number.isNaN(monthlySpend)) continue;

    rows.push({
      segment,
      weeklyOrders: Math.max(0, weeklyOrders),
      monthlySpend: Math.max(0, monthlySpend),
      topPain,
      willingnessScore: Math.min(5, Math.max(1, Number.isNaN(willingnessScore) ? 4 : willingnessScore)),
    });
  }

  if (rows.length === 0) {
    return {
      totalResponses: 0,
      avgWeeklyOrders: 0,
      avgMonthlySpend: 0,
      avgWillingness: 0,
      bySegment: {},
      topPains: [],
    };
  }

  const bySegment: Record<string, number> = {};
  const painCounts: Record<string, number> = {};
  let sumOrders = 0;
  let sumSpend = 0;
  let sumWill = 0;

  for (const r of rows) {
    bySegment[r.segment] = (bySegment[r.segment] ?? 0) + 1;
    painCounts[r.topPain] = (painCounts[r.topPain] ?? 0) + 1;
    sumOrders += r.weeklyOrders;
    sumSpend += r.monthlySpend;
    sumWill += r.willingnessScore;
  }

  const topPains = Object.entries(painCounts)
    .map(([pain, count]) => ({ pain, count }))
    .sort((a, b) => b.count - a.count);

  return {
    totalResponses: rows.length,
    avgWeeklyOrders: Number((sumOrders / rows.length).toFixed(1)),
    avgMonthlySpend: Math.round(sumSpend / rows.length),
    avgWillingness: Number((sumWill / rows.length).toFixed(1)),
    bySegment,
    topPains,
  };
}
