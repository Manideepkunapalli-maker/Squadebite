import { useState } from 'react';
import { AlertTriangle, BellOff, Lock, ShieldCheck, Smartphone, X } from 'lucide-react';
import { STUDENT_ZONES } from '../data/seed';
import { evaluateCurfewStatus } from '../lib/pricing';
import type { StudentZoneId } from '../types/domain';

interface CheckoutModalProps {
  open: boolean;
  zoneId: StudentZoneId;
  studentName: string;
  totalAmount: number;
  feesSaved: number;
  plasticSavedGrams: number;
  itemSummary: string;
  pickupMode: boolean;
  onClose: () => void;
  onConfirmOrder: (details: {
    addressLabel: string;
    bagTagPrefix: string;
    substitutionPolicy: 'Auto-Refund if unavailable' | 'Ping via masked chat first';
    upiProtectionMode: 'Instant UPI Escrow (15s auto-release)' | 'Pay on Gate OTP';
    breakSlotLabel: string;
    studyModeEnabled: boolean;
    womenSafetyEnabled: boolean;
    curfewNote: string;
    pickupMode: boolean;
  }) => void;
}

export function CheckoutModal({
  open,
  zoneId,
  studentName,
  totalAmount,
  feesSaved,
  plasticSavedGrams,
  itemSummary,
  pickupMode: initialPickup,
  onClose,
  onConfirmOrder,
}: CheckoutModalProps) {
  const zone = STUDENT_ZONES.find((z) => z.id === zoneId) ?? STUDENT_ZONES[0];
  const [blockName, setBlockName] = useState(
    zoneId === 'Z1' ? 'Hostel Block C' : zoneId === 'Z2' ? 'Lakshmi PG Lane 14' : 'East Study Wing'
  );
  const [floorLabel, setFloorLabel] = useState('Floor 2');
  const [roomLabel, setRoomLabel] = useState(zoneId === 'Z3' ? 'Batch B4 Desk' : 'Room 214');
  const [breakSlotLabel, setBreakSlotLabel] = useState('Deliver Now (Batched)');
  const [substitutionPolicy, setSubstitutionPolicy] = useState<
    'Auto-Refund if unavailable' | 'Ping via masked chat first'
  >('Auto-Refund if unavailable');
  const [upiProtectionMode, setUpiProtectionMode] = useState<
    'Instant UPI Escrow (15s auto-release)' | 'Pay on Gate OTP'
  >('Instant UPI Escrow (15s auto-release)');

  const [studyModeEnabled, setStudyModeEnabled] = useState(true);
  const [studySlot, setStudySlot] = useState('Mock Exam / Lecture until 21:30');
  const [womenSafetyEnabled, setWomenSafetyEnabled] = useState(true);
  const [pickupMode, setPickupMode] = useState(initialPickup);
  const [simulatedHour, setSimulatedHour] = useState(21);
  const [formError, setFormError] = useState<string | null>(null);

  if (!open) return null;

  const curfew = evaluateCurfewStatus(26, zone.curfewHour24, simulatedHour, 40);
  const bagTagPrefix = `${studentName.toUpperCase()} · ${blockName.toUpperCase().slice(0, 12)} · ${roomLabel.toUpperCase()}`;

  const handlePlace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockName.trim() || !roomLabel.trim()) {
      setFormError('Please specify your block/building and room/desk so orders never mix up at the gate.');
      return;
    }
    setFormError(null);
    onConfirmOrder({
      addressLabel: pickupMode
        ? `${zone.handoffSpot} (Pickup · ₹0 Delivery)`
        : `${blockName.trim()} · ${floorLabel.trim()} · ${roomLabel.trim()} · Gate: ${zone.landmark}`,
      bagTagPrefix,
      substitutionPolicy,
      upiProtectionMode,
      breakSlotLabel,
      studyModeEnabled,
      womenSafetyEnabled,
      curfewNote: curfew.message,
      pickupMode,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#FBF7EE] dark:bg-[#15241B] text-[#162219] dark:text-[#FBF7EE] border border-[#5E3A22]/15 dark:border-white/15 p-6 my-auto shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#7A4826] dark:text-[#E3A857]">
              Simulated UPI Checkout · Zero Dark Patterns · ₹0 Pre-Selected Tip
            </p>
            <h2 id="checkout-title" className="text-xl font-bold mt-0.5">
              Safe Handoff &amp; Study Mode Checkout
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#5E3A22]/15 dark:border-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handlePlace} className="space-y-4">
          <div className="rounded-xl p-3.5 bg-white/75 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10 text-xs space-y-1">
            <div className="font-semibold text-sm">{itemSummary}</div>
            <div className="flex items-center justify-between text-[#4E4738] dark:text-[#C9C2B2]">
              <span>Final Locked Total (₹0 forced tip · ₹0 rain/surge)</span>
              <span className="font-mono-num text-base font-bold text-[#162219] dark:text-[#FBF7EE]">
                ₹{totalAmount}
              </span>
            </div>
            <div className="text-[#7A4826] dark:text-[#E3A857]">
              Saved ₹{feesSaved} vs normal apps · {plasticSavedGrams}g plastic avoided
            </div>
          </div>

          {/* Structured Zone Pin & Anti-Mixup Bag Tag */}
          <div className="space-y-2">
            <div className="text-sm font-medium">
              Exact Student Zone Drop ({zone.name}) — Prevents Hostel Gate Mix-Ups
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label htmlFor="chk-block" className="block text-[11px] text-[#4E4738] dark:text-[#C9C2B2] mb-1">
                  Block / PG Building
                </label>
                <input
                  id="chk-block"
                  type="text"
                  value={blockName}
                  onChange={(e) => setBlockName(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15"
                />
              </div>
              <div>
                <label htmlFor="chk-floor" className="block text-[11px] text-[#4E4738] dark:text-[#C9C2B2] mb-1">
                  Floor / Wing
                </label>
                <input
                  id="chk-floor"
                  type="text"
                  value={floorLabel}
                  onChange={(e) => setFloorLabel(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15"
                />
              </div>
              <div>
                <label htmlFor="chk-room" className="block text-[11px] text-[#4E4738] dark:text-[#C9C2B2] mb-1">
                  Room / Desk / Flat
                </label>
                <input
                  id="chk-room"
                  type="text"
                  value={roomLabel}
                  onChange={(e) => setRoomLabel(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15"
                />
              </div>
            </div>
            <div className="text-[11px] font-mono text-[#7A4826] dark:text-[#E3A857]">
              Printed Anti-Mixup Bag Tag: {bagTagPrefix} · Gate Pin: {zone.landmark}
            </div>
          </div>

          {/* Break Scheduling, Zero Silent Substitution, UPI Hang Protection */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
            <div>
              <label htmlFor="chk-slot" className="block text-[11px] text-[#4E4738] dark:text-[#C9C2B2] mb-1">
                Delivery / Break Window
              </label>
              <select
                id="chk-slot"
                value={breakSlotLabel}
                onChange={(e) => setBreakSlotLabel(e.target.value)}
                className="w-full min-h-[40px] rounded-xl px-2.5 py-1.5 bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15"
              >
                <option value="Deliver Now (Batched)">Deliver Now (Batched)</option>
                <option value="Hold for Lunch Break (13:15)">Hold for Break (13:15)</option>
                <option value="Tomorrow Breakfast (08:15)">Tomorrow 08:15 Breakfast</option>
              </select>
            </div>
            <div>
              <label htmlFor="chk-sub" className="block text-[11px] text-[#4E4738] dark:text-[#C9C2B2] mb-1">
                If Item Unavailable
              </label>
              <select
                id="chk-sub"
                value={substitutionPolicy}
                onChange={(e) =>
                  setSubstitutionPolicy(e.target.value as 'Auto-Refund if unavailable' | 'Ping via masked chat first')
                }
                className="w-full min-h-[40px] rounded-xl px-2.5 py-1.5 bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15"
              >
                <option value="Auto-Refund if unavailable">Auto-Refund (Never swap silently)</option>
                <option value="Ping via masked chat first">Ping via masked chat first</option>
              </select>
            </div>
            <div>
              <label htmlFor="chk-upi" className="block text-[11px] text-[#4E4738] dark:text-[#C9C2B2] mb-1">
                UPI Hang Protection
              </label>
              <select
                id="chk-upi"
                value={upiProtectionMode}
                onChange={(e) =>
                  setUpiProtectionMode(
                    e.target.value as 'Instant UPI Escrow (15s auto-release)' | 'Pay on Gate OTP'
                  )
                }
                className="w-full min-h-[40px] rounded-xl px-2.5 py-1.5 bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15"
              >
                <option value="Instant UPI Escrow (15s auto-release)">UPI Escrow (15s auto-release)</option>
                <option value="Pay on Gate OTP">Pay on Gate OTP (Zero debit risk)</option>
              </select>
            </div>
          </div>

          {/* Curfew-Aware ETA Check */}
          <div
            className={`rounded-xl p-3.5 border text-xs space-y-2 ${
              curfew.isAtRisk
                ? 'bg-[#1F5134]/15 border-[#1F5134]/50'
                : 'bg-[#7A4826]/10 border-[#7A4826]/30'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold inline-flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Curfew-Aware ETA Check
              </span>
              <div className="flex items-center gap-1.5">
                <label htmlFor="chk-hour" className="text-[11px] opacity-80">
                  Test Hour:
                </label>
                <select
                  id="chk-hour"
                  value={simulatedHour}
                  onChange={(e) => setSimulatedHour(Number(e.target.value))}
                  className="rounded-lg px-2 py-1 text-xs bg-white dark:bg-[#0E1812] border border-white/15"
                >
                  <option value={13}>13:40 (Lunch)</option>
                  <option value={20}>20:40 (Evening)</option>
                  <option value={21}>21:40 (Near Curfew)</option>
                </select>
              </div>
            </div>
            <p>{curfew.message}</p>
            {curfew.isAtRisk && !pickupMode && (
              <button
                type="button"
                onClick={() => setPickupMode(true)}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-[#1F5134] text-[#FBF7EE] font-semibold"
              >
                Switch to Main Gate Security Bay Handoff
              </button>
            )}
          </div>

          {/* Study Mode + Women-Safety Mode */}
          <div className="space-y-2.5">
            <label className="flex items-start gap-3 p-3 rounded-xl bg-white/60 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={studyModeEnabled}
                onChange={(e) => setStudyModeEnabled(e.target.checked)}
                className="w-4 h-4 mt-1 accent-[#7A4826]"
              />
              <div className="text-xs flex-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <BellOff className="w-3.5 h-3.5 text-[#7A4826] dark:text-[#E3A857]" />
                  Study Mode (Class / Coaching / Exam Hold)
                </div>
                <p className="text-[#4E4738] dark:text-[#C9C2B2] mt-0.5">
                  Rider waits at {zone.handoffSpot} and sends one silent “walk down in 2 min” alert—zero repeated calls during {studySlot}.
                </p>
                {studyModeEnabled && (
                  <input
                    type="text"
                    aria-label="Study schedule note"
                    value={studySlot}
                    onChange={(e) => setStudySlot(e.target.value)}
                    className="mt-2 w-full rounded-lg px-2.5 py-1.5 bg-white dark:bg-[#15241B] border border-[#5E3A22]/15 dark:border-white/15"
                  />
                )}
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-xl bg-white/60 dark:bg-[#0E1812] border border-[#5E3A22]/10 dark:border-white/10 cursor-pointer">
              <input
                type="checkbox"
                checked={womenSafetyEnabled}
                onChange={(e) => setWomenSafetyEnabled(e.target.checked)}
                className="w-4 h-4 mt-1 accent-[#7A4826]"
              />
              <div className="text-xs">
                <div className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#7A4826] dark:text-[#E3A857]" />
                  Women-Safety &amp; OTP-Locked Delivery
                </div>
                <p className="text-[#4E4738] dark:text-[#C9C2B2] mt-0.5">
                  4-digit Handoff OTP (riders CANNOT mark Delivered without it) + Gate-only night pickup + Masked virtual phone + Share-ETA link.
                </p>
              </div>
            </label>
          </div>

          <div className="rounded-xl p-3 bg-black/5 dark:bg-white/5 text-xs flex items-center gap-2 text-[#4E4738] dark:text-[#C9C2B2]">
            <Lock className="w-4 h-4 shrink-0 text-[#7A4826] dark:text-[#E3A857]" />
            <span>
              Scam &amp; Failed-UPI Shield: Rider never sees your phone number; failed UPI locks release automatically within 15s.
            </span>
          </div>

          {formError && (
            <p role="alert" className="text-sm font-medium text-[#1F5134] dark:text-[#6AC982]">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#1F5134] text-[#FBF7EE] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-105"
          >
            <Smartphone className="w-4 h-4" />
            Pay ₹{totalAmount} ({upiProtectionMode === 'Pay on Gate OTP' ? 'Reserve & Pay on Gate OTP' : 'Simulated UPI Escrow'})
          </button>
        </form>
      </div>
    </div>
  );
}
