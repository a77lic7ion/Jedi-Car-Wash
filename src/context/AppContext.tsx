import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Booking, BlockedSlot, ServiceType, BookingStatus } from '../types';
import { INITIAL_USERS, INITIAL_BOOKINGS, INITIAL_BLOCKED_SLOTS, SERVICES, JEDI_ADMIN } from '../data/seedData';
import { getSlotEndTime } from '../utils/bookingUtils';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  activeView: string;
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'signup';
  setActiveView: (view: string) => void;
  openAuthModal: (mode?: 'login' | 'signup') => void;
  closeAuthModal: () => void;
  login: (email: string, password?: string) => { success: boolean; error?: string };
  signup: (userData: {
    name: string;
    email: string;
    unitNumber: string;
    whatsapp: string;
    password?: string;
  }) => { success: boolean; error?: string };
  logout: () => void;
  switchUser: (userId: string) => void;
  createBooking: (data: {
    date: string;
    timeSlot: string;
    serviceType: ServiceType;
    carDetails?: string;
    parkingBay?: string;
    isLoyaltyRedemption?: boolean;
    customResidentId?: string; // used when admin books for someone
  }) => { success: boolean; error?: string; booking?: Booking };
  updateBookingStatus: (
    bookingId: string,
    newStatus: BookingStatus,
    details?: {
      suggestedDate?: string;
      suggestedTimeSlot?: string;
      notes?: string;
    }
  ) => void;
  acceptSuggestedTime: (bookingId: string) => void;
  cancelBooking: (bookingId: string, reason?: string) => void;
  toggleBlockSlot: (date: string, timeSlot: string, reason?: string) => void;
  updateUserLoyalty: (userId: string, stamps: number) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'jedi_car_care_users_v2';
const BOOKINGS_STORAGE_KEY = 'jedi_car_care_bookings_v2';
const BLOCKED_STORAGE_KEY = 'jedi_car_care_blocked_v2';
const CURRENT_USER_KEY = 'jedi_car_care_current_user_v2';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(USERS_STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_USERS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_BOOKINGS;
  });

  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>(() => {
    const saved = localStorage.getItem(BLOCKED_STORAGE_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_BLOCKED_SLOTS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(CURRENT_USER_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Find fresh copy from users
        const fresh = INITIAL_USERS.find(u => u.id === parsed.id) || parsed;
        return fresh;
      } catch (e) { console.error(e); }
    }
    // Default to Sarah Connor (resident with 7 stamps) so preview shows full resident flow immediately
    return INITIAL_USERS.find(u => u.id === 'user_sarah') || null;
  });

  const [activeView, setActiveView] = useState<string>('dashboard');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(BLOCKED_STORAGE_KEY, JSON.stringify(blockedSlots));
  }, [blockedSlots]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [currentUser]);

  // Keep currentUser in sync with users list
  useEffect(() => {
    if (currentUser) {
      const updated = users.find(u => u.id === currentUser.id);
      if (updated && JSON.stringify(updated) !== JSON.stringify(currentUser)) {
        setCurrentUser(updated);
      }
    }
  }, [users]);

  const openAuthModal = (mode: 'login' | 'signup' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const login = (email: string, _password?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (!user) {
      return { success: false, error: 'No account found with this email. Please check your email or sign up.' };
    }
    setCurrentUser(user);
    setIsAuthModalOpen(false);
    if (user.role === 'admin') {
      setActiveView('admin-calendar');
    } else {
      setActiveView('dashboard');
    }
    return { success: true };
  };

  const signup = (userData: {
    name: string;
    email: string;
    unitNumber: string;
    whatsapp: string;
    password?: string;
  }) => {
    const cleanEmail = userData.email.trim().toLowerCase();
    const exists = users.find(u => u.email.toLowerCase() === cleanEmail);
    if (exists) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser: User = {
      id: `user_${Date.now()}`,
      name: userData.name.trim(),
      email: cleanEmail,
      unitNumber: userData.unitNumber.trim(),
      whatsapp: userData.whatsapp.trim(),
      role: 'resident',
      password: userData.password || '',
      registeredAt: new Date().toISOString(),
      loyaltyStamps: 0,
      lifetimeWashes: 0,
      lifetimeSpend: 0,
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setIsAuthModalOpen(false);
    setActiveView('dashboard');
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveView('home');
  };

  const switchUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      if (user.role === 'admin') {
        setActiveView('admin-calendar');
      } else {
        setActiveView('dashboard');
      }
    }
  };

  const createBooking = (data: {
    date: string;
    timeSlot: string;
    serviceType: ServiceType;
    carDetails?: string;
    parkingBay?: string;
    isLoyaltyRedemption?: boolean;
    customResidentId?: string;
  }) => {
    const resident = data.customResidentId
      ? users.find(u => u.id === data.customResidentId)
      : currentUser;

    if (!resident) {
      return { success: false, error: 'User must be signed in to book.' };
    }

    // Check slot collision
    const existing = bookings.find(
      b =>
        b.date === data.date &&
        b.timeSlot === data.timeSlot &&
        b.status !== 'cancelled' &&
        b.status !== 'declined'
    );
    if (existing) {
      return { success: false, error: 'This time slot was just booked by another resident. Please select another slot.' };
    }

    const isBlocked = blockedSlots.some(b => b.date === data.date && b.timeSlot === data.timeSlot);
    if (isBlocked) {
      return { success: false, error: 'This slot is unavailable or blocked by Jedi.' };
    }

    const service = SERVICES.find(s => s.id === data.serviceType)!;
    let finalPrice = service.price;

    // Check loyalty redemption
    const isRedeem = data.isLoyaltyRedemption && resident.loyaltyStamps >= 10;
    if (isRedeem) {
      if (data.serviceType === 'outside') {
        finalPrice = 0; // Free outside wash!
      } else {
        finalPrice = 50; // Outside wash free (R50 discount), vacuum upgrade R50
      }
    }

    const newBooking: Booking = {
      id: `book_${Date.now()}`,
      residentId: resident.id,
      residentName: resident.name,
      unitNumber: resident.unitNumber,
      whatsapp: resident.whatsapp,
      date: data.date,
      timeSlot: data.timeSlot,
      endTimeSlot: getSlotEndTime(data.timeSlot),
      serviceType: data.serviceType,
      price: finalPrice,
      isLoyaltyRedemption: isRedeem,
      status: 'pending',
      carDetails: data.carDetails || '',
      parkingBay: data.parkingBay || resident.unitNumber,
      createdAt: new Date().toISOString(),
    };

    setBookings(prev => [newBooking, ...prev]);

    return { success: true, booking: newBooking };
  };

  const updateBookingStatus = (
    bookingId: string,
    newStatus: BookingStatus,
    details?: {
      suggestedDate?: string;
      suggestedTimeSlot?: string;
      notes?: string;
    }
  ) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id !== bookingId) return b;

        const updated: Booking = {
          ...b,
          status: newStatus,
          notes: details?.notes !== undefined ? details.notes : b.notes,
        };

        if (newStatus === 'suggested_time' && details?.suggestedDate && details?.suggestedTimeSlot) {
          updated.suggestedDate = details.suggestedDate;
          updated.suggestedTimeSlot = details.suggestedTimeSlot;
          updated.suggestedEndTimeSlot = getSlotEndTime(details.suggestedTimeSlot);
        }

        if (newStatus === 'completed' && !b.cashPaidAt) {
          updated.cashPaidAt = new Date().toISOString();

          // Award loyalty stamp to resident and update spend & washes
          setUsers(userList =>
            userList.map(u => {
              if (u.id !== b.residentId) return u;

              let nextStamps = u.loyaltyStamps;
              if (b.isLoyaltyRedemption) {
                // Used reward, reset loyalty stamps from 10 to 0 (or subtract 10)
                nextStamps = Math.max(0, nextStamps - 10);
              } else {
                // Earn 1 stamp for completed cash-paid wash!
                nextStamps = Math.min(10, nextStamps + 1);
              }

              return {
                ...u,
                loyaltyStamps: nextStamps,
                lifetimeWashes: u.lifetimeWashes + 1,
                lifetimeSpend: u.lifetimeSpend + b.price,
              };
            })
          );
        }

        return updated;
      })
    );
  };

  const acceptSuggestedTime = (bookingId: string) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id !== bookingId || !b.suggestedDate || !b.suggestedTimeSlot) return b;
        return {
          ...b,
          date: b.suggestedDate,
          timeSlot: b.suggestedTimeSlot,
          endTimeSlot: b.suggestedEndTimeSlot || getSlotEndTime(b.suggestedTimeSlot),
          status: 'confirmed',
          suggestedDate: undefined,
          suggestedTimeSlot: undefined,
          suggestedEndTimeSlot: undefined,
        };
      })
    );
  };

  const cancelBooking = (bookingId: string, reason?: string) => {
    setBookings(prev =>
      prev.map(b => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          status: 'cancelled',
          notes: reason ? `${b.notes ? b.notes + ' | ' : ''}Cancelled: ${reason}` : b.notes,
        };
      })
    );
  };

  const toggleBlockSlot = (date: string, timeSlot: string, reason?: string) => {
    setBlockedSlots(prev => {
      const exists = prev.find(b => b.date === date && b.timeSlot === timeSlot);
      if (exists) {
        return prev.filter(b => b.id !== exists.id);
      }
      return [
        ...prev,
        {
          id: `block_${Date.now()}`,
          date,
          timeSlot,
          reason: reason || 'Blocked by Jedi',
        },
      ];
    });
  };

  const updateUserLoyalty = (userId: string, stamps: number) => {
    const clamped = Math.max(0, Math.min(10, stamps));
    setUsers(prev =>
      prev.map(u => (u.id === userId ? { ...u, loyaltyStamps: clamped } : u))
    );
  };

  const resetAllData = () => {
    localStorage.removeItem(USERS_STORAGE_KEY);
    localStorage.removeItem(BOOKINGS_STORAGE_KEY);
    localStorage.removeItem(BLOCKED_STORAGE_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    setUsers(INITIAL_USERS);
    setBookings(INITIAL_BOOKINGS);
    setBlockedSlots(INITIAL_BLOCKED_SLOTS);
    setCurrentUser(INITIAL_USERS.find(u => u.id === 'user_sarah') || null);
    setActiveView('dashboard');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        bookings,
        blockedSlots,
        activeView,
        isAuthModalOpen,
        authModalMode,
        setActiveView,
        openAuthModal,
        closeAuthModal,
        login,
        signup,
        logout,
        switchUser,
        createBooking,
        updateBookingStatus,
        acceptSuggestedTime,
        cancelBooking,
        toggleBlockSlot,
        updateUserLoyalty,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
