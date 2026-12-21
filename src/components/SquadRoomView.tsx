import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Lock,
  Plus,
  QrCode,
  RefreshCw,
  ShoppingBag,
  Unlock,
  Users,
} from 'lucide-react';
import { DISHES, RESTAURANTS, STUDENT_ZONES } from '../data/seed';
import { calculateSquadSplit, calculateTruePrice } from '../lib/pricing';
import type { RoomConnectionStatus } from '../hooks/useSquadRoom';
import type {
  SplitMode,
  SquadCartItem,
  SquadMember,
  SquadRoomState,
  StudentSegmentId,
  StudentZoneId,
} from '../types/domain';

interface SquadRoomViewProps {
  room: SquadRoomState | null;
  status: RoomConnectionStatus;
  error: string | null;
  currentStudentName: string;
  currentSegment: StudentSegmentId;
  activeRoomCode: string;
  onSwitchRoomCode: (code: string) => void;
  onCreateRoom: (title: string, zoneId: StudentZoneId) => void;
  onDispatchAction: (
    action:
      | { type: 'join_member'; member: SquadMember }
      | { type: 'add_item'; item: SquadCartItem }
      | { type: 'update_qty'; itemId: string; delta: number }
      | { type: 'toggle_lock'; locked: boolean }
      | { type: 'set_split_mode'; splitMode: SplitMode }
      | { type: 'toggle_pool'; poolJoined: boolean }
      | { type: 'toggle_batch'; zoneBatched: boolean }
      | { type: 'toggle_pickup'; pickupMode: boolean }
      | { type: 'mark_settled'; memberId: string; paid: boolean }
      | { type: 'toggle_social_opt_out'; memberId: string; optOut: boolean }
      | { type: 'toggle_open_table'; enabled: boolean }
      | { type: 'set_zone'; zoneId: StudentZoneId }
      | { type: 'reset_demo' }
  ) => void;
  onProceedToCheckout: (totalAmount: number, feesSaved: number, plasticGrams: number, summary: string) => void;
}

export function SquadRoomView({
  room,
  status,
  error,
  currentStudentName,
  currentSegment,
  activeRoomCode,
  onSwitchRoomCode,
  onCreateRoom,
  onDispatchAction,
  onProceedToCheckout,
}: SquadRoomViewProps) {
  const [joinCodeInput, setJoinCodeInput] = useState(activeRoomCode);
  const [newRoomTitle, setNewRoomTitle] = useState('PG Street Dinner Squad');
  const [activeMemberId, setActiveMemberId] = useState<string>('m_aarav');
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const shareUrl = `${window.location.origin}/?autostart=1&room=${room?.code ?? activeRoomCode}`;

  const pricing = useMemo(() => {
    if (!room) {
      return {
        foodTotal: 0,
        sharedFeeTotal: 0,
        grandTotal: 0,
        normalTotal: 0,
        savings: 0,
        splits: [],
      };
    }

    const foodTotal = room.items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
    const packagingTotal = room.items.reduce((acc, i) => acc + i.packagingFee * i.quantity, 0);
    const tp = calculateTruePrice({
      itemPrice: Math.max(1, foodTotal),
      quantity: 1,
      packagingFeePerItem: packagingTotal,
      restaurantMenuPrice: Math.max(1, foodTotal - 20),
      proteinGrams: 30,
      isPoolJoined: room.poolJoined,
      isZoneBatched: room.zoneBatched,
      isPickupMode: room.pickupMode,
      poolMemberCount: Math.max(2, room.members.length),
      surgeShieldActive: room.surgeShieldActive,
    });

    const sharedFeeTotal =
      room.items.length === 0 ? 0 : tp.packagingFee + tp.platformFee + tp.deliveryFee + tp.gst;
    const splits = calculateSquadSplit(room.items, room.members, room.splitMode, sharedFeeTotal);
    const grandTotal = foodTotal + sharedFeeTotal;

    return {
      foodTotal,
      sharedFeeTotal,
      grandTotal,
      normalTotal: room.items.length === 0 ? 0 : tp.normalAppTotal,
      savings: room.items.length === 0 ? 0 : tp.savingsVsNormalApp,
      splits,
    };
  }, [room]);

  const activeMember =
    room?.members.find((m) => m.id === activeMemberId) ?? room?.members[0] ?? null;

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
    }
  };

  const quickDishes = DISHES.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Room Header + Real-Time WebSocket Connection Indicator */}
      <section className="rounded-2xl p-5 sm:p-6 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`inline-block w-2 h-2 rounded-full ${
                  status === 'connected'
                    ? 'bg-[#E3A857]'
                    : status === 'reconnecting'
                      ? 'bg-[#1F5134]'
                      : 'bg-slate-400'
                }`}
              />
              <span className="font-medium text-[#7A4826] dark:text-[#E3A857]">
                {status === 'connected'
                  ? 'Live Multi-Tab WebSocket Sync Active'
                  : status === 'reconnecting'
                    ? 'Reconnecting to Squad Room...'
                    : 'Connecting...'}
              </span>
              <span className="text-[#4E4738] dark:text-[#C9C2B2]">
                · Room <strong className="font-mono-num">{room?.code ?? activeRoomCode}</strong>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold">
              {room?.title ?? 'Live Squad Room'}
            </h1>
            <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
              Open this room URL in a second browser tab to test real-time cart &amp; split sync:{' '}
              <span className="font-mono text-[11px] underline break-all">{shareUrl}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyInvite}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Copy className="w-4 h-4" />
              {copiedLink ? 'Link Copied' : 'Copy Room Link'}
            </button>
            <button
              type="button"
              onClick={() => setShowQr((s) => !s)}
              className="min-h-[42px] px-3.5 py-2 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <QrCode className="w-4 h-4" />
              {showQr ? 'Hide QR' : 'Show QR'}
            </button>
            {room && (
              <button
                type="button"
                onClick={() => onDispatchAction({ type: 'toggle_lock', locked: !room.locked })}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                  room.locked
                    ? 'bg-[#1F5134] text-[#FBF7EE]'
                    : 'bg-[#7A4826] text-[#FBF7EE]'
                }`}
              >
                {room.locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                {room.locked ? 'Cart Locked (Unlock)' : 'Lock Cart for Split'}
              </button>
            )}
          </div>
        </div>

        {/* Join / Create Room Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-[#5E3A22]/10 dark:border-white/10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (joinCodeInput.trim()) onSwitchRoomCode(joinCodeInput.trim().toUpperCase());
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="join-room-code" className="sr-only">
              Join room code
            </label>
            <input
              id="join-room-code"
              type="text"
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              placeholder="Room code (e.g. EXAM5)"
              className="flex-1 min-h-[42px] rounded-xl px-3 py-1.5 text-xs font-mono bg-white dark:bg-[#0E1812] border border-[#5E3A22]/15 dark:border-white/15"
            />
            <button
              type="submit"
              className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-black/10 dark:bg-white/10 text-xs font-semibold whitespace-nowrap"
            >
              Join Room
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onCreateRoom(newRoomTitle, room?.zoneId ?? 'Z1');
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="new-room-title" className="sr-only">
              New squad room title
            </label>
            <input
              id="new-room-title"
              type="text"
              value={newRoomTitle}
              onChange={(e) => setNewRoomTitle(e.target.value)}
              className="flex-1 min-h-[42px] rounded-xl px-3 py-1.5 text-xs bg-white dark:bg-[#0E1812] border border-[#5E3A22]/15 dark:border-white/15"
            />
            <button
              type="submit"
              className="min-h-[42px] px-3.5 py-1.5 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-semibold whitespace-nowrap"
            >
              + New Squad Room
            </button>
          </form>
        </div>

        {showQr && (
          <div className="rounded-xl p-4 bg-white text-[#162219] flex flex-wrap items-center gap-4 border border-[#5E3A22]/15">
            <svg width="88" height="88" viewBox="0 0 88 88" aria-label="Squad Room QR Code" className="shrink-0">
              <rect width="88" height="88" fill="#FBF7EE" />
              <rect x="6" y="6" width="24" height="24" fill="#0E1812" />
              <rect x="10" y="10" width="16" height="16" fill="#FBF7EE" />
              <rect x="14" y="14" width="8" height="8" fill="#0E1812" />
              <rect x="58" y="6" width="24" height="24" fill="#0E1812" />
              <rect x="62" y="10" width="16" height="16" fill="#FBF7EE" />
              <rect x="66" y="14" width="8" height="8" fill="#0E1812" />
              <rect x="6" y="58" width="24" height="24" fill="#0E1812" />
              <rect x="10" y="62" width="16" height="16" fill="#FBF7EE" />
              <rect x="14" y="66" width="8" height="8" fill="#0E1812" />
              <rect x="36" y="12" width="6" height="6" fill="#0E1812" />
              <rect x="44" y="20" width="8" height="8" fill="#1F5134" />
              <rect x="36" y="36" width="16" height="16" fill="#0E1812" />
              <rect x="40" y="40" width="8" height="8" fill="#7A4826" />
              <rect x="60" y="40" width="10" height="6" fill="#0E1812" />
              <rect x="38" y="62" width="12" height="12" fill="#0E1812" />
              <rect x="58" y="60" width="18" height="18" fill="#0E1812" />
              <rect x="64" y="66" width="6" height="6" fill="#FBF7EE" />
            </svg>
            <div className="text-xs space-y-1">
              <div className="font-bold text-sm">Scan or Share Room {room?.code}</div>
              <div>Friends on hostel Wi-Fi or mobile data join the same WebSocket cart instantly.</div>
            </div>
          </div>
        )}

        {error && <p className="text-xs text-[#1F5134] dark:text-[#6AC982]">{error}</p>}
        {room && (
          <div className="text-xs text-[#7A4826] dark:text-[#E3A857] font-medium">
            Last live event: {room.lastEventSummary}
          </div>
        )}
      </section>

      {room && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Members, Quick Add Dishes, Live Cart */}
          <div className="lg:col-span-7 space-y-5">
            {/* Active Member Identity & Join */}
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold inline-flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#E3A857]" />
                  Squad Members ({room.members.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    onDispatchAction({
                      type: 'join_member',
                      member: {
                        id: `m_${currentStudentName.toLowerCase().replace(/\W+/g, '_')}`,
                        name: currentStudentName,
                        segment: currentSegment,
                        isHost: false,
                        hasPaidShare: false,
                      },
                    })
                  }
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#7A4826] text-[#FBF7EE] text-xs font-bold"
                >
                  + Join as {currentStudentName} ({currentSegment})
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {room.members.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setActiveMemberId(m.id)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium transition-colors border ${
                      activeMember?.id === m.id
                        ? 'bg-[#1F5134] text-[#FBF7EE] border-[#1F5134] font-semibold'
                        : 'bg-white/60 dark:bg-[#0E1812] border-[#5E3A22]/10 dark:border-white/10'
                    }`}
                  >
                    {m.name} · {m.segment} {m.socialOptOut ? '(Social ₹0)' : ''}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#4E4738] dark:text-[#C9C2B2]">
                <span>
                  Adding items as: <strong>{activeMember?.name ?? currentStudentName}</strong>
                </span>
                {activeMember && (
                  <button
                    type="button"
                    onClick={() =>
                      onDispatchAction({
                        type: 'toggle_social_opt_out',
                        memberId: activeMember.id,
                        optOut: !activeMember.socialOptOut,
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg font-semibold ${
                      activeMember.socialOptOut
                        ? 'bg-[#7A4826] text-[#FBF7EE]'
                        : 'bg-black/5 dark:bg-white/10 text-[#162219] dark:text-[#FBF7EE]'
                    }`}
                  >
                    {activeMember.socialOptOut
                      ? 'Budget/Social Pass ON (₹0 owed)'
                      : 'Skip Ordering · Stay Social (₹0)'}
                  </button>
                )}
              </div>
              <label className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs cursor-pointer">
                <span>
                  <strong>Open Common-Room Table</strong> (Eat together in lounge/mess to beat solo room isolation)
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(room.openTableMode)}
                  onChange={(e) => onDispatchAction({ type: 'toggle_open_table', enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#7A4826]"
                />
              </label>
            </div>

            {/* Live Cart Items */}
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#1F5134] dark:text-[#6AC982]" />
                  Live Shared Cart ({room.items.reduce((s, i) => s + i.quantity, 0)} items)
                </h2>
                {room.code === 'EXAM5' && (
                  <button
                    type="button"
                    onClick={() => onDispatchAction({ type: 'reset_demo' })}
                    className="text-xs text-[#4E4738] dark:text-[#C9C2B2] inline-flex items-center gap-1 hover:text-[#1F5134] dark:text-[#6AC982]"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Reset Seed Room
                  </button>
                )}
              </div>

              {room.items.length === 0 ? (
                <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2] py-4">
                  Cart is empty. Add a dish below or from Discover!
                </p>
              ) : (
                <ul className="divide-y divide-[#5E3A22]/10 dark:divide-white/10">
                  {room.items.map((item) => (
                    <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{item.dishName}</div>
                        <div className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                          For {item.memberName} · {item.restaurantName} ·{' '}
                          {item.noCutlery ? 'No cutlery' : 'With cutlery'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono-num text-sm font-semibold">
                          ₹{item.unitPrice * item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={room.locked}
                          aria-label={`Remove one ${item.dishName}`}
                          onClick={() => onDispatchAction({ type: 'update_qty', itemId: item.id, delta: -1 })}
                          className="min-h-[38px] min-w-[38px] rounded-lg border border-[#5E3A22]/15 dark:border-white/15 font-bold disabled:opacity-40"
                        >
                          -
                        </button>
                        <span className="w-5 text-center font-mono-num text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={room.locked}
                          aria-label={`Add one ${item.dishName}`}
                          onClick={() => onDispatchAction({ type: 'update_qty', itemId: item.id, delta: 1 })}
                          className="min-h-[38px] min-w-[38px] rounded-lg border border-[#5E3A22]/15 dark:border-white/15 font-bold disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Quick Add Strip */}
              <div className="pt-3 border-t border-[#5E3A22]/10 dark:border-white/10 space-y-2">
                <div className="text-xs font-semibold text-[#4E4738] dark:text-[#C9C2B2]">
                  Quick Add Student Meals to Live Cart
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {quickDishes.map((d) => {
                    const rest = RESTAURANTS.find((r) => r.id === d.restaurantId)!;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        disabled={room.locked}
                        onClick={() =>
                          onDispatchAction({
                            type: 'add_item',
                            item: {
                              id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                              dishId: d.id,
                              dishName: d.name,
                              restaurantId: rest.id,
                              restaurantName: rest.name,
                              unitPrice: d.basePrice,
                              packagingFee: d.packagingFee,
                              quantity: 1,
                              memberId: activeMember?.id ?? 'm_aarav',
                              memberName: activeMember?.name ?? currentStudentName,
                              noCutlery: true,
                            },
                          })
                        }
                        className="min-h-[44px] px-3 py-2 rounded-xl text-left text-xs bg-black/5 dark:bg-[#0E1812] hover:border-[#1F5134] border border-transparent flex items-center justify-between gap-2 disabled:opacity-40"
                      >
                        <span className="truncate font-medium">{d.name}</span>
                        <span className="font-mono-num font-bold text-[#1F5134] dark:text-[#6AC982] inline-flex items-center gap-1 shrink-0">
                          <Plus className="w-3.5 h-3.5" /> ₹{d.basePrice}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Pool-to-Unlock, Zone Batching & Exact Split Calculator */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
              <h2 className="text-base font-bold">Fee Savers &amp; Zone Batching</h2>

              <div className="space-y-2 text-xs">
                <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-black/5 dark:bg-[#0E1812] cursor-pointer">
                  <div>
                    <div className="font-semibold">Pool-to-Unlock Free Delivery</div>
                    <div className="text-[#4E4738] dark:text-[#C9C2B2]">
                      Join 3 nearby students in {STUDENT_ZONES.find((z) => z.id === room.zoneId)?.areaType} to hit MOV &amp; split fee
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={room.poolJoined}
                    onChange={(e) => onDispatchAction({ type: 'toggle_pool', poolJoined: e.target.checked })}
                    className="w-4 h-4 accent-[#7A4826]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-black/5 dark:bg-[#0E1812] cursor-pointer">
                  <div>
                    <div className="font-semibold">Zone Batching (One Shared Rider)</div>
                    <div className="text-[#4E4738] dark:text-[#C9C2B2]">
                      Batch with Hostel/PG Street gate drop (cuts delivery fee 50%)
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={room.zoneBatched}
                    onChange={(e) => onDispatchAction({ type: 'toggle_batch', zoneBatched: e.target.checked })}
                    className="w-4 h-4 accent-[#7A4826]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-black/5 dark:bg-[#0E1812] cursor-pointer">
                  <div>
                    <div className="font-semibold">Library / Coaching Pickup Shelf (₹0 Delivery)</div>
                    <div className="text-[#4E4738] dark:text-[#C9C2B2]">
                      Collect during break at designated shelf
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={room.pickupMode}
                    onChange={(e) => onDispatchAction({ type: 'toggle_pickup', pickupMode: e.target.checked })}
                    className="w-4 h-4 accent-[#7A4826]"
                  />
                </label>
              </div>
            </div>

            {/* Split Math & Simulated UPI Settle */}
            <div className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-bold">Exact Split Pay (Zero Rounding Loss)</h2>
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/5 dark:bg-[#0E1812]">
                  {(['per-item', 'equal'] as const).map((sm) => (
                    <button
                      key={sm}
                      type="button"
                      onClick={() => onDispatchAction({ type: 'set_split_mode', splitMode: sm })}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        room.splitMode === sm
                          ? 'bg-[#1F5134] text-[#FBF7EE]'
                          : 'text-[#4E4738] dark:text-[#C9C2B2]'
                      }`}
                    >
                      {sm === 'per-item' ? 'Per-Item' : 'Equal'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl p-3 bg-black/5 dark:bg-[#0E1812] text-xs space-y-1 font-mono-num">
                <div className="flex justify-between">
                  <span className="text-[#4E4738] dark:text-[#C9C2B2]">Food Subtotal</span>
                  <span>₹{pricing.foodTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4E4738] dark:text-[#C9C2B2]">Shared Fees (Pkg + ₹3 Plat + Del + GST)</span>
                  <span>₹{pricing.sharedFeeTotal}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-1 border-t border-[#5E3A22]/10 dark:border-white/10">
                  <span>Squad True Total</span>
                  <span>₹{pricing.grandTotal}</span>
                </div>
                <div className="text-[#7A4826] dark:text-[#E3A857] font-sans font-semibold">
                  Squad saves ₹{pricing.savings} vs normal apps (₹{pricing.normalTotal})
                </div>
              </div>

              <ul className="space-y-2 text-xs">
                {pricing.splits.map((s) => (
                  <li
                    key={s.memberId}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-black/5 dark:bg-[#0E1812]"
                  >
                    <div>
                      <div className="font-semibold">{s.memberName}</div>
                      <div className="text-[11px] text-[#4E4738] dark:text-[#C9C2B2] font-mono-num">
                        Food ₹{s.foodSubtotal} + Fee ₹{s.feeShare}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num font-bold text-sm">₹{s.totalOwed}</span>
                      {s.socialOptOut ? (
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#7A4826] dark:text-[#E3A857]">
                          Social Pass (₹0)
                        </span>
                      ) : s.totalOwed === 0 ? (
                        <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-[#4E4738] dark:text-[#C9C2B2]">
                          No Due
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onDispatchAction({
                              type: 'mark_settled',
                              memberId: s.memberId,
                              paid: !s.hasPaidShare,
                            })
                          }
                          className={`min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 ${
                            s.hasPaidShare
                              ? 'bg-[#7A4826]/20 text-[#7A4826] dark:text-[#E3A857]'
                              : 'bg-[#7A4826] text-[#FBF7EE]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {s.hasPaidShare ? 'Settled' : 'Pay UPI'}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={room.items.length === 0}
                onClick={() =>
                  onProceedToCheckout(
                    pricing.grandTotal,
                    pricing.savings,
                    room.items.filter((i) => i.noCutlery).length * 22,
                    `${room.title} (${room.members.length} students · ${room.items.length} dishes)`
                  )
                }
                className="w-full min-h-[48px] rounded-xl bg-[#1F5134] text-[#FBF7EE] font-bold text-sm disabled:opacity-40 hover:brightness-105"
              >
                Proceed to Safe Handoff Checkout (₹{pricing.grandTotal})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
