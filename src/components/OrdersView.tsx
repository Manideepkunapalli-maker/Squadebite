import { useState } from 'react';
import {
  Ban,
  Bell,
  CheckCircle2,
  MessageSquare,
  PhoneCall,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { OrderRecord } from '../types/domain';

interface OrdersViewProps {
  orders: OrderRecord[];
  onAdvanceStage: (orderId: string) => void;
  onRequestRefund: (
    orderId: string,
    claimAmount: number,
    escalateHuman: boolean,
    issueType?: string,
    blockRider?: boolean
  ) => void;
}

const ISSUE_TYPES = [
  'Missing / Wrong Item',
  'Spilled / Cold / Stale Food',
  'Marked Delivered Without OTP',
  'Food Safety / Illness Alert',
] as const;

export function OrdersView({ orders, onAdvanceStage, onRequestRefund }: OrdersViewProps) {
  const [maskedChatOrderId, setMaskedChatOrderId] = useState<string | null>(null);
  const [refundOrderId, setRefundOrderId] = useState<string | null>(null);
  const [photoAttached, setPhotoAttached] = useState(true);
  const [issueType, setIssueType] = useState<string>(ISSUE_TYPES[0]);
  const [claimAmount, setClaimAmount] = useState(110);
  const [etaSharedId, setEtaSharedId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Live Orders, Study Mode &amp; Zero-Bot Support</h1>
          <p className="text-xs sm:text-sm text-[#4E4738] dark:text-[#C9C2B2]">
            OTP-locked delivery (cannot fake “Delivered”), anti-mixup bag tags, instant UPI refunds, and direct human escalation.
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl p-8 text-center bg-white/80 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10">
          <p className="text-sm text-[#4E4738] dark:text-[#C9C2B2]">No active orders yet. Place a solo or squad order to track it live.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl p-5 bg-white/85 dark:bg-[#15241B] border border-[#5E3A22]/10 dark:border-white/10 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-[#4E4738] dark:text-[#C9C2B2] font-mono-num">
                    {order.id} · {order.createdAt} {order.roomCode ? `· Squad ${order.roomCode}` : ''}
                  </div>
                  <h2 className="text-lg font-bold mt-0.5">{order.restaurantName}</h2>
                  <p className="text-xs text-[#4E4738] dark:text-[#C9C2B2]">{order.addressLabel}</p>
                  <div className="text-[11px] font-mono text-[#7A4826] dark:text-[#E3A857] mt-1">
                    Bag Tag: {order.bagTag} · {order.preparedAtLabel}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-sm font-bold text-[#1F5134] dark:text-[#6AC982]">{order.status}</div>
                  <div className="font-mono-num text-xs text-[#4E4738] dark:text-[#C9C2B2]">
                    {order.etaMinutes > 0 ? `ETA ${order.etaMinutes} min · ${order.breakSlotLabel}` : 'Completed'}
                  </div>
                </div>
              </div>

              {/* Study Mode Walk-Down Alert */}
              {order.studyModeEnabled && order.status === 'At Gate · Walk Down' && (
                <div className="rounded-xl p-3.5 bg-[#7A4826]/15 border border-[#7A4826]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <Bell className="w-4 h-4 text-[#7A4826] dark:text-[#E3A857]" />
                    <span>Study Mode Alert: Rider is holding quietly at the gate. Walk down in 2 min!</span>
                  </div>
                  <span className="font-mono-num font-bold">OTP Required to Close Order: {order.handoffOtp}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl p-3 bg-black/5 dark:bg-[#0E1812]">
                  <div className="text-[#4E4738] dark:text-[#C9C2B2]">Curfew &amp; Gate Status</div>
                  <div className="font-medium mt-0.5">{order.curfewNote}</div>
                </div>
                <div className="rounded-xl p-3 bg-black/5 dark:bg-[#0E1812]">
                  <div className="text-[#4E4738] dark:text-[#C9C2B2]">Safety, Substitution &amp; UPI</div>
                  <div className="font-medium mt-0.5 inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#7A4826] dark:text-[#E3A857]" />
                    {order.substitutionPolicy} · {order.upiProtectionMode}
                  </div>
                </div>
                <div className="rounded-xl p-3 bg-black/5 dark:bg-[#0E1812]">
                  <div className="text-[#4E4738] dark:text-[#C9C2B2]">Savings &amp; Sustainability</div>
                  <div className="font-mono-num font-semibold text-[#7A4826] dark:text-[#E3A857] mt-0.5">
                    ₹{order.totalAmount} paid · Saved ₹{order.feesSaved} · {order.plasticSavedGrams}g plastic
                  </div>
                </div>
              </div>

              {order.blockedRider && (
                <div className="rounded-xl p-3 bg-[#1F5134]/15 border border-[#1F5134]/40 text-xs font-semibold text-[#1F5134] dark:text-[#6AC982] flex items-center gap-2">
                  <Ban className="w-4 h-4" />
                  <span>Rider permanently blocked from your future orders &amp; safety team alerted.</span>
                </div>
              )}

              {order.refundStatus && order.refundStatus !== 'None' && (
                <div className="rounded-xl p-3 bg-[#7A4826]/15 border border-[#7A4826]/40 text-xs font-semibold text-[#7A4826] dark:text-[#E3A857] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Support Resolution: {order.refundStatus}
                    {order.refundReason ? ` (${order.refundReason})` : ''} — credited to UPI with zero account penalty flag.
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#5E3A22]/10 dark:border-white/10">
                {order.status !== 'Delivered' && order.status !== 'Refunded' && (
                  <button
                    type="button"
                    onClick={() => onAdvanceStage(order.id)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1F5134] text-[#FBF7EE] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Advance Delivery Step
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setMaskedChatOrderId((id) => (id === order.id ? null : order.id))}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Masked Chat / Call Rider
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEtaSharedId(order.id);
                    window.setTimeout(() => setEtaSharedId(null), 2500);
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  {etaSharedId === order.id ? 'Live Gate ETA Link Copied' : 'Share Safe ETA Link'}
                </button>

                <button
                  type="button"
                  onClick={() => setRefundOrderId((id) => (id === order.id ? null : order.id))}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-black/5 dark:bg-[#0E1812] text-xs font-semibold inline-flex items-center gap-1.5 text-[#1F5134] dark:text-[#6AC982]"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Refund / Hygiene / Safety
                </button>
              </div>

              {maskedChatOrderId === order.id && (
                <div className="rounded-xl p-3.5 bg-black/5 dark:bg-[#0E1812] text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5 text-[#E3A857]" />
                      Masked Bridge (+91-000-VIRTUAL-842) · Raw numbers hidden
                    </span>
                    <button
                      type="button"
                      onClick={() => onRequestRefund(order.id, 0, true, 'Safety / Unwanted Contact', true)}
                      className="px-2.5 py-1 rounded-lg bg-[#1F5134] text-[#FBF7EE] text-[11px] font-bold"
                    >
                      Block Rider &amp; Report Harassment
                    </button>
                  </div>
                  <p className="text-[#4E4738] dark:text-[#C9C2B2]">
                    Rider message: “Reached Zone Security Bay 2. Waiting quietly per Study Mode until you walk down.”
                  </p>
                </div>
              )}

              {refundOrderId === order.id && (
                <div className="rounded-xl p-4 bg-[#1F5134]/15 border border-[#1F5134]/40 text-xs space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold">Single-Accountability Instant Support (Zero Chatbot Loop)</div>
                    <span className="text-[11px] text-[#7A4826] dark:text-[#E3A857] font-semibold">
                      Verified claims never flag your account
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {ISSUE_TYPES.map((it) => (
                      <button
                        key={it}
                        type="button"
                        onClick={() => setIssueType(it)}
                        className={`px-2.5 py-1 rounded-lg font-semibold ${
                          issueType === it
                            ? 'bg-[#1F5134] text-[#FBF7EE]'
                            : 'bg-white/80 dark:bg-[#0E1812]'
                        }`}
                      >
                        {it}
                      </button>
                    ))}
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={photoAttached}
                      onChange={(e) => setPhotoAttached(e.target.checked)}
                      className="w-4 h-4 accent-[#7A4826]"
                    />
                    <span>Photo / Missing OTP evidence attached</span>
                  </label>

                  <div className="flex flex-wrap items-center gap-3">
                    <label htmlFor={`ref-${order.id}`}>Claim Amount (₹):</label>
                    <input
                      id={`ref-${order.id}`}
                      type="number"
                      min={20}
                      max={order.totalAmount}
                      value={claimAmount}
                      onChange={(e) => setClaimAmount(Number(e.target.value))}
                      className="w-24 rounded-lg px-2.5 py-1 bg-white dark:bg-[#0E1812] font-mono-num"
                    />
                    <button
                      type="button"
                      disabled={!photoAttached}
                      onClick={() => {
                        onRequestRefund(order.id, claimAmount, false, issueType, false);
                        setRefundOrderId(null);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#7A4826] text-[#FBF7EE] font-bold disabled:opacity-40"
                    >
                      {issueType === 'Food Safety / Illness Alert'
                        ? 'Auto-Quarantine Kitchen & Refund'
                        : 'Instant UPI Refund (≤₹150)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onRequestRefund(order.id, claimAmount, true, issueType, false);
                        setRefundOrderId(null);
                      }}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white dark:bg-[#0E1812] font-semibold"
                    >
                      Talk to Human Agent (~90s)
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
