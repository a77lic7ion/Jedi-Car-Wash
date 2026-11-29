import { Booking, BlockedSlot } from '../types';

export const JEDI_WHATSAPP_NUMBER = '27713162849';
export const JEDI_PHONE_DISPLAY = '071 316 2849';

/**
 * Returns whether a date string is a weekend (Sat or Sun)
 */
export function isWeekend(dateStr: string): boolean {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const dayOfWeek = date.getDay();
  return dayOfWeek === 0 || dayOfWeek === 6; // 0 = Sun, 6 = Sat
}

/**
 * Generates all bookable slot start times for a given date
 * Weekdays: 15:00, 16:00, 17:00 (ends 18:00)
 * Weekends: 08:00, 09:00, 10:00, 11:00, 12:00, 13:00, 14:00, 15:00, 16:00, 17:00 (ends 18:00)
 */
export function getBookableSlotsForDate(dateStr: string): string[] {
  if (isWeekend(dateStr)) {
    return [
      '08:00', '09:00', '10:00', '11:00', '12:00',
      '13:00', '14:00', '15:00', '16:00', '17:00'
    ];
  }
  return ['15:00', '16:00', '17:00'];
}

/**
 * Returns the end time for an hourly slot (e.g., "15:00" -> "16:00")
 */
export function getSlotEndTime(startTime: string): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const nextHour = (hours + 1).toString().padStart(2, '0');
  return `${nextHour}:${minutes.toString().padStart(2, '0')}`;
}

/**
 * Checks slot availability for a date and time slot
 */
export function getSlotStatus(
  dateStr: string,
  timeSlot: string,
  bookings: Booking[],
  blockedSlots: BlockedSlot[]
): {
  isAvailable: boolean;
  isBooked: boolean;
  isBlocked: boolean;
  booking?: Booking;
  blockedSlot?: BlockedSlot;
} {
  const blockedSlot = blockedSlots.find(
    (b) => b.date === dateStr && b.timeSlot === timeSlot
  );
  if (blockedSlot) {
    return { isAvailable: false, isBooked: false, isBlocked: true, blockedSlot };
  }

  const booking = bookings.find(
    (b) =>
      b.date === dateStr &&
      b.timeSlot === timeSlot &&
      b.status !== 'cancelled' &&
      b.status !== 'declined'
  );

  if (booking) {
    return { isAvailable: false, isBooked: true, isBlocked: false, booking };
  }

  return { isAvailable: true, isBooked: false, isBlocked: false };
}

/**
 * Calculate total bookable slots in a given month and year
 */
export function calculateMonthCapacity(year: number, monthIndex: number): number {
  // monthIndex is 0-based (0 = Jan, 10 = Nov)
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  let totalSlots = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, monthIndex, day);
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      totalSlots += 10; // Weekend: 8am-5pm (10 slots)
    } else {
      totalSlots += 3; // Weekday: 3pm, 4pm, 5pm (3 slots)
    }
  }

  return totalSlots;
}

/**
 * Calculate Monthly Metrics as defined in the product blueprint:
 * 1. Monthly Potential: all bookable 1-hour starts in month * R100 (highest price service capacity ceiling)
 * 2. Booked This Month: value of pending, confirmed, and completed appointments (excluding cancelled/declined)
 * 3. Cash Received: completed records marked cash-paid
 */
export function calculateMonthlyMetrics(
  year: number,
  monthIndex: number,
  bookings: Booking[]
) {
  const totalBookableSlots = calculateMonthCapacity(year, monthIndex);
  const monthlyPotential = totalBookableSlots * 100; // R100 cap

  const prefix = `${year}-${(monthIndex + 1).toString().padStart(2, '0')}`;
  const monthBookings = bookings.filter((b) => b.date.startsWith(prefix));

  const validBookings = monthBookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'declined'
  );

  const bookedThisMonth = validBookings.reduce((sum, b) => sum + (b.price || 0), 0);

  const completedBookings = monthBookings.filter((b) => b.status === 'completed');
  const cashReceived = completedBookings.reduce((sum, b) => sum + (b.price || 0), 0);

  return {
    totalBookableSlots,
    monthlyPotential,
    bookedThisMonth,
    cashReceived,
    bookingCount: validBookings.length,
    completedCount: completedBookings.length,
  };
}

/**
 * Calculate Daily Metrics for a specific date
 */
export function calculateDailyMetrics(dateStr: string, bookings: Booking[]) {
  const dayBookings = bookings.filter((b) => b.date === dateStr);
  const activeBookings = dayBookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'declined'
  );
  const bookedAmount = activeBookings.reduce((sum, b) => sum + (b.price || 0), 0);

  const completedBookings = dayBookings.filter((b) => b.status === 'completed');
  const cashReceived = completedBookings.reduce((sum, b) => sum + (b.price || 0), 0);

  return {
    bookedAmount,
    cashReceived,
    totalBookings: activeBookings.length,
    completedCount: completedBookings.length,
  };
}

/**
 * Clean WhatsApp Click-to-Chat URL generator
 */
export function createWhatsAppUrl(phoneNumber: string, message: string): string {
  // Clean phone number: remove spaces, dashes, leading plus
  let cleaned = phoneNumber.replace(/[\s\-\+\(\)]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '27' + cleaned.slice(1);
  }
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

/**
 * Format currency in South African Rands (ZAR)
 */
export function formatZAR(amount: number): string {
  return `R${amount.toLocaleString('en-ZA')}`;
}
