import React from 'react';
import {
  Sparkles,
  Car,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Gift,
  Phone,
  ArrowRight,
  Droplets,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICES } from '../data/seedData';
import { formatZAR, createWhatsAppUrl, JEDI_WHATSAPP_NUMBER, JEDI_PHONE_DISPLAY } from '../utils/bookingUtils';

export const LandingHero: React.FC = () => {
  const { openAuthModal, setActiveView, switchUser, currentUser } = useApp();

  const generalWhatsAppMessage =
    "Hi Jedi! I'm a resident in the complex interested in booking a car wash.";
  const waUrl = createWhatsAppUrl(JEDI_WHATSAPP_NUMBER, generalWhatsAppMessage);

  return (
    <div className="space-y-16 py-6 pb-20">
      {/* 1. Blueprint Rule: "Landing page hierarchy: promotion first, then hero, services, booking form..." */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#B7E34A] bg-[#B7E34A]/10 p-4 sm:p-5 shadow-lg shadow-[#B7E34A]/5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B7E34A] text-[#191E21] shrink-0 font-bold">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#B7E34A]">
                  Resident Special
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-white tracking-tight">
                  Jedi’s Shine Club: Wash 10. Your Next Outside Wash Is FREE.
                </h3>
              </div>
            </div>

            <button
              onClick={() => {
                if (currentUser) setActiveView('dashboard');
                else openAuthModal('signup');
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-[#B7E34A] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-colors whitespace-nowrap shrink-0 shadow-md"
            >
              <span>Get Your Loyalty Card</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Hero Section */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border border-[#333C42] bg-[#22292E] p-8 sm:p-12 shadow-2xl">
          {/* Subtle Ambient Glow */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#B7E34A]/10 blur-3xl" />

          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-lg bg-[#191E21] border border-[#333C42] px-3 py-1.5 text-xs font-bold uppercase text-[#B7E34A] mb-6">
              <ShieldCheck className="w-4 h-4" />
              <span>Resident-Only Service · 100 Units</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight text-white leading-none mb-6">
              Let Jedi Bring The Shine To Your Car
            </h1>

            <p className="text-base sm:text-lg text-[#C6D2D9] leading-relaxed mb-8">
              Personalized one-hour car care, right at your parking bay. No waiting in lines or leaving the complex. Outside wash for R50, or full interior vacuum for R100. Cash only on completion.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => {
                  if (currentUser) setActiveView('book');
                  else openAuthModal('login');
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#B7E34A] px-6 py-4 text-sm font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-all shadow-xl shadow-[#B7E34A]/20 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Book 1-Hour Slot Online</span>
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl border border-[#333C42] bg-[#191E21] px-6 py-4 text-sm font-bold uppercase tracking-wider text-[#25D366] hover:border-[#25D366] transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>WhatsApp Jedi ({JEDI_PHONE_DISPLAY})</span>
              </a>
            </div>

            {/* Quick Demo Switcher Strip for the User */}
            <div className="mt-8 pt-6 border-t border-[#333C42]/80 flex flex-wrap items-center gap-2 text-xs text-[#9BA8B0]">
              <span className="font-semibold text-white uppercase text-[11px] tracking-wider">
                Instant Demo Access:
              </span>
              <button
                onClick={() => switchUser('user_sarah')}
                className="rounded-md border border-[#333C42] bg-[#191E21] px-2.5 py-1 text-[11px] text-[#C6D2D9] hover:text-white hover:border-[#B7E34A]"
              >
                Resident View (Sarah · 7 Stamps)
              </button>
              <button
                onClick={() => switchUser('user_david')}
                className="rounded-md border border-[#B7E34A]/50 bg-[#B7E34A]/10 px-2.5 py-1 text-[11px] text-[#B7E34A] hover:bg-[#B7E34A]/20"
              >
                Resident with Reward (David · 10 Stamps Free!)
              </button>
              <button
                onClick={() => switchUser('admin_jedi')}
                className="rounded-md border border-[#333C42] bg-[#191E21] px-2.5 py-1 text-[11px] text-cyan-400 hover:text-white hover:border-cyan-400"
              >
                Jedi Admin Console
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Services & Pricing Section */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-wider text-[#B7E34A]">
            Simple Resident Pricing
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-white mt-1">
            Care Packages Crafted for Your Car
          </h2>
          <p className="text-xs sm:text-sm text-[#9BA8B0] mt-2">
            Every booking is dedicated to exactly one car for 60 minutes. Hand-washed with care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((srv) => (
            <div
              key={srv.id}
              className={`rounded-2xl border p-6 sm:p-8 flex flex-col justify-between transition-all ${
                srv.id === 'outside_vacuum'
                  ? 'border-[#B7E34A]/60 bg-[#22292E] ring-1 ring-[#B7E34A]/30 shadow-xl'
                  : 'border-[#333C42] bg-[#22292E]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-2xl font-bold uppercase text-white tracking-tight">
                    {srv.title}
                  </span>
                  <div className="text-right">
                    <span className="font-mono text-3xl font-extrabold text-[#B7E34A] tabular-nums">
                      {formatZAR(srv.price)}
                    </span>
                    <span className="block text-[10px] text-[#9BA8B0] uppercase">Cash on completion</span>
                  </div>
                </div>

                <p className="text-xs text-[#C6D2D9] mb-6 leading-relaxed">
                  {srv.description}
                </p>

                <div className="space-y-2.5 border-t border-[#333C42] pt-5 mb-8">
                  {srv.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-2.5 text-xs text-[#9BA8B0]">
                      <CheckCircle2 className="w-4 h-4 text-[#B7E34A] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  if (currentUser) setActiveView('book');
                  else openAuthModal('login');
                }}
                className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  srv.id === 'outside_vacuum'
                    ? 'bg-[#B7E34A] text-[#191E21] hover:bg-[#a4cf3b] shadow-md'
                    : 'border border-[#333C42] bg-[#191E21] text-white hover:border-[#B7E34A]'
                }`}
              >
                Book {srv.title} ({formatZAR(srv.price)})
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Business Rules & Schedule Transparency */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#333C42] bg-[#191E21] p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-[#B7E34A]" />
            <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-white">
              Complex Schedule & Booking Hours
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#9BA8B0]">
            <div className="rounded-xl border border-[#333C42]/60 bg-[#22292E]/60 p-4">
              <span className="font-bold text-white uppercase block mb-1">
                Weekdays (Mon – Fri)
              </span>
              <p className="leading-relaxed">
                Starts at <strong className="text-white">3:00 PM, 4:00 PM, or 5:00 PM</strong> only. Morning and school hours remain blocked to maintain peaceful complex traffic.
              </p>
            </div>

            <div className="rounded-xl border border-[#333C42]/60 bg-[#22292E]/60 p-4">
              <span className="font-bold text-white uppercase block mb-1">
                Weekends (Sat & Sun)
              </span>
              <p className="leading-relaxed">
                Full-day availability from <strong className="text-white">8:00 AM to 5:00 PM</strong> start times (final wash ends at 6:00 PM). 10 hourly slots per day.
              </p>
            </div>

            <div className="rounded-xl border border-[#333C42]/60 bg-[#22292E]/60 p-4">
              <span className="font-bold text-white uppercase block mb-1">
                Payment & Peace of Mind
              </span>
              <p className="leading-relaxed">
                <strong className="text-white">Cash only</strong>, received after service once you've inspected your vehicle. No online credit cards needed.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Shareable WhatsApp Ad Card (from product blueprint) */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#25D366]/40 bg-[#25D366]/10 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#25D366] bg-[#25D366]/20 px-2 py-0.5 rounded">
              Official WhatsApp Contact
            </span>
            <h3 className="font-display text-2xl font-bold uppercase text-white tracking-tight">
              Have a Question or Need a Custom Slot?
            </h3>
            <p className="text-xs text-[#C6D2D9] max-w-xl">
              "Residents: let Jedi bring the shine to your car. Outside wash R50 | Wash + vacuum R100. Book your 1-hour slot online. Wash 10 times and your next outside wash is FREE!"
            </p>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-black hover:bg-[#20ba59] transition-colors whitespace-nowrap shrink-0 shadow-lg"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat with Jedi (+27 71 316 2849)</span>
          </a>
        </div>
      </section>
    </div>
  );
};
