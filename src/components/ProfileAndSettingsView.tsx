import { BarChart3, Globe, Moon, Recycle, ShieldCheck, Sliders, Sun, Type, WifiOff } from 'lucide-react';
import { LANGUAGE_LABELS } from '../data/translations';
import { STUDENT_SEGMENTS, STUDENT_ZONES } from '../data/seed';
import type { LanguageCode, StudentSegmentId, StudentZoneId } from '../types/domain';

interface ProfileAndSettingsViewProps {
  studentName: string;
  segment: StudentSegmentId;
  zoneId: StudentZoneId;
  verificationType: 'College Email' | 'Student ID' | 'Coaching ID' | 'Email / Phone' | 'Work ID';
  verificationHandle: string;
  theme: 'dark' | 'light';
  lowDataMode: boolean;
  largeTextMode: boolean;
  antiImpulseEnabled: boolean;
  language: LanguageCode;
  onToggleTheme: () => void;
  onToggleLowData: () => void;
  onToggleLargeText: () => void;
  onToggleAntiImpulse: () => void;
  onSelectLanguage: (lang: LanguageCode) => void;
  onOpenOnboarding: () => void;
  onOpenResearchHub: () => void;
  onSignOut?: () => void;
}

const DEMAND_HEATMAP = [
  { window: '07:00 – 09:30', label: 'Breakfast & Coaching Start', z1: 42, z2: 58, z3: 84 },
  { window: '12:30 – 14:30', label: 'Lunch Break Peak', z1: 68, z2: 71, z3: 95 },
  { window: '19:30 – 21:45', label: 'Dinner & Pre-Curfew Surge', z1: 96, z2: 91, z3: 78 },
  { window: '23:00 – 02:30', label: 'Night-Study & Late Shift', z1: 74, z2: 65, z3: 44 },
];

export function ProfileAndSettingsView({
  studentName,
  segment,
  zoneId,
  verificationType,
  verificationHandle,
  theme,
  lowDataMode,
  largeTextMode,
  antiImpulseEnabled,
  language,
  onToggleTheme,
  onToggleLowData,
  onToggleLargeText,
  onToggleAntiImpulse,
  onSelectLanguage,
  onOpenOnboarding,
  onOpenResearchHub,
  onSignOut,
}: ProfileAndSettingsViewProps) {
  const segObj = STUDENT_SEGMENTS.find((s) => s.id === segment) ?? STUDENT_SEGMENTS[0];
  const zoneObj = STUDENT_ZONES.find((z) => z.id === zoneId) ?? STUDENT_ZONES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Student Profile, Accessibility &amp; Admin Forecast</h1>
          <p className="text-xs sm:text-sm text-[#4E4738] dark:text-[#C9C2B2]">
            Multilingual support, Low-Data mode for weak hostel Wi-Fi, and Phase 2 Zone Batching demand forecast.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs sm:text-sm font-semibold"
            >
              3D Village Home / Switch Account
            </button>
          )}
          <button
            type="button"
            onClick={onOpenResearchHub}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#7A4826] text-[#FBF7EE] text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Open Research Kit &amp; Pitch Deck
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Identity & Verification */}
        <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-[#7A4826] dark:text-[#E3A857] font-semibold inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                Verified via {verificationType}
              </div>
              <h2 className="text-lg font-bold mt-1">{studentName}</h2>
              <div className="text-xs font-mono text-[#4E4738] dark:text-[#C9C2B2]">
                {verificationHandle}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenOnboarding}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Sliders className="w-3.5 h-3.5" />
              Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl p-3 bg-black/5 dark:bg-[#0E1812]">
              <div className="text-[#4E4738] dark:text-[#C9C2B2]">Active Student Segment</div>
              <div className="font-semibold mt-0.5">
                {segObj.id} · {segObj.title}
              </div>
            </div>
            <div className="rounded-xl p-3 bg-black/5 dark:bg-[#0E1812]">
              <div className="text-[#4E4738] dark:text-[#C9C2B2]">Primary Delivery Zone</div>
              <div className="font-semibold mt-0.5">{zoneObj.name}</div>
            </div>
          </div>

          {/* Reusable Container Return Points */}
          <div className="rounded-xl p-4 bg-black/5 dark:bg-[#0E1812] space-y-2 text-xs">
            <div className="font-bold inline-flex items-center gap-1.5 text-[#7A4826] dark:text-[#E3A857]">
              <Recycle className="w-4 h-4" />
              Reusable Steel Dabba Return Points
            </div>
            <ul className="space-y-1 text-[#4E4738] dark:text-[#C9C2B2]">
              <li>· Zone 1: Kaveri Hostel Main Gate Security Rack (24x7 drop bin)</li>
              <li>· Zone 2: Vidya Nagar PG Street Medical Corner Counter</li>
              <li>· Zone 3 &amp; 4: Sankalp Coaching Reception &amp; Library East Veranda</li>
            </ul>
          </div>
        </section>

        {/* Accessibility, Theme & Language */}
        <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
          <h2 className="text-base font-bold">Accessibility, Language &amp; Display</h2>

          <div className="space-y-2">
            <div className="text-xs font-semibold inline-flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982]" />
              Interface Language (English, Hindi, Telugu, Tamil)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['en', 'hi', 'te', 'ta'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onSelectLanguage(code)}
                  className={`min-h-[42px] px-3 py-1.5 rounded-xl text-xs font-semibold ${
                    language === code
                      ? 'bg-[#1F5134] text-[#FBF7EE]'
                      : 'bg-black/5 dark:bg-[#0E1812] text-[#4E4738] dark:text-[#C9C2B2]'
                  }`}
                >
                  {LANGUAGE_LABELS[code]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <button
              type="button"
              onClick={onToggleTheme}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-black/5 dark:bg-[#0E1812] flex items-center justify-between"
            >
              <span className="font-semibold inline-flex items-center gap-2">
                {theme === 'dark' ? <Moon className="w-4 h-4 text-[#E3A857]" /> : <Sun className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982]" />}
                Appearance: {theme === 'dark' ? 'Hearth Night (Dark Green)' : 'Sunlit Cream (Village Light)'}
              </span>
              <span className="text-[#1F5134] dark:text-[#6AC982] font-semibold">Switch</span>
            </button>

            <button
              type="button"
              onClick={onToggleLowData}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-black/5 dark:bg-[#0E1812] flex items-center justify-between"
            >
              <span className="font-semibold inline-flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-[#E3A857]" />
                Low-Data Mode (Crash-proof peak hours &amp; weak hostel Wi-Fi)
              </span>
              <span className={lowDataMode ? 'text-[#7A4826] dark:text-[#E3A857] font-bold' : 'opacity-70'}>
                {lowDataMode ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleLargeText}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-black/5 dark:bg-[#0E1812] flex items-center justify-between"
            >
              <span className="font-semibold inline-flex items-center gap-2">
                <Type className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982]" />
                Large Text Accessibility Scale
              </span>
              <span className={largeTextMode ? 'text-[#7A4826] dark:text-[#E3A857] font-bold' : 'opacity-70'}>
                {largeTextMode ? 'ON' : 'OFF'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleAntiImpulse}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-black/5 dark:bg-[#0E1812] flex items-center justify-between"
            >
              <span className="font-semibold inline-flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#7A4826] dark:text-[#E3A857]" />
                Anti-Impulse Shield (Pause midnight junk &amp; block exam promo spam)
              </span>
              <span className={antiImpulseEnabled ? 'text-[#7A4826] dark:text-[#E3A857] font-bold' : 'opacity-70'}>
                {antiImpulseEnabled ? 'ON' : 'OFF'}
              </span>
            </button>

            <div className="rounded-xl p-3 bg-black/5 dark:bg-[#0E1812] text-[11px] text-[#4E4738] dark:text-[#C9C2B2] space-y-1">
              <div className="font-semibold text-[#162219] dark:text-[#FBF7EE]">
                Data Minimalism &amp; Blind Fairness Protection (Always ON)
              </div>
              <p>
                · Detailed meal logs auto-purge after 7 days (zero behavioral ad tracking or device-based dynamic pricing).
              </p>
              <p>
                · Blind Fairness Rating: Riders never see which student left a rating, preventing retaliation on future orders.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Phase 2 Admin / Kitchen Forecast View (Feature 24) */}
      <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">
              Kitchen &amp; Operations Demand Forecast (Phase 2 Mock Dashboard)
            </h2>
            <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
              Simulated hourly zone demand index to forecast Zone Batching &amp; Pickup Shelf prep (clearly labelled mock forecast).
            </p>
          </div>
          <span className="text-xs font-mono-num text-[#7A4826] dark:text-[#E3A857]">
            Target Batch Efficiency: 3.4 orders / rider trip (Hypothesis)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#5E3A22]/10 dark:border-white/10 text-[#4E4738] dark:text-[#C9C2B2]">
                <th className="py-2 pr-4">Time Window</th>
                <th className="py-2 pr-4">Student Rhythm</th>
                <th className="py-2 pr-4">Hostel Cluster (Z1)</th>
                <th className="py-2 pr-4">PG Street (Z2)</th>
                <th className="py-2">Coaching Hub (Z3)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5E3A22]/10 dark:divide-white/10 font-mono-num">
              {DEMAND_HEATMAP.map((row) => (
                <tr key={row.window}>
                  <td className="py-2.5 pr-4 font-semibold">{row.window}</td>
                  <td className="py-2.5 pr-4 font-sans">{row.label}</td>
                  <td className="py-2.5 pr-4">
                    <span className={row.z1 > 85 ? 'text-[#1F5134] dark:text-[#6AC982] font-bold' : ''}>{row.z1}%</span>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className={row.z2 > 85 ? 'text-[#1F5134] dark:text-[#6AC982] font-bold' : ''}>{row.z2}%</span>
                  </td>
                  <td className="py-2.5">
                    <span className={row.z3 > 85 ? 'text-[#E3A857] font-bold' : ''}>{row.z3}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
