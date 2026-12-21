import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  BellOff,
  Calendar,
  Check,
  Lock,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
  Snowflake,
  Users,
} from 'lucide-react';
import {
  applyCrewBonusToWeek,
  calculateStreakEconomics,
  closeStreakWeek,
  COHORT_PRESETS,
  createInitialStreakState,
  CREW_BONUS_POINTS_PER_WEEK,
  CREW_WEEKS_FOR_FREEZE,
  CYCLE_LENGTH_WEEKS,
  evaluateOrderQualification,
  MAX_FREEZE_BANK,
  MIN_QUALIFYING_BASKET_RUPEES,
  STREAK_MILESTONES,
  STREAK_TIERS,
  type StreakState,
  type StreakTierId,
} from '../lib/streakEngine';

interface StreakPlusViewProps {
  studentName: string;
  accountKind: 'general' | 'student';
  onNotify: (msg: string) => void;
}

const OUTCOME_LABEL: Record<string, { label: string; colorClass: string }> = {
  met: { label: 'Target Met', colorClass: 'text-[#1F5C38] dark:text-[#74CE8B]' },
  paused: { label: 'Calendar Pause', colorClass: 'text-[#2C6B8A] dark:text-[#7CC4E8]' },
  leave_pass: { label: 'Leave Pass', colorClass: 'text-[#6A5A9E] dark:text-[#B6A8EB]' },
  frozen: { label: 'Freeze Applied', colorClass: 'text-[#9A6B26] dark:text-[#E6A73A]' },
  reset: { label: 'New Cycle Started', colorClass: 'text-[#9E2A2B] dark:text-[#FCA5A5]' },
};

export function StreakPlusView({ studentName, accountKind, onNotify }: StreakPlusViewProps) {
  const [state, setState] = useState<StreakState>(() => createInitialStreakState());
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [crewCount, setCrewCount] = useState(3);
  const [sameDeviceCheck, setSameDeviceCheck] = useState(false);

  // Pilot Business Case & Reward Control Calculator state
  const [participants, setParticipants] = useState(1200);
  const [additionalOrders, setAdditionalOrders] = useState(2.2);
  const [contributionPerOrder, setContributionPerOrder] = useState(42);
  const [rewardCostPerStudent, setRewardCostPerStudent] = useState(55);
  const [monthlyCapPerStudent, setMonthlyCapPerStudent] = useState(80);
  const [avgOrderValue, setAvgOrderValue] = useState(165);
  const [ordersPerMonth, setOrdersPerMonth] = useState(6);
  const [combinedCapPct, setCombinedCapPct] = useState(10);

  const tierCfg = STREAK_TIERS[state.tier];
  const cohort = COHORT_PRESETS.find((c) => c.id === state.cohortId) ?? COHORT_PRESETS[0];

  const economics = useMemo(
    () =>
      calculateStreakEconomics({
        participatingStudents: participants,
        additionalOrdersPerStudent: additionalOrders,
        contributionPerOrder,
        rewardCostPerStudent,
        monthlyCapPerStudent,
        avgQualifyingOrderValue: avgOrderValue,
        ordersPerMonthPerStudent: ordersPerMonth,
        combinedCapPct,
      }),
    [
      participants,
      additionalOrders,
      contributionPerOrder,
      rewardCostPerStudent,
      monthlyCapPerStudent,
      avgOrderValue,
      ordersPerMonth,
      combinedCapPct,
    ]
  );

  const addOrder = (basketRupees: number, isRefunded: boolean) => {
    const check = evaluateOrderQualification({
      isVerifiedAccount: true,
      basketRupees,
      isCancelledOrRefunded: isRefunded,
    });
    if (!check.qualifies) {
      setState((s) => ({ ...s, currentWeekBlockedOrders: s.currentWeekBlockedOrders + 1 }));
      setActionFeedback(check.reason);
      return;
    }
    setState((s) => ({
      ...s,
      currentWeekQualifyingOrders: s.currentWeekQualifyingOrders + 1,
      currentMonthSpendRupees: s.currentMonthSpendRupees + basketRupees,
    }));
    setActionFeedback(`Qualifying order (₹${basketRupees}) added to this Monday–Sunday week.`);
  };

  const handleCrewBonus = () => {
    const res = applyCrewBonusToWeek(state, {
      distinctVerifiedAccounts: crewCount,
      basketRupees: 240,
      isRefunded: false,
      sameDeviceSuspected: sameDeviceCheck,
    });
    setState(res.nextState);
    setActionFeedback(res.message);
  };

  const handleSelectTier = (nextTier: StreakTierId) => {
    if (nextTier === state.tier) {
      setState((s) => ({ ...s, pendingNextCycleTier: null }));
      setActionFeedback(`Staying on ${STREAK_TIERS[nextTier].label} tier for Cycle ${state.cycleNumber}.`);
      return;
    }
    setState((s) => ({ ...s, pendingNextCycleTier: nextTier }));
    setActionFeedback(
      `Target locked during Cycle ${state.cycleNumber}. ${STREAK_TIERS[nextTier].label} (${STREAK_TIERS[nextTier].weeklyTarget}/wk) will activate at the start of Cycle ${state.cycleNumber + 1}.`
    );
  };

  const handleCloseWeek = () => {
    const updated = closeStreakWeek(state);
    setState(updated);
    const last = updated.history.at(-1);
    if (last) {
      setActionFeedback(last.note);
      onNotify(`Week ${last.weekNumber} closed: ${OUTCOME_LABEL[last.outcome]?.label ?? last.outcome}`);
    }
  };

  const weekPct = Math.min(100, Math.round((state.currentWeekQualifyingOrders / tierCfg.weeklyTarget) * 100));
  const isCalendarPaused = state.currentWeekProtectedDays >= 4;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl p-6 sm:p-8 bg-[#153121] text-[#FBF6EC] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-[#E6A73A]">
            Campus Streak+ · Complete Adaptive Loyalty Spec &amp; Interactive Simulator
          </div>
          <h1 className="text-2xl sm:text-4xl font-display font-bold leading-tight">
            Consistency that pauses for exams, breaks &amp; budgets—never daily ordering pressure.
          </h1>
          <p className="text-xs sm:text-sm text-[#DCE5DD] leading-relaxed">
            {accountKind === 'general'
              ? `Viewing preview for ${studentName} (Everyday accounts can explore Campus Streak+; eligibility requires Student Rewards or verified cohort status).`
              : `Active for ${studentName} · Verified student cohort enabled. Calendar Pause holds progress, freezes, and your 4-week cycle clock untouched.`}{' '}
            Monday–Sunday weeks · Qualifying minimum ₹{MIN_QUALIFYING_BASKET_RUPEES} (blocks token orders).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setState(createInitialStreakState());
              setActionFeedback('Simulator reset to Week 3 of Cycle 1.');
            }}
            className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 text-[#FBF6EC] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-white/15"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo
          </button>
          <button
            type="button"
            onClick={handleCloseWeek}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#E6A73A] text-[#0D1A12] text-xs sm:text-sm font-bold hover:brightness-105"
          >
            Close Week &amp; Advance
          </button>
        </div>
      </section>

      {/* Live Status KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Streak Length',
            value: `${state.streakWeeks} wks`,
            sub: 'Counted target weeks (excludes pauses)',
          },
          {
            label: 'Current Cycle Clock',
            value: `Wk ${state.cycleWeek}/${CYCLE_LENGTH_WEEKS}`,
            sub: `Cycle ${state.cycleNumber} · Target locked`,
          },
          {
            label: 'Freeze Bank',
            value: `${state.freezeBank} / ${MAX_FREEZE_BANK}`,
            sub: '1st at wk 2, then every 4 wks',
          },
          {
            label: 'Leave Pass (Semester)',
            value: `${state.leavePassRemaining} left`,
            sub: 'Up to 1 week · No reason asked',
          },
          {
            label: 'Streak Points',
            value: `${state.points} pts`,
            sub: `Crew bonus: ${state.crewBonusWeeksTowardFreeze}/${CREW_WEEKS_FOR_FREEZE} wks`,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl p-4 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-1"
          >
            <div className="text-[11px] font-medium text-[#4F4738] dark:text-[#CFC8B9]">{kpi.label}</div>
            <div className="text-2xl font-display font-bold text-[#1F5C38] dark:text-[#74CE8B] font-mono-num">
              {kpi.value}
            </div>
            <div className="text-[11px] text-[#9A4B26] dark:text-[#E6A73A]">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* Feedback Notice */}
      {actionFeedback && (
        <div
          role="status"
          className="rounded-xl px-4 py-3 bg-[#FAF5EA] dark:bg-[#132219] border border-[#1F5C38]/40 dark:border-[#74CE8B]/40 text-xs sm:text-sm font-medium text-[#1A241C] dark:text-[#FBF6EC]"
        >
          {actionFeedback}
        </div>
      )}

      {/* Main Interactive Grid: Left Controls & Simulator, Right Milestones & Spend Limit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Cohort & Locked Weekly Target Tier */}
          <section className="rounded-2xl p-5 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-display font-bold">Cohort Calendar &amp; Weekly Target</h2>
                <p className="text-xs text-[#4F4738] dark:text-[#CFC8B9]">
                  Targets stay locked during your 4-week cycle; changes apply cleanly on the next cycle.
                </p>
              </div>
              <div className="min-w-[240px]">
                <label htmlFor="cohort-select" className="sr-only">
                  Academic Cohort
                </label>
                <select
                  id="cohort-select"
                  value={state.cohortId}
                  onChange={(e) => setState((s) => ({ ...s, cohortId: e.target.value }))}
                  className="w-full min-h-[38px] rounded-xl px-3 py-1.5 text-xs bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15"
                >
                  {COHORT_PRESETS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['starter', 'regular', 'active'] as StreakTierId[]).map((id) => {
                const cfg = STREAK_TIERS[id];
                const isActive = state.tier === id;
                const isPending = state.pendingNextCycleTier === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectTier(id)}
                    className={`text-left rounded-xl p-4 border transition-colors space-y-1 ${
                      isActive
                        ? 'bg-[#1F5C38] text-[#FBF6EC] border-[#1F5C38]'
                        : isPending
                          ? 'bg-[#9A4B26]/10 border-[#9A4B26] dark:border-[#E6A73A]'
                          : 'bg-[#FAF5EA] dark:bg-[#0D1A12] border-[#9A4B26]/15 dark:border-white/10 hover:border-[#1F5C38]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>{cfg.label}</span>
                      <span className="font-mono-num">{cfg.weeklyTarget} / wk</span>
                    </div>
                    <div className={`text-[11px] ${isActive ? 'text-[#DCE5DD]' : 'text-[#4F4738] dark:text-[#CFC8B9]'}`}>
                      {cfg.pointsPerMetWeek} pts/wk · ₹{cfg.voucherValueRupees} voucher
                    </div>
                    <div className="text-[10px] pt-1 font-semibold">
                      {isActive ? (
                        <span className="text-[#E6A73A] inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" /> Locked for Cycle {state.cycleNumber}
                        </span>
                      ) : isPending ? (
                        <span className="text-[#9A4B26] dark:text-[#E6A73A]">
                          Queued for Cycle {state.cycleNumber + 1}
                        </span>
                      ) : (
                        <span className="text-[#4F4738] dark:text-[#CFC8B9]">Schedule next cycle</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Current Week Action Simulator */}
          <section className="rounded-2xl p-5 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-display font-bold">Current Week Progress (Mon–Sun)</h2>
                <p className="text-xs text-[#4F4738] dark:text-[#CFC8B9]">
                  {isCalendarPaused
                    ? `Calendar Pause Active (${state.currentWeekProtectedDays} protected days, Tier ${cohort.calendarTier}) · Reminders & promos switched OFF`
                    : state.currentWeekLeavePass
                      ? 'Leave Pass Active · Treated as paused week (no reason collected)'
                      : `${state.currentWeekQualifyingOrders} / ${tierCfg.weeklyTarget} qualifying orders logged · ${state.currentWeekBlockedOrders} blocked`}
                </p>
              </div>
              {(!state.remindersEnabled || isCalendarPaused || state.currentWeekLeavePass) && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#9A4B26] dark:text-[#E6A73A]">
                  <BellOff className="w-3.5 h-3.5" />
                  Reminders Off
                </span>
              )}
            </div>

            <div className="w-full h-3 rounded-full bg-[#FAF5EA] dark:bg-[#0D1A12] overflow-hidden border border-[#9A4B26]/15 dark:border-white/10">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${isCalendarPaused || state.currentWeekLeavePass ? 100 : weekPct}%`,
                  backgroundColor: isCalendarPaused || state.currentWeekLeavePass ? '#2C6B8A' : '#1F5C38',
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => addOrder(140, false)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1F5C38] text-[#FBF6EC] text-xs font-bold hover:brightness-110"
              >
                + Qualifying Order (₹140)
              </button>
              <button
                type="button"
                onClick={() => addOrder(40, false)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15 text-xs font-semibold"
              >
                Test Token Order (₹40)
              </button>
              <button
                type="button"
                onClick={() => addOrder(160, true)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15 text-xs font-semibold"
              >
                Test Refunded Order
              </button>
            </div>

            {/* Hero Controls: Calendar Pause & Leave Pass */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#9A4B26]/10 dark:border-white/10">
              <div className="rounded-xl p-3.5 bg-[#FAF5EA] dark:bg-[#0D1A12] space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#2C6B8A] dark:text-[#7CC4E8]" />
                  Calendar Pause (Hero · Tier {cohort.calendarTier})
                </div>
                <p className="text-[11px] text-[#4F4738] dark:text-[#CFC8B9]">
                  {cohort.upcomingEvent}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setState((s) => ({
                        ...s,
                        currentWeekProtectedDays: s.currentWeekProtectedDays >= 4 ? 0 : 5,
                        remindersEnabled: s.currentWeekProtectedDays >= 4,
                      }))
                    }
                    className={`min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-bold ${
                      isCalendarPaused
                        ? 'bg-[#2C6B8A] text-white'
                        : 'bg-white dark:bg-[#132219] border border-[#9A4B26]/20 dark:border-white/15'
                    }`}
                  >
                    {isCalendarPaused ? 'Exam Pause ON (5 days)' : 'Simulate 5 Exam Days'}
                  </button>
                </div>
              </div>

              <div className="rounded-xl p-3.5 bg-[#FAF5EA] dark:bg-[#0D1A12] space-y-2">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <PauseCircle className="w-4 h-4 text-[#6A5A9E] dark:text-[#B6A8EB]" />
                  Leave Pass (1 / Semester)
                </div>
                <p className="text-[11px] text-[#4F4738] dark:text-[#CFC8B9]">
                  No reason collected. Pauses week &amp; switches off promos.
                </p>
                <button
                  type="button"
                  disabled={state.leavePassRemaining <= 0 && !state.currentWeekLeavePass}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      currentWeekLeavePass: !s.currentWeekLeavePass,
                      remindersEnabled: s.currentWeekLeavePass,
                    }))
                  }
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-[11px] font-bold disabled:opacity-50 ${
                    state.currentWeekLeavePass
                      ? 'bg-[#6A5A9E] text-white'
                      : 'bg-white dark:bg-[#132219] border border-[#9A4B26]/20 dark:border-white/15'
                  }`}
                >
                  {state.currentWeekLeavePass ? 'Leave Pass Active' : `Activate Leave Pass (${state.leavePassRemaining} left)`}
                </button>
              </div>
            </div>

            {/* Campus Crew Bonus & Anti-Abuse */}
            <div className="rounded-xl p-4 bg-[#FAF5EA] dark:bg-[#0D1A12] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold inline-flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#9A4B26] dark:text-[#E6A73A]" />
                  Campus Crew Bonus (+{CREW_BONUS_POINTS_PER_WEEK} organiser pts · max 1/wk)
                </div>
                <span className="text-[11px] font-mono-num text-[#4F4738] dark:text-[#CFC8B9]">
                  Bonus Freeze Progress: {state.crewBonusWeeksTowardFreeze}/{CREW_WEEKS_FOR_FREEZE} wks
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5">
                  <span>Verified accounts:</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={crewCount}
                    onChange={(e) => setCrewCount(Number(e.target.value))}
                    className="w-14 px-2 py-1 rounded-lg bg-white dark:bg-[#132219] border border-[#9A4B26]/20 dark:border-white/15 font-mono-num"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sameDeviceCheck}
                    onChange={(e) => setSameDeviceCheck(e.target.checked)}
                  />
                  <span>Simulate shared-device flag</span>
                </label>
                <button
                  type="button"
                  onClick={handleCrewBonus}
                  className="min-h-[34px] px-3 py-1 rounded-lg bg-[#9A4B26] text-[#FBF6EC] text-xs font-bold hover:brightness-110"
                >
                  Log Crew Order
                </button>
              </div>
            </div>
          </section>

          {/* Week-by-Week History Ledger */}
          <section className="rounded-2xl p-5 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-3">
            <h2 className="text-lg font-display font-bold">Weekly History Log</h2>
            <div className="divide-y divide-[#9A4B26]/10 dark:divide-white/10">
              {[...state.history].reverse().map((wk) => {
                const meta = OUTCOME_LABEL[wk.outcome] ?? { label: wk.outcome, colorClass: '' };
                return (
                  <div key={wk.weekNumber} className="py-3 flex flex-wrap items-start justify-between gap-2 text-xs">
                    <div className="space-y-0.5 max-w-lg">
                      <div className="font-bold">
                        Week {wk.weekNumber} · {wk.label} ·{' '}
                        <span className={meta.colorClass}>{meta.label}</span>
                      </div>
                      <div className="text-[#4F4738] dark:text-[#CFC8B9]">{wk.note}</div>
                    </div>
                    <div className="font-mono-num text-right shrink-0">
                      <div className="font-bold">{wk.qualifyingOrders}/{wk.target} orders</div>
                      <div className="text-[11px] text-[#4F4738] dark:text-[#CFC8B9]">
                        Streak: {wk.streakAfter} wk{wk.streakAfter === 1 ? '' : 's'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right Column: Milestones, Freeze Bank, Optional Spend Limit */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-2xl p-5 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-4">
            <h2 className="text-lg font-display font-bold flex items-center gap-2">
              <Award className="w-5 h-5 text-[#E6A73A]" />
              Milestones (Counted Streak Weeks)
            </h2>
            <div className="space-y-3">
              {STREAK_MILESTONES.map((m) => {
                const unlocked = state.streakWeeks >= m.week;
                return (
                  <div
                    key={m.week}
                    className={`rounded-xl p-3.5 border ${
                      unlocked
                        ? 'bg-[#1F5C38]/10 border-[#1F5C38]/40 dark:border-[#74CE8B]/40'
                        : 'bg-[#FAF5EA] dark:bg-[#0D1A12] border-[#9A4B26]/15 dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>
                        Week {m.week} · {m.title}
                      </span>
                      <span className={unlocked ? 'text-[#1F5C38] dark:text-[#74CE8B] inline-flex items-center gap-1' : 'text-[#4F4738] dark:text-[#CFC8B9]'}>
                        {unlocked ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Unlocked
                          </>
                        ) : (
                          `${m.week - state.streakWeeks} wk left`
                        )}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-[#9A4B26] dark:text-[#E6A73A] mt-0.5">
                      {m.rewardLabel}
                    </div>
                    <p className="text-[11px] text-[#4F4738] dark:text-[#CFC8B9] mt-1">{m.description}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl p-5 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-4">
            <h2 className="text-lg font-display font-bold flex items-center gap-2">
              <Snowflake className="w-5 h-5 text-[#2C6B8A] dark:text-[#7CC4E8]" />
              Freeze Bank &amp; Optional Spend Limit
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((slot) => (
                <div
                  key={slot}
                  className={`rounded-xl p-3 text-center text-xs font-bold border ${
                    slot < state.freezeBank
                      ? 'bg-[#2C6B8A]/15 border-[#2C6B8A]/40 text-[#2C6B8A] dark:text-[#7CC4E8]'
                      : 'bg-[#FAF5EA] dark:bg-[#0D1A12] border-dashed border-[#9A4B26]/25 dark:border-white/15 text-[#4F4738] dark:text-[#CFC8B9]'
                  }`}
                >
                  {slot < state.freezeBank ? `Freeze #${slot + 1} Ready` : `Empty Slot #${slot + 1}`}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-[#4F4738] dark:text-[#CFC8B9]">
              Overflow freezes automatically convert into +120 points—no progress wasted.
            </p>

            <div className="pt-3 border-t border-[#9A4B26]/10 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span>Optional Monthly Spend Limit</span>
                <button
                  type="button"
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      spendLimitRupees: s.spendLimitRupees === null ? 2800 : null,
                    }))
                  }
                  className="text-[#9A4B26] dark:text-[#E6A73A] hover:underline"
                >
                  {state.spendLimitRupees === null ? 'Turn On' : 'Opt Out Anytime'}
                </button>
              </div>
              {state.spendLimitRupees !== null ? (
                <>
                  <input
                    type="range"
                    min={1000}
                    max={6000}
                    step={200}
                    value={state.spendLimitRupees}
                    onChange={(e) => setState((s) => ({ ...s, spendLimitRupees: Number(e.target.value) }))}
                    className="w-full accent-[#1F5C38]"
                    aria-label="Monthly spend limit in rupees"
                  />
                  <div className="flex justify-between text-[11px] font-mono-num text-[#4F4738] dark:text-[#CFC8B9]">
                    <span>Spent this month: ₹{state.currentMonthSpendRupees}</span>
                    <span>Limit: ₹{state.spendLimitRupees}</span>
                  </div>
                </>
              ) : (
                <p className="text-[11px] text-[#4F4738] dark:text-[#CFC8B9]">
                  Spend limit paused—you stay fully in control with zero loss-framed nudges.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Reward Control & Pilot Business Case Calculator */}
      <section className="rounded-2xl p-6 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-[#9A4B26] dark:text-[#E6A73A] inline-flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              Pilot Business Case &amp; Reward Control (Assumptions Until Pilot Data Replaces Them)
            </div>
            <h2 className="text-xl sm:text-2xl font-display font-bold mt-0.5">
              Net Benefit, Break-Even Orders &amp; Combined Cap Model
            </h2>
          </div>
          <span className="text-xs text-[#4F4738] dark:text-[#CFC8B9]">
            3–5 colleges · 8–12 week treated vs control pilot
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {[
              { label: 'Participating students', value: participants, min: 200, max: 5000, step: 100, set: setParticipants, fmt: (v: number) => `${v}` },
              { label: 'Additional orders / student', value: additionalOrders, min: 0.5, max: 6, step: 0.1, set: setAdditionalOrders, fmt: (v: number) => `${v.toFixed(1)}` },
              { label: 'Contribution / order (₹)', value: contributionPerOrder, min: 15, max: 90, step: 1, set: setContributionPerOrder, fmt: (v: number) => `₹${v}` },
              { label: 'Target reward cost / student (₹)', value: rewardCostPerStudent, min: 10, max: 180, step: 5, set: setRewardCostPerStudent, fmt: (v: number) => `₹${v}` },
              { label: 'Monthly cap / student (₹)', value: monthlyCapPerStudent, min: 30, max: 200, step: 5, set: setMonthlyCapPerStudent, fmt: (v: number) => `₹${v}` },
              { label: 'Combined cap (% of order value)', value: combinedCapPct, min: 3, max: 20, step: 1, set: setCombinedCapPct, fmt: (v: number) => `${v}%` },
            ].map((ctl) => (
              <div key={ctl.label} className="space-y-1">
                <div className="flex justify-between font-semibold">
                  <span>{ctl.label}</span>
                  <span className="font-mono-num text-[#1F5C38] dark:text-[#74CE8B]">{ctl.fmt(ctl.value)}</span>
                </div>
                <input
                  type="range"
                  min={ctl.min}
                  max={ctl.max}
                  step={ctl.step}
                  value={ctl.value}
                  onChange={(e) => ctl.set(Number(e.target.value))}
                  className="w-full accent-[#9A4B26]"
                />
              </div>
            ))}
            <div className="sm:col-span-2 grid grid-cols-2 gap-3 pt-1">
              <label className="text-[11px] font-semibold space-y-1">
                <span>Avg qualifying basket (₹)</span>
                <input
                  type="number"
                  min={65}
                  value={avgOrderValue}
                  onChange={(e) => setAvgOrderValue(Math.max(65, Number(e.target.value)))}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15 font-mono-num"
                />
              </label>
              <label className="text-[11px] font-semibold space-y-1">
                <span>Avg qualifying orders / mo</span>
                <input
                  type="number"
                  min={1}
                  value={ordersPerMonth}
                  onChange={(e) => setOrdersPerMonth(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-1.5 rounded-lg bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15 font-mono-num"
                />
              </label>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl p-5 bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/15 dark:border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#4F4738] dark:text-[#CFC8B9]">Net Benefit (Assumed Pilot)</span>
              <span
                className={`text-xl font-display font-bold font-mono-num ${
                  economics.netBenefit >= 0
                    ? 'text-[#1F5C38] dark:text-[#74CE8B]'
                    : 'text-[#9E2A2B] dark:text-[#FCA5A5]'
                }`}
              >
                ₹{economics.netBenefit.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-[11px] font-mono-num space-y-1.5 pt-2 border-t border-[#9A4B26]/10 dark:border-white/10">
              <div className="flex justify-between">
                <span>Gross incremental contribution</span>
                <span>₹{economics.totalGrossContribution.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Capped reward cost ({economics.capApplied ? 'Cap Applied' : 'Within Cap'})</span>
                <span>₹{economics.totalRewardCost.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Break-even additional orders / student</span>
                <span className="font-bold text-[#9A4B26] dark:text-[#E6A73A]">
                  {economics.breakEvenAdditionalOrders} orders
                </span>
              </div>
              <div className="flex justify-between">
                <span>Reward share of order value</span>
                <span>{economics.rewardShareOfOrderValuePct}%</span>
              </div>
            </div>
            <p className="text-[10px] text-[#4F4738] dark:text-[#CFC8B9] pt-1">
              No blanket discounts. No reward that depends on spending more. Combined cap shares budget with Campus Streaks.
            </p>
          </div>
        </div>
      </section>

      {/* Stakeholders, Risks & Mitigations */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl p-5 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-3">
          <h3 className="text-base font-display font-bold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#1F5C38] dark:text-[#74CE8B]" />
            Stakeholders &amp; Pilot Rollout
          </h3>
          <ul className="space-y-2 text-xs text-[#4F4738] dark:text-[#CFC8B9]">
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Students:</strong> Verified cohort calendar protection, self-set targets &amp; spend limits.</li>
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Campus Coordinator:</strong> Coordinator-only updates to Tier A/B calendars (prevents tampering).</li>
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Restaurants:</strong> Steadier Monday–Sunday weekly demand instead of chaotic promo spikes.</li>
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Operations Team:</strong> Tracks incremental orders, 8-week retention, group-order share &amp; abuse alerts.</li>
          </ul>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-3">
          <h3 className="text-base font-display font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#9A4B26] dark:text-[#E6A73A]" />
            Risks &amp; Mitigations
          </h3>
          <ul className="space-y-2 text-xs text-[#4F4738] dark:text-[#CFC8B9]">
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Calendar upkeep:</strong> Coordinator-only edits with Tier A/B fallback.</li>
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Gaming &amp; fraud:</strong> Low ₹65 min basket, tier-scaled rewards, 3+ distinct accounts &amp; device checks.</li>
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Reward overrun:</strong> Per-student monthly cap + combined cap with Campus Streaks.</li>
            <li><strong className="text-[#1A241C] dark:text-[#FBF6EC]">Overspending optics:</strong> Self-set targets, spend limits, anytime opt-out, zero loss-framed copy.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
