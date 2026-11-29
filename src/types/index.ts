export type ServiceType = 'outside' | 'outside_vacuum';

export type BookingStatus = 'pending' | 'confirmed' | 'suggested_time' | 'completed' | 'cancelled' | 'declined';

export interface User {
  id: string;
  name: string;
  email: string;
  unitNumber: string;
  whatsapp: string;
  role: 'resident' | 'admin';
  password?: string;
  registeredAt: string;
  loyaltyStamps: number; // 0 to 10
  lifetimeWashes: number;
  lifetimeSpend: number; // in ZAR (R)
  notes?: string;
}

export interface Booking {
  id: string;
  residentId: string;
  residentName: string;
  unitNumber: string;
  whatsapp: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "15:00", "16:00"
  endTimeSlot: string; // e.g. "16:00", "17:00"
  serviceType: ServiceType;
  price: number; // R50 or R100 (or R0 / discounted if loyalty reward redeemed)
  isLoyaltyRedemption?: boolean;
  status: BookingStatus;
  suggestedDate?: string;
  suggestedTimeSlot?: string;
  suggestedEndTimeSlot?: string;
  carDetails?: string; // e.g. "Silver VW Golf 7"
  parkingBay?: string; // e.g. "Bay 42"
  createdAt: string;
  cashPaidAt?: string;
  notes?: string;
}

export interface BlockedSlot {
  id: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "15:00"
  reason?: string;
}

export interface ServiceDetail {
  id: ServiceType;
  title: string;
  price: number;
  duration: string;
  description: string;
  features: string[];
}
