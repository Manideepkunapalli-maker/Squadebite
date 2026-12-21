import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCrewBonusToWeek,
  calculateStreakEconomics,
  closeStreakWeek,
  createInitialStreakState,
  evaluateCrewOrderBonus,
  evaluateOrderQualification,
  MAX_FREEZE_BANK,
  OVERFLOW_FREEZE_POINTS,
} from './streakEngine';

test('evaluateOrderQualification blocks token orders and refunded orders', () => {
  assert.equal(
    evaluateOrderQualification({ isVerifiedAccount: true, basketRupees: 40, isCancelledOrRefunded: false }).qualifies,
    false
  );
  assert.equal(
    evaluateOrderQualification({ isVerifiedAccount: true, basketRupees: 120, isCancelledOrRefunded: true }).qualifies,
    false
  );
  assert.equal(
    evaluateOrderQualification({ isVerifiedAccount: true, basketRupees: 85, isCancelledOrRefunded: false }).qualifies,
    true
  );
});

test('Calendar Pause (4+ protected days) stops streak breakage, freezes, and cycle clock', () => {
  const s = createInitialStreakState();
  const paused = closeStreakWeek({
    ...s,
    currentWeekQualifyingOrders: 0,
    currentWeekProtectedDays: 5,
  });
  assert.equal(paused.history.at(-1)?.outcome, 'paused');
  assert.equal(paused.streakWeeks, s.streakWeeks);
  assert.equal(paused.freezeBank, s.freezeBank);
  assert.equal(paused.cycleWeek, s.cycleWeek);
  assert.equal(paused.remindersEnabled, false);
});

test('Leave Pass pauses week without collecting reason and decrements semester allowance', () => {
  const s = createInitialStreakState();
  const left = closeStreakWeek({
    ...s,
    currentWeekQualifyingOrders: 0,
    currentWeekLeavePass: true,
  });
  assert.equal(left.history.at(-1)?.outcome, 'leave_pass');
  assert.equal(left.leavePassRemaining, s.leavePassRemaining - 1);
  assert.equal(left.cycleWeek, s.cycleWeek);
  assert.equal(left.streakWeeks, s.streakWeeks);
});

test('Missed week consumes banked freeze before resetting; empty bank resets streak and starts new cycle', () => {
  const s = createInitialStreakState();
  const frozen = closeStreakWeek({ ...s, freezeBank: 1, currentWeekQualifyingOrders: 1 });
  assert.equal(frozen.history.at(-1)?.outcome, 'frozen');
  assert.equal(frozen.freezeBank, 0);
  assert.equal(frozen.streakWeeks, s.streakWeeks);

  const reset = closeStreakWeek({ ...frozen, freezeBank: 0, currentWeekQualifyingOrders: 0 });
  assert.equal(reset.history.at(-1)?.outcome, 'reset');
  assert.equal(reset.streakWeeks, 0);
  assert.equal(reset.cycleWeek, 1);
  assert.equal(reset.cycleNumber, frozen.cycleNumber + 1);
});

test('Crew Bonus requires 3+ distinct accounts, caps 1/week, and 3rd bonus week converts overflow freeze to points', () => {
  assert.equal(
    evaluateCrewOrderBonus({
      distinctVerifiedAccounts: 2,
      alreadyEarnedThisWeek: false,
      basketRupees: 180,
      isRefunded: false,
      sameDeviceSuspected: false,
    }).eligible,
    false
  );

  const fullState = {
    ...createInitialStreakState(),
    freezeBank: MAX_FREEZE_BANK,
    crewBonusWeeksTowardFreeze: 2,
    currentWeekCrewUsed: false,
  };
  const beforePts = fullState.points;
  const res = applyCrewBonusToWeek(fullState, {
    distinctVerifiedAccounts: 4,
    basketRupees: 250,
    isRefunded: false,
    sameDeviceSuspected: false,
  });
  assert.equal(res.eligible, true);
  assert.equal(res.nextState.freezeBank, MAX_FREEZE_BANK);
  assert.equal(res.nextState.points, beforePts + 80 + OVERFLOW_FREEZE_POINTS);
});

test('calculateStreakEconomics computes exact netBenefit and break-even formulas with combined cap', () => {
  const eco = calculateStreakEconomics({
    participatingStudents: 1000,
    additionalOrdersPerStudent: 2,
    contributionPerOrder: 40,
    rewardCostPerStudent: 50,
    monthlyCapPerStudent: 80,
    avgQualifyingOrderValue: 150,
    ordersPerMonthPerStudent: 6,
    combinedCapPct: 12,
  });
  // gross = 1000 * 2 * 40 = 80000; cost = 1000 * 50 = 50000; net = 30000; break-even = 50 / 40 = 1.25
  assert.equal(eco.totalGrossContribution, 80000);
  assert.equal(eco.totalRewardCost, 50000);
  assert.equal(eco.netBenefit, 30000);
  assert.equal(eco.breakEvenAdditionalOrders, 1.25);
  assert.equal(eco.capApplied, false);
});
