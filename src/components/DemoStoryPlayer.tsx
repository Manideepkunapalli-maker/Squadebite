import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import type { StudentSegmentId } from '../types/domain';

export type AppTab = 'discover' | 'squads' | 'streaks' | 'budget' | 'orders' | 'profile' | 'research';

interface DemoStep {
  title: string;
  narration: string;
  targetTab: AppTab;
  segment?: StudentSegmentId;
}

const DEMO_STEPS: DemoStep[] = [
  {
    title: 'Step 1 · Exam Night Across 5 Student Segments',
    narration:
      '10:15 PM before tomorrow’s exam. Riya (S1 Hosteller), Aarav (S2 PG Street), Kabir (S4 Coaching), Vikram (S6 Budget), and Mahira (S7 Jain) skip watery mess dinner and open Meal Gap Rescue.',
    targetTab: 'discover',
    segment: 'S1',
  },
  {
    title: 'Step 2 · True Price Meter Upfront (Zero Fee Shock)',
    narration:
      'Every dish shows the full True Price upfront—packaging, ₹3 platform fee, batched delivery, and GST—plus Health Score, walk-in menu comparison, and Own-Kitchen / Jain verification.',
    targetTab: 'discover',
    segment: 'S7',
  },
  {
    title: 'Step 3 · Real-Time Squad Room + Pool-to-Unlock',
    narration:
      'Friends join Room EXAM5 via link/QR across tabs. Pool-to-Unlock and Zone Batching split the delivery fee to a fraction while keeping odd rupee totals exact.',
    targetTab: 'squads',
    segment: 'S2',
  },
  {
    title: 'Step 4 · Study Mode, Curfew ETA & Gate Safety',
    narration:
      'Order ships with Study Mode (no calls during revision), Curfew-Aware ETA check, and Women-Safety 4-digit Gate OTP + masked rider bridge.',
    targetTab: 'orders',
    segment: 'S4',
  },
  {
    title: 'Step 5 · 1-Tap UPI Settle-Up & Budget Guardian',
    narration:
      'In the Settle-Up Ledger, friends clear exact rupee splits in one tap. Budget Guardian tracks monthly allowance while keeping meals private from guardian surveillance.',
    targetTab: 'budget',
    segment: 'S6',
  },
];

interface DemoStoryPlayerProps {
  open: boolean;
  onClose: () => void;
  onNavigateStep: (tab: AppTab, segment?: StudentSegmentId) => void;
}

export function DemoStoryPlayer({ open, onClose, onNavigateStep }: DemoStoryPlayerProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(true);

  useEffect(() => {
    if (!open) return;
    const step = DEMO_STEPS[stepIdx];
    onNavigateStep(step.targetTab, step.segment);
  }, [open, stepIdx, onNavigateStep]);

  useEffect(() => {
    if (!open || !autoPlaying) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= DEMO_STEPS.length - 1) {
          setAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 5500);
    return () => window.clearInterval(timer);
  }, [open, autoPlaying]);

  if (!open) return null;

  const current = DEMO_STEPS[stepIdx];

  return (
    <aside
      aria-label="Interactive 3-minute story demo guide"
      className="fixed bottom-20 md:bottom-5 right-4 left-4 sm:left-auto sm:w-[440px] z-40 rounded-2xl p-4 bg-[#0E1812] text-[#FBF7EE] border-2 border-[#1F5134] shadow-2xl space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono-num text-[#E3A857]">
            Story Demo · {stepIdx + 1} / {DEMO_STEPS.length}
          </div>
          <h3 className="text-sm font-bold mt-0.5">{current.title}</h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close demo story player"
          className="min-h-[36px] min-w-[36px] rounded-lg bg-[#7A4826]/50 flex items-center justify-center hover:bg-[#7A4826]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-[#C9C2B2] leading-relaxed">{current.narration}</p>

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => setAutoPlaying((p) => !p)}
          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#7A4826] text-[#FBF7EE] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          {autoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {autoPlaying ? 'Pause Auto' : 'Auto-Play'}
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              setAutoPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white/10 text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-40"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={stepIdx === DEMO_STEPS.length - 1}
            onClick={() => {
              setAutoPlaying(false);
              setStepIdx((i) => Math.min(DEMO_STEPS.length - 1, i + 1));
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-bold inline-flex items-center gap-1 disabled:opacity-40"
          >
            Next
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
