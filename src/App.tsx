import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  Compass,
  Moon,
  Receipt,
  Sun,
  User,
  Users,
  Wallet,
  WifiOff,
} from 'lucide-react';
import { CheckoutModal } from './components/CheckoutModal';
import { DemoStoryPlayer, type AppTab } from './components/DemoStoryPlayer';
import { DishDetailSheet } from './components/DishDetailSheet';
import { DiscoverView } from './components/DiscoverView';
import { BudgetAndLedgerView } from './components/BudgetAndLedgerView';
import { OnboardingModal } from './components/OnboardingModal';
import { OrdersView } from './components/OrdersView';
import { ProfileAndSettingsView } from './components/ProfileAndSettingsView';
import { ResearchAndPitchView } from './components/ResearchAndPitchView';
import { SquadRoomView } from './components/SquadRoomView';
import { StreakPlusView } from './components/StreakPlusView';
import { VillageHomeLanding, type AuthenticatedStudent } from './components/VillageHomeLanding';
import { UI_COPY } from './data/translations';
import { useSquadRoom } from './hooks/useSquadRoom';
import { calculateTruePrice } from './lib/pricing';
import type {
  Dish,
  LanguageCode,
  OrderRecord,
  Restaurant,
  StudentSegmentId,
  StudentZoneId,
} from './types/domain';

export default function App() {
  const params = new URLSearchParams(window.location.search);
  const initialRoom = params.get('room')?.toUpperCase() || 'EXAM5';
  const autostart = params.get('autostart') === '1' || Boolean(params.get('room'));

  const [activeTab, setActiveTab] = useState<AppTab>(params.get('room') ? 'squads' : 'discover');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(autostart);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const [studentName, setStudentName] = useState('Riya');
  const [segment, setSegment] = useState<StudentSegmentId>('S1');
  const [zoneId, setZoneId] = useState<StudentZoneId>('Z1');
  const [verificationType, setVerificationType] = useState<
    'College Email' | 'Student ID' | 'Coaching ID' | 'Email / Phone' | 'Work ID'
  >('Email / Phone');
  const [verificationHandle, setVerificationHandle] = useState('riya@squadbite.app');
  const [accountKind, setAccountKind] = useState<'general' | 'student'>('general');

  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [lowDataMode, setLowDataMode] = useState(false);
  const [largeTextMode, setLargeTextMode] = useState(false);
  const [antiImpulseEnabled, setAntiImpulseEnabled] = useState(true);
  const [language, setLanguage] = useState<LanguageCode>('en');

  const [roomCode, setRoomCode] = useState(initialRoom);
  const { room, status, error, dispatchAction, createNewRoom } = useSquadRoom(roomCode);

  const [selectedDish, setSelectedDish] = useState<{ dish: Dish; restaurant: Restaurant } | null>(null);
  const [checkoutState, setCheckoutState] = useState<{
    open: boolean;
    totalAmount: number;
    feesSaved: number;
    plasticGrams: number;
    summary: string;
    pickupMode: boolean;
    fromRoom: boolean;
  }>({
    open: false,
    totalAmount: 0,
    feesSaved: 0,
    plasticGrams: 0,
    summary: '',
    pickupMode: false,
    fromRoom: false,
  });

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(3500);
  const [monthlySpent, setMonthlySpent] = useState(1420);
  const [totalFeesSaved, setTotalFeesSaved] = useState(386);
  const [plasticSavedGrams, setPlasticSavedGrams] = useState(264);
  const [xpPoints, setXpPoints] = useState(420);
  const [demoOpen, setDemoOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    if (largeTextMode) {
      root.classList.add('text-scale-lg');
    } else {
      root.classList.remove('text-scale-lg');
    }
  }, [largeTextMode]);

  useEffect(() => {
    fetch('/api/orders')
      .then((res) => (res.ok ? res.json() : []))
      .then((data: OrderRecord[]) => setOrders(data))
      .catch(() => {});
  }, []);

  const copy = UI_COPY[language];

  const handleQuickAddSquad = (dish: Dish, restaurant: Restaurant, cookingNote?: string) => {
    const label = cookingNote ? `${dish.name} (${cookingNote})` : dish.name;
    dispatchAction({
      type: 'add_item',
      item: {
        id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        dishId: dish.id,
        dishName: label,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        unitPrice: dish.basePrice,
        packagingFee: dish.packagingFee,
        quantity: 1,
        memberId: 'm_riya',
        memberName: studentName,
        noCutlery: true,
      },
    });
    showToast(`Added ${label} to Squad Room ${room?.code ?? roomCode}`);
  };

  const handleQuickAddPantryItem = (title: string, price: number) => {
    dispatchAction({
      type: 'add_item',
      item: {
        id: `pantry_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        dishId: `pantry_${title.slice(0, 6).toLowerCase()}`,
        dishName: `Dorm Pantry: ${title}`,
        restaurantId: 'r19',
        restaurantName: '10-Min Dorm Pantry Co-op',
        unitPrice: price,
        packagingFee: 0,
        quantity: 1,
        memberId: 'm_riya',
        memberName: studentName,
        noCutlery: true,
      },
    });
    showToast(`Added ${title} (₹${price}) to Squad Room ${room?.code ?? roomCode}`);
  };

  const handleAddPersonalCheckout = (
    dish: Dish,
    restaurant: Restaurant,
    qty: number,
    noCutlery: boolean,
    pickupMode: boolean,
    portionScale: 'half' | 'standard'
  ) => {
    const tp = calculateTruePrice({
      itemPrice: dish.basePrice,
      quantity: qty,
      packagingFeePerItem: dish.packagingFee,
      restaurantMenuPrice: dish.restaurantMenuPrice,
      proteinGrams: dish.proteinGrams,
      isPoolJoined: false,
      isZoneBatched: true,
      isPickupMode: pickupMode && restaurant.supportsPickup,
      surgeShieldActive: true,
      portionScale,
    });
    setSelectedDish(null);
    setCheckoutState({
      open: true,
      totalAmount: tp.totalWithFees,
      feesSaved: tp.savingsVsNormalApp,
      plasticGrams: noCutlery ? 22 * qty : 0,
      summary: `${qty}x ${portionScale === 'half' ? 'Half ' : ''}${dish.name} (${restaurant.name})`,
      pickupMode: pickupMode && restaurant.supportsPickup,
      fromRoom: false,
    });
  };

  const handleAddSquadFromSheet = (
    dish: Dish,
    restaurant: Restaurant,
    qty: number,
    noCutlery: boolean,
    portionScale: 'half' | 'standard'
  ) => {
    const unitPrice = portionScale === 'half' ? Math.round(dish.basePrice * 0.6) : dish.basePrice;
    dispatchAction({
      type: 'add_item',
      item: {
        id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        dishId: dish.id,
        dishName: portionScale === 'half' ? `${dish.name} (Half)` : dish.name,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        unitPrice,
        packagingFee: dish.packagingFee,
        quantity: qty,
        memberId: 'm_riya',
        memberName: studentName,
        noCutlery,
        portionScale,
      },
    });
    setSelectedDish(null);
    setActiveTab('squads');
    showToast(`Added ${qty}x ${dish.name} to live Squad Room`);
  };

  const handleConfirmOrder = async (details: {
    addressLabel: string;
    bagTagPrefix: string;
    substitutionPolicy: 'Auto-Refund if unavailable' | 'Ping via masked chat first';
    upiProtectionMode: 'Instant UPI Escrow (15s auto-release)' | 'Pay on Gate OTP';
    breakSlotLabel: string;
    studyModeEnabled: boolean;
    womenSafetyEnabled: boolean;
    curfewNote: string;
    pickupMode: boolean;
  }) => {
    const payload = {
      roomCode: checkoutState.fromRoom ? room?.code ?? roomCode : null,
      restaurantName: checkoutState.summary,
      zoneId,
      addressLabel: details.addressLabel,
      bagTagPrefix: details.bagTagPrefix,
      substitutionPolicy: details.substitutionPolicy,
      upiProtectionMode: details.upiProtectionMode,
      breakSlotLabel: details.breakSlotLabel,
      totalAmount: checkoutState.totalAmount,
      feesSaved: checkoutState.feesSaved,
      plasticSavedGrams: checkoutState.plasticGrams,
      studyModeEnabled: details.studyModeEnabled,
      womenSafetyEnabled: details.womenSafetyEnabled,
      etaMinutes: details.pickupMode ? 12 : 24,
      curfewNote: details.curfewNote,
    };

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = (await res.json()) as OrderRecord;
        setOrders((prev) => [created, ...prev]);
      }
    } catch {
      // Fallback local record
    }

    setMonthlySpent((prev) => prev + checkoutState.totalAmount);
    setTotalFeesSaved((prev) => prev + checkoutState.feesSaved);
    setPlasticSavedGrams((prev) => prev + checkoutState.plasticGrams);
    setXpPoints((prev) => prev + 35);
    setCheckoutState((s) => ({ ...s, open: false }));
    setActiveTab('orders');
    showToast('Simulated payment confirmed. Anti-mixup Bag Tag & Live tracking active.');
  };

  const handleAdvanceOrder = async (orderId: string) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/advance`, { method: 'POST' });
    if (res.ok) {
      const updated = (await res.json()) as OrderRecord;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    }
  };

  const handleRequestRefund = async (
    orderId: string,
    claimAmount: number,
    escalateHuman: boolean,
    issueType?: string,
    blockRider?: boolean
  ) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/refund`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ claimAmount, escalateHuman, issueType, blockRider }),
    });
    if (res.ok) {
      const updated = (await res.json()) as OrderRecord;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      if (blockRider) {
        showToast('Rider blocked permanently & harassment report logged with safety desk.');
      } else {
        showToast(
          updated.refundStatus === 'Food Safety Escalated'
            ? 'Kitchen auto-quarantined & full UPI refund issued.'
            : updated.refundStatus === 'Auto-Approved to UPI'
              ? `₹${claimAmount} auto-refunded to original UPI source.`
              : 'Ticket escalated to human support agent (~90s).'
        );
      }
    }
  };

  const handleDemoNavigate = useCallback((tab: AppTab, demoSegment?: StudentSegmentId) => {
    setActiveTab(tab);
    if (demoSegment) setSegment(demoSegment);
  }, []);

  const handleAuthenticated = (stu: AuthenticatedStudent, openTab: 'discover' | 'streaks' = 'discover') => {
    setStudentName(stu.name);
    setSegment(stu.segment);
    setZoneId(stu.zoneId);
    setVerificationType(stu.verificationType);
    setVerificationHandle(stu.handle);
    setAccountKind(stu.accountKind ?? 'general');
    setIsAuthenticated(true);
    setOnboardingOpen(false);
    setActiveTab(openTab);
    showToast(
      openTab === 'streaks'
        ? `Welcome ${stu.name}! Exploring Campus Streak+.`
        : `Welcome ${stu.name}! Ready to order fresh.`
    );
  };

  const squadItemCount = room?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  if (!isAuthenticated) {
    return (
      <MotionConfig reducedMotion="user">
        <VillageHomeLanding
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onAuthenticated={handleAuthenticated}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FBF7EE] dark:bg-[#0E1812] text-[#162219] dark:text-[#FBF7EE] transition-colors">
        {/* Desktop 3-Zone Top Bar Contract */}
        <header className="sticky top-0 z-30 border-b border-[#5E3A22]/10 dark:border-white/10 bg-[#FBF7EE]/90 dark:bg-[#0E1812]/90 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
            {/* Zone 1: Single Brand Wordmark */}
            <button
              type="button"
              onClick={() => setActiveTab('discover')}
              className="text-lg font-display font-bold tracking-tight whitespace-nowrap shrink-0 text-[#162219] dark:text-[#FBF7EE]"
            >
              Squad<span className="text-[#1F5134] dark:text-[#6AC982]">Bite</span>
            </button>

            {/* Zone 2: 5 concise single-line nav links */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-medium">
              {(
                [
                  { id: 'discover', label: copy.navDiscover },
                  { id: 'squads', label: `${copy.navSquads} (${squadItemCount})` },
                  { id: 'streaks', label: 'Streak+' },
                  { id: 'budget', label: copy.navBudget },
                  { id: 'orders', label: copy.navOrders },
                ] as const
              ).map((navItem) => (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => setActiveTab(navItem.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    activeTab === navItem.id
                      ? 'border-[#1F5134] dark:border-[#6AC982] text-[#162219] dark:text-[#FBF7EE] font-semibold'
                      : 'border-transparent text-[#4E4738] dark:text-[#C9C2B2] hover:text-[#162219] dark:hover:text-[#FBF7EE]'
                  }`}
                >
                  {navItem.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: 1 Primary Action */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('research')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-bold whitespace-nowrap shrink-0 hover:brightness-110"
              >
                {copy.navResearch}
              </button>
            </div>
          </div>
        </header>

        {/* Secondary Workspace Toolbar (Theme, Low-Data, Language) */}
        <div className="border-b border-[#5E3A22]/10 dark:border-white/10 bg-[#7A4826]/[0.04] dark:bg-[#7A4826]/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-xs">
            <div className="hidden sm:block text-[#4E4738] dark:text-[#C9C2B2] truncate">
              {copy.scamShieldText}
            </div>
            <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-2">
              <button
                type="button"
                onClick={() => setLowDataMode((v) => !v)}
                className={`px-2.5 py-1 rounded-lg font-medium inline-flex items-center gap-1 whitespace-nowrap ${
                  lowDataMode ? 'bg-[#7A4826] text-[#FBF7EE] font-semibold' : 'bg-black/5 dark:bg-white/10'
                }`}
              >
                <WifiOff className="w-3.5 h-3.5" />
                {lowDataMode ? 'Low-Data ON' : 'Low-Data'}
              </button>

              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label="Toggle dark or light theme"
                className="px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/10 font-medium inline-flex items-center gap-1 whitespace-nowrap"
              >
                {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                {theme === 'dark' ? 'Sunlit Cream' : 'Hearth Night'}
              </button>

              <button
                type="button"
                onClick={() => setIsAuthenticated(false)}
                className="px-2.5 py-1 rounded-lg bg-[#1F5C38]/15 dark:bg-[#74CE8B]/15 text-[#1F5C38] dark:text-[#74CE8B] font-semibold whitespace-nowrap hover:brightness-110"
              >
                Home / Sign Out
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="px-2.5 py-1 rounded-lg bg-black/5 dark:bg-white/10 font-medium whitespace-nowrap hidden md:inline-flex"
              >
                {copy.navProfile}
              </button>

              <label htmlFor="lang-quick" className="sr-only">
                Language
              </label>
              <select
                id="lang-quick"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="px-2 py-1 rounded-lg bg-black/5 dark:bg-[#15241B] text-xs font-medium"
              >
                <option value="en">EN</option>
                <option value="hi">हिन्दी</option>
                <option value="te">తెలుగు</option>
                <option value="ta">தமிழ்</option>
              </select>
            </div>
          </div>
        </div>

        {/* Live Feedback Toast */}
        {toastMsg && (
          <div
            role="status"
            className="fixed top-28 right-4 z-50 rounded-xl px-4 py-2.5 bg-[#0E1812] text-[#FBF7EE] border border-[#6AC982]/50 text-xs font-semibold shadow-xl"
          >
            {toastMsg}
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-24 md:pb-12">
          {activeTab === 'discover' && (
            <DiscoverView
              studentName={studentName}
              segment={segment}
              zoneId={zoneId}
              lowDataMode={lowDataMode}
              language={language}
              lastOrderName={orders[0]?.restaurantName ?? null}
              onSelectSegment={setSegment}
              onSelectZone={setZoneId}
              onOpenDish={(dish, restaurant) => setSelectedDish({ dish, restaurant })}
              onQuickAddSquad={handleQuickAddSquad}
              onQuickAddPantryItem={handleQuickAddPantryItem}
              onSubscribePlan={(planTitle, weeklyPrice) => {
                setMonthlySpent((s) => s + weeklyPrice);
                setTotalFeesSaved((f) => f + 240);
                setXpPoints((x) => x + 50);
                showToast(`Subscribed to ${planTitle} (₹${weeklyPrice}/wk simulated).`);
              }}
              onOpenDemo={() => setDemoOpen(true)}
            />
          )}

          {activeTab === 'squads' && (
            <SquadRoomView
              room={room}
              status={status}
              error={error}
              currentStudentName={studentName}
              currentSegment={segment}
              activeRoomCode={roomCode}
              onSwitchRoomCode={(code) => {
                setRoomCode(code);
                window.history.replaceState(null, '', `/?autostart=1&room=${code}`);
              }}
              onCreateRoom={async (title, zId) => {
                const created = await createNewRoom({
                  title,
                  zoneId: zId,
                  hostName: studentName,
                  hostSegment: segment,
                });
                if (created) {
                  setRoomCode(created.code);
                  window.history.replaceState(null, '', `/?autostart=1&room=${created.code}`);
                  showToast(`Created Squad Room ${created.code}`);
                }
              }}
              onDispatchAction={dispatchAction}
              onProceedToCheckout={(totalAmount, feesSaved, plasticGrams, summary) =>
                setCheckoutState({
                  open: true,
                  totalAmount,
                  feesSaved,
                  plasticGrams,
                  summary,
                  pickupMode: room?.pickupMode ?? false,
                  fromRoom: true,
                })
              }
            />
          )}

          {activeTab === 'streaks' && (
            <StreakPlusView
              studentName={studentName}
              accountKind={accountKind}
              onNotify={showToast}
            />
          )}

          {activeTab === 'budget' && (
            <BudgetAndLedgerView
              monthlyBudget={monthlyBudget}
              monthlySpent={monthlySpent}
              totalFeesSaved={totalFeesSaved}
              plasticSavedGrams={plasticSavedGrams}
              xpPoints={xpPoints}
              room={room}
              onUpdateBudget={setMonthlyBudget}
              onSettleTransfer={(memberId) =>
                dispatchAction({ type: 'mark_settled', memberId, paid: true })
              }
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              onAdvanceStage={handleAdvanceOrder}
              onRequestRefund={handleRequestRefund}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileAndSettingsView
              studentName={studentName}
              segment={segment}
              zoneId={zoneId}
              verificationType={verificationType}
              verificationHandle={verificationHandle}
              theme={theme}
              lowDataMode={lowDataMode}
              largeTextMode={largeTextMode}
              antiImpulseEnabled={antiImpulseEnabled}
              language={language}
              onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              onToggleLowData={() => setLowDataMode((v) => !v)}
              onToggleLargeText={() => setLargeTextMode((v) => !v)}
              onToggleAntiImpulse={() => setAntiImpulseEnabled((v) => !v)}
              onSelectLanguage={setLanguage}
              onOpenOnboarding={() => setOnboardingOpen(true)}
              onOpenResearchHub={() => setActiveTab('research')}
              onSignOut={() => setIsAuthenticated(false)}
            />
          )}

          {activeTab === 'research' && <ResearchAndPitchView />}
        </main>

        {/* Quiet Footer */}
        <footer className="hidden md:block border-t border-[#5E3A22]/10 dark:border-white/10 py-6 text-xs text-[#4E4738] dark:text-[#C9C2B2]">
          <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4">
            <span>
              SquadBite Prototype · Seeded mock restaurants &amp; simulated UPI payments (no real money movement).
            </span>
            <div className="flex items-center gap-4">
              <button type="button" onClick={() => setActiveTab('research')} className="hover:underline">
                Research Kit &amp; CSV Tool
              </button>
              <button type="button" onClick={() => setDemoOpen(true)} className="hover:underline">
                3-Min Demo Story
              </button>
            </div>
          </div>
        </footer>

        {/* Mobile Bottom Tab Bar (5 tabs: Home, Squads, Budget, Orders, Profile — <= 15% mobile height) */}
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#FBF7EE]/95 dark:bg-[#0E1812]/95 backdrop-blur-md border-t border-[#5E3A22]/10 dark:border-white/10 grid grid-cols-5 items-center"
        >
          {(
            [
              { id: 'discover', label: 'Home', icon: Compass },
              { id: 'squads', label: 'Squads', icon: Users },
              { id: 'budget', label: 'Budget', icon: Wallet },
              { id: 'orders', label: 'Orders', icon: Receipt },
              { id: 'profile', label: 'Profile', icon: User },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id || (item.id === 'profile' && activeTab === 'research');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                  active ? 'text-[#1F5134] dark:text-[#6AC982] font-bold' : 'text-[#4E4738] dark:text-[#C9C2B2]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Modals & Drawers */}
        <OnboardingModal
          open={onboardingOpen}
          initialSegment={segment}
          initialZone={zoneId}
          initialName={studentName}
          initialVerification={
            verificationType === 'College Email' || verificationType === 'Student ID' || verificationType === 'Coaching ID'
              ? verificationType
              : 'College Email'
          }
          onClose={() => setOnboardingOpen(false)}
          onComplete={(cfg) => {
            setStudentName(cfg.studentName);
            setSegment(cfg.segment);
            setZoneId(cfg.zoneId);
            setVerificationType(cfg.verificationType);
            setVerificationHandle(cfg.verificationHandle);
            setOnboardingOpen(false);
            showToast(`Profile set for ${cfg.studentName} (${cfg.segment})`);
          }}
        />

        <DishDetailSheet
          dish={selectedDish?.dish ?? null}
          restaurant={selectedDish?.restaurant ?? null}
          lowDataMode={lowDataMode}
          isPoolJoined={room?.poolJoined ?? false}
          isZoneBatched={room?.zoneBatched ?? true}
          spentPct={Math.min(100, Math.round((monthlySpent / Math.max(1, monthlyBudget)) * 100))}
          antiImpulseEnabled={antiImpulseEnabled}
          onClose={() => setSelectedDish(null)}
          onAddPersonal={handleAddPersonalCheckout}
          onAddSquad={handleAddSquadFromSheet}
        />

        <CheckoutModal
          open={checkoutState.open}
          zoneId={zoneId}
          studentName={studentName}
          totalAmount={checkoutState.totalAmount}
          feesSaved={checkoutState.feesSaved}
          plasticSavedGrams={checkoutState.plasticGrams}
          itemSummary={checkoutState.summary}
          pickupMode={checkoutState.pickupMode}
          onClose={() => setCheckoutState((s) => ({ ...s, open: false }))}
          onConfirmOrder={handleConfirmOrder}
        />

        <DemoStoryPlayer
          open={demoOpen}
          onClose={() => setDemoOpen(false)}
          onNavigateStep={handleDemoNavigate}
        />
      </div>
    </MotionConfig>
  );
}
