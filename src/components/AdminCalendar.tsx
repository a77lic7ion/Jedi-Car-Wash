import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  User,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  MessageSquare,
  Lock,
  Unlock,
  DollarSign,
  TrendingUp,
  Sparkles,
  PlusCircle,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Booking, BlockedSlot, ServiceType } from '../types';
import {
  getBookableSlotsForDate,
  getSlotStatus,
  calculateMonthlyMetrics,
  calculateDailyMetrics,
  formatZAR,
  getSlotEndTime,
  createWhatsAppUrl,
  isWeekend,
} from '../utils/bookingUtils';
import { SERVICES } from '../data/seedData';

export const AdminCalendar: React.FC = () => {
  const {
    bookings,
    blockedSlots,
    users,
    updateBookingStatus,
    toggleBlockSlot,
    createBooking,
  } = useApp();

  // Current calendar viewing month: default to November 2026 (matching system date 2026-11-28)
  const [currentYear, setCurrentYear] = useState<number>(2026);
  const [currentMonthIndex, setCurrentMonthIndex] = useState<number>(10); // 10 = November (0-based)
  const [selectedDate, setSelectedDate] = useState<string>('2026-11-28');
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  // Suggest Time Modal
  const [isSuggestingTime, setIsSuggestingTime] = useState<boolean>(false);
  const [suggestDate, setSuggestDate] = useState<string>('2026-11-28');
  const [suggestSlot, setSuggestSlot] = useState<string>('15:00');
  const [suggestNote, setSuggestNote] = useState<string>('');

  // Manual Add Modal
  const [isManualBookingOpen, setIsManualBookingOpen] = useState<boolean>(false);
  const [manualResidentId, setManualResidentId] = useState<string>(users[1]?.id || '');
  const [manualSlot, setManualSlot] = useState<string>('15:00');
  const [manualService, setManualService] = useState<ServiceType>('outside');

  // Month metrics as specified by the product blueprint
  const monthMetrics = calculateMonthlyMetrics(currentYear, currentMonthIndex, bookings);

  // Month calculations
  const monthName = new Date(currentYear, currentMonthIndex, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const firstDayOfWeek = new Date(currentYear, currentMonthIndex, 1).getDay(); // 0 = Sun
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (currentMonthIndex === 0) {
      setCurrentYear((y) => y - 1);
      setCurrentMonthIndex(11);
    } else {
      setCurrentMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonthIndex === 11) {
      setCurrentYear((y) => y + 1);
      setCurrentMonthIndex(0);
    } else {
      setCurrentMonthIndex((m) => m + 1);
    }
  };

  const handleToday = () => {
    setCurrentYear(2026);
    setCurrentMonthIndex(10);
    setSelectedDate('2026-11-28');
  };

  // Day slots for the selected date
  const selectedDaySlots = getBookableSlotsForDate(selectedDate);
  const dailyMetrics = calculateDailyMetrics(selectedDate, bookings);

  // Submit Suggest Time
  const handleConfirmSuggestTime = () => {
    if (!selectedBooking) return;
    updateBookingStatus(selectedBooking.id, 'suggested_time', {
      suggestedDate: suggestDate,
      suggestedTimeSlot: suggestSlot,
      notes: suggestNote || 'Jedi suggested rescheduling',
    });

    // Generate WhatsApp link to notify the resident immediately
    const message = `Hi ${selectedBooking.residentName} (${selectedBooking.unitNumber}), regarding your car wash booking: Could we reschedule from ${selectedBooking.timeSlot} to ${suggestSlot} on ${suggestDate}? Let me know if that works for you! - Jedi`;
    const waUrl = createWhatsAppUrl(selectedBooking.whatsapp, message);
    window.open(waUrl, '_blank');

    setIsSuggestingTime(false);
    setSelectedBooking(null);
  };

  // Submit Manual Booking
  const handleCreateManualBooking = (e: React.FormEvent) => {
    e.preventDefault();
    createBooking({
      date: selectedDate,
      timeSlot: manualSlot,
      serviceType: manualService,
      customResidentId: manualResidentId,
    });
    setIsManualBookingOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      {/* 1. Blueprint Top Financial Metrics Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. Monthly Potential */}
        <div className="rounded-xl border border-[#333C42] bg-[#22292E] p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#9BA8B0] mb-1">
            <span>1. Monthly Potential</span>
            <TrendingUp className="w-4 h-4 text-[#B7E34A]" />
          </div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {formatZAR(monthMetrics.monthlyPotential)}
          </div>
          <div className="mt-1 text-[11px] text-[#9BA8B0]">
            Capacity ceiling ({monthMetrics.totalBookableSlots} bookable slots × R100 max)
          </div>
        </div>

        {/* 2. Booked This Month */}
        <div className="rounded-xl border border-[#333C42] bg-[#22292E] p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#9BA8B0] mb-1">
            <span>2. Booked This Month</span>
            <CalendarIcon className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="font-mono text-2xl font-bold text-cyan-400 tabular-nums">
            {formatZAR(monthMetrics.bookedThisMonth)}
          </div>
          <div className="mt-1 text-[11px] text-[#9BA8B0]">
            {monthMetrics.bookingCount} active & pending bookings (excl. cancelled)
          </div>
        </div>

        {/* 3. Cash Received */}
        <div className="rounded-xl border border-[#B7E34A]/40 bg-[#B7E34A]/10 p-4">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#B7E34A] mb-1">
            <span>3. Cash Received</span>
            <DollarSign className="w-4 h-4 text-[#B7E34A]" />
          </div>
          <div className="font-mono text-2xl font-bold text-[#B7E34A] tabular-nums">
            {formatZAR(monthMetrics.cashReceived)}
          </div>
          <div className="mt-1 text-[11px] text-[#C6D2D9]">
            {monthMetrics.completedCount} completed washes marked cash-paid
          </div>
        </div>
      </div>

      {/* 2. Calendar Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#333C42] bg-[#22292E] px-5 py-4">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
            {monthName}
          </h2>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B7E34A] bg-[#B7E34A]/10 px-2 py-0.5 rounded">
            Jedi Admin Calendar
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Legend Key as unboxed text */}
          <div className="hidden lg:flex items-center gap-3 text-xs mr-4">
            <span className="flex items-center gap-1.5 text-white">
              <span className="h-2.5 w-2.5 rounded bg-amber-400" />
              <span>Pending</span>
            </span>
            <span className="flex items-center gap-1.5 text-white">
              <span className="h-2.5 w-2.5 rounded bg-[#B7E34A]" />
              <span>Confirmed</span>
            </span>
            <span className="flex items-center gap-1.5 text-white">
              <span className="h-2.5 w-2.5 rounded bg-cyan-400" />
              <span>Suggested</span>
            </span>
            <span className="flex items-center gap-1.5 text-white">
              <span className="h-2.5 w-2.5 rounded bg-emerald-500" />
              <span>Paid</span>
            </span>
          </div>

          <button
            onClick={handleToday}
            className="rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-1.5 text-xs font-bold uppercase text-[#C6D2D9] hover:text-white hover:border-[#B7E34A] transition-colors"
          >
            Today
          </button>
          <div className="flex rounded-lg border border-[#333C42] bg-[#191E21]">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 text-[#9BA8B0] hover:text-white transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 text-[#9BA8B0] hover:text-white transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Split View: Month Calendar on Left, Selected Day Timeline on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Month Calendar Grid (8 cols on large screens) */}
        <div className="lg:col-span-7 xl:col-span-8 rounded-2xl border border-[#333C42] bg-[#22292E] p-4 sm:p-5 shadow-xl">
          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[11px] font-bold uppercase tracking-wider text-[#9BA8B0] border-b border-[#333C42] pb-2 mb-2">
            <span>Sun</span>
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {/* Blank offset tiles for first week */}
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <div
                key={`blank-${idx}`}
                className="h-20 sm:h-24 rounded-lg bg-[#191E21]/30 border border-transparent p-1.5 opacity-25"
              />
            ))}

            {/* Days in Month */}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = `${currentYear}-${(currentMonthIndex + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
              const isSelected = selectedDate === dateStr;
              const isCurrentDay = dateStr === '2026-11-28';
              const dayBookings = bookings.filter((b) => b.date === dateStr);
              const activeDayBookings = dayBookings.filter(
                (b) => b.status !== 'cancelled' && b.status !== 'declined'
              );
              const dayDaily = calculateDailyMetrics(dateStr, bookings);

              return (
                <div
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`min-h-20 sm:min-h-24 rounded-lg border p-1.5 flex flex-col justify-between cursor-pointer transition-all ${
                    isSelected
                      ? 'border-2 border-[#B7E34A] bg-[#191E21] shadow-md ring-1 ring-[#B7E34A]/50'
                      : isCurrentDay
                      ? 'border-[#B7E34A]/60 bg-[#191E21]/80 hover:bg-[#191E21]'
                      : 'border-[#333C42] bg-[#191E21]/60 hover:border-[#5C6A72] hover:bg-[#191E21]'
                  }`}
                >
                  {/* Date Header + Daily Cash Indicator */}
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`font-mono font-bold ${
                        isSelected
                          ? 'text-[#B7E34A]'
                          : isCurrentDay
                          ? 'text-[#B7E34A]'
                          : 'text-white'
                      }`}
                    >
                      {day}
                    </span>

                    {dayDaily.cashReceived > 0 && (
                      <span className="font-mono text-[10px] font-bold text-emerald-400 tabular-nums">
                        {formatZAR(dayDaily.cashReceived)}
                      </span>
                    )}
                  </div>

                  {/* Blueprint requirement: "Each appointment appears as a coloured square with the unit number centered in it" */}
                  <div className="my-1 flex flex-wrap gap-1 content-start overflow-hidden max-h-12">
                    {activeDayBookings.slice(0, 4).map((b) => {
                      // Short unit display, e.g. "U42"
                      const shortUnit = b.unitNumber.replace(/Unit\s*/i, 'U');

                      let tileBg = 'bg-amber-500 text-black';
                      if (b.status === 'confirmed') tileBg = 'bg-[#B7E34A] text-[#191E21]';
                      if (b.status === 'suggested_time') tileBg = 'bg-cyan-400 text-black';
                      if (b.status === 'completed') tileBg = 'bg-emerald-500 text-black';

                      return (
                        <div
                          key={b.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDate(dateStr);
                            setSelectedBooking(b);
                          }}
                          title={`${b.unitNumber} (${b.timeSlot}) - ${b.residentName} [${b.status}]`}
                          className={`h-5 px-1 min-w-[20px] rounded flex items-center justify-center font-mono font-bold text-[10px] shadow-sm hover:scale-105 transition-transform ${tileBg}`}
                        >
                          {shortUnit}
                        </div>
                      );
                    })}

                    {activeDayBookings.length > 4 && (
                      <div className="h-5 px-1 rounded bg-[#333C42] text-white flex items-center justify-center font-mono text-[9px]">
                        +{activeDayBookings.length - 4}
                      </div>
                    )}
                  </div>

                  {/* Daily Booked Total */}
                  <div className="text-[10px] text-[#5C6A72] font-mono tabular-nums truncate">
                    {activeDayBookings.length > 0 ? `${activeDayBookings.length} car` : ''}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Day Timeline & Booking Inspector (5 cols on large screens) */}
        <div className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-[#333C42] bg-[#22292E] p-5 shadow-xl space-y-5">
          {/* Day Header */}
          <div className="flex items-center justify-between border-b border-[#333C42] pb-4">
            <div>
              <div className="text-xs uppercase font-bold text-[#B7E34A] tracking-wider">
                Day Schedule View
              </div>
              <h3 className="font-display text-xl font-bold uppercase text-white tracking-tight">
                {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                })}
              </h3>
            </div>

            <div className="text-right">
              <div className="text-[11px] text-[#9BA8B0]">Cash Collected</div>
              <div className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
                {formatZAR(dailyMetrics.cashReceived)}
              </div>
            </div>
          </div>

          {/* Quick Manual Add Button */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#9BA8B0]">
              Hourly Appointments ({selectedDaySlots.length} Slots)
            </span>
            <button
              onClick={() => setIsManualBookingOpen(true)}
              className="flex items-center gap-1 text-xs font-bold text-[#B7E34A] hover:underline"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Resident Wash</span>
            </button>
          </div>

          {/* Slot by Slot Timeline for Selected Date */}
          <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
            {selectedDaySlots.map((timeSlot) => {
              const status = getSlotStatus(selectedDate, timeSlot, bookings, blockedSlots);
              const endTime = getSlotEndTime(timeSlot);
              const booking = status.booking;

              if (status.isBlocked) {
                return (
                  <div
                    key={timeSlot}
                    className="flex items-center justify-between rounded-xl border border-[#333C42]/60 bg-[#191E21]/60 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="font-mono text-xs font-bold text-[#5C6A72]">{timeSlot}</div>
                      <div>
                        <span className="block text-xs font-bold uppercase text-[#9BA8B0]">
                          Slot Blocked
                        </span>
                        <span className="text-[11px] text-[#5C6A72]">
                          {status.blockedSlot?.reason || 'Unavailable'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleBlockSlot(selectedDate, timeSlot)}
                      className="flex items-center gap-1 rounded border border-[#333C42] px-2 py-1 text-[11px] text-[#9BA8B0] hover:text-white"
                      title="Unblock slot"
                    >
                      <Unlock className="w-3 h-3" />
                      <span>Unblock</span>
                    </button>
                  </div>
                );
              }

              if (status.isBooked && booking) {
                const isSelected = selectedBooking?.id === booking.id;
                let statusColor = 'text-amber-400 border-amber-400/40 bg-amber-400/10';
                if (booking.status === 'confirmed')
                  statusColor = 'text-[#B7E34A] border-[#B7E34A]/40 bg-[#B7E34A]/10';
                if (booking.status === 'suggested_time')
                  statusColor = 'text-cyan-400 border-cyan-400/40 bg-cyan-400/10';
                if (booking.status === 'completed')
                  statusColor = 'text-emerald-400 border-emerald-400/40 bg-emerald-400/10';

                return (
                  <div
                    key={timeSlot}
                    onClick={() => setSelectedBooking(booking)}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-2 border-[#B7E34A] bg-[#191E21]'
                        : 'border-[#333C42] bg-[#191E21]/90 hover:border-[#5C6A72]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">{timeSlot}</span>
                        <span className="font-display text-sm font-bold uppercase text-[#B7E34A]">
                          {booking.unitNumber}
                        </span>
                        <span className="text-xs text-white font-medium truncate max-w-[120px]">
                          {booking.residentName}
                        </span>
                      </div>

                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${statusColor}`}>
                        {booking.status === 'completed' ? 'Paid Cash' : booking.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[#9BA8B0]">
                      <span>{booking.serviceType === 'outside' ? 'Outside Wash' : 'Outside + Vacuum'}</span>
                      <span className="font-mono font-bold text-white tabular-nums">
                        {formatZAR(booking.price)}
                      </span>
                    </div>
                  </div>
                );
              }

              // Empty bookable slot
              return (
                <div
                  key={timeSlot}
                  className="flex items-center justify-between rounded-xl border border-dashed border-[#333C42] bg-[#191E21]/30 p-2.5 text-xs text-[#9BA8B0]"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-white">{timeSlot}</span>
                    <span className="text-[#5C6A72]">Open 1-Hour Slot (Ends {endTime})</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setManualSlot(timeSlot);
                        setIsManualBookingOpen(true);
                      }}
                      className="rounded border border-[#333C42] px-2 py-1 text-[11px] text-[#B7E34A] hover:border-[#B7E34A] hover:bg-[#B7E34A]/10 transition-colors"
                    >
                      Book
                    </button>
                    <button
                      onClick={() => toggleBlockSlot(selectedDate, timeSlot, 'Blocked by Jedi')}
                      className="rounded border border-[#333C42] p-1 text-[#5C6A72] hover:text-[#9BA8B0]"
                      title="Block this slot"
                    >
                      <Lock className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Booking Inspector Details Modal / Drawer if an appointment is clicked */}
          {selectedBooking && (
            <div className="rounded-xl border border-[#B7E34A]/50 bg-[#191E21] p-4 text-xs space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between border-b border-[#333C42] pb-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#B7E34A] tracking-wider">
                    Appointment Details
                  </span>
                  <h4 className="font-display text-lg font-bold uppercase text-white">
                    {selectedBooking.residentName} ({selectedBooking.unitNumber})
                  </h4>
                </div>
                <button
                  onClick={() => setSelectedBooking(null)}
                  className="text-[#9BA8B0] hover:text-white text-base font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[#5C6A72] block">Service</span>
                  <span className="font-semibold text-white">
                    {selectedBooking.serviceType === 'outside' ? 'Outside Wash' : 'Outside Wash + Vacuum'}
                  </span>
                </div>
                <div>
                  <span className="text-[#5C6A72] block">Price Due</span>
                  <span className="font-mono font-bold text-sm text-[#B7E34A]">
                    {formatZAR(selectedBooking.price)} <span className="text-[10px] text-[#9BA8B0] font-normal">(Cash)</span>
                  </span>
                </div>
                <div>
                  <span className="text-[#5C6A72] block">Vehicle</span>
                  <span className="text-white">{selectedBooking.carDetails || 'Not specified'}</span>
                </div>
                <div>
                  <span className="text-[#5C6A72] block">WhatsApp</span>
                  <span className="text-[#25D366] font-mono">{selectedBooking.whatsapp}</span>
                </div>
              </div>

              {selectedBooking.notes && (
                <div className="rounded bg-[#22292E] p-2 text-[11px] text-neutral-300">
                  <span className="text-[#5C6A72] block font-bold uppercase text-[9px]">Note:</span>
                  {selectedBooking.notes}
                </div>
              )}

              {/* Actions as defined in product blueprint */}
              <div className="pt-2 border-t border-[#333C42] space-y-2">
                {selectedBooking.status !== 'completed' && (
                  <button
                    onClick={() => {
                      updateBookingStatus(selectedBooking.id, 'completed');
                      setSelectedBooking(null);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 py-2 font-bold uppercase tracking-wider text-black hover:bg-emerald-400 transition-colors shadow-md"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark Complete & Cash-Paid (+1 Stamp)</span>
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2">
                  {selectedBooking.status === 'pending' && (
                    <button
                      onClick={() => {
                        updateBookingStatus(selectedBooking.id, 'confirmed');
                        setSelectedBooking(null);
                      }}
                      className="rounded-lg bg-[#B7E34A] py-1.5 font-bold uppercase text-[#191E21] hover:bg-[#a4cf3b]"
                    >
                      Confirm
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setSuggestDate(selectedBooking.date);
                      setSuggestSlot(selectedBooking.timeSlot);
                      setIsSuggestingTime(true);
                    }}
                    className="rounded-lg border border-cyan-500/60 py-1.5 font-bold uppercase text-cyan-400 hover:bg-cyan-500/10"
                  >
                    Suggest New Time
                  </button>

                  <a
                    href={createWhatsAppUrl(
                      selectedBooking.whatsapp,
                      `Hi ${selectedBooking.residentName}, this is Jedi regarding your car wash booking for ${selectedBooking.unitNumber} on ${selectedBooking.date} at ${selectedBooking.timeSlot}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1 rounded-lg border border-[#333C42] py-1.5 text-[#25D366] hover:border-[#25D366]"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  {selectedBooking.status !== 'cancelled' && (
                    <button
                      onClick={() => {
                        updateBookingStatus(selectedBooking.id, 'cancelled');
                        setSelectedBooking(null);
                      }}
                      className="rounded-lg border border-red-900/40 py-1.5 text-red-400 hover:bg-red-950/20"
                    >
                      Decline
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Suggest Another Time Modal */}
      {isSuggestingTime && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-[#333C42] bg-[#22292E] p-6 shadow-2xl">
            <h4 className="font-display text-xl font-bold uppercase text-white mb-1">
              Suggest Another Time to Resident
            </h4>
            <p className="text-xs text-[#9BA8B0] mb-4">
              Propose an alternate slot for {selectedBooking.residentName} ({selectedBooking.unitNumber}). This will update the booking status and generate a WhatsApp message to the resident.
            </p>

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Proposed Date</label>
                <input
                  type="date"
                  value={suggestDate}
                  onChange={(e) => setSuggestDate(e.target.value)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Proposed Time Slot</label>
                <select
                  value={suggestSlot}
                  onChange={(e) => setSuggestSlot(e.target.value)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                >
                  {getBookableSlotsForDate(suggestDate).map((s) => (
                    <option key={s} value={s}>
                      {s} - {getSlotEndTime(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Reason / Note to Resident</label>
                <input
                  type="text"
                  placeholder="e.g. Earlier slot full, weather delay, equipment prep"
                  value={suggestNote}
                  onChange={(e) => setSuggestNote(e.target.value)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setIsSuggestingTime(false)}
                className="rounded-lg border border-[#333C42] px-4 py-2 text-[#9BA8B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmSuggestTime}
                className="rounded-lg bg-cyan-400 px-4 py-2 font-bold uppercase text-[#191E21] hover:bg-cyan-300"
              >
                Send Proposal & WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Add Booking Modal for Walk-ins */}
      {isManualBookingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleCreateManualBooking}
            className="w-full max-w-md rounded-2xl border border-[#333C42] bg-[#22292E] p-6 shadow-2xl"
          >
            <h4 className="font-display text-xl font-bold uppercase text-white mb-1">
              Add Resident Appointment
            </h4>
            <p className="text-xs text-[#9BA8B0] mb-4">
              Schedule a car wash on {selectedDate} for a complex resident who booked directly.
            </p>

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Select Resident</label>
                <select
                  value={manualResidentId}
                  onChange={(e) => setManualResidentId(e.target.value)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                >
                  {users
                    .filter((u) => u.role === 'resident')
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} — {u.unitNumber} ({u.whatsapp})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Time Slot</label>
                <select
                  value={manualSlot}
                  onChange={(e) => setManualSlot(e.target.value)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                >
                  {selectedDaySlots.map((s) => (
                    <option key={s} value={s}>
                      {s} - {getSlotEndTime(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Service</label>
                <select
                  value={manualService}
                  onChange={(e) => setManualService(e.target.value as ServiceType)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                >
                  <option value="outside">Outside Wash (R50)</option>
                  <option value="outside_vacuum">Outside Wash + Vacuum (R100)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setIsManualBookingOpen(false)}
                className="rounded-lg border border-[#333C42] px-4 py-2 text-[#9BA8B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#B7E34A] px-4 py-2 font-bold uppercase text-[#191E21] hover:bg-[#a4cf3b]"
              >
                Save Appointment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
