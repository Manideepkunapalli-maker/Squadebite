import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSettlementTransfers,
  calculateSquadSplit,
  calculateTruePrice,
  distributeIntegerTotal,
  evaluateCurfewStatus,
  evaluateImpulseCheck,
  parseResearchCsv,
} from './pricing';
import type { SquadCartItem, SquadMember } from '../types/domain';

test('calculateTruePrice shows pickup waiver, zero rain/small-order fees, and half-portion scaling', () => {
  const normal = calculateTruePrice({
    itemPrice: 120,
    quantity: 1,
    packagingFeePerItem: 8,
    restaurantMenuPrice: 100,
    proteinGrams: 18,
    isPoolJoined: false,
    isZoneBatched: false,
    isPickupMode: false,
    surgeShieldActive: true,
  });

  assert.equal(normal.foodSubtotal, 120);
  assert.equal(normal.packagingFee, 8);
  assert.equal(normal.deliveryFee, 28);
  assert.equal(normal.rainOrSmallOrderFee, 0);
  assert.equal(normal.surgeFee, 0);
  assert.equal(normal.menuDelta, 20);
  assert.ok(normal.savingsVsNormalApp > 0);
  assert.ok(normal.appBCompareTotal > normal.normalAppTotal);

  const halfPickup = calculateTruePrice({
    itemPrice: 120,
    quantity: 1,
    packagingFeePerItem: 8,
    restaurantMenuPrice: 100,
    proteinGrams: 18,
    isPoolJoined: false,
    isZoneBatched: false,
    isPickupMode: true,
    portionScale: 'half',
  });

  assert.equal(halfPickup.foodSubtotal, 72);
  assert.equal(halfPickup.deliveryFee, 0);
  assert.ok(halfPickup.totalWithFees < normal.totalWithFees);
});

test('distributeIntegerTotal preserves exact sum for odd totals across 2 to 8 members', () => {
  for (let count = 2; count <= 8; count += 1) {
    for (const oddTotal of [101, 247, 349, 599, 773]) {
      const shares = distributeIntegerTotal(
        Array.from({ length: count }, () => 1),
        oddTotal
      );
      assert.equal(shares.length, count);
      const sum = shares.reduce((a, b) => a + b, 0);
      assert.equal(sum, oddTotal, `Sum mismatch for ${oddTotal} / ${count}`);
      const minShare = Math.min(...shares);
      const maxShare = Math.max(...shares);
      assert.ok(maxShare - minShare <= 1, 'Fairness invariant violated');
    }
  }
});

test('calculateSquadSplit respects socialOptOut in equal & per-item modes without rounding drift', () => {
  const members: SquadMember[] = [
    { id: 'm1', name: 'Aarav', segment: 'S1', isHost: true, hasPaidShare: true },
    { id: 'm2', name: 'Diya', segment: 'S2', isHost: false, hasPaidShare: false },
    { id: 'm3', name: 'Kabir', segment: 'S4', isHost: false, hasPaidShare: false, socialOptOut: true },
  ];

  const items: SquadCartItem[] = [
    {
      id: 'i1',
      dishId: 'd1',
      dishName: 'Paneer Thali',
      restaurantId: 'r1',
      restaurantName: 'Annapurna Kitchen',
      unitPrice: 119,
      packagingFee: 6,
      quantity: 1,
      memberId: 'm1',
      memberName: 'Aarav',
      noCutlery: true,
    },
    {
      id: 'i2',
      dishId: 'd2',
      dishName: 'Masala Dosa',
      restaurantId: 'r1',
      restaurantName: 'Annapurna Kitchen',
      unitPrice: 97,
      packagingFee: 5,
      quantity: 2,
      memberId: 'm2',
      memberName: 'Diya',
      noCutlery: true,
    },
  ];

  const sharedFee = 34; // odd fee across 2 active orderers
  const perItem = calculateSquadSplit(items, members, 'per-item', sharedFee);
  const perItemSum = perItem.reduce((acc, s) => acc + s.totalOwed, 0);
  assert.equal(perItemSum, 119 + 97 * 2 + sharedFee);
  assert.equal(perItem.find((s) => s.memberId === 'm3')?.totalOwed, 0);

  const equal = calculateSquadSplit(items, members, 'equal', sharedFee);
  const equalSum = equal.reduce((acc, s) => acc + s.totalOwed, 0);
  assert.equal(equalSum, 119 + 97 * 2 + sharedFee);
  // Kabir opted out socially, so even in equal split his share stays 0
  assert.equal(equal.find((s) => s.memberId === 'm3')?.totalOwed, 0);

  const transfers = calculateSettlementTransfers(perItem, 'm1');
  assert.equal(transfers.length, 1);
  assert.equal(transfers[0].fromMemberId, 'm2');
  assert.equal(transfers[0].toMemberId, 'm1');
});

test('evaluateCurfewStatus flags late arrivals near or past hostel curfew', () => {
  const safe = evaluateCurfewStatus(25, 22, 20, 30);
  assert.equal(safe.isAtRisk, false);
  assert.equal(safe.recommendedAction, 'Proceed normally');

  const risky = evaluateCurfewStatus(35, 22, 21, 40);
  assert.equal(risky.isAtRisk, true);
  assert.equal(risky.recommendedAction, 'Switch to Main Gate Handoff');
});

test('evaluateImpulseCheck protects budget and digestion late at night', () => {
  const lateJunk = evaluateImpulseCheck({
    hour24: 23,
    spentPct: 50,
    healthTier: 'occasional',
    antiImpulseEnabled: true,
  });
  assert.equal(lateJunk.shouldPause, true);

  const healthyNoon = evaluateImpulseCheck({
    hour24: 13,
    spentPct: 40,
    healthTier: 'balanced',
    antiImpulseEnabled: true,
  });
  assert.equal(healthyNoon.shouldPause, false);
});

test('parseResearchCsv parses real Google Form style CSV rows accurately', () => {
  const sampleCsv = [
    'Segment,WeeklyOrders,MonthlySpend,TopPain,Willingness',
    'S1 Hosteller,4,2400,Hidden fees,5',
    'S2 PG Student,6,3200,Group split chaos,4',
    'S4 Coaching,5,2800,Hidden fees,5',
  ].join('\n');

  const summary = parseResearchCsv(sampleCsv);
  assert.equal(summary.totalResponses, 3);
  assert.equal(summary.avgWeeklyOrders, 5);
  assert.equal(summary.avgMonthlySpend, 2800);
  assert.equal(summary.topPains[0].pain, 'Hidden fees');
  assert.equal(summary.topPains[0].count, 2);
});
