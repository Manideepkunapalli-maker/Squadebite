export type StreakTierId = 'starter' | 'regular' | 'active';
export type CalendarTier = 'A' | 'B';
export type WeekOutcome = 'met' | 'paused' | 'leave_pass' | 'frozen' | 'reset';

export interface StreakTierConfig {
  id: StreakTierId;
  label: string;
  weeklyTarget: number;
  pointsPerMetWeek: number;
  voucherValueRupees: number;
  description: string;
}

export const MIN_QUALIFYING_BASKET_RUPEES = 65;
export const MAX_FREEZE_BANK = 2;
export const CYCLE_LENGTH_WEEKS = 4;
export const OVERFLOW_FREEZE_POINTS = 120;
export const CREW_BONUS_POINTS_PER_WEEK = 80;
export const CREW_MIN_VERIFIED_ACCOUNTS = 3;
export const CREW_WEEKS_FOR_FREEZE = 3;

export const STREAK_TIERS: Record<StreakTierId, StreakTierConfig> = {
  starter: {
    id: 'starter',
    label: 'Starter',
    weeklyTarget: 2,
    pointsPerMetWeek: 60,
    voucherValueRupees: 40,
    description: '2 qualifying orders/week · Flexible low-budget rhythm',
  },
  regular: {
    id: 'regular',
    label: 'Regular',
    weeklyTarget: 3,
    pointsPerMetWeek: 110,
    voucherValueRupees: 75,
    description: '3 qualifying orders/week · Balanced semester cadence',
  },
  active: {
    id: 'active',
    label: 'Active',
    weeklyTarget: 5,
    pointsPerMetWeek: 190,
    voucherValueRupees: 130,
    description: '5 qualifying orders/week · Highest tier-scaled rewards',
  },
};

export interface MilestoneDef {
  week: number;
  title: string;
  rewardLabel: string;
  description: string;
}

export const STREAK_MILESTONES: MilestoneDef[] = [
  {
    week: 2,
    title: 'Streak Points',
    rewardLabel: '150–400 Bonus Points',
    description: 'Unlocked after 2 counted target weeks. First freeze also banked.',
  },
  {
    week: 4,
    title: 'Limited Voucher',
    rewardLabel: 'Tier-Scaled Meal Voucher',
    description: 'Earned on completing your first 4-week locked cycle (no spend-more trap).',
  },
  {
    week: 8,
    title: 'Free Delivery Benefit',
    rewardLabel: '8-Week Delivery Pass',
    description: 'Consistent engagement unlocks zero-delivery-fee vouchers for partner kitchens.',
  },
  {
    week: 12,
    title: 'Dineout Credit / Partner Offer',
    rewardLabel: 'Dineout & Partner Credit',
    description: 'Celebrate 12 counted weeks with Dineout cross-sell credits and partner perks.',
  },
];

export interface CohortCalendarPreset {
  id: string;
  name: string;
  calendarTier: CalendarTier;
  protectedDaysThisWeek: number;
  upcomingEvent: string;
}

export const COHORT_PRESETS: CohortCalendarPreset[] = [
  {
    id: 'cohort_eng',
    name: 'Engineering · Sem Exams (Tier A)',
    calendarTier: 'A',
    protectedDaysThisWeek: 0,
    upcomingEvent: 'Mid-semester exam week starts Monday (5 protected days)',
  },
  {
    id: 'cohort_coach',
    name: 'Competitive Prep · Mock Tests (Tier B)',
    calendarTier: 'B',
    protectedDaysThisWeek: 0,
    upcomingEvent: 'All-India mock sprint window (4 protected days)',
  },
  {
    id: 'cohort_std',
    name: 'Arts & Commerce · Standard Term (Tier A)',
    calendarTier: 'A',
    protectedDaysThisWeek: 0,
    upcomingEvent: 'Spring recess break (6 protected days)',
  },
];

export interface WeekRecord {
  weekNumber: number;
  label: string;
  qualifyingOrders: number;
  target: number;
  protectedDays: number;
  calendarTier: CalendarTier;
  leavePassUsed: boolean;
  crewBonusEarned: boolean;
  outcome: WeekOutcome;
  streakAfter: number;
  note: string;
}

export interface StreakState {
  enrolled: boolean;
  cohortId: string;
  tier: StreakTierId;
  pendingNextCycleTier: StreakTierId | null;
  cycleNumber: number;
  cycleWeek: number; // 1..4 (clock stops during paused / leave_pass)
  streakWeeks: number; // counted target weeks since last reset
  freezeBank: number; // 0..2
  points: number;
  leavePassRemaining: number; // 1 per semester
  crewBonusWeeksTowardFreeze: number; // 0..2 -> at 3 earns freeze or overflow points
  currentWeekQualifyingOrders: number;
  currentWeekBlockedOrders: number;
  currentWeekCrewUsed: boolean;
  currentWeekProtectedDays: number;
  currentWeekLeavePass: boolean;
  remindersEnabled: boolean;
  spendLimitRupees: number | null; // optional, student-set, opt-out anytime
  currentMonthSpendRupees: number;
  history: WeekRecord[];
}

export function createInitialStreakState(): StreakState {
  return {
    enrolled: true,
    cohortId: 'cohort_eng',
    tier: 'regular',
    pendingNextCycleTier: null,
    cycleNumber: 1,
    cycleWeek: 3,
    streakWeeks: 2,
    freezeBank: 1,
    points: 280,
    leavePassRemaining: 1,
    crewBonusWeeksTowardFreeze: 1,
    currentWeekQualifyingOrders: 2,
    currentWeekBlockedOrders: 0,
    currentWeekCrewUsed: false,
    currentWeekProtectedDays: 0,
    currentWeekLeavePass: false,
    remindersEnabled: true,
    spendLimitRupees: 2800,
    currentMonthSpendRupees: 1420,
    history: [
      {
        weekNumber: 1,
        label: 'Mon 02 – Sun 08',
        qualifyingOrders: 3,
        target: 3,
        protectedDays: 0,
        calendarTier: 'A',
        leavePassUsed: false,
        crewBonusEarned: true,
        outcome: 'met',
        streakAfter: 1,
        note: 'Target met (3/3) + Campus Crew organiser bonus',
      },
      {
        weekNumber: 2,
        label: 'Mon 09 – Sun 15',
        qualifyingOrders: 4,
        target: 3,
        protectedDays: 0,
        calendarTier: 'A',
        leavePassUsed: false,
        crewBonusEarned: false,
        outcome: 'met',
        streakAfter: 2,
        note: 'Target met (4/3) · Milestone Week 2 unlocked & 1 freeze banked',
      },
    ],
  };
}

export function evaluateOrderQualification(input: {
  isVerifiedAccount: boolean;
  basketRupees: number;
  isCancelledOrRefunded: boolean;
}): { qualifies: boolean; reason: string } {
  if (!input.isVerifiedAccount) {
    return { qualifies: false, reason: 'Account must be verified for Campus Streak+ credit.' };
  }
  if (input.isCancelledOrRefunded) {
    return { qualifies: false, reason: 'Cancelled or refunded orders do not count toward weekly targets.' };
  }
  if (input.basketRupees < MIN_QUALIFYING_BASKET_RUPEES) {
    return {
      qualifies: false,
      reason: `Below minimum qualifying basket (₹${MIN_QUALIFYING_BASKET_RUPEES}) to block token orders.`,
    };
  }
  return { qualifies: true, reason: 'Counted toward your Monday–Sunday target.' };
}

export function evaluateCrewOrderBonus(input: {
  distinctVerifiedAccounts: number;
  alreadyEarnedThisWeek: boolean;
  basketRupees: number;
  isRefunded: boolean;
  sameDeviceSuspected: boolean;
}): { eligible: boolean; reason: string } {
  if (input.alreadyEarnedThisWeek) {
    return { eligible: false, reason: 'Crew Bonus already claimed this week (max 1 per student per week).' };
  }
  if (input.isRefunded) {
    return { eligible: false, reason: 'Refunded group orders are ineligible for Crew Bonus.' };
  }
  if (input.sameDeviceSuspected) {
    return { eligible: false, reason: 'Flagged by group anti-abuse check (shared device / duplicate accounts).' };
  }
  if (input.basketRupees < MIN_QUALIFYING_BASKET_RUPEES) {
    return { eligible: false, reason: `Group basket must be at least ₹${MIN_QUALIFYING_BASKET_RUPEES}.` };
  }
  if (input.distinctVerifiedAccounts < CREW_MIN_VERIFIED_ACCOUNTS) {
    return {
      eligible: false,
      reason: `Requires ${CREW_MIN_VERIFIED_ACCOUNTS}+ distinct verified accounts in the group order.`,
    };
  }
  return { eligible: true, reason: `Eligible for +${CREW_BONUS_POINTS_PER_WEEK} organiser points.` };
}

export function awardFreezeOrOverflow(freezeBank: number, points: number): {
  freezeBank: number;
  points: number;
  convertedToPoints: boolean;
} {
  if (freezeBank < MAX_FREEZE_BANK) {
    return { freezeBank: freezeBank + 1, points, convertedToPoints: false };
  }
  return {
    freezeBank,
    points: points + OVERFLOW_FREEZE_POINTS,
    convertedToPoints: true,
  };
}

export function closeStreakWeek(state: StreakState): StreakState {
  const tierCfg = STREAK_TIERS[state.tier];
  const cohort = COHORT_PRESETS.find((c) => c.id === state.cohortId) ?? COHORT_PRESETS[0];
  const weekNumber = state.history.length + 1;
  const label = `Week ${weekNumber} (Mon–Sun)`;

  let outcome: WeekOutcome;
  let note = '';
  let nextStreak = state.streakWeeks;
  let nextFreezeBank = state.freezeBank;
  let nextPoints = state.points;
  let nextCycleWeek = state.cycleWeek;
  let nextCycleNumber = state.cycleNumber;
  let nextTier = state.tier;
  let nextPendingTier = state.pendingNextCycleTier;
  let nextLeaveRemaining = state.leavePassRemaining;
  let nextReminders = state.remindersEnabled;

  // 1. Calendar pause hero rule: 4+ protected days pauses progress, breakage, freezes, and cycle clock
  if (state.currentWeekProtectedDays >= 4) {
    outcome = 'paused';
    nextReminders = false;
    note = `Calendar pause (${state.currentWeekProtectedDays} protected days, Tier ${cohort.calendarTier}): streak, freeze bank, and cycle clock held untouched. Reminders paused.`;
  } else if (state.currentWeekLeavePass) {
    // 2. Leave Pass rule: treated as paused week, no reason collected
    outcome = 'leave_pass';
    nextLeaveRemaining = Math.max(0, state.leavePassRemaining - 1);
    nextReminders = false;
    note = 'Leave Pass applied: week paused with no reason collected. Streak and cycle clock untouched.';
  } else if (state.currentWeekQualifyingOrders >= tierCfg.weeklyTarget) {
    // 3. Target met
    outcome = 'met';
    nextStreak += 1;
    nextPoints += tierCfg.pointsPerMetWeek;
    nextReminders = true;
    const parts = [
      `Target met (${state.currentWeekQualifyingOrders}/${tierCfg.weeklyTarget})`,
      `+${tierCfg.pointsPerMetWeek} pts`,
    ];

    // Freeze earned first at 2 weeks, then every 4 weeks (2, 6, 10, 14...)
    if (nextStreak === 2 || (nextStreak > 2 && (nextStreak - 2) % 4 === 0)) {
      const award = awardFreezeOrOverflow(nextFreezeBank, nextPoints);
      nextFreezeBank = award.freezeBank;
      nextPoints = award.points;
      parts.push(award.convertedToPoints ? `freeze bank full → +${OVERFLOW_FREEZE_POINTS} pts` : '+1 freeze banked');
    }

    // Advance cycle clock
    if (nextCycleWeek >= CYCLE_LENGTH_WEEKS) {
      nextCycleNumber += 1;
      nextCycleWeek = 1;
      if (nextPendingTier) {
        nextTier = nextPendingTier;
        nextPendingTier = null;
        parts.push(`new cycle started on ${STREAK_TIERS[nextTier].label}`);
      } else {
        parts.push(`Cycle ${nextCycleNumber} started`);
      }
    } else {
      nextCycleWeek += 1;
    }
    note = parts.join(' · ');
  } else if (state.freezeBank > 0) {
    // 4. Missed week with freeze available
    outcome = 'frozen';
    nextFreezeBank -= 1;
    nextReminders = true;
    note = `Below target (${state.currentWeekQualifyingOrders}/${tierCfg.weeklyTarget}): 1 banked freeze auto-applied. Streak held at ${nextStreak} wks.`;
  } else {
    // 5. Missed week without freeze -> reset & new cycle starts
    outcome = 'reset';
    nextStreak = 0;
    nextCycleNumber += 1;
    nextCycleWeek = 1;
    if (nextPendingTier) {
      nextTier = nextPendingTier;
      nextPendingTier = null;
    }
    nextReminders = true;
    note = `Missed unprotected week with empty freeze bank. New Cycle ${nextCycleNumber} started—no penalty fees.`;
  }

  const record: WeekRecord = {
    weekNumber,
    label,
    qualifyingOrders: state.currentWeekQualifyingOrders,
    target: tierCfg.weeklyTarget,
    protectedDays: state.currentWeekProtectedDays,
    calendarTier: cohort.calendarTier,
    leavePassUsed: state.currentWeekLeavePass,
    crewBonusEarned: state.currentWeekCrewUsed,
    outcome,
    streakAfter: nextStreak,
    note,
  };

  return {
    ...state,
    tier: nextTier,
    pendingNextCycleTier: nextPendingTier,
    cycleNumber: nextCycleNumber,
    cycleWeek: nextCycleWeek,
    streakWeeks: nextStreak,
    freezeBank: nextFreezeBank,
    points: nextPoints,
    leavePassRemaining: nextLeaveRemaining,
    currentWeekQualifyingOrders: 0,
    currentWeekBlockedOrders: 0,
    currentWeekCrewUsed: false,
    currentWeekProtectedDays: 0,
    currentWeekLeavePass: false,
    remindersEnabled: nextReminders,
    history: [...state.history, record],
  };
}

export function applyCrewBonusToWeek(
  state: StreakState,
  input: { distinctVerifiedAccounts: number; basketRupees: number; isRefunded: boolean; sameDeviceSuspected: boolean }
): { nextState: StreakState; eligible: boolean; message: string } {
  const check = evaluateCrewOrderBonus({
    distinctVerifiedAccounts: input.distinctVerifiedAccounts,
    alreadyEarnedThisWeek: state.currentWeekCrewUsed,
    basketRupees: input.basketRupees,
    isRefunded: input.isRefunded,
    sameDeviceSuspected: input.sameDeviceSuspected,
  });
  if (!check.eligible) {
    return { nextState: state, eligible: false, message: check.reason };
  }

  let nextPoints = state.points + CREW_BONUS_POINTS_PER_WEEK;
  let nextFreezeBank = state.freezeBank;
  let nextCrewProgress = state.crewBonusWeeksTowardFreeze + 1;
  let bonusText = `Crew Bonus logged: +${CREW_BONUS_POINTS_PER_WEEK} organiser points.`;

  if (nextCrewProgress >= CREW_WEEKS_FOR_FREEZE) {
    nextCrewProgress = 0;
    const award = awardFreezeOrOverflow(nextFreezeBank, nextPoints);
    nextFreezeBank = award.freezeBank;
    nextPoints = award.points;
    bonusText += award.convertedToPoints
      ? ` 3rd Crew week → bank full, converted to +${OVERFLOW_FREEZE_POINTS} pts.`
      : ' 3rd Crew week → +1 bonus freeze banked.';
  }

  return {
    nextState: {
      ...state,
      points: nextPoints,
      freezeBank: nextFreezeBank,
      crewBonusWeeksTowardFreeze: nextCrewProgress,
      currentWeekCrewUsed: true,
    },
    eligible: true,
    message: bonusText,
  };
}

export interface StreakEconomicsInput {
  participatingStudents: number;
  additionalOrdersPerStudent: number;
  contributionPerOrder: number;
  rewardCostPerStudent: number;
  monthlyCapPerStudent: number;
  avgQualifyingOrderValue: number;
  ordersPerMonthPerStudent: number;
  combinedCapPct: number; // e.g. 12 = max 12% of qualifying order value
}

export interface StreakEconomicsResult {
  cappedRewardPerStudent: number;
  totalRewardCost: number;
  totalGrossContribution: number;
  netBenefit: number;
  breakEvenAdditionalOrders: number;
  rewardShareOfOrderValuePct: number;
  capApplied: boolean;
}

export function calculateStreakEconomics(input: StreakEconomicsInput): StreakEconomicsResult {
  const monthlyOrderValue = Math.max(1, input.avgQualifyingOrderValue * input.ordersPerMonthPerStudent);
  const pctCapAmount = (monthlyOrderValue * input.combinedCapPct) / 100;
  const effectiveCap = Math.min(input.monthlyCapPerStudent, pctCapAmount);
  const cappedRewardPerStudent = Math.max(0, Math.min(input.rewardCostPerStudent, effectiveCap));
  const capApplied = input.rewardCostPerStudent > effectiveCap;

  const totalGrossContribution =
    input.participatingStudents * input.additionalOrdersPerStudent * input.contributionPerOrder;
  const totalRewardCost = input.participatingStudents * cappedRewardPerStudent;
  const netBenefit = totalGrossContribution - totalRewardCost;
  const breakEvenAdditionalOrders =
    input.contributionPerOrder > 0 ? cappedRewardPerStudent / input.contributionPerOrder : 0;
  const rewardShareOfOrderValuePct = (cappedRewardPerStudent / monthlyOrderValue) * 100;

  return {
    cappedRewardPerStudent: Number(cappedRewardPerStudent.toFixed(2)),
    totalRewardCost: Math.round(totalRewardCost),
    totalGrossContribution: Math.round(totalGrossContribution),
    netBenefit: Math.round(netBenefit),
    breakEvenAdditionalOrders: Number(breakEvenAdditionalOrders.toFixed(2)),
    rewardShareOfOrderValuePct: Number(rewardShareOfOrderValuePct.toFixed(1)),
    capApplied,
  };
}
