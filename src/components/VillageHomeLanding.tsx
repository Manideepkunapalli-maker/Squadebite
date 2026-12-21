import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Flame,
  Lock,
  MapPin,
  Moon,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Sunset,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import {
  IMG_CREW_TABLE,
  IMG_LIVE_BIRYANI,
  IMG_LIVE_DOSA,
  IMG_LIVE_HEARTH,
  IMG_LIVE_IDLI,
  IMG_MODERN_SPREAD,
  IMG_MOMO,
  RESTAURANTS,
  STUDENT_SEGMENTS,
  STUDENT_ZONES,
} from '../data/seed';
import {
  DAY_NAMES,
  SHORT_DAY_NAMES,
  VILLAGE_CULINARY_SCHEDULE,
  getTimeSlotFromHour,
  getVillageCulinaryMoment,
  validateAuthCredentials,
  type VillageTimeSlot,
} from '../lib/villageSchedule';
import type { StudentSegmentId, StudentZoneId } from '../types/domain';

export interface AuthenticatedStudent {
  id: string;
  name: string;
  handle: string;
  verificationType: 'College Email' | 'Student ID' | 'Coaching ID' | 'Email / Phone' | 'Work ID';
  segment: StudentSegmentId;
  zoneId: StudentZoneId;
  accountKind?: 'general' | 'student';
}

interface VillageHomeLandingProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onAuthenticated: (student: AuthenticatedStudent, openTab?: 'discover' | 'streaks') => void;
}

const FEATURED_RESTAURANTS_SHOWCASE = [
  {
    rest: RESTAURANTS[0], // Annapurna Maa Home Tiffin
    dish: 'Dal Makhani, Paneer & Fresh Phulka Thali',
    price: 89,
    compare: 178,
    img: IMG_MODERN_SPREAD,
    dayIndex: 1,
    slot: 'afternoon' as VillageTimeSlot,
  },
  {
    rest: RESTAURANTS[1], // Udupi Dawn Tiffin Express
    dish: 'Ghee Roast Masala Dosa & Stone Chutney',
    price: 64,
    compare: 138,
    img: IMG_LIVE_DOSA,
    dayIndex: 0,
    slot: 'morning' as VillageTimeSlot,
  },
  {
    rest: RESTAURANTS[6], // Nizam Student Biryani
    dish: 'Earthen Handi Dum Biryani & Mirchi Salan',
    price: 118,
    compare: 224,
    img: IMG_LIVE_BIRYANI,
    dayIndex: 0,
    slot: 'afternoon' as VillageTimeSlot,
  },
  {
    rest: RESTAURANTS[3], // Night-Owl Steamer & Broth
    dish: 'Bamboo-Steamed Momos & Fiery Garlic Chutney',
    price: 75,
    compare: 158,
    img: IMG_MOMO,
    dayIndex: 2,
    slot: 'night' as VillageTimeSlot,
  },
  {
    rest: RESTAURANTS[16], // Kovai Filter Coffee & Idli Bay
    dish: 'Brass-Steamed Idli, Sambar & Filter Kaapi',
    price: 68,
    compare: 142,
    img: IMG_LIVE_IDLI,
    dayIndex: 6,
    slot: 'morning' as VillageTimeSlot,
  },
  {
    rest: RESTAURANTS[13], // Punjabi Dhaba
    dish: 'Flame-Puffed Bhakri, Dal Tadka & Kulhad Milk',
    price: 84,
    compare: 174,
    img: IMG_LIVE_HEARTH,
    dayIndex: 1,
    slot: 'night' as VillageTimeSlot,
  },
];

const CRAVING_STRIP = [
  { id: 'dosa', label: 'Ghee Dosa', sub: 'Morning · Tawa', price: 64, img: IMG_LIVE_DOSA, dayIndex: 0, slot: 'morning' as VillageTimeSlot },
  { id: 'idli', label: 'Idli & Kaapi', sub: 'Morning · Steamer', price: 68, img: IMG_LIVE_IDLI, dayIndex: 6, slot: 'morning' as VillageTimeSlot },
  { id: 'biryani', label: 'Handi Biryani', sub: 'Afternoon · Matka', price: 118, img: IMG_LIVE_BIRYANI, dayIndex: 0, slot: 'afternoon' as VillageTimeSlot },
  { id: 'spread', label: 'Thali & Skewers', sub: 'Afternoon · Mixed', price: 96, img: IMG_MODERN_SPREAD, dayIndex: 1, slot: 'afternoon' as VillageTimeSlot },
  { id: 'hearth', label: 'Dal & Bhakri', sub: 'Night · Wood Fire', price: 79, img: IMG_LIVE_HEARTH, dayIndex: 1, slot: 'night' as VillageTimeSlot },
  { id: 'crew', label: 'Group Feast', sub: 'Night · Crew Table', price: 84, img: IMG_CREW_TABLE, dayIndex: 3, slot: 'night' as VillageTimeSlot },
];

export function VillageHomeLanding({
  theme,
  onToggleTheme,
  onAuthenticated,
}: VillageHomeLandingProps) {
  const now = useMemo(() => new Date(), []);
  const [selectedDay, setSelectedDay] = useState<number>(() => now.getDay());
  const [selectedSlot, setSelectedSlot] = useState<VillageTimeSlot>(() =>
    getTimeSlotFromHour(now.getHours())
  );

  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [activePhaseIdx, setActivePhaseIdx] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Universal Auth state (Everyone OR Student with optional Campus Streak+)
  const [accountKind, setAccountKind] = useState<'general' | 'student'>('general');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [verificationType, setVerificationType] = useState<
    'Email / Phone' | 'Work ID' | 'College Email' | 'Student ID' | 'Coaching ID'
  >('Email / Phone');
  const [handle, setHandle] = useState('riya@squadbite.app');
  const [password, setPassword] = useState('demo');
  const [segment, setSegment] = useState<StudentSegmentId>('S1');
  const [zoneId, setZoneId] = useState<StudentZoneId>('Z1');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const authCardRef = useRef<HTMLDivElement | null>(null);

  const activeMoment = useMemo(
    () => getVillageCulinaryMoment(selectedDay, selectedSlot),
    [selectedDay, selectedSlot]
  );
  const activePhase = activeMoment.phases[activePhaseIdx] ?? activeMoment.phases[0];
  const selectedZone = useMemo(
    () => STUDENT_ZONES.find((z) => z.id === zoneId) ?? STUDENT_ZONES[0],
    [zoneId]
  );

  // Advance step-by-step live culinary storytelling every 4.5s
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActivePhaseIdx((idx) => (idx + 1) % 4);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, selectedDay, selectedSlot]);

  useEffect(() => {
    let raf = 0;
    const updateScroll = () => {
      raf = 0;
      const maxScroll = Math.max(480, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / (maxScroll * 0.6))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const switchAccountKind = (kind: 'general' | 'student') => {
    setAccountKind(kind);
    if (kind === 'general') {
      setVerificationType('Email / Phone');
      setHandle('riya@squadbite.app');
    } else {
      setVerificationType('College Email');
      setHandle('riya.btech@student.edu.in');
    }
    setAuthError(null);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateAuthCredentials({
      mode: authMode,
      name,
      handle,
      password,
      segment,
      zoneId,
    });
    if (!check.valid) {
      setAuthError(check.error);
      return;
    }

    setAuthError(null);
    setSubmitting(true);
    try {
      const endpoint = authMode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          handle: handle.trim(),
          password: password.trim(),
          verificationType: accountKind === 'student' ? verificationType : 'College Email',
          segment,
          zoneId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not sign in with those credentials.');
        setSubmitting(false);
        return;
      }
      onAuthenticated({
        id: data.id,
        name: data.name,
        handle: data.handle,
        verificationType,
        segment: data.segment || segment,
        zoneId,
        accountKind,
      });
    } catch {
      setAuthError('Unable to reach account directory right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickEnter = (openTab: 'discover' | 'streaks' = 'discover') => {
    onAuthenticated(
      {
        id: 'stu_riya',
        name: 'Riya',
        handle: accountKind === 'student' ? 'riya.btech@student.edu.in' : 'riya@squadbite.app',
        verificationType,
        segment,
        zoneId,
        accountKind,
      },
      openTab
    );
  };

  const launchMoment = (dayIndex: number, slot: VillageTimeSlot) => {
    setSelectedDay(dayIndex);
    setSelectedSlot(slot);
    setActivePhaseIdx(0);
    setIsAutoPlaying(true);
    heroStageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#FAF5EA] dark:bg-[#0D1A12] text-[#1A241C] dark:text-[#FBF6EC] transition-colors">
      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#1A241C]/10 dark:border-[#FBF6EC]/10 bg-[#FAF5EA]/95 dark:bg-[#0D1A12]/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-xl font-display font-bold tracking-tight whitespace-nowrap shrink-0 text-[#1A241C] dark:text-[#FBF6EC]"
          >
            Squad<span className="text-[#1F5C38] dark:text-[#74CE8B]">Bite</span>
          </a>

          <nav aria-label="Landing sections" className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#live-kitchen" className="whitespace-nowrap shrink-0 hover:text-[#1F5C38] dark:hover:text-[#74CE8B] transition-colors">
              Live Kitchens
            </a>
            <a href="#restaurants" className="whitespace-nowrap shrink-0 hover:text-[#1F5C38] dark:hover:text-[#74CE8B] transition-colors">
              Restaurants
            </a>
            <a href="#campus-streak" className="whitespace-nowrap shrink-0 hover:text-[#1F5C38] dark:hover:text-[#74CE8B] transition-colors">
              Campus Streak+
            </a>
            <a href="#weekly-calendar" className="whitespace-nowrap shrink-0 hover:text-[#1F5C38] dark:hover:text-[#74CE8B] transition-colors">
              7-Day Menu
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle light or dark theme"
              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#9A4B26]/10 dark:bg-white/10 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-[#E6A73A]" /> : <Moon className="w-3.5 h-3.5 text-[#1F5C38]" />}
              {theme === 'dark' ? 'Sunlit Linen' : 'Evening Hearth'}
            </button>
            <button
              type="button"
              onClick={() => handleQuickEnter('discover')}
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#1F5C38] text-[#FBF6EC] text-xs font-bold whitespace-nowrap hover:brightness-110"
            >
              Open App
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-20 space-y-20">
        {/* Cinematic Full-Width Split Hero: Real-World Culinary Showcase + Universal Login */}
        <section
          id="live-kitchen"
          ref={heroStageRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-16"
        >
          {/* Left: Real Photorealistic Action Culinary Stage with Parallax, Steam, Embers & 7x3 Selector */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#9A4B26] dark:text-[#E6A73A]">
                Real food delivery for everyone · Families, professionals, and students
              </div>
              <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight leading-[1.08] text-[#1A241C] dark:text-[#FBF6EC]">
                Honest flavours, earthen warmth, zero hidden surge.
              </h1>
            </div>

            <div
              onMouseMove={handleStageMouseMove}
              onMouseLeave={() => setParallax({ x: 0, y: 0 })}
              className="relative flex-1 rounded-2xl overflow-hidden bg-[#0D1A12] border border-[#9A4B26]/25 dark:border-[#E6A73A]/25 shadow-2xl flex flex-col"
            >
              {/* Photo Canvas — unobstructed aspect frame on mobile, full-bleed on desktop */}
              <div className="relative aspect-[4/3] sm:aspect-auto sm:flex-1 sm:min-h-[470px] overflow-hidden">
                {/* Animated Real Food Photography Layer */}
                <div
                  className="absolute inset-[-3%] transition-transform duration-300 ease-out"
                  style={{
                    transform: `perspective(1200px) rotateY(${parallax.x * 2.2}deg) rotateX(${-parallax.y * 2.2}deg) translate3d(${parallax.x * -10}px, ${parallax.y * -8 + scrollProgress * 18}px, 0)`,
                  }}
                >
                  {!failedImages[activeMoment.photoUrl] ? (
                    <img
                      key={activeMoment.id}
                      src={activeMoment.photoUrl}
                      alt={activeMoment.dishTitle}
                      referrerPolicy="no-referrer"
                      onError={() => setFailedImages((p) => ({ ...p, [activeMoment.photoUrl]: true }))}
                      className={`w-full h-full object-cover ${isAutoPlaying ? 'animate-ken-burns' : ''}`}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#163826] via-[#0D1A12] to-[#5E3219] flex items-center justify-center p-8 text-center">
                      <div className="text-[#E6A73A] font-display text-2xl font-bold">{activeMoment.dishTitle}</div>
                    </div>
                  )}
                </div>

                {/* Atmospheric Steam Wisps & Subtle Rising Embers */}
                {activeMoment.atmosphere === 'steam' && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="animate-steam-1 absolute bottom-20 left-[32%] w-40 h-40 rounded-full bg-white/15 blur-2xl" />
                    <div className="animate-steam-2 absolute bottom-24 left-[52%] w-48 h-48 rounded-full bg-[#FBF6EC]/12 blur-3xl" />
                  </div>
                )}
                {activeMoment.atmosphere === 'ember' && (
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="animate-ember absolute bottom-16 left-[42%] w-1.5 h-1.5 rounded-full bg-[#FFB444]" />
                    <div className="animate-ember absolute bottom-12 left-[58%] w-1.5 h-1.5 rounded-full bg-[#FF7B2F]" style={{ animationDelay: '1.3s' }} />
                    <div className="animate-ember absolute bottom-20 left-[68%] w-1 h-1 rounded-full bg-[#FFD27D]" style={{ animationDelay: '2.4s' }} />
                  </div>
                )}

                {/* Contrast Scrim (richer top-left & bottom gradient on desktop) */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B160F]/80 via-transparent to-[#0B160F]/45 sm:from-[#0B160F]/95 sm:via-[#0B160F]/35 sm:to-[#0B160F]/60" />

                {/* Top Overlay: Actions always on top; Title overlays only on sm+ */}
                <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-start justify-end sm:justify-between gap-3">
                  <div className="hidden sm:block max-w-md space-y-1 text-[#FBF6EC] drop-shadow-sm">
                    <div className="text-[11px] font-semibold text-[#E6A73A]">
                      {activeMoment.dayName} · {activeMoment.slotLabel} · {activeMoment.kitchenName}
                    </div>
                    <h2 className="text-2xl font-display font-bold leading-tight">
                      {activeMoment.dishTitle}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 bg-[#0D1A12]/85 border border-white/15 rounded-xl p-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsAutoPlaying((p) => !p)}
                      aria-label={isAutoPlaying ? 'Pause live cooking sequence' : 'Play live cooking sequence'}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#9A4B26] text-[#FBF6EC] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      {isAutoPlaying ? 'Live Reel' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickEnter('discover')}
                      className="min-h-[34px] px-2.5 py-1 rounded-lg text-[#FBF6EC] text-xs font-semibold hover:bg-white/10 whitespace-nowrap"
                    >
                      Order ₹{activeMoment.studentPrice}
                    </button>
                  </div>
                </div>
              </div>

              {/* Caption & Controls: Clean stacked panel on mobile, bottom overlay on sm+ desktop */}
              <div className="p-4 sm:p-0 sm:absolute sm:bottom-4 sm:left-4 sm:right-4 bg-[#0D1A12] sm:bg-transparent space-y-3.5 text-[#FBF6EC]">
                {/* Mobile-only Dish Title */}
                <div className="sm:hidden space-y-0.5">
                  <div className="text-[11px] font-semibold text-[#E6A73A]">
                    {activeMoment.dayName} · {activeMoment.slotLabel} · {activeMoment.kitchenName}
                  </div>
                  <h2 className="text-xl font-display font-bold leading-tight">
                    {activeMoment.dishTitle}
                  </h2>
                </div>

                {/* Active Cooking Step */}
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="max-w-lg space-y-1">
                    <div className="text-xs font-semibold text-[#74CE8B]">{activePhase.label}</div>
                    <p className="text-xs sm:text-sm text-[#E9E2D4] leading-snug">{activePhase.detail}</p>
                  </div>
                  <div className="font-mono-num text-right shrink-0">
                    <div className="text-lg font-bold text-[#E6A73A] leading-tight">₹{activeMoment.studentPrice}</div>
                    <div className="text-[11px] text-[#D8D1C2] line-through leading-tight mt-0.5">₹{activeMoment.marketPrice} on other apps</div>
                  </div>
                </div>

                {/* 4 Step Selector Bars */}
                <div className="grid grid-cols-4 gap-2 pt-0.5">
                  {activeMoment.phases.map((p) => (
                    <button
                      key={p.index}
                      type="button"
                      onClick={() => {
                        setActivePhaseIdx(p.index);
                        setIsAutoPlaying(false);
                      }}
                      className="text-left group py-1"
                      aria-label={`Step ${p.index + 1}: ${p.label}`}
                    >
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          activePhaseIdx === p.index ? 'bg-[#E6A73A]' : 'bg-white/30 group-hover:bg-white/55'
                        }`}
                      />
                      <span className="sr-only">{p.label}</span>
                    </button>
                  ))}
                </div>

                {/* Time Slots + 7 Days Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-white/15">
                  <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Time of day kitchen view">
                    {(
                      [
                        { id: 'morning', label: 'Morning', icon: Sun },
                        { id: 'afternoon', label: 'Afternoon', icon: Sunset },
                        { id: 'night', label: 'Night', icon: Moon },
                      ] as const
                    ).map((s) => {
                      const Icon = s.icon;
                      const active = selectedSlot === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSelectedSlot(s.id);
                            setActivePhaseIdx(0);
                          }}
                          className={`min-h-[32px] px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                            active
                              ? 'bg-[#1F5C38] text-[#FBF6EC] border border-[#74CE8B]/50'
                              : 'bg-white/10 sm:bg-black/40 text-[#E5DFD3] hover:bg-black/60'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 text-[#E6A73A]" />
                          {s.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Day of week menu">
                    <Calendar className="w-3.5 h-3.5 text-[#74CE8B] mr-0.5 shrink-0" />
                    {SHORT_DAY_NAMES.map((d, idx) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setSelectedDay(idx);
                          setActivePhaseIdx(0);
                        }}
                        className={`min-h-[30px] px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          selectedDay === idx
                            ? 'bg-[#E6A73A] text-[#0D1A12] font-bold'
                            : 'bg-white/10 sm:bg-black/40 text-[#E5DFD3] hover:bg-black/60'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Generalized Login / Sign Up for Everyone (Everyday/Work OR Student/Campus) */}
          <div
            ref={authCardRef}
            className="lg:col-span-4 rounded-2xl p-6 bg-white dark:bg-[#132219] border border-[#9A4B26]/20 dark:border-white/10 shadow-xl flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#9A4B26] dark:text-[#E6A73A]">
                  Welcome Everyone · Zero Membership Lock-In
                </div>
                <h2 className="text-2xl font-display font-bold tracking-tight">
                  {authMode === 'login' ? 'Sign in to order fresh' : 'Create your free account'}
                </h2>
                <p className="text-xs text-[#4F4738] dark:text-[#CFC8B9]">
                  Built for households, office lunches, solo diners, and students alike—with optional Campus Streak+ perks for verified students.
                </p>
              </div>

              {/* Delivery Zone Picker */}
              <div className="flex items-center gap-2 rounded-xl px-3 py-2 bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/10">
                <MapPin className="w-4 h-4 text-[#1F5C38] dark:text-[#74CE8B] shrink-0" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="hero-zone-select" className="sr-only">
                    Delivery Neighbourhood or Hub
                  </label>
                  <select
                    id="hero-zone-select"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value as StudentZoneId)}
                    className="w-full text-xs font-semibold bg-transparent focus:outline-none text-[#1A241C] dark:text-[#FBF6EC]"
                  >
                    {STUDENT_ZONES.map((z) => (
                      <option key={z.id} value={z.id} className="bg-[#FAF5EA] dark:bg-[#0D1A12]">
                        {z.name}
                      </option>
                    ))}
                  </select>
                  <div className="text-[10px] text-[#4F4738] dark:text-[#CFC8B9] truncate">
                    {selectedZone.handoffSpot}
                  </div>
                </div>
              </div>

              {/* Universal vs Student Switch */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F2EADF] dark:bg-[#0D1A12]">
                <button
                  type="button"
                  onClick={() => switchAccountKind('general')}
                  className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                    accountKind === 'general'
                      ? 'bg-[#1F5C38] text-[#FBF6EC]'
                      : 'text-[#4F4738] dark:text-[#CFC8B9]'
                  }`}
                >
                  Everyday &amp; Work
                </button>
                <button
                  type="button"
                  onClick={() => switchAccountKind('student')}
                  className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors ${
                    accountKind === 'student'
                      ? 'bg-[#1F5C38] text-[#FBF6EC]'
                      : 'text-[#4F4738] dark:text-[#CFC8B9]'
                  }`}
                >
                  Student · Streak+
                </button>
              </div>

              {/* Login / Signup toggle */}
              <div className="flex items-center gap-4 text-xs font-semibold border-b border-[#9A4B26]/15 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError(null);
                  }}
                  className={`pb-2 border-b-2 transition-colors ${
                    authMode === 'login'
                      ? 'border-[#9A4B26] dark:border-[#E6A73A] text-[#1A241C] dark:text-[#FBF6EC]'
                      : 'border-transparent text-[#4F4738] dark:text-[#CFC8B9]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setAuthError(null);
                  }}
                  className={`pb-2 border-b-2 transition-colors ${
                    authMode === 'signup'
                      ? 'border-[#9A4B26] dark:border-[#E6A73A] text-[#1A241C] dark:text-[#FBF6EC]'
                      : 'border-transparent text-[#4F4738] dark:text-[#CFC8B9]'
                  }`}
                >
                  Sign Up New
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authMode === 'signup' && (
                  <div>
                    <label htmlFor="u-name" className="block text-xs font-semibold mb-1">
                      Full Name
                    </label>
                    <input
                      id="u-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Manideep"
                      className="w-full min-h-[42px] rounded-xl px-3 py-2 text-sm bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C38]"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="u-handle" className="block text-xs font-semibold mb-1">
                    {accountKind === 'general' ? 'Email, Phone, or Work ID' : 'College Email, Student ID, or Coaching ID'}
                  </label>
                  <input
                    id="u-handle"
                    type="text"
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl px-3 py-2 text-sm font-mono bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C38]"
                  />
                </div>

                <div>
                  <label htmlFor="u-pass" className="block text-xs font-semibold mb-1">
                    Passcode (&quot;demo&quot; works instantly)
                  </label>
                  <input
                    id="u-pass"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl px-3 py-2 text-sm bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F5C38]"
                  />
                </div>

                {authMode === 'signup' && accountKind === 'student' && (
                  <div>
                    <label htmlFor="u-seg" className="block text-xs font-semibold mb-1">
                      Student Profile (Optional)
                    </label>
                    <select
                      id="u-seg"
                      value={segment}
                      onChange={(e) => setSegment(e.target.value as StudentSegmentId)}
                      className="w-full min-h-[40px] rounded-xl px-3 py-1.5 text-xs bg-[#FAF5EA] dark:bg-[#0D1A12] border border-[#9A4B26]/20 dark:border-white/15"
                    >
                      {STUDENT_SEGMENTS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.id} · {s.shortName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {authError && (
                  <p role="alert" className="text-xs font-semibold text-[#9E2A2B] dark:text-[#FCA5A5]">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[46px] rounded-xl bg-[#9A4B26] text-[#FBF6EC] font-bold text-sm inline-flex items-center justify-center gap-2 hover:brightness-110 disabled:opacity-60"
                >
                  <UserCheck className="w-4 h-4" />
                  {submitting
                    ? 'Entering SquadBite...'
                    : authMode === 'login'
                      ? 'Continue to Kitchens'
                      : 'Create Free Account'}
                </button>
              </form>
            </div>

            <div className="pt-3 border-t border-[#9A4B26]/15 dark:border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#4F4738] dark:text-[#CFC8B9]">Quick jump:</span>
                <button
                  type="button"
                  onClick={() => handleQuickEnter('discover')}
                  className="font-bold text-[#1F5C38] dark:text-[#74CE8B] inline-flex items-center gap-1 hover:underline"
                >
                  Explore Demo App
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => handleQuickEnter('streaks')}
                className="w-full min-h-[36px] rounded-xl bg-[#1F5C38]/10 dark:bg-[#74CE8B]/10 text-[#1F5C38] dark:text-[#74CE8B] font-semibold hover:brightness-105"
              >
                Preview Campus Streak+ Calendar Hub
              </button>
            </div>
          </div>
        </section>

        {/* Visual Cravings Strip — Real Editorial Photography */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#9A4B26] dark:text-[#E6A73A]">
                Craving-First Discovery · Click to Watch in the Stage Above
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold mt-0.5">
                Fresh from real kitchens, morning to midnight
              </h2>
            </div>
            <button
              type="button"
              onClick={() => handleQuickEnter('discover')}
              className="text-xs font-bold text-[#1F5C38] dark:text-[#74CE8B] inline-flex items-center gap-1 hover:underline"
            >
              Browse All 20 Kitchens
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {CRAVING_STRIP.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => launchMoment(c.dayIndex, c.slot)}
                className="group text-left rounded-2xl overflow-hidden bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 hover:border-[#1F5C38] transition-all"
              >
                <div className="relative h-28 overflow-hidden bg-[#0D1A12]">
                  <img
                    src={c.img}
                    alt={c.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <span className="absolute bottom-2 right-2 text-xs font-mono-num font-bold text-[#E6A73A]">
                    ₹{c.price}
                  </span>
                </div>
                <div className="p-3">
                  <div className="text-sm font-bold leading-tight">{c.label}</div>
                  <div className="text-[11px] text-[#4F4738] dark:text-[#CFC8B9] mt-0.5">{c.sub}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Distinct Restaurant Identities Showcase */}
        <section id="restaurants" className="space-y-5 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-[#1F5C38] dark:text-[#74CE8B]">
                Every Restaurant Keeps Its Own Identity
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold mt-0.5">
                Handcrafted tiffin houses, royal biryani pots, bamboo cafes &amp; night kitchens
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4F4738] dark:text-[#CFC8B9] max-w-md">
              Instead of identical clone cards, every restaurant brings its own signature colour accent, cooking style, hygiene rating, and honest walk-in price check.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_RESTAURANTS_SHOWCASE.map(({ rest, dish, price, compare, img, dayIndex, slot }) => (
              <article
                key={rest.id}
                className="rounded-2xl overflow-hidden bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="relative h-48 overflow-hidden bg-[#0D1A12]">
                    <img
                      src={img}
                      alt={rest.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div
                      className="h-1 w-full absolute bottom-0 left-0"
                      style={{ backgroundColor: rest.brandAccent || '#1F5C38' }}
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                      <span className="font-semibold">{rest.signatureStyle}</span>
                      <span className="font-mono-num font-bold inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-[#E6A73A] fill-[#E6A73A]" />
                        {rest.rating}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-1.5">
                    <div className="text-xs text-[#4F4738] dark:text-[#CFC8B9]">
                      {rest.homeStateCuisine} · {rest.etaWindowLabel} · Hygiene {rest.hygieneGrade}
                    </div>
                    <h3 className="text-lg font-display font-bold leading-snug">{rest.name}</h3>
                    <p className="text-xs text-[#4F4738] dark:text-[#CFC8B9]">{dish}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#9A4B26]/10 dark:border-white/10 flex items-center justify-between gap-2">
                  <div className="font-mono-num">
                    <span className="text-base font-bold text-[#1F5C38] dark:text-[#74CE8B]">₹{price}</span>{' '}
                    <span className="text-xs line-through text-[#4F4738] dark:text-[#CFC8B9]">₹{compare}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => launchMoment(dayIndex, slot)}
                      className="min-h-[36px] px-3 py-1 rounded-xl bg-[#FAF5EA] dark:bg-[#0D1A12] text-xs font-semibold hover:brightness-95"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuickEnter('discover')}
                      className="min-h-[36px] px-3.5 py-1 rounded-xl text-[#FBF6EC] text-xs font-bold hover:brightness-110"
                      style={{ backgroundColor: rest.brandAccent || '#1F5C38' }}
                    >
                      Order
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Campus Streak+ Hero Feature Section (Directly from User's Spec) */}
        <section id="campus-streak" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-20">
          <div className="lg:col-span-7 rounded-2xl p-6 sm:p-8 bg-[#153121] text-[#FBF6EC] flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="text-xs font-semibold text-[#E6A73A]">
                Optional Student Loyalty Layer · Campus Streak+
              </div>
              <h2 className="text-2xl sm:text-4xl font-display font-bold leading-tight">
                A streak that pauses automatically for exams, breaks &amp; leave weeks.
              </h2>
              <p className="text-sm text-[#DCE5DD] leading-relaxed max-w-2xl">
                Unlike generic daily ordering streaks, Campus Streak+ adapts to real Monday–Sunday academic calendars. Pick a 4-week locked target (Starter 2, Regular 3, Active 5 orders/week), bank up to 2 freezes, earn Campus Crew organiser bonuses, and set an optional spend limit with zero loss-framed guilt.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                { title: 'Calendar Pause (Hero)', desc: '4+ protected days (Tier A/B) pauses streak, freezes & cycle clock; silences promos.' },
                { title: 'Leave Pass (1 / Semester)', desc: 'Pause up to a full week with zero reason collected—progress stays intact.' },
                { title: 'Campus Crew Bonus', desc: '3+ distinct verified accounts in one group order earns organiser points & freezes.' },
                { title: 'Milestones Wk 2 / 4 / 8 / 12', desc: 'Points, meal vouchers, free delivery pass, and Dineout / partner credits.' },
              ].map((feat) => (
                <div key={feat.title} className="rounded-xl p-4 bg-white/8 border border-white/10 space-y-1">
                  <div className="font-bold text-[#E6A73A]">{feat.title}</div>
                  <p className="text-[#DCE5DD] leading-relaxed">{feat.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleQuickEnter('streaks')}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#E6A73A] text-[#0D1A12] text-sm font-bold inline-flex items-center gap-2 hover:brightness-105"
              >
                Launch Interactive Campus Streak+ Simulator
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-[#C7D3C9]">
                Includes Pilot ROI &amp; Break-Even Calculator
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#0D1A12] relative min-h-[320px] flex flex-col justify-end">
            <img
              src={IMG_CREW_TABLE}
              alt="Friends, students, and professionals sharing steaming bowls around a wooden table"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1A12]/95 via-[#0D1A12]/35 to-transparent" />
            <div className="relative p-6 space-y-2 text-[#FBF6EC]">
              <div className="text-xs font-semibold text-[#74CE8B]">Shared Table, Fair Splits</div>
              <h3 className="text-xl font-display font-bold">
                Group ordering built for families, offices &amp; hostel floors
              </h3>
              <ul className="space-y-1 text-xs text-[#E5DFD3] pt-1">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#E6A73A] shrink-0" />
                  Live shared cart &amp; exact ₹1-accurate UPI splits
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#E6A73A] shrink-0" />
                  ₹0 surge during exams, festivals, rain &amp; midnight shifts
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-[#E6A73A] shrink-0" />
                  Monthly cap &amp; anti-abuse reward controls built in
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Interactive 7-Day × 3-Time-Slot Rotating Culinary Calendar */}
        <section id="weekly-calendar" className="space-y-5 scroll-mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#9A4B26] dark:text-[#E6A73A]">
                7 Days × 3 Time Windows
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold mt-0.5">
                What&apos;s cooking Morning, Afternoon &amp; Night all week
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#4F4738] dark:text-[#CFC8B9] max-w-md">
              Select any meal slot below to load its real photograph, step-by-step craft notes, and price comparison in the hero showcase above.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DAY_NAMES.map((dayName, dayIdx) => {
              const daySlots = VILLAGE_CULINARY_SCHEDULE.filter((m) => m.dayIndex === dayIdx);
              return (
                <div
                  key={dayName}
                  className="rounded-2xl p-4 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#9A4B26]/10 dark:border-white/10 pb-2">
                    <h3 className="font-display font-bold text-base">{dayName}</h3>
                    <span className="text-xs text-[#1F5C38] dark:text-[#74CE8B] font-semibold">
                      3 Windows
                    </span>
                  </div>
                  <div className="space-y-2">
                    {daySlots.map((slotEntry) => {
                      const isCurrent = selectedDay === dayIdx && selectedSlot === slotEntry.slot;
                      return (
                        <button
                          key={slotEntry.id}
                          type="button"
                          onClick={() => launchMoment(dayIdx, slotEntry.slot)}
                          className={`w-full text-left rounded-xl p-3 border transition-colors ${
                            isCurrent
                              ? 'bg-[#1F5C38] text-[#FBF6EC] border-[#1F5C38]'
                              : 'bg-[#FAF5EA] dark:bg-[#0D1A12] border-[#9A4B26]/15 dark:border-white/10 hover:border-[#1F5C38]'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className={isCurrent ? 'text-[#E6A73A]' : 'text-[#9A4B26] dark:text-[#E6A73A]'}>
                              {slotEntry.slotLabel}
                            </span>
                            <span className="font-mono-num">₹{slotEntry.studentPrice}</span>
                          </div>
                          <div className="text-xs font-bold mt-1 leading-snug">{slotEntry.dishTitle}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Universal Promises Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Flame,
              title: 'Zero Hidden Surge & Fair Billing',
              desc: 'Transparent True Price Meter before checkout—₹0 minimum order, ₹0 monsoon/exam surge, walk-in menu markup check, and instant UPI refunds.',
            },
            {
              icon: ShieldCheck,
              title: 'Real Kitchens, Hygiene & Safety',
              desc: 'Separate Veg/Jain prep tags, cold-pressed oil disclosure, OTP-locked handoffs, silent Study/Office hold, and 1-tap rider safety controls.',
            },
            {
              icon: Users,
              title: 'Everyone Welcome, Every Routine',
              desc: 'Pauseable weekly home tiffins, 10-minute pantry add-ons, late-shift comfort bowls, group dining splits, and optional Campus Streak+ for students.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl p-6 bg-white dark:bg-[#132219] border border-[#9A4B26]/15 dark:border-white/10 space-y-2.5"
              >
                <Icon className="w-5 h-5 text-[#9A4B26] dark:text-[#E6A73A]" />
                <h3 className="text-lg font-display font-bold">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#4F4738] dark:text-[#CFC8B9] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* Final CTA */}
        <section className="rounded-2xl p-7 bg-[#9A4B26] text-[#FBF6EC] flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-2xl font-display font-bold">
              Taste real kitchens. Keep every rupee transparent.
            </h2>
            <p className="text-xs sm:text-sm text-[#F4E6DA]">
              Jump straight into the live marketplace, group rooms, or the full Campus Streak+ calendar simulator.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleQuickEnter('discover')}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#FBF6EC] text-[#1A241C] text-xs sm:text-sm font-bold hover:brightness-95"
            >
              Open Food App
            </button>
            <button
              type="button"
              onClick={() => handleQuickEnter('streaks')}
              className="min-h-[44px] px-5 py-2 rounded-xl bg-[#0D1A12] text-[#FBF6EC] text-xs sm:text-sm font-bold hover:brightness-110 inline-flex items-center gap-1.5"
            >
              Try Campus Streak+
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#1A241C]/10 dark:border-white/10 py-6 text-xs text-[#4F4738] dark:text-[#CFC8B9]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3">
          <span>
            SquadBite · Honest food delivery for everyone &amp; Campus Streak+ prototype (simulated orders &amp; rewards).
          </span>
          <a href="#top" className="font-semibold text-[#1F5C38] dark:text-[#74CE8B] hover:underline">
            Back to Top
          </a>
        </div>
      </footer>
    </div>
  );
}
