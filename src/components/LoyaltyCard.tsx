import React from 'react';
import { Sparkles, Check, Car, Gift, Info } from 'lucide-react';
import { User } from '../types';

interface LoyaltyCardProps {
  user: User;
  onBookWithRedemption?: () => void;
  compact?: boolean;
}

export const LoyaltyCard: React.FC<LoyaltyCardProps> = ({
  user,
  onBookWithRedemption,
  compact = false,
}) => {
  const stamps = user.loyaltyStamps || 0;
  const isRewardReady = stamps >= 10;
  const remaining = Math.max(0, 10 - stamps);

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[#333C42] bg-[#22292E] p-6 shadow-xl transition-all ${isRewardReady ? 'ring-2 ring-[#B7E34A]' : ''}`}>
      {/* Background Subtle Sparkle Accent */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#B7E34A]/5 blur-3xl" />

      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#333C42] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-bold tracking-tight uppercase text-white">
              Jedi's Shine Club
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#B7E34A] bg-[#B7E34A]/10 px-2 py-0.5 rounded">
              Resident Loyalty Card
            </span>
          </div>
          <div className="mt-1 flex items-center gap-3 text-sm text-[#9BA8B0]">
            <span className="text-white font-medium">{user.name}</span>
            <span>·</span>
            <span className="text-[#B7E34A] font-semibold">{user.unitNumber}</span>
            <span>·</span>
            <span>{user.lifetimeWashes} lifetime washes</span>
          </div>
        </div>

        {/* Status Highlight */}
        <div className="flex items-center gap-2">
          {isRewardReady ? (
            <div className="flex items-center gap-2 bg-[#B7E34A] text-[#191E21] px-4 py-2 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg animate-pulse">
              <Gift className="w-4 h-4" />
              <span>Free Wash Ready!</span>
            </div>
          ) : (
            <div className="text-right">
              <div className="text-sm font-medium text-[#9BA8B0]">Next Free Wash</div>
              <div className="font-mono text-lg font-bold text-white tabular-nums">
                <span className="text-[#B7E34A]">{remaining}</span> {remaining === 1 ? 'wash' : 'washes'} away
              </div>
            </div>
          )}
        </div>
      </div>

      {/* The 10-Step Stamp Grid: Two rows of 5 steps as specified in blueprint */}
      <div className="my-6">
        <div className="mb-3 flex items-center justify-between text-xs font-medium uppercase tracking-wider text-[#9BA8B0]">
          <span>10-Wash Progress ({stamps}/10 Stamps)</span>
          <span>Wash 10 is 100% Free</span>
        </div>

        <div className="grid grid-cols-5 gap-2.5 sm:gap-3.5">
          {Array.from({ length: 10 }).map((_, index) => {
            const stepNumber = index + 1;
            const isFilled = stepNumber <= stamps;
            const isFinalStep = stepNumber === 10;

            return (
              <div
                key={stepNumber}
                className={`relative flex flex-col items-center justify-center rounded-xl p-3 sm:p-4 text-center transition-all ${
                  isFilled
                    ? 'border-2 border-[#B7E34A] bg-[#B7E34A]/15 text-[#B7E34A] shadow-md shadow-[#B7E34A]/10'
                    : isFinalStep
                    ? 'border-2 border-dashed border-[#B7E34A]/60 bg-[#191E21]/80 text-[#B7E34A]/80'
                    : 'border border-[#333C42] bg-[#191E21]/60 text-[#5C6A72]'
                }`}
              >
                {/* Step indicator */}
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1">
                  Step {stepNumber}
                </span>

                {/* Stamp Icon */}
                <div className="flex items-center justify-center my-0.5">
                  {isFilled ? (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#B7E34A] text-[#191E21]">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                  ) : isFinalStep ? (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#B7E34A] text-[#B7E34A]">
                      <Sparkles className="h-4 w-4" />
                    </div>
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full border border-[#333C42] text-[#5C6A72]">
                      <Car className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>

                {/* Label under icon */}
                <span className="mt-1 text-[11px] font-bold tracking-tight">
                  {isFilled ? 'Done' : isFinalStep ? 'FREE' : `R50`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reward Redemption Callout when 10 reached */}
      {isRewardReady && (
        <div className="mb-5 rounded-xl border border-[#B7E34A]/40 bg-[#B7E34A]/10 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-[#B7E34A] p-2 text-[#191E21] shrink-0">
                <Gift className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-display text-lg font-bold uppercase text-white tracking-tight">
                  Congratulations! Free Outside Wash Unlocked
                </h4>
                <p className="text-xs text-[#C6D2D9]">
                  You have reached 10 completed washes. Redeem your free outside wash (R50 value) on your next booking!
                </p>
              </div>
            </div>

            {onBookWithRedemption && (
              <button
                onClick={onBookWithRedemption}
                className="whitespace-nowrap shrink-0 rounded-lg bg-[#B7E34A] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-colors shadow-md"
              >
                Redeem on Next Booking
              </button>
            )}
          </div>
        </div>
      )}

      {/* Visible Blueprint Exact Terms */}
      {!compact && (
        <div className="flex items-start gap-2.5 rounded-lg border border-[#333C42]/60 bg-[#191E21]/40 p-3 text-xs text-[#9BA8B0]">
          <Info className="h-4 w-4 shrink-0 text-[#B7E34A] mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-white">Loyalty Rules:</strong> One free outside wash (R50 value) after every ten completed, cash-paid washes. Vacuum upgrade (+R50) payable in cash. Payment received in cash after service. Resident-only benefit for registered units.
          </p>
        </div>
      )}
    </div>
  );
};
