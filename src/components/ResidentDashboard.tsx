import React, { useState } from 'react';
import { Calendar, Clock, CheckCircle2, AlertTriangle, ArrowRight, XCircle, MessageSquare, Car, Sparkles, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LoyaltyCard } from './LoyaltyCard';
import { BookingSection } from './BookingSection';
import { formatZAR, createWhatsAppUrl, JEDI_WHATSAPP_NUMBER } from '../utils/bookingUtils';
import { Booking } from '../types';

export const ResidentDashboard: React.FC = () => {
  const {
    currentUser,
    bookings,
    acceptSuggestedTime,
    cancelBooking,
    setActiveView,
  } = useApp();

  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [redeemModalBooking, setRedeemModalBooking] = useState(false);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  if (!currentUser) return null;

  // Filter bookings for this resident
  const userBookings = bookings.filter((b) => b.residentId === currentUser.id);

  // Separate active vs past bookings
  const activeBookings = userBookings.filter(
    (b) => b.status === 'pending' || b.status === 'confirmed' || b.status === 'suggested_time'
  );

  const pastBookings = userBookings.filter(
    (b) => b.status === 'completed' || b.status === 'cancelled' || b.status === 'declined'
  );

  const handleConfirmCancel = (id: string) => {
    cancelBooking(id, cancelReason || 'Cancelled by resident');
    setCancellingBookingId(null);
    setCancelReason('');
  };

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed':
        return (
          <span className="text-xs font-bold uppercase tracking-wider text-[#B7E34A] bg-[#B7E34A]/10 border border-[#B7E34A]/30 px-2.5 py-1 rounded-md flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Confirmed</span>
          </span>
        );
      case 'pending':
        return (
          <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/30 px-2.5 py-1 rounded-md flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Pending Jedi's Confirmation</span>
          </span>
        );
      case 'suggested_time':
        return (
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 bg-cyan-400/10 border border-cyan-400/30 px-2.5 py-1 rounded-md flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>New Time Proposed</span>
          </span>
        );
      case 'completed':
        return (
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2.5 py-1 rounded-md flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed & Paid Cash</span>
          </span>
        );
      default:
        return (
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-400 bg-neutral-400/10 border border-neutral-400/30 px-2.5 py-1 rounded-md">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 space-y-8">
      {/* 1. Prompt Requirement: "when they log in they see their loyalty card first." */}
      <section aria-labelledby="loyalty-card-heading">
        <LoyaltyCard
          user={currentUser}
          onBookWithRedemption={() => {
            setRedeemModalBooking(true);
            setIsBookingOpen(true);
          }}
        />
      </section>

      {/* Action Strip: Book New Wash */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#333C42] bg-[#22292E] p-4 sm:px-6">
        <div>
          <h3 className="font-display text-xl font-bold uppercase tracking-tight text-white">
            Need a Wash This Week?
          </h3>
          <p className="text-xs text-[#9BA8B0]">
            Weekday slots at 3pm, 4pm, 5pm · Weekend slots all day (8am–5pm) · Cash on completion
          </p>
        </div>

        <button
          onClick={() => {
            setRedeemModalBooking(false);
            setIsBookingOpen(!isBookingOpen);
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#B7E34A] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-all shadow-md shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isBookingOpen ? 'Close Booking Form' : 'Book 1-Hour Slot'}</span>
        </button>
      </div>

      {/* Collapsible Booking Section */}
      {isBookingOpen && (
        <div className="animate-in fade-in slide-in-from-top-4 duration-300">
          <BookingSection
            initialLoyaltyRedeem={redeemModalBooking}
            onSuccess={() => setIsBookingOpen(false)}
          />
        </div>
      )}

      {/* 2. Active Appointments & Proposed Times */}
      <section>
        <div className="flex items-center justify-between mb-4 border-b border-[#333C42] pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#B7E34A]" />
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
              Upcoming Bookings ({activeBookings.length})
            </h3>
          </div>
          <span className="text-xs text-[#9BA8B0]">
            Status updates live
          </span>
        </div>

        {activeBookings.length === 0 ? (
          <div className="rounded-xl border border-[#333C42]/60 bg-[#22292E]/60 p-8 text-center text-[#9BA8B0]">
            <Car className="mx-auto h-10 w-10 text-[#5C6A72] mb-2" />
            <p className="text-sm text-white font-medium mb-1">No upcoming appointments scheduled</p>
            <p className="text-xs text-[#9BA8B0] mb-4">Book your 1-hour slot anytime to keep your vehicle pristine.</p>
            <button
              onClick={() => setIsBookingOpen(true)}
              className="rounded-lg border border-[#B7E34A] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#B7E34A] hover:bg-[#B7E34A]/10 transition-colors"
            >
              Reserve a Slot
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {activeBookings.map((b) => {
              const waMessage = `Hi Jedi, regarding my car wash appointment for ${b.unitNumber} on ${b.date} at ${b.timeSlot}...`;
              const waUrl = createWhatsAppUrl(JEDI_WHATSAPP_NUMBER, waMessage);

              return (
                <div
                  key={b.id}
                  className={`rounded-xl border p-5 transition-all bg-[#22292E] ${
                    b.status === 'suggested_time'
                      ? 'border-cyan-500/60 ring-1 ring-cyan-500/30'
                      : 'border-[#333C42]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#333C42]/60 pb-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-display text-xl font-bold uppercase tracking-tight text-white">
                          {b.serviceType === 'outside' ? 'Outside Wash' : 'Outside Wash + Vacuum'}
                        </span>
                        {b.isLoyaltyRedemption && (
                          <span className="text-[11px] font-bold text-[#B7E34A] bg-[#B7E34A]/10 px-2 py-0.5 rounded">
                            Free Wash Reward
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-[#9BA8B0]">
                        <span className="text-white font-medium">{b.date}</span>
                        <span>·</span>
                        <span className="text-[#B7E34A] font-bold font-mono">{b.timeSlot} – {b.endTimeSlot}</span>
                        <span>·</span>
                        <span>{b.parkingBay || b.unitNumber}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xl font-bold text-white tabular-nums">
                        {formatZAR(b.price)}
                      </span>
                      {getStatusBadge(b.status)}
                    </div>
                  </div>

                  {/* If Jedi suggested another time */}
                  {b.status === 'suggested_time' && (
                    <div className="mb-4 rounded-lg border border-cyan-500/40 bg-cyan-950/20 p-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <h5 className="font-bold text-sm text-cyan-200">
                            Jedi Proposed a New Time Slot
                          </h5>
                          <p className="text-xs text-[#C6D2D9] mt-0.5">
                            Original: {b.timeSlot} · Proposed: <strong className="text-white font-mono">{b.suggestedTimeSlot} - {b.suggestedEndTimeSlot}</strong> on {b.suggestedDate}.
                          </p>
                          {b.notes && <p className="text-xs text-neutral-400 italic mt-1">"{b.notes}"</p>}

                          <div className="mt-3 flex gap-2">
                            <button
                              onClick={() => acceptSuggestedTime(b.id)}
                              className="rounded-lg bg-cyan-400 px-4 py-2 text-xs font-bold uppercase text-[#191E21] hover:bg-cyan-300 transition-colors"
                            >
                              Accept Proposed Time
                            </button>
                            <button
                              onClick={() => setCancellingBookingId(b.id)}
                              className="rounded-lg border border-neutral-600 px-3 py-2 text-xs font-medium text-neutral-300 hover:text-white transition-colors"
                            >
                              Decline & Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Actions for active booking */}
                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="text-[#9BA8B0]">
                      Payment: <strong className="text-white">Cash only after wash</strong>
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-[#25D366] hover:border-[#25D366] transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat with Jedi</span>
                      </a>

                      {b.status !== 'suggested_time' && (
                        <button
                          onClick={() => setCancellingBookingId(b.id)}
                          className="rounded-lg border border-red-900/40 px-3 py-2 text-red-400 hover:bg-red-950/20 hover:border-red-500 transition-colors"
                        >
                          Cancel Booking
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Past Completed Washes & Receipts */}
      <section>
        <div className="flex items-center justify-between mb-4 border-b border-[#333C42] pb-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
              Completed Wash History ({pastBookings.length})
            </h3>
          </div>
          <span className="text-xs text-[#9BA8B0]">
            Cash paid records
          </span>
        </div>

        {pastBookings.length === 0 ? (
          <div className="rounded-xl border border-[#333C42]/60 bg-[#22292E]/40 p-6 text-center text-xs text-[#9BA8B0]">
            No completed washes yet. Your completed services will appear here with stamp verification.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#333C42] bg-[#22292E]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#333C42] bg-[#191E21] text-[#9BA8B0] uppercase font-bold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Time Slot</th>
                  <th className="py-3 px-4 text-right">Cash Paid</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#333C42]/60 text-[#C6D2D9]">
                {pastBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#191E21]/50 transition-colors">
                    <td className="py-3 px-4 font-medium text-white">{b.date}</td>
                    <td className="py-3 px-4 font-medium">
                      {b.serviceType === 'outside' ? 'Outside Wash' : 'Outside Wash + Vacuum'}
                      {b.isLoyaltyRedemption && (
                        <span className="ml-2 text-[10px] text-[#B7E34A] font-bold uppercase">Reward</span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-neutral-400">{b.timeSlot}</td>
                    <td className="py-3 px-4 font-mono font-bold text-white text-right tabular-nums">
                      {formatZAR(b.price)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getStatusBadge(b.status)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Cancel Confirmation Modal */}
      {cancellingBookingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#333C42] bg-[#22292E] p-6 shadow-2xl">
            <h4 className="font-display text-xl font-bold uppercase text-white mb-2">
              Cancel Appointment?
            </h4>
            <p className="text-xs text-[#9BA8B0] mb-4">
              Are you sure you want to cancel this booking? This will free the slot for other residents in the complex.
            </p>

            <input
              type="text"
              placeholder="Reason (e.g. out of town, rescheduling)"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white placeholder-[#5C6A72] mb-4 focus:border-[#B7E34A] focus:outline-none"
            />

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setCancellingBookingId(null)}
                className="rounded-lg border border-[#333C42] px-4 py-2 text-[#9BA8B0] hover:text-white"
              >
                Keep Booking
              </button>
              <button
                onClick={() => handleConfirmCancel(cancellingBookingId)}
                className="rounded-lg bg-red-600 px-4 py-2 font-bold uppercase text-white hover:bg-red-500 transition-colors"
              >
                Yes, Cancel Slot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
