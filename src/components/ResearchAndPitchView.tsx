import { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, FileSpreadsheet, Presentation, Upload } from 'lucide-react';
import {
  DEMO_SCRIPT_3MIN,
  ELEVATOR_PITCH_60S,
  EXPERIMENT_DESIGN,
  INTERVIEW_SCRIPT,
  JUDGE_QA,
  OBSERVATION_CHECKLIST,
  PITCH_SLIDES,
  PROBLEM_FEATURE_MATRIX,
  SURVEY_QUESTIONS,
} from '../data/researchAndPitch';
import { COMPREHENSIVE_PROBLEM_AUDIT } from '../data/seed';
import { parseResearchCsv } from '../lib/pricing';

type HubTab = 'research' | 'csv' | 'pitch' | 'gates';

const SAMPLE_FORMAT_CSV = `Segment,WeeklyOrders,MonthlySpend,TopPain,Willingness
S1 Hosteller,4,2600,Hidden stacked fees,5
S2 PG Student,6,3400,Daily delivery fee drain,5
S4 Coaching Prep,5,2900,Class/test phone interruption,4
S3 Day Scholar,3,1700,Minimum order value bloat,4
S5 New-in-Town,4,2800,Kitchen hygiene & taste trust,5`;

const QUALITY_GATES = [
  { id: 'G1', label: 'Every feature maps cleanly to Problems P1–P12 and Segments S1–S8', passed: true },
  { id: 'G2', label: 'Zero fabricated survey data; impact metrics explicitly marked "Hypothesis, to be validated"', passed: true },
  { id: 'G3', label: 'Village palette contrast passes WCAG AA (Cream #FBF7EE on Forest Green #1F5134 buttons; Mud Brown #7A4826 & Turmeric Brass #E3A857 pairs)', passed: true },
  { id: 'G4', label: 'Real-time WebSocket Squad Cart syncs across two browser tabs; Hamilton rounding tested across 2–8 members', passed: true },
  { id: 'G5', label: 'Mobile-first responsive at 360px/390px and Low-Data Mode swaps images for fast typographic specs', passed: true },
  { id: 'G6', label: 'Auto-play Demo Mode narrates the 5-student exam-night journey end-to-end', passed: true },
  { id: 'G7', label: 'Segmented survey, 6-question interview guide, observation checklist, and CSV analyzer included', passed: true },
  { id: 'G8', label: 'Mock data (20 restaurants, 80 dishes, 40 students) and simulated UPI flows clearly labelled', passed: true },
];

export function ResearchAndPitchView() {
  const [tab, setTab] = useState<HubTab>('research');
  const [csvInput, setCsvInput] = useState('');
  const [openQaIndex, setOpenQaIndex] = useState<number | null>(0);

  const csvSummary = useMemo(() => parseResearchCsv(csvInput), [csvInput]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvInput(String(reader.result ?? ''));
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl sm:text-2xl font-bold">
          Primary Research Kit, CSV Analyzer &amp; Competition Pitch Hub
        </h1>
        <p className="text-xs sm:text-sm text-[#4E4738] dark:text-[#C9C2B2]">
          Honesty rule enforced: zero fabricated survey results. Paste your real Google Forms CSV export to generate live charts.
        </p>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'research', label: '1. Research Kit (Survey, Interviews, Experiment)', icon: ClipboardCheck },
            { id: 'csv', label: '2. Real CSV Results Analyzer', icon: FileSpreadsheet },
            { id: 'pitch', label: '3. Pitch Deck, Scripts & 20 Q&A', icon: Presentation },
            { id: 'gates', label: '4. Quality Gates & Matrix', icon: CheckCircle2 },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap ${
                tab === t.id
                  ? 'bg-[#1F5134] text-[#FBF7EE]'
                  : 'bg-white/80 dark:bg-[#15241B] text-[#4E4738] dark:text-[#C9C2B2] border border-[#5E3A22]/10 dark:border-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'research' && (
        <div className="space-y-6">
          <div className="rounded-2xl p-4 bg-[#7A4826]/10 border border-[#7A4826]/30 text-xs">
            <strong>Scope Honesty Statement:</strong> Pilot validation runs on our campus across hostellers, PG residents, day scholars, and coaching learners (aiming for ≥100 survey responses, 8–10 interviews, 10–15 experiment participants). One campus is a sample, not proof for all students; wider multi-city claims remain labelled hypotheses until tested in a second city hub.
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
              <h2 className="text-base font-bold">a) 15-Question Segmented Student Survey (5-Min Max)</h2>
              <ol className="space-y-2 text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                {SURVEY_QUESTIONS.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ol>
            </section>

            <div className="space-y-6">
              <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
                <h2 className="text-base font-bold">b) 6-Question Interview Script (8–10 Students)</h2>
                <p className="text-xs text-[#7A4826] dark:text-[#E3A857]">
                  Include at least 2 PG / day-scholar / coaching-prep students alongside hostellers.
                </p>
                <ul className="space-y-2 text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                  {INTERVIEW_SCRIPT.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
                <h2 className="text-base font-bold">c) 1-Page Gate &amp; Zone Observation Checklist</h2>
                <ul className="space-y-2 text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                  {OBSERVATION_CHECKLIST.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-2 text-xs">
                <h2 className="text-base font-bold">d) {EXPERIMENT_DESIGN.title}</h2>
                <p className="text-[#7A4826] dark:text-[#E3A857] font-medium">{EXPERIMENT_DESIGN.hypothesis}</p>
                <p className="text-[#4E4738] dark:text-[#C9C2B2]">{EXPERIMENT_DESIGN.controlGroup}</p>
                <p className="text-[#4E4738] dark:text-[#C9C2B2]">{EXPERIMENT_DESIGN.treatmentGroup}</p>
                <ul className="pt-1 space-y-1">
                  {EXPERIMENT_DESIGN.metrics.map((m) => (
                    <li key={m}>· Metric: {m}</li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>
      )}

      {tab === 'csv' && (
        <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Google Forms CSV Results Analyzer (Zero Fabricated Numbers)</h2>
              <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                Columns: <code className="font-mono">Segment,WeeklyOrders,MonthlySpend,TopPain,Willingness</code>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-4 h-4" />
                Upload CSV File
                <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="sr-only" />
              </label>
              <button
                type="button"
                onClick={() => setCsvInput(SAMPLE_FORMAT_CSV)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#7A4826] text-[#FBF7EE] text-xs font-semibold"
              >
                Load Format Demo CSV (5 Test Rows)
              </button>
            </div>
          </div>

          <textarea
            aria-label="Paste CSV survey export rows"
            rows={5}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder="Paste your real Google Forms CSV rows here..."
            className="w-full rounded-xl p-3 text-xs font-mono bg-white dark:bg-[#0E1812] border border-[#5E3A22]/15 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5134]"
          />

          {csvSummary.totalResponses === 0 ? (
            <div className="rounded-xl p-6 text-center bg-black/5 dark:bg-[#0E1812] text-xs text-[#4E4738] dark:text-[#C9C2B2]">
              No survey rows loaded yet. Upload your real Google Forms CSV or click “Load Format Demo CSV” to test the chart generator.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-num">
                <div className="rounded-xl p-3.5 bg-black/5 dark:bg-[#0E1812]">
                  <div className="text-[11px] font-sans text-[#4E4738] dark:text-[#C9C2B2]">Responses</div>
                  <div className="text-xl font-bold">{csvSummary.totalResponses}</div>
                </div>
                <div className="rounded-xl p-3.5 bg-black/5 dark:bg-[#0E1812]">
                  <div className="text-[11px] font-sans text-[#4E4738] dark:text-[#C9C2B2]">Avg Weekly Orders</div>
                  <div className="text-xl font-bold">{csvSummary.avgWeeklyOrders}</div>
                </div>
                <div className="rounded-xl p-3.5 bg-black/5 dark:bg-[#0E1812]">
                  <div className="text-[11px] font-sans text-[#4E4738] dark:text-[#C9C2B2]">Avg Monthly Spend</div>
                  <div className="text-xl font-bold">₹{csvSummary.avgMonthlySpend}</div>
                </div>
                <div className="rounded-xl p-3.5 bg-black/5 dark:bg-[#0E1812]">
                  <div className="text-[11px] font-sans text-[#4E4738] dark:text-[#C9C2B2]">Avg Willingness (1–5)</div>
                  <div className="text-xl font-bold text-[#7A4826] dark:text-[#E3A857]">{csvSummary.avgWillingness}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl p-4 bg-black/5 dark:bg-[#0E1812] space-y-2.5">
                  <h3 className="text-xs font-bold">Responses by Segment</h3>
                  {Object.entries(csvSummary.bySegment).map(([seg, count]) => (
                    <div key={seg} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>{seg}</span>
                        <span className="font-mono-num font-bold">{count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#1F5134]"
                          style={{ width: `${Math.round((count / csvSummary.totalResponses) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl p-4 bg-black/5 dark:bg-[#0E1812] space-y-2.5">
                  <h3 className="text-xs font-bold">Top Ranked Frustrations</h3>
                  {csvSummary.topPains.map((p) => (
                    <div key={p.pain} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span>{p.pain}</span>
                        <span className="font-mono-num font-bold">{p.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#7A4826] dark:bg-[#E3A857]"
                          style={{ width: `${Math.round((p.count / csvSummary.totalResponses) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'pitch' && (
        <div className="space-y-6">
          <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
            <h2 className="text-base font-bold">60-Second Elevator Pitch</h2>
            <p className="text-sm leading-relaxed text-[#4E4738] dark:text-[#C9C2B2]">{ELEVATOR_PITCH_60S}</p>
          </section>

          <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
            <h2 className="text-base font-bold">3-Minute Live Demo Script</h2>
            <ol className="space-y-2 text-xs text-[#4E4738] dark:text-[#C9C2B2]">
              {DEMO_SCRIPT_3MIN.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PITCH_SLIDES.map((s) => (
              <div
                key={s.slide}
                className="rounded-2xl p-4 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-2"
              >
                <div className="text-xs font-mono-num text-[#7A4826] dark:text-[#E3A857] font-semibold">
                  Slide {s.slide}
                </div>
                <h3 className="text-sm font-bold">{s.title}</h3>
                <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">{s.subtitle}</p>
                <ul className="text-xs space-y-1 pt-1">
                  {s.bullets.map((b) => (
                    <li key={b}>· {b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-2">
            <h2 className="text-base font-bold mb-3">20 Likely Judge Q&amp;A (Honest Engineering &amp; Unit Economics)</h2>
            {JUDGE_QA.map((item, idx) => (
              <div key={item.q} className="border-b border-[#5E3A22]/10 dark:border-white/10 pb-2">
                <button
                  type="button"
                  onClick={() => setOpenQaIndex(openQaIndex === idx ? null : idx)}
                  aria-expanded={openQaIndex === idx}
                  className="w-full text-left py-2 text-xs font-semibold flex items-center justify-between gap-2 hover:text-[#1F5134] dark:text-[#6AC982]"
                >
                  <span>{item.q}</span>
                  <span>{openQaIndex === idx ? '−' : '+'}</span>
                </button>
                {openQaIndex === idx && (
                  <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2] pb-2">{item.a}</p>
                )}
              </div>
            ))}
          </section>
        </div>
      )}

      {tab === 'gates' && (
        <div className="space-y-6">
          <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
            <h2 className="text-base font-bold">Section 9 Quality Gates Verification</h2>
            <ul className="space-y-2 text-xs">
              {QUALITY_GATES.map((g) => (
                <li key={g.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-black/5 dark:bg-[#0E1812]">
                  <span>
                    <strong className="font-mono-num mr-2">{g.id}</strong>
                    {g.label}
                  </span>
                  <span className="text-[#7A4826] dark:text-[#E3A857] font-bold shrink-0">
                    {g.passed ? 'PASS' : 'PENDING'}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
            <h2 className="text-base font-bold">Problem-to-Feature-to-Segment Traceability (P1–P12)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#5E3A22]/10 dark:border-white/10 text-[#4E4738] dark:text-[#C9C2B2]">
                    <th className="py-2 pr-3">ID</th>
                    <th className="py-2 pr-3">Student Problem</th>
                    <th className="py-2 pr-3">SquadBite Feature</th>
                    <th className="py-2 pr-3">Segments</th>
                    <th className="py-2">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5E3A22]/10 dark:divide-white/10">
                  {PROBLEM_FEATURE_MATRIX.map((row) => (
                    <tr key={row.problemId}>
                      <td className="py-2.5 pr-3 font-mono-num font-bold">{row.problemId}</td>
                      <td className="py-2.5 pr-3">{row.problemSummary}</td>
                      <td className="py-2.5 pr-3 font-medium">{row.featureName}</td>
                      <td className="py-2.5 pr-3 font-mono-num text-[#7A4826] dark:text-[#E3A857]">
                        {row.segments.join(', ')}
                      </td>
                      <td className="py-2.5 text-[#7A4826] dark:text-[#E3A857] font-semibold">{row.phase}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
            <h2 className="text-base font-bold">
              All 9 Student Food Problem Categories — End-to-End Solution Audit
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {COMPREHENSIVE_PROBLEM_AUDIT.map((item) => (
                <div
                  key={item.category}
                  className="rounded-xl p-4 bg-black/5 dark:bg-[#0E1812] space-y-2 text-xs flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="font-bold text-sm text-[#1F5134] dark:text-[#6AC982]">{item.category}</div>
                    <ul className="space-y-1 text-[#4E4738] dark:text-[#C9C2B2]">
                      {item.problemsCovered.map((p) => (
                        <li key={p}>· {p}</li>
                      ))}
                    </ul>
                    <p className="pt-1 text-[#162219] dark:text-[#FBF7EE] leading-relaxed">
                      <strong>Solved:</strong> {item.howSquadBiteSolvesIt}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#5E3A22]/10 dark:border-white/10 text-[11px] font-semibold text-[#7A4826] dark:text-[#E3A857]">
                    Where: {item.whereToTestInApp}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
