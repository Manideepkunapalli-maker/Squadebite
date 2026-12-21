import { useState } from 'react';
import { Check, ShieldCheck, X } from 'lucide-react';
import { STUDENT_SEGMENTS, STUDENT_ZONES } from '../data/seed';
import type { StudentSegmentId, StudentZoneId } from '../types/domain';

interface OnboardingModalProps {
  open: boolean;
  initialSegment: StudentSegmentId;
  initialZone: StudentZoneId;
  initialName: string;
  initialVerification: 'College Email' | 'Student ID' | 'Coaching ID';
  onComplete: (config: {
    studentName: string;
    segment: StudentSegmentId;
    zoneId: StudentZoneId;
    verificationType: 'College Email' | 'Student ID' | 'Coaching ID';
    verificationHandle: string;
    homeState: string;
  }) => void;
  onClose: () => void;
}

const HOME_STATES = ['All Regions', 'North India', 'South India', 'Bihar & UP', 'Odisha & Bengal', 'Gujarat', 'Maharashtra'];

export function OnboardingModal({
  open,
  initialSegment,
  initialZone,
  initialName,
  initialVerification,
  onComplete,
  onClose,
}: OnboardingModalProps) {
  const [studentName, setStudentName] = useState(initialName);
  const [segment, setSegment] = useState<StudentSegmentId>(initialSegment);
  const [zoneId, setZoneId] = useState<StudentZoneId>(initialZone);
  const [verificationType, setVerificationType] = useState<'College Email' | 'Student ID' | 'Coaching ID'>(
    initialVerification
  );
  const [verificationHandle, setVerificationHandle] = useState('riya.btech@student.edu.in');
  const [homeState, setHomeState] = useState('All Regions');
  const [formError, setFormError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      setFormError('Please enter your first name for squad orders.');
      return;
    }
    if (!verificationHandle.trim()) {
      setFormError('Enter your college email, student ID, or coaching roll number.');
      return;
    }
    setFormError(null);
    onComplete({
      studentName: studentName.trim(),
      segment,
      zoneId,
      verificationType,
      verificationHandle: verificationHandle.trim(),
      homeState,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#FBF7EE] dark:bg-[#15241B] text-[#162219] dark:text-[#FBF7EE] border border-[#5E3A22]/15 dark:border-white/15 p-6 my-auto shadow-2xl">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-[#7A4826] dark:text-[#E3A857]">
              Student Verification · Works Beyond One Campus
            </p>
            <h2 id="onboarding-title" className="text-xl font-bold mt-1">
              Set Your Student Profile &amp; Delivery Zone
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close student setup"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#5E3A22]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ob-name" className="block text-sm font-medium mb-1.5">
                First Name (Shown in Squad Cart)
              </label>
              <input
                id="ob-name"
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Riya"
                className="w-full min-h-[44px] rounded-xl px-3.5 py-2 text-sm bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5134]"
              />
            </div>

            <div>
              <label htmlFor="ob-homestate" className="block text-sm font-medium mb-1.5">
                Home-State Comfort Food Preference
              </label>
              <select
                id="ob-homestate"
                value={homeState}
                onChange={(e) => setHomeState(e.target.value)}
                className="w-full min-h-[44px] rounded-xl px-3.5 py-2 text-sm bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5134]"
              >
                {HOME_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium mb-2">
              Student Verification Method (No college email required for coaching/PG learners)
            </span>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {(['College Email', 'Student ID', 'Coaching ID'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => {
                    setVerificationType(method);
                    if (method === 'College Email') setVerificationHandle('riya.btech@student.edu.in');
                    if (method === 'Student ID') setVerificationHandle('STU-2026-4418');
                    if (method === 'Coaching ID') setVerificationHandle('SANKALP-UPSC-902');
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    verificationType === method
                      ? 'bg-[#1F5134] text-[#FBF7EE]'
                      : 'bg-black/5 dark:bg-[#0E1812] text-[#4E4738] dark:text-[#C9C2B2] hover:bg-black/10 dark:hover:bg-white/10'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
            <label htmlFor="ob-verify" className="sr-only">
              Verification ID or Email
            </label>
            <div className="flex items-center gap-2">
              <input
                id="ob-verify"
                type="text"
                value={verificationHandle}
                onChange={(e) => setVerificationHandle(e.target.value)}
                className="flex-1 min-h-[44px] rounded-xl px-3.5 py-2 text-sm font-mono bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5134]"
              />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A4826] dark:text-[#E3A857] shrink-0">
                <ShieldCheck className="w-4 h-4" />
                Verified (Demo)
              </span>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium mb-2">Your Student Segment (S1–S8)</span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STUDENT_SEGMENTS.map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setSegment(seg.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-left text-xs transition-colors border ${
                    segment === seg.id
                      ? 'bg-[#1F5134] text-[#FBF7EE] border-[#1F5134] font-semibold'
                      : 'bg-white/70 dark:bg-[#0E1812] text-[#162219] dark:text-[#FBF7EE] border-[#5E3A22]/10 dark:border-white/10 hover:border-[#1F5134]/50'
                  }`}
                >
                  <div className="font-mono-num text-[11px] opacity-80">{seg.id}</div>
                  <div className="truncate">{seg.shortName}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="ob-zone" className="block text-sm font-medium mb-1.5">
              Student Zone &amp; Pickup Hub
            </label>
            <select
              id="ob-zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value as StudentZoneId)}
              className="w-full min-h-[44px] rounded-xl px-3.5 py-2 text-sm bg-white dark:bg-[#0E1812] border border-[#5E3A22]/20 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5134]"
            >
              {STUDENT_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} ({z.areaType}) {z.pickupFeeWaived ? '— ₹0 Pickup Available' : ''}
                </option>
              ))}
            </select>
          </div>

          {formError && (
            <p role="alert" className="text-sm font-medium text-[#1F5134] dark:text-[#6AC982]">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium text-[#4E4738] dark:text-[#C9C2B2] hover:bg-black/5 dark:hover:bg-white/10"
            >
              Skip for Now
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1F5134] text-[#FBF7EE] font-semibold text-sm inline-flex items-center gap-2 hover:brightness-105 transition-all"
            >
              <Check className="w-4 h-4" />
              Save &amp; Explore Meals
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
