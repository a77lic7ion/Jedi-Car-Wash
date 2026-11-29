import React from 'react';
import { Sparkles, Calendar, Users, History, DollarSign, LogOut, ArrowRight, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const {
    currentUser,
    activeView,
    setActiveView,
    openAuthModal,
    logout,
    switchUser,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 border-b border-[#333C42] bg-[#191E21]/95 backdrop-blur-md">
      {/* Top Bar 3-Zone Contract */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
        
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => {
            if (isAdmin) {
              setActiveView('admin-calendar');
            } else if (currentUser) {
              setActiveView('dashboard');
            } else {
              setActiveView('home');
            }
          }}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group cursor-pointer focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B7E34A] text-[#191E21] font-display font-extrabold text-xl shadow-md group-hover:scale-105 transition-transform">
            J
          </div>
          <div>
            <div className="font-display text-xl font-extrabold uppercase tracking-tight text-white flex items-center gap-1.5">
              <span>Jedi Car Care</span>
              <Sparkles className="w-3.5 h-3.5 text-[#B7E34A]" />
            </div>
          </div>
        </button>

        {/* Zone 2: Navigation Links (single line, concise) */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-[#9BA8B0]">
          {!isAdmin ? (
            <>
              <button
                onClick={() => setActiveView('home')}
                className={`hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'home' ? 'text-white border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                Services
              </button>
              <button
                onClick={() => {
                  if (!currentUser) openAuthModal('login');
                  else setActiveView('dashboard');
                }}
                className={`hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'dashboard' ? 'text-white border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                Loyalty Card
              </button>
              <button
                onClick={() => {
                  if (!currentUser) openAuthModal('login');
                  else setActiveView('book');
                }}
                className={`hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'book' ? 'text-white border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                Book Wash
              </button>
              <button
                onClick={() => {
                  if (!currentUser) openAuthModal('login');
                  else setActiveView('my-bookings');
                }}
                className={`hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'my-bookings' ? 'text-white border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                My Bookings
              </button>
              <button
                onClick={() => {
                  switchUser('admin_jedi');
                }}
                className="hover:text-[#B7E34A] transition-colors whitespace-nowrap shrink-0 py-1 text-[#B7E34A]/80 border-b-2 border-transparent flex items-center gap-1"
              >
                <span>Admin View</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveView('admin-calendar')}
                className={`flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'admin-calendar' ? 'text-[#B7E34A] border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Calendar Booking View</span>
              </button>
              <button
                onClick={() => setActiveView('admin-users')}
                className={`flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'admin-users' ? 'text-[#B7E34A] border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Registered Users</span>
              </button>
              <button
                onClick={() => setActiveView('admin-history')}
                className={`flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'admin-history' ? 'text-[#B7E34A] border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>History</span>
              </button>
              <button
                onClick={() => setActiveView('admin-earnings')}
                className={`flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  activeView === 'admin-earnings' ? 'text-[#B7E34A] border-[#B7E34A]' : 'border-transparent'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5" />
                <span>Earnings & Ledger</span>
              </button>
              <button
                onClick={() => switchUser('user_sarah')}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 text-[#9BA8B0] border-b-2 border-transparent"
              >
                <span>Resident View</span>
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-xs font-bold text-white leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[11px] font-semibold text-[#B7E34A]">
                  {isAdmin ? 'Admin' : currentUser.unitNumber}
                </span>
              </div>

              {/* Quick Mode Toggle for Testing */}
              {isAdmin ? (
                <button
                  onClick={() => switchUser('user_sarah')}
                  className="rounded-lg bg-[#22292E] border border-[#333C42] px-2.5 py-1.5 text-[11px] font-bold uppercase text-[#C6D2D9] hover:text-white hover:border-[#B7E34A] transition-colors"
                  title="Switch to Resident demo account"
                >
                  Switch to Resident
                </button>
              ) : (
                <button
                  onClick={() => switchUser('admin_jedi')}
                  className="rounded-lg bg-[#B7E34A]/10 border border-[#B7E34A]/40 px-2.5 py-1.5 text-[11px] font-bold uppercase text-[#B7E34A] hover:bg-[#B7E34A]/20 transition-colors"
                  title="Switch to Jedi Admin"
                >
                  Switch to Admin
                </button>
              )}

              <button
                onClick={logout}
                className="p-2 text-[#9BA8B0] hover:text-red-400 rounded-lg hover:bg-[#22292E] transition-colors"
                title="Sign Out"
                aria-label="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('login')}
              className="flex items-center gap-2 rounded-lg bg-[#B7E34A] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-colors shadow-md shadow-[#B7E34A]/10 whitespace-nowrap shrink-0"
            >
              <span>Resident Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="md:hidden border-t border-[#333C42]/60 bg-[#191E21] px-4 py-2 flex items-center justify-between overflow-x-auto gap-3 text-xs font-bold uppercase text-[#9BA8B0]">
        {!isAdmin ? (
          <>
            <button
              onClick={() => setActiveView('home')}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'home' ? 'text-[#B7E34A]' : ''}`}
            >
              Services
            </button>
            <button
              onClick={() => {
                if (!currentUser) openAuthModal('login');
                else setActiveView('dashboard');
              }}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'dashboard' ? 'text-[#B7E34A]' : ''}`}
            >
              Loyalty Card
            </button>
            <button
              onClick={() => {
                if (!currentUser) openAuthModal('login');
                else setActiveView('book');
              }}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'book' ? 'text-[#B7E34A]' : ''}`}
            >
              Book Wash
            </button>
            <button
              onClick={() => {
                if (!currentUser) openAuthModal('login');
                else setActiveView('my-bookings');
              }}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'my-bookings' ? 'text-[#B7E34A]' : ''}`}
            >
              My Bookings
            </button>
            <button
              onClick={() => switchUser('admin_jedi')}
              className="whitespace-nowrap px-2 py-1 text-[#B7E34A]"
            >
              Admin
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => setActiveView('admin-calendar')}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'admin-calendar' ? 'text-[#B7E34A]' : ''}`}
            >
              Calendar
            </button>
            <button
              onClick={() => setActiveView('admin-users')}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'admin-users' ? 'text-[#B7E34A]' : ''}`}
            >
              Users
            </button>
            <button
              onClick={() => setActiveView('admin-history')}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'admin-history' ? 'text-[#B7E34A]' : ''}`}
            >
              History
            </button>
            <button
              onClick={() => setActiveView('admin-earnings')}
              className={`whitespace-nowrap px-2 py-1 ${activeView === 'admin-earnings' ? 'text-[#B7E34A]' : ''}`}
            >
              Earnings
            </button>
            <button
              onClick={() => switchUser('user_sarah')}
              className="whitespace-nowrap px-2 py-1 text-white"
            >
              Resident
            </button>
          </>
        )}
      </div>
    </header>
  );
};
