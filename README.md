# SquadBite — Earthy Food Delivery, Group Ordering & Campus Streak+

SquadBite is a full-stack food delivery and group-ordering web application built for **everyone**—families, working professionals, solo diners, and students—with a warm, authentic culinary presentation and an optional **Campus Streak+** adaptive loyalty hub for verified students.

## Highlights

- **Photorealistic 7-Day × 3-Slot Culinary Hero**: Dynamic Morning, Afternoon, and Night editorial food photography with subtle live motion, steam/ember atmospherics, 4-step cooking craft timelines, and a 7-day interactive calendar.
- **Universal Access & Distinct Restaurant Identities**: Supports both **Everyday & Work** (`Email / Phone`, `Work ID`) and **Student · Streak+** (`College Email`, `Student ID`, `Coaching ID`) sign-in. Every restaurant keeps its own signature colour accent, cooking style, hygiene rating, and walk-in price check.
- **Campus Streak+ (Adaptive Student Loyalty)**:
  - Monday–Sunday weeks with a `₹65` minimum qualifying basket (blocks token orders; excludes cancelled/refunded orders).
  - Locked 4-week cycles with **Starter** (2/wk), **Regular** (3/wk), and **Active** (5/wk) tiers.
  - **Calendar Pause (Hero)**: 4+ protected days (Tier A campus-wide or Tier B mapped cohort) pauses streak, freeze bank, and cycle clock while switching reminders and promos OFF.
  - **Leave Pass**: 1 per semester (up to 1 week, zero reason collected).
  - **Freeze Bank & Campus Crew Bonus**: Max 2 freezes (overflow converts to `+120` pts); 3+ distinct verified accounts in a group order earns `+80` pts (max 1/week) with shared-device anti-abuse controls.
  - **Milestones**: Weeks 2, 4, 8, and 12 rewards plus optional student-set monthly spend limits.
  - **Pilot Business Case & Break-Even Calculator**: Live modelling for net benefit, break-even additional orders, combined cap with Campus Streaks, stakeholders, and risks/mitigations.
- **Transparent Marketplace & True Price Meter**: Full fee breakdown upfront (`₹0` minimum order, `₹0` surge during rain/exams/night shifts), dietary filters (Pure Veg, Jain, No Onion/Garlic, Halal, High Protein), and protein-per-rupee sorting.
- **Real-Time Squad Rooms (WebSocket)**: Live collaborative group carts, host cart locking, Zone Batching, Pool-to-Unlock, and exact ₹1-accurate split pay across browser tabs.
- **Delivery Safety & Research Kit**: Zone-smart handoffs, Study Mode silent holds, curfew-aware ETAs, Budget Guardian & Settle-Up Ledger, 15-question survey, CSV analyzer, pitch deck, and Q&A.

## Project Structure

```text
.
├── index.html                  # App metadata, Fraunces + Plus Jakarta Sans + JetBrains Mono
├── metadata.json               # AI Studio applet metadata
├── package.json                # Scripts (dev, build, start, lint, test) & dependencies
├── server.ts                   # Express + WebSocket server (API + Vite dev / dist static)
├── vite.config.ts              # Vite + Tailwind v4 + unbundled asset copy plugin
└── src/
    ├── App.tsx                 # Main app shell, navigation, auth state, and tab routing
    ├── main.tsx                # React 19 entry point
    ├── index.css               # Design tokens, Tailwind v4, motion keyframes
    ├── assets/images/          # Photorealistic editorial food & handoff photography
    ├── components/
    │   ├── VillageHomeLanding.tsx
    │   ├── StreakPlusView.tsx
    │   ├── DiscoverView.tsx
    │   ├── SquadRoomView.tsx
    │   ├── BudgetAndLedgerView.tsx
    │   ├── OrdersView.tsx
    │   ├── ProfileAndSettingsView.tsx
    │   ├── ResearchAndPitchView.tsx
    │   ├── CheckoutModal.tsx
    │   ├── DishDetailSheet.tsx
    │   ├── OnboardingModal.tsx
    │   └── DemoStoryPlayer.tsx
    ├── data/
    │   ├── seed.ts             # 20 restaurants, 80 dishes, zones, segments & meal plans
    │   ├── researchAndPitch.ts # Survey, pitch deck, and Q&A data
    │   └── translations.ts     # Multilingual UI copy
    ├── hooks/
    │   └── useSquadRoom.ts     # Live WebSocket squad room hook
    ├── lib/
    │   ├── pricing.ts          # True Price Meter, Hamilton split, curfew & impulse logic
    │   ├── pricing.test.ts
    │   ├── streakEngine.ts     # Campus Streak+ state machine & ROI calculator
    │   ├── streakEngine.test.ts
    │   ├── villageSchedule.ts  # 7×3 culinary schedule & auth validation
    │   └── villageSchedule.test.ts
    └── types/
        └── domain.ts           # Shared TypeScript domain interfaces
```

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check and active room/order/account counts |
| `POST` | `/api/auth/signup` | Register a demo account |
| `POST` | `/api/auth/login` | Sign in with email/ID and passcode (`demo` works instantly) |
| `GET` | `/api/rooms` | List active Squad Rooms |
| `POST` | `/api/rooms` | Create a new Squad Room |
| `GET` | `/api/rooms/:code` | Fetch a Squad Room by code (e.g. `EXAM5`) |
| `POST` | `/api/rooms/:code/action` | Apply room cart/split/lock mutations (broadcast via `/ws`) |
| `GET` | `/api/orders` | List orders |
| `POST` | `/api/orders` | Create an order |
| `POST` | `/api/orders/:id/advance` | Advance simulated order status |
| `POST` | `/api/orders/:id/refund` | Process simulated instant refund or safety escalation |
| `WS` | `/ws` | Real-time Squad Room synchronization |

## Development, Tests & Production

```bash
npm install
npm test        # Runs unit tests for pricing, Campus Streak+, and 7×3 schedule
npm run lint    # Runs TypeScript type-checking (tsc --noEmit)
npm run build   # Builds frontend & copies src/assets to dist/src/assets
npm run dev     # Starts Express + Vite dev server on http://localhost:3000
NODE_ENV=production npm start  # Serves built app & API/WS on port 3000
```

## Environment Variables

See `.env.example` for optional runtime variables (`GEMINI_API_KEY`, `APP_URL`). Never commit real secrets.

## Simulation Notice

Restaurants, menus, reviews, UPI payments/refunds, and Campus Streak+ reward economics use **simulated/prototype data** with zero real money movement.
