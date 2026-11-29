import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingHero } from './components/LandingHero';
import { ResidentDashboard } from './components/ResidentDashboard';
import { BookingSection } from './components/BookingSection';
import { AdminCalendar } from './components/AdminCalendar';
import { AdminUsersList } from './components/AdminUsersList';
import { AdminHistory } from './components/AdminHistory';
import { AdminEarnings } from './components/AdminEarnings';
import { AuthModal } from './components/AuthModal';
import { Phone, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { JEDI_PHONE_DISPLAY, createWhatsAppUrl, JEDI_WHATSAPP_NUMBER } from './utils/bookingUtils';

const MainContent: React.FC = () => {
  const { currentUser, activeView, resetAllData } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="min-h-screen flex flex-col bg-[#191E21] text-[#F8F8F3]">
      <Navbar />

      <main className="flex-1">
        {/* Admin Views */}
        {isAdmin ? (
          <>
            {activeView === 'admin-users' && <AdminUsersList />}
            {activeView === 'admin-history' && <AdminHistory />}
            {activeView === 'admin-earnings' && <AdminEarnings />}
            {(activeView === 'admin-calendar' || (activeView !== 'admin-users' && activeView !== 'admin-history' && activeView !== 'admin-earnings')) && (
              <AdminCalendar />
            )}
          </>
        ) : (
          /* Resident or Visitor Views */
          <>
            {currentUser ? (
              <>
                {activeView === 'book' ? (
                  <div className="py-8 px-4">
                    <BookingSection />
                  </div>
                ) : activeView === 'home' ? (
                  <LandingHero />
                ) : (
                  // Default resident view: "when they log in they see their loyalty card first."
                  <ResidentDashboard />
                )}
              </>
            ) : (
              <LandingHero />
            )}
          </>
        )}
      </main>

      {/* Constitutional Quiet Footer */}
      <footer className="border-t border-[#333C42] bg-[#14181B] py-8 text-xs text-[#9BA8B0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold uppercase tracking-tight text-white">
              Jedi Car Care
            </span>
            <span>·</span>
            <span>Resident-Only Complex Car Wash</span>
            <span>·</span>
            <span className="text-[#B7E34A]">Cash Only</span>
          </div>

          <div className="flex items-center gap-4">
            <a
              href={createWhatsAppUrl(JEDI_WHATSAPP_NUMBER, 'Hi Jedi!')}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp: {JEDI_PHONE_DISPLAY}</span>
            </a>

            <button
              onClick={resetAllData}
              className="hover:text-white transition-colors flex items-center gap-1 text-[11px] text-[#5C6A72]"
              title="Reset sample bookings and residents"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      </footer>

      <AuthModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
