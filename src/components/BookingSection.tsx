import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Car, Sparkles, Check, AlertCircle, Info, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICES } from '../data/seedData';
import { ServiceType } from '../types';
import {
  getBookableSlotsForDate,
  getSlotStatus,
  isWeekend,
  formatZAR,
  getSlotEndTime,
  createWhatsAppUrl,
  JEDI_WHATSAPP_NUMBER,
} from '../utils/bookingUtils';

interface BookingSectionProps {
  initialService?: ServiceType;
  initialLoyaltyRedeem?: boolean;
  onSuccess?: () => void;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  initialService = 'outside',
  initialLoyaltyRedeem = false,
  onSuccess,
}) => {
  const { currentUser, bookings, blockedSlots, createBooking, openAuthModal, setActiveView } = useApp();

  // Default to today (2026-11-28) or tomorrow
  const todayStr = '2026-11-28';
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [selectedService, setSelectedService] = useState<ServiceType>(initialService);
  const [carDetails, setCarDetails] = useState<string>('');
  const [parkingBay, setParkingBay] = useState<string>(currentUser?.unitNumber ? `Bay ${currentUser.unitNumber.replace(/\D/g, '') || ''}` : '');
  const [useLoyaltyReward, setUseLoyaltyReward] = useState<boolean>(initialLoyaltyRedeem && (currentUser?.loyaltyStamps || 0) >= 10);
  const [error, setError] = useState<string | null>(null);
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);

  if (!currentUser) {
    return (
      <div className="rounded-2xl border border-[#333C42] bg-[#22292E] p-8 text-center max-w-xl mx-auto shadow-xl">
        <Car className="mx-auto h-12 w-12 text-[#B7E34A] mb-3" />
        <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white mb-2">
          Resident-Only Booking
        </h3>
        <p className="text-sm text-[#9BA8B0] mb-6">
          To reserve an appointment slot, please sign in with your apartment unit email and password.
        </p>
        <button
          onClick={() => openAuthModal('login')}
          className="rounded-lg bg-[#B7E34A] px-6 py-3 text-sm font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-colors shadow-lg shadow-[#B7E34A]/10"
        >
          Sign In / Register Unit
        </button>
      </div>
    );
  }

  const isWeekendDay = isWeekend(selectedDate);
  const availableSlots = getBookableSlotsForDate(selectedDate);

  const selectedServiceObj = SERVICES.find((s) => s.id === selectedService)!;
  const canRedeem = (currentUser.loyaltyStamps || 0) >= 10;

  // Calculate price
  let currentPrice = selectedServiceObj.price;
  if (useLoyaltyReward && canRedeem) {
    if (selectedService === 'outside') {
      currentPrice = 0; // Free wash!
    } else {
      currentPrice = 50; // Outside free (R50 off), vacuum upgrade R50
    }
  }

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
    setSelectedSlot('');
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedSlot) {
      setError('Please select an available 1-hour time slot.');
      return;
    }

    const res = createBooking({
      date: selectedDate,
      timeSlot: selectedSlot,
      serviceType: selectedService,
      carDetails,
      parkingBay: parkingBay || currentUser.unitNumber,
      isLoyaltyRedemption: useLoyaltyReward && canRedeem,
    });

    if (!res.success) {
      setError(res.error || 'Failed to submit booking');
    } else {
      setSuccessBookingId(res.booking?.id || 'new');
      if (onSuccess) onSuccess();
    }
  };

  if (successBookingId) {
    const message = `Hi Jedi! I just requested a car wash booking for ${currentUser.name} (${currentUser.unitNumber}) on ${selectedDate} at ${selectedSlot}. Service: ${selectedServiceObj.title} (${formatZAR(currentPrice)}).`;
    const waUrl = createWhatsAppUrl(JEDI_WHATSAPP_NUMBER, message);

    return (
      <div className="rounded-2xl border border-[#B7E34A]/50 bg-[#22292E] p-8 max-w-xl mx-auto shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#B7E34A] text-[#191E21] mx-auto mb-4">
          <Check className="h-8 w-8 stroke-[3]" />
        </div>

        <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white text-center mb-2">
          Booking Request Submitted!
        </h3>
        <p className="text-sm text-[#9BA8B0] text-center mb-6">
          Your request for <strong className="text-white">{selectedDate}</strong> at <strong className="text-[#B7E34A]">{selectedSlot} - {getSlotEndTime(selectedSlot)}</strong> is now <span className="text-amber-400 font-semibold">Pending confirmation</span> from Jedi.
        </p>

        {/* Booking Summary Box */}
        <div className="rounded-xl border border-[#333C42] bg-[#191E21] p-4 text-xs space-y-2 mb-6">
          <div className="flex justify-between border-b border-[#333C42]/60 pb-2">
            <span className="text-[#9BA8B0]">Resident & Unit:</span>
            <span className="font-bold text-white">{currentUser.name} ({currentUser.unitNumber})</span>
          </div>
          <div className="flex justify-between border-b border-[#333C42]/60 pb-2">
            <span className="text-[#9BA8B0]">Service:</span>
            <span className="font-bold text-white">{selectedServiceObj.title}</span>
          </div>
          <div className="flex justify-between border-b border-[#333C42]/60 pb-2">
            <span className="text-[#9BA8B0]">Amount Due Upon Completion:</span>
            <span className="font-mono font-bold text-lg text-[#B7E34A] tabular-nums">
              {formatZAR(currentPrice)} <span className="text-xs text-[#9BA8B0] font-normal">(Cash Only)</span>
            </span>
          </div>
          {useLoyaltyReward && (
            <div className="flex justify-between text-[#B7E34A] font-semibold">
              <span>Loyalty Reward Applied:</span>
              <span>-R50 Free Outside Wash</span>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-3 text-xs font-bold uppercase tracking-wider text-black hover:bg-[#20ba59] transition-colors shadow-md"
          >
            <span>Message Jedi on WhatsApp</span>
          </a>
          <button
            onClick={() => setActiveView('my-bookings')}
            className="flex-1 rounded-lg border border-[#333C42] bg-[#191E21] px-4 py-3 text-xs font-bold uppercase tracking-wider text-white hover:border-[#B7E34A] transition-colors"
          >
            View in My Bookings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#333C42] bg-[#22292E] p-6 sm:p-8 shadow-xl max-w-2xl mx-auto">
      {/* Title */}
      <div className="border-b border-[#333C42] pb-5 mb-6">
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
          Book Your 1-Hour Car Wash
        </h2>
        <div className="mt-1 flex items-center gap-2 text-xs text-[#9BA8B0]">
          <span>One car per time slot</span>
          <span>·</span>
          <span>Cash received after service</span>
          <span>·</span>
          <span className="text-[#B7E34A] font-medium">{currentUser.unitNumber}</span>
        </div>
      </div>

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-lg border border-red-500/50 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Date Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#C6D2D9] mb-2 flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-[#B7E34A]" />
            <span>Select Appointment Date</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {/* Quick quick picks: Today, Tomorrow, +2, +3 */}
            {[0, 1, 2, 3].map((offset) => {
              const base = new Date(2026, 10, 28); // 2026-11-28
              base.setDate(base.getDate() + offset);
              const dateStr = `${base.getFullYear()}-${(base.getMonth() + 1).toString().padStart(2, '0')}-${base.getDate().toString().padStart(2, '0')}`;
              const isSelected = selectedDate === dateStr;
              const isWknd = base.getDay() === 0 || base.getDay() === 6;
              const dayName = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : base.toLocaleDateString('en-US', { weekday: 'short' });

              return (
                <button
                  type="button"
                  key={dateStr}
                  onClick={() => handleDateChange(dateStr)}
                  className={`rounded-xl border p-2.5 text-left transition-all ${
                    isSelected
                      ? 'border-[#B7E34A] bg-[#B7E34A]/15 text-white shadow-sm'
                      : 'border-[#333C42] bg-[#191E21] text-[#9BA8B0] hover:text-white hover:border-[#5C6A72]'
                  }`}
                >
                  <div className="text-[10px] uppercase font-bold text-[#B7E34A] tracking-wider">
                    {dayName}
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {base.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div className="text-[10px] text-[#5C6A72] mt-0.5">
                    {isWknd ? '8am - 5pm' : '3pm - 5pm'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Or custom calendar date picker input */}
          <div className="mt-3 flex items-center gap-2 text-xs text-[#9BA8B0]">
            <span>Or choose any date:</span>
            <input
              type="date"
              value={selectedDate}
              min="2026-11-28"
              max="2026-12-31"
              onChange={(e) => handleDateChange(e.target.value)}
              className="rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-1.5 text-xs text-white focus:border-[#B7E34A] focus:outline-none"
            />
          </div>
        </div>

        {/* 2. Service Selection */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#C6D2D9] mb-2 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B7E34A]" />
            <span>Choose Service</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SERVICES.map((srv) => {
              const isSelected = selectedService === srv.id;
              return (
                <div
                  key={srv.id}
                  onClick={() => setSelectedService(srv.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all relative ${
                    isSelected
                      ? 'border-2 border-[#B7E34A] bg-[#191E21] shadow-lg shadow-[#B7E34A]/5'
                      : 'border border-[#333C42] bg-[#191E21]/60 hover:border-[#5C6A72]'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-display text-lg font-bold uppercase text-white tracking-tight">
                        {srv.title}
                      </h4>
                      <span className="text-[11px] text-[#9BA8B0]">{srv.duration} appointment</span>
                    </div>
                    <span className="font-mono text-xl font-bold text-[#B7E34A] tabular-nums">
                      {formatZAR(srv.price)}
                    </span>
                  </div>
                  <p className="text-xs text-[#9BA8B0] leading-relaxed">
                    {srv.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Loyalty Reward Redemption Toggle if available */}
        {canRedeem && (
          <div className="rounded-xl border border-[#B7E34A]/60 bg-[#B7E34A]/10 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B7E34A] text-[#191E21]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-xs font-bold uppercase text-white">
                    Apply 10-Wash Free Outside Wash Reward
                  </span>
                  <span className="text-[11px] text-[#C6D2D9]">
                    {selectedService === 'outside'
                      ? 'Total price will be R0 (100% Free!)'
                      : 'Outside wash is FREE (R50 off, only pay R50 for vacuum upgrade)'}
                  </span>
                </div>
              </div>

              <input
                type="checkbox"
                checked={useLoyaltyReward}
                onChange={(e) => setUseLoyaltyReward(e.target.checked)}
                className="h-5 w-5 rounded border-[#333C42] text-[#B7E34A] focus:ring-[#B7E34A] accent-[#B7E34A] cursor-pointer"
              />
            </div>
          </div>
        )}

        {/* 3. Slot Selection (strictly enforcing blueprint rules) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold uppercase tracking-wider text-[#C6D2D9] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#B7E34A]" />
              <span>Available 1-Hour Time Slots</span>
            </label>
            <span className="text-[11px] text-[#9BA8B0]">
              {isWeekendDay ? 'Weekend: 8:00 AM - 6:00 PM' : 'Weekday: 3:00 PM - 6:00 PM'}
            </span>
          </div>

          {!isWeekendDay && (
            <div className="mb-2 rounded-lg bg-[#191E21] border border-[#333C42] px-3 py-2 text-xs text-[#9BA8B0] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Weekday mornings are reserved. Appointments start at 3pm, 4pm, and 5pm only.</span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {availableSlots.map((timeSlot) => {
              const status = getSlotStatus(selectedDate, timeSlot, bookings, blockedSlots);
              const isSelected = selectedSlot === timeSlot;
              const endTime = getSlotEndTime(timeSlot);

              if (status.isBlocked) {
                return (
                  <div
                    key={timeSlot}
                    className="rounded-xl border border-[#333C42]/50 bg-[#191E21]/40 p-2.5 text-center opacity-40 cursor-not-allowed"
                    title={`Slot blocked: ${status.blockedSlot?.reason || 'Unavailable'}`}
                  >
                    <div className="font-mono text-xs font-bold text-[#5C6A72]">{timeSlot}</div>
                    <div className="text-[10px] text-[#5C6A72] uppercase font-semibold">Blocked</div>
                  </div>
                );
              }

              if (status.isBooked) {
                return (
                  <div
                    key={timeSlot}
                    className="rounded-xl border border-red-900/30 bg-red-950/20 p-2.5 text-center opacity-60 cursor-not-allowed"
                    title={`Booked by ${status.booking?.unitNumber}`}
                  >
                    <div className="font-mono text-xs font-bold text-[#9BA8B0]">{timeSlot}</div>
                    <div className="text-[10px] text-red-400 uppercase font-semibold">
                      {status.booking?.unitNumber || 'Booked'}
                    </div>
                  </div>
                );
              }

              return (
                <button
                  type="button"
                  key={timeSlot}
                  onClick={() => setSelectedSlot(timeSlot)}
                  className={`rounded-xl border p-2.5 text-center transition-all ${
                    isSelected
                      ? 'border-2 border-[#B7E34A] bg-[#B7E34A] text-[#191E21] font-bold shadow-md shadow-[#B7E34A]/20 scale-102'
                      : 'border-[#333C42] bg-[#191E21] text-white hover:border-[#B7E34A] hover:bg-[#22292E]'
                  }`}
                >
                  <div className="font-mono text-xs font-bold">{timeSlot}</div>
                  <div className="text-[10px] opacity-80 uppercase tracking-tight">to {endTime}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Car & Location Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#C6D2D9] mb-1.5">
              Vehicle Make, Model & Color (Optional)
            </label>
            <input
              type="text"
              value={carDetails}
              onChange={(e) => setCarDetails(e.target.value)}
              placeholder="e.g. Silver Golf 7 or Navy BMW 320"
              className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3.5 py-2.5 text-xs text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#C6D2D9] mb-1.5">
              Parking Bay or Wash Location
            </label>
            <input
              type="text"
              value={parkingBay}
              onChange={(e) => setParkingBay(e.target.value)}
              placeholder={`Default: ${currentUser.unitNumber}`}
              className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3.5 py-2.5 text-xs text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none"
            />
          </div>
        </div>

        {/* Payment and Submission Notice */}
        <div className="rounded-xl border border-[#333C42] bg-[#191E21] p-4 text-xs text-[#9BA8B0] flex items-start gap-3">
          <Info className="w-5 h-5 text-[#B7E34A] shrink-0 mt-0.5" />
          <div>
            <span className="block font-bold text-white mb-0.5 uppercase tracking-wider">
              Cash Received After Service
            </span>
            <span>
              Payment of <strong className="text-white">{formatZAR(currentPrice)}</strong> is made in cash directly to Jedi once your car is clean and inspected. No credit card required.
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B7E34A] py-3.5 text-sm font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-all shadow-lg shadow-[#B7E34A]/15 cursor-pointer"
        >
          <span>Request Booking ({formatZAR(currentPrice)})</span>
        </button>
      </form>
    </div>
  );
};
