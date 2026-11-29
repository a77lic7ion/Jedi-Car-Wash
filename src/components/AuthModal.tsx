import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, Home, Phone, ArrowRight, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    authModalMode,
    closeAuthModal,
    openAuthModal,
    login,
    signup,
    switchUser,
  } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    const res = login(email, password);
    if (!res.success) {
      setError(res.error || 'Invalid credentials');
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name || !unitNumber || !whatsapp || !email) {
      setError('Please fill in all required fields.');
      return;
    }
    const res = signup({
      name,
      email,
      unitNumber,
      whatsapp,
      password,
    });
    if (!res.success) {
      setError(res.error || 'Failed to create account');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md rounded-2xl border border-[#333C42] bg-[#22292E] p-6 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute right-4 top-4 p-1.5 text-[#9BA8B0] hover:text-white rounded-lg hover:bg-[#333C42]/50 transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-display text-2xl font-bold uppercase tracking-tight text-white">
              Jedi Car Care
            </span>
          </div>
          <p className="text-xs text-[#9BA8B0]">
            {authModalMode === 'login'
              ? 'Log in with your resident email and password to view your loyalty card and book washes.'
              : 'Register your apartment unit to join the Shine Club & start collecting wash stamps.'}
          </p>
        </div>

        {/* Mode Selector */}
        <div className="mb-5 flex rounded-lg bg-[#191E21] p-1 border border-[#333C42]">
          <button
            type="button"
            onClick={() => {
              setError(null);
              openAuthModal('login');
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
              authModalMode === 'login'
                ? 'bg-[#B7E34A] text-[#191E21] shadow-sm'
                : 'text-[#9BA8B0] hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              openAuthModal('signup');
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
              authModalMode === 'signup'
                ? 'bg-[#B7E34A] text-[#191E21] shadow-sm'
                : 'text-[#9BA8B0] hover:text-white'
            }`}
          >
            New Resident Sign Up
          </button>
        </div>

        {/* Error notification */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
            {error}
          </div>
        )}

        {/* Login Form */}
        {authModalMode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#C6D2D9] mb-1.5 uppercase tracking-wider">
                Resident Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. sarah@complex.co.za"
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none focus:ring-1 focus:ring-[#B7E34A]"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#C6D2D9] uppercase tracking-wider">
                  Password
                </label>
                <span className="text-[11px] text-[#9BA8B0]">Complex Resident</span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none focus:ring-1 focus:ring-[#B7E34A]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#B7E34A] py-3 text-sm font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-colors shadow-lg shadow-[#B7E34A]/10"
            >
              <span>Sign In to Shine Club</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {/* Quick Demo Accounts */}
            <div className="mt-5 border-t border-[#333C42] pt-4">
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#9BA8B0] mb-2">
                Quick Demo Sign In:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => switchUser('user_sarah')}
                  className="text-left rounded-md border border-[#333C42] bg-[#191E21] p-2 hover:border-[#B7E34A] transition-colors"
                >
                  <div className="font-semibold text-white">Sarah Connor</div>
                  <div className="text-[10px] text-[#9BA8B0]">Unit 42 · 7 Stamps</div>
                </button>
                <button
                  type="button"
                  onClick={() => switchUser('user_david')}
                  className="text-left rounded-md border border-[#333C42] bg-[#191E21] p-2 hover:border-[#B7E34A] transition-colors"
                >
                  <div className="font-semibold text-white">David Naidoo</div>
                  <div className="text-[10px] text-[#B7E34A]">Unit 15 · 10 Stamps (Free Wash!)</div>
                </button>
                <button
                  type="button"
                  onClick={() => switchUser('user_elena')}
                  className="text-left rounded-md border border-[#333C42] bg-[#191E21] p-2 hover:border-[#B7E34A] transition-colors"
                >
                  <div className="font-semibold text-white">Elena Rostova</div>
                  <div className="text-[10px] text-[#9BA8B0]">Unit 63 · 9 Stamps</div>
                </button>
                <button
                  type="button"
                  onClick={() => switchUser('admin_jedi')}
                  className="text-left rounded-md border border-[#B7E34A]/60 bg-[#B7E34A]/10 p-2 hover:bg-[#B7E34A]/20 transition-colors"
                >
                  <div className="flex items-center gap-1 font-bold text-[#B7E34A]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Jedi (Admin)</span>
                  </div>
                  <div className="text-[10px] text-[#C6D2D9]">Calendar & Earnings</div>
                </button>
              </div>
            </div>
          </form>
        ) : (
          /* Signup Form */
          <form onSubmit={handleSignupSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#C6D2D9] mb-1 uppercase tracking-wider">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Michael Scott"
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none focus:ring-1 focus:ring-[#B7E34A]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#C6D2D9] mb-1 uppercase tracking-wider">
                  Complex Unit #
                </label>
                <div className="relative">
                  <Home className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
                  <input
                    type="text"
                    value={unitNumber}
                    onChange={(e) => setUnitNumber(e.target.value)}
                    placeholder="e.g. Unit 45"
                    className="w-full rounded-lg border border-[#333C42] bg-[#191E21] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none focus:ring-1 focus:ring-[#B7E34A]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C6D2D9] mb-1 uppercase tracking-wider">
                  WhatsApp Contact
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="082 123 4567"
                    className="w-full rounded-lg border border-[#333C42] bg-[#191E21] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none focus:ring-1 focus:ring-[#B7E34A]"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#C6D2D9] mb-1 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="michael@complex.co.za"
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none focus:ring-1 focus:ring-[#B7E34A]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#C6D2D9] mb-1 uppercase tracking-wider">
                Create Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none focus:ring-1 focus:ring-[#B7E34A]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#B7E34A] py-3 text-sm font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-colors shadow-lg shadow-[#B7E34A]/10"
            >
              <span>Create Account & Get Loyalty Card</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
