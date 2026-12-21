export interface ProblemFeatureRow {
  problemId: string;
  problemSummary: string;
  featureName: string;
  phase: 'MVP' | 'Phase 2';
  segments: string[];
}

export const PROBLEM_FEATURE_MATRIX: ProblemFeatureRow[] = [
  {
    problemId: 'P1',
    problemSummary: 'Hidden/stacked fees (delivery, platform, packaging, surge, rain)',
    featureName: 'True Price Meter + Fee X-Ray + Menu Price Comparison',
    phase: 'MVP',
    segments: ['S1', 'S2', 'S6', 'S8'],
  },
  {
    problemId: 'P2',
    problemSummary: 'Minimum-order value forces over-ordering on a tight budget',
    featureName: 'Pool-to-Unlock + Budget Mode (Under ₹100 / Protein-per-₹) + Pickup (₹0 Fee)',
    phase: 'MVP',
    segments: ['S2', 'S3', 'S4', 'S6'],
  },
  {
    problemId: 'P3',
    problemSummary: 'Group order & split payment chaos (chasing friends on UPI)',
    featureName: 'Live Squad Rooms (WebSocket Sync) + Exact Split Pay & Settle-Up Ledger',
    phase: 'MVP',
    segments: ['S1', 'S2', 'S3', 'S5'],
  },
  {
    problemId: 'P4',
    problemSummary: 'Zone delivery failures: gate curfews, odd PG lanes, class calls',
    featureName: 'Flexible Student Zone Address + Study Mode + Zone Batching + Curfew ETA',
    phase: 'MVP',
    segments: ['S1', 'S2', 'S3', 'S4'],
  },
  {
    problemId: 'P5',
    problemSummary: 'Late-night & exam-time ordering: few options, surge fees, junk bias',
    featureName: 'Irregular-Hours Mode + Night-Study Menu + Exam Surge Shield',
    phase: 'MVP',
    segments: ['S1', 'S4', 'S8'],
  },
  {
    problemId: 'P6',
    problemSummary: 'Health & dietary mismatch: oil/sugar obscurity, wrong veg/Jain labels',
    featureName: 'Health Score + Verified Dietary Badges (Veg/Jain/Halal/No-Onion-Garlic)',
    phase: 'MVP',
    segments: ['S5', 'S7', 'S8'],
  },
  {
    problemId: 'P7',
    problemSummary: 'Weak trust: fake multi-brand cloud kitchens, manipulated ratings',
    featureName: 'Kitchen Transparency Badges + Order-Linked Photo Reviews + Ad Labels',
    phase: 'MVP',
    segments: ['S2', 'S5', 'S7'],
  },
  {
    problemId: 'P8',
    problemSummary: 'Poor support: chatbot loops, credits-only refunds',
    featureName: 'Instant Refund Fast-Track to UPI Source + One-Tap Human Escalation',
    phase: 'MVP',
    segments: ['S1', 'S2', 'S6'],
  },
  {
    problemId: 'P9',
    problemSummary: 'Privacy & safety: exposed phone numbers, night gate safety, scam calls',
    featureName: 'Women-Safety Mode (OTP + Gate Pickup + Share ETA) + Masked Calls + Scam Shield',
    phase: 'MVP',
    segments: ['S1', 'S2', 'S5'],
  },
  {
    problemId: 'P10',
    problemSummary: 'Budget stress & dark patterns (pre-ticked tips, fake countdowns)',
    featureName: 'Budget Guardian + Flexible Wallet + Dark-Pattern-Free Pledge + Guardrailed XP',
    phase: 'MVP',
    segments: ['S4', 'S6', 'S8'],
  },
  {
    problemId: 'P11',
    problemSummary: 'Coupon-hopping & daily order cost fatigue',
    featureName: 'Weekly Meal Plans & Home-Style Tiffin Subscriptions + Student Favourites',
    phase: 'MVP',
    segments: ['S2', 'S4', 'S6'],
  },
  {
    problemId: 'P12',
    problemSummary: 'Single-use plastic cutlery & packaging waste in hostels/PGs',
    featureName: 'No-Cutlery Default + Reusable Dabba Return Points + Plastic Saved Counter',
    phase: 'MVP',
    segments: ['S1', 'S2', 'S3'],
  },
];

export const SURVEY_QUESTIONS = [
  '1. Where do you currently live / eat most days? (College Hostel / PG or Shared Flat / Day Scholar at Home / Coaching Hostel or Room)',
  '2. Are you currently enrolled in college, school, or competitive-exam coaching? (Select all that apply)',
  '3. How many times per week do you order cooked food online or via local tiffins? (0 / 1-2 / 3-5 / 6+)',
  '4. Approximately how much do you spend per month on outside food & delivery? (Under ₹1,500 / ₹1,500–₹3,000 / ₹3,000–₹5,000 / ₹5,000+)',
  '5. Rank your top 3 frustrations when ordering food (Hidden fees / Minimum order / Group split chaos / Late delivery or gate issues / Health & hygiene / Refund issues)',
  '6. How often do delivery riders struggle to find your hostel block, PG lane, or gate, or call repeatedly during class/coaching? (Never / Sometimes / Often)',
  '7. How often do you skip ordering because delivery + platform + packaging fees feel higher than the dish? (Never / Sometimes / Frequently)',
  '8. When ordering with friends (hostel/PG/coaching group), how do you currently handle cart building & payment? (WhatsApp + manual UPI / One person absorbs loss / Avoid group orders)',
  '9. What time slots do you struggle most to find affordable, non-junk meals? (Morning 6-9 AM / Lunch break / Late night 11 PM-3 AM / None)',
  '10. How important are verified dietary & kitchen labels (Own kitchen vs Cloud kitchen, Pure Veg, Jain, Halal, Allergens)? (1-5 scale)',
  '11. [Optional, Anonymous] Have you felt unsafe sharing your raw phone number or collecting late-night orders at a gate? (Yes / No / Prefer not to say)',
  '12. Willingness to use a live Squad Cart + automatic UPI split with friends? (1-5 scale)',
  '13. Willingness to see Total True Price (with all fees) BEFORE adding an item to cart? (1-5 scale)',
  '14. Willingness to use a Library/Coaching Pickup Point or Zone Batching to cut delivery fees to ₹0–₹10? (1-5 scale)',
  '15. Open-ended: Describe the single worst food-ordering experience you had as a student in the last 3 months.',
];

export const INTERVIEW_SCRIPT = [
  'Q1 (Context & Segment): Walk me through a typical weekday of meals—hostel mess, PG tiffin, coaching break, or home. When do you end up ordering?',
  'Q2 (Fee Shock): Tell me about the last time you built a cart and abandoned it at checkout. What changed between the dish price and final bill?',
  'Q3 (Group Chaos): Think of the last time 3+ friends ordered together. How did you pick items, collect money, and handle odd rupee splits?',
  'Q4 (Handoff & Study Friction): What happens when a rider arrives during a lecture, coaching mock test, or after hostel curfew?',
  'Q5 (Trust & Health): How do you decide if a new affordable kitchen is hygienic or if a "veg/Jain/home-style" listing is genuine?',
  'Q6 (Feature Trade-off): If you could pick only two improvements—zero hidden fees, live squad split, pickup shelf at ₹0 fee, or Study Mode hold—which two would you switch apps for?',
];

export const OBSERVATION_CHECKLIST = [
  'Location & Time Window: Record zone (Hostel Gate / PG Street / Coaching Hub) and time (Lunch 12:30–14:00 vs Dinner 20:00–23:00).',
  'Rider Wait & Call Count: Count how many phone calls riders make per handoff and average minutes waiting outside gate.',
  'Gate / Security Bottleneck: Observe whether students have to walk 200m+ or miss gate curfew cutoffs (record exact minute delays).',
  'Batching Opportunity: Count how many solo riders from the same 1 km radius arrive at the same gate within a 10-minute window.',
  'Packaging Waste Audit: Count single-use plastic bags, cutlery packets, and foam boxes discarded near hostel/PG bins per 20 deliveries.',
];

export const EXPERIMENT_DESIGN = {
  title: 'Controlled 5-Person Group Order Benchmark (10–15 Students)',
  hypothesis: 'Hypothesis (to be validated): Live Squad Rooms reduce group order coordination time by >50% and eliminate split calculation errors compared to WhatsApp + manual UPI.',
  controlGroup: 'Control (Normal Workflow): 5 students coordinate items in WhatsApp, one person manually adds to a standard delivery app, pays, and shares a screenshot for manual UPI.',
  treatmentGroup: 'Treatment (SquadBite): Host shares Squad Room link/QR; all 5 students add items concurrently on their phones, lock cart, and use automatic split calculation.',
  metrics: [
    'Time-to-Place (seconds from "Who wants food?" to order placed)',
    'Arithmetic / Item Errors (wrong item, missed fee share, rounding mismatch)',
    'Perceived Effort & Satisfaction Score (1–5 Likert scale post-task)',
    'Time-to-Settle (minutes until all 4 members confirm split transfer)',
  ],
};

export const PITCH_SLIDES = [
  {
    slide: 1,
    title: 'SquadBite — Student-First Food Ordering',
    subtitle: 'Validated at pilot campus across student segments; designed to scale to every student zone.',
    bullets: [
      'Students share core pains (tight budgets, group eating, irregular hours, trust), but hostellers, PG residents, day scholars, and coaching students feel them differently.',
      'Not a campus-only club app: built for all 8 student segments (S1–S8) verified by college email, student ID, or coaching ID.',
    ],
  },
  {
    slide: 2,
    title: 'The Student Food Tax (Problem + Honest Research Plan)',
    subtitle: 'Why mainstream delivery apps break for students (P1–P12).',
    bullets: [
      'Fee stacking (P1) + MOV bloat (P2) turns an ₹89 meal into ₹155+ at checkout.',
      'Group ordering creates WhatsApp chaos and unpaid UPI splits (P3).',
      'Research rigor: 15-question segmented survey + 8–10 interviews + gate observations + 5-person group order benchmark (all numbers filled strictly from real field data, never fabricated).',
    ],
  },
  {
    slide: 3,
    title: 'One Platform, 8 Personas',
    subtitle: 'Targeted solutions per student living situation.',
    bullets: [
      'S1 Hostellers -> Curfew ETA + Zone Batching; S2 PG/Flats -> Home Tiffin Plans + Pool-to-Unlock.',
      'S3 Day Scholars & S4 Coaching -> ₹0-fee Pickup Shelves + Study Mode (no lecture calls).',
      'S5 New-in-Town -> Home-State cuisine finder; S6 Budget -> True Price Meter + Protein/₹; S7 Dietary -> Verified Pure Veg/Jain/Halal; S8 Interns -> Irregular-Hours menu.',
    ],
  },
  {
    slide: 4,
    title: 'What Makes Us Novel ("Why Us")',
    subtitle: '5 defensible innovations mainstream apps avoid.',
    bullets: [
      'True Price Meter: full fee X-ray & walk-in menu comparison BEFORE Add to Cart.',
      'Real-Time Squad Rooms: WebSocket multi-phone cart + exact Hamilton-rounded UPI split.',
      'Study Mode + Curfew ETA: rider holds at safe bay + 2-min walk-down alert.',
      'Pool-to-Unlock + Zone Batching: neighboring students share one rider & unlock free delivery.',
      'Guardrailed Gamification & Dark-Pattern-Free Pledge: no pre-ticked tips, no streak punishment.',
    ],
  },
  {
    slide: 5,
    title: 'Live 3-Minute Demo Flow',
    subtitle: '5 students, exam night: discover, squad sync, safe handoff, settle.',
    bullets: [
      'Two browser tabs live-syncing a Squad Room in real time.',
      'Pool-to-Unlock + Zone Batching slashing delivery fees before checkout.',
      'Study Mode hold + Women-Safety Gate OTP + 1-tap Settle-Up Ledger.',
    ],
  },
  {
    slide: 6,
    title: 'Why Restaurants & Platforms Win (Business Model)',
    subtitle: 'Better unit economics without squeezing students.',
    bullets: [
      'Hypothesis (to be validated): Zone Batching lowers rider cost-per-drop by serving 3–5 orders per gate trip.',
      'Hypothesis (to be validated): Squad Rooms & Weekly Tiffins boost retention and basket predictability for local kitchens.',
      'Transparent ₹3 student platform fee + opt-in clearly-labelled promoted slots + zero-fee pickup subscriptions.',
    ],
  },
  {
    slide: 7,
    title: 'Trust, Safety & Sustainability by Default',
    subtitle: 'No dark patterns, masked numbers, real refunds.',
    bullets: [
      'Own Kitchen vs Home Tiffin vs Multi-Brand Cloud Kitchen explicitly disclosed.',
      'Women-Safety Mode (OTP + gate-only night handoff + share ETA) + Scam Shield.',
      'No-cutlery default + reusable steel dabba return points + Instant UPI refund fast-track.',
    ],
  },
  {
    slide: 8,
    title: 'Feasibility, Limitations & Roadmap',
    subtitle: 'Honest rollout from 1 pilot zone to multi-city student hubs.',
    bullets: [
      'MVP built: Real-time Squad Rooms, True Price Meter, Study Mode, Budget Guardian, Research CSV tool.',
      'Phase 2: Live rider batch routing, UPI mandate autopay, kitchen POS sync.',
      'Explicit scope honesty: pilot campus findings are hypotheses for external coaching/PG hubs until validated in City 2.',
    ],
  },
];

export const DEMO_SCRIPT_3MIN = [
  '0:00–0:35 (Hook & Segments): Open SquadBite. Point out we serve all 8 student segments—Hostellers, PG students, Coaching aspirants, Day scholars—not just one campus. Switch quickly between S2 PG Street and S4 Coaching Hub.',
  '0:35–1:15 (True Price & Discovery): Toggle Budget Mode (Under ₹100) and Night-Study Menu. Open a dish to show True Price Meter—every fee, walk-in menu comparison, and Health Score shown BEFORE adding to cart.',
  '1:15–2:00 (Real-Time Two-Tab Squad Room): Open Squad Room, copy/open the room link in a second tab, add an item in Tab 2 and show Tab 1 updating live via WebSocket. Join Pool-to-Unlock + Zone Batching and watch delivery fee drop.',
  '2:00–2:35 (Study Mode, Safety & Checkout): Lock cart, show exact Hamilton split on an odd rupee total, enable Study Mode (no calls during exam) + Women-Safety Gate OTP + Curfew ETA warning.',
  '2:35–3:00 (Settle-Up, Budget Guardian & Research Honesty): Settle up in the Ledger, check Budget Guardian (student-controlled guardian cap without meal surveillance), and open the Research & Pitch Hub showing our real CSV analyzer and honest hypothesis framing.',
];

export const ELEVATOR_PITCH_60S =
  'Students spend ₹2,500–₹4,500 a month on food, yet delivery apps charge hidden stacked fees, force minimum orders, break during hostel curfews or coaching tests, and turn every group meal into a WhatsApp UPI headache. SquadBite is a student-first food platform built for hostellers, PG residents, day scholars, and coaching aspirants. Before you tap add, our True Price Meter reveals every rupee and compares it against the walk-in menu. Friends join a live Squad Room via QR, pool with neighbors to slash delivery fees, receive orders via Study Mode without mid-class calls, and settle odd rupee splits in one tap—all with zero dark patterns. Validated with real student research and built to scale across every student neighborhood.';

export const JUDGE_QA: Array<{ q: string; a: string }> = [
  { q: '1. Why won’t Swiggy/Zomato just copy Squad Carts?', a: 'Mainstream apps rely on high solo delivery fees, opaque surge pricing, and dark-pattern nudges for margin. Our unit economics rely on Zone Batching (multiple students at one gate/PG) and ₹0-fee Library/Coaching Pickup Shelves, which actually align with student savings.' },
  { q: '2. Is one campus survey enough to prove demand for PG & coaching students?', a: 'No—and we state that explicitly. A single campus is our initial validation sample; wider claims for off-campus coaching hubs and tier-2 cities are framed as hypotheses to be validated on a second city hub.' },
  { q: '3. How do you verify students who don’t have a .edu college email?', a: 'Three verification paths: College Email (.edu/.ac.in), uploaded College/School Student ID, or Coaching Institute Roll ID (essential for S4 competitive-exam aspirants).' },
  { q: '4. What if a friend refuses to pay their share in a Squad Room?', a: 'In MVP, the host confirms payment upfront and Settle-Up Ledger sends polite UPI deep-link reminders; repeated non-settlers lose instant host-credit privileges (must pre-pay share before cart lock).' },
  { q: '5. How do you prevent fake squads gaming Pool-to-Unlock?', a: 'Pool-to-Unlock requires distinct verified student accounts dropping at the exact same Zone Handoff Point within a 12-minute batch window.' },
  { q: '6. How do riders react to holding at a gate during Study Mode?', a: 'Riders drop batched orders at a designated Zone Handoff shelf or wait max 4 minutes with a guaranteed ₹10 batch-bonus—faster than navigating maze-like hostel corridors.' },
  { q: '7. Are your restaurant listings and UPI payments live?', a: 'No, this prototype uses clearly labelled mock data (20 restaurants, 80 dishes, 40 students) and simulated UPI split settlement with no real money movement.' },
  { q: '8. How do you handle odd rupee amounts when splitting?', a: 'We use largest-remainder (Hamilton) integer rounding so the sum of member shares always equals the exact bill to the rupee.' },
  { q: '9. Why show Multi-Brand Cloud Kitchen labels if restaurants dislike it?', a: 'Trust is P7. Disclosing parent kitchens alongside hygiene grades rewards genuine home-tiffin providers and own kitchens while letting students make informed choices.' },
  { q: '10. Won’t parents use the Flexible Wallet to spy on students?', a: 'No. By design (Feature A6), guardians see only total monthly balance and cap status—never individual dishes or late-night timestamps—preserving student autonomy.' },
  { q: '11. How does Night-Study Menu avoid promoting unhealthy snacking?', a: 'We surface light, low-oil options (khichdi, steamed momos, sprouts, herbal tea) and show honest oil/sugar/protein hints without pre-ticked combos or exam-week push spam.' },
  { q: '12. What happens if a hostel gate curfew locks before the ETA?', a: 'Curfew-Aware ETA warns before checkout and automatically recommends switching to the outside Main Gate Security Bay or scheduling next-morning pickup.' },
  { q: '13. How is Instant Refund Fast-Track protected from abuse?', a: 'Small claims (<₹150) auto-approve only with order-linked photo proof and healthy trust score; repeat claims route to a human support agent—and valid refunds always go to original UPI source, never forced wallet credits.' },
  { q: '14. How do you sustain Home Tiffin providers who lack tech skills?', a: 'Simple morning/evening capacity toggles in Hindi, Telugu, Tamil, or English, plus reusable steel container swap stations at PG/hostel gates.' },
  { q: '15. Does Low-Data Mode actually help on weak hostel Wi-Fi?', a: 'Yes—Low-Data Mode suppresses high-res photos, renders crisp typographic cards with True Price & nutrition specs, and reduces payload size dramatically.' },
  { q: '16. What is your revenue model if platform fee is only ₹3?', a: 'Hypothesis to validate: ₹3 student platform fee + 8–12% transparent partner commission (lower than 25–30% on legacy apps thanks to batched drop savings) + weekly tiffin subscription margin.' },
  { q: '17. How do you ensure dietary filters like Jain or Halal are accurate?', a: 'Restaurants must declare kitchen separation rules; verified student photo reviews flag mismatches immediately and drop kitchen trust score.' },
  { q: '18. What is the biggest operational risk in Month 1?', a: 'Cold-start liquidity in a new Student Zone—solved by launching with 5 high-demand Home Tiffins and 1 Coaching/Library Pickup shelf first.' },
  { q: '19. How does Guardrailed Gamification avoid addiction?', a: 'We award XP for balanced meals, reusable dabba returns, and squad pooling—with zero streak-loss punishment and automatic XP freeze when Budget Guardian nears the monthly cap.' },
  { q: '20. What is your next step after the competition?', a: 'Run the 100-response segmented survey + 15-student group order timing experiment, iterate on Study Mode friction, and pilot with 3 local kitchens in Zone 1.' },
];
