import React, { useState } from 'react';
import { DollarSign, TrendingUp, CheckCircle2, Download, Calendar, ShieldCheck, Sparkles, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatZAR } from '../utils/bookingUtils';

export const AdminEarnings: React.FC = () => {
  const { bookings } = useApp();

  const [dateFilter, setDateFilter] = useState<'all' | 'nov2026' | 'today'>('all');

  // Completed & Paid bookings
  const paidBookings = bookings.filter((b) => b.status === 'completed');

  // Filter based on selection
  const filteredPaid = paidBookings.filter((b) => {
    if (dateFilter === 'nov2026') return b.date.startsWith('2026-11');
    if (dateFilter === 'today') return b.date === '2026-11-28';
    return true;
  });

  // Financial aggregates
  const totalCashCollected = filteredPaid.reduce((sum, b) => sum + (b.price || 0), 0);

  // Outside wash count & revenue
  const outsidePaid = filteredPaid.filter((b) => b.serviceType === 'outside');
  const outsideCount = outsidePaid.length;
  const outsideRevenue = outsidePaid.reduce((sum, b) => sum + (b.price || 0), 0);

  // Outside + Vacuum count & revenue
  const vacuumPaid = filteredPaid.filter((b) => b.serviceType === 'outside_vacuum');
  const vacuumCount = vacuumPaid.length;
  const vacuumRevenue = vacuumPaid.reduce((sum, b) => sum + (b.price || 0), 0);

  // Free Loyalty Washes Redeemed
  const freeRedemptions = bookings.filter((b) => b.isLoyaltyRedemption && b.status === 'completed');
  const freeRedeemedCount = freeRedemptions.length;
  const loyaltyValueGifted = freeRedeemedCount * 50;

  // Pending / Uncollected cash
  const pendingOrConfirmed = bookings.filter(
    (b) => (b.status === 'pending' || b.status === 'confirmed') && b.date.startsWith('2026-11')
  );
  const pendingCashPipeline = pendingOrConfirmed.reduce((sum, b) => sum + (b.price || 0), 0);

  const handleExportCSV = () => {
    const headers = ['Receipt ID', 'Date', 'Time Slot', 'Unit Number', 'Resident Name', 'Service', 'Price (ZAR)', 'Status', 'Paid At'];
    const rows = filteredPaid.map((b) => [
      `"${b.id}"`,
      `"${b.date}"`,
      `"${b.timeSlot}"`,
      `"${b.unitNumber}"`,
      `"${b.residentName}"`,
      `"${b.serviceType === 'outside' ? 'Outside Wash' : 'Outside Wash + Vacuum'}"`,
      b.price,
      `"${b.status}"`,
      `"${b.cashPaidAt || b.date}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `jedi_cash_ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#333C42] bg-[#22292E] p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-[#B7E34A]" />
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
              Cash Earnings & Financial Ledger
            </h2>
          </div>
          <p className="text-xs text-[#9BA8B0] mt-1">
            "A booking is not revenue until marked completed and cash-paid."
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Filter Tabs */}
          <div className="flex rounded-lg bg-[#191E21] p-1 border border-[#333C42]">
            <button
              onClick={() => setDateFilter('all')}
              className={`px-3 py-1 text-xs font-bold uppercase rounded ${
                dateFilter === 'all' ? 'bg-[#B7E34A] text-[#191E21]' : 'text-[#9BA8B0] hover:text-white'
              }`}
            >
              All Time
            </button>
            <button
              onClick={() => setDateFilter('nov2026')}
              className={`px-3 py-1 text-xs font-bold uppercase rounded ${
                dateFilter === 'nov2026' ? 'bg-[#B7E34A] text-[#191E21]' : 'text-[#9BA8B0] hover:text-white'
              }`}
            >
              Nov 2026
            </button>
            <button
              onClick={() => setDateFilter('today')}
              className={`px-3 py-1 text-xs font-bold uppercase rounded ${
                dateFilter === 'today' ? 'bg-[#B7E34A] text-[#191E21]' : 'text-[#9BA8B0] hover:text-white'
              }`}
            >
              Today
            </button>
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-lg border border-[#333C42] bg-[#191E21] px-3.5 py-2 text-xs font-bold uppercase text-white hover:border-[#B7E34A] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Ledger</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Cash Collected */}
        <div className="rounded-xl border border-[#B7E34A]/50 bg-[#B7E34A]/10 p-5 shadow-lg">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#B7E34A] mb-1">
            <span>Total Cash Collected</span>
            <DollarSign className="w-4 h-4 text-[#B7E34A]" />
          </div>
          <div className="font-mono text-3xl font-extrabold text-[#B7E34A] tabular-nums">
            {formatZAR(totalCashCollected)}
          </div>
          <div className="mt-2 text-xs text-[#C6D2D9]">
            {filteredPaid.length} completed & verified washes
          </div>
        </div>

        {/* Outside Washes (R50) */}
        <div className="rounded-xl border border-[#333C42] bg-[#22292E] p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#9BA8B0] mb-1">
            <span>Outside Washes (R50)</span>
            <span className="font-mono text-xs text-white">{outsideCount} washes</span>
          </div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {formatZAR(outsideRevenue)}
          </div>
          <div className="mt-2 text-xs text-[#9BA8B0]">
            Basic exterior washes @ R50 each
          </div>
        </div>

        {/* Outside + Vacuum (R100) */}
        <div className="rounded-xl border border-[#333C42] bg-[#22292E] p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#9BA8B0] mb-1">
            <span>Outside + Vacuum (R100)</span>
            <span className="font-mono text-xs text-white">{vacuumCount} washes</span>
          </div>
          <div className="font-mono text-2xl font-bold text-white tabular-nums">
            {formatZAR(vacuumRevenue)}
          </div>
          <div className="mt-2 text-xs text-[#9BA8B0]">
            Full detail wash & cabin vacuum @ R100
          </div>
        </div>

        {/* Upcoming Cash Pipeline */}
        <div className="rounded-xl border border-[#333C42] bg-[#22292E] p-5">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#9BA8B0] mb-1">
            <span>Upcoming Cash Pipeline</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="font-mono text-2xl font-bold text-cyan-400 tabular-nums">
            {formatZAR(pendingCashPipeline)}
          </div>
          <div className="mt-2 text-xs text-[#9BA8B0]">
            {pendingOrConfirmed.length} booked slots awaiting completion
          </div>
        </div>
      </div>

      {/* Loyalty Reward Impact Card */}
      <div className="rounded-xl border border-[#333C42] bg-[#191E21] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-[#B7E34A]/20 p-2 text-[#B7E34A] shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display text-lg font-bold uppercase text-white tracking-tight">
              Shine Club Loyalty Rewards Delivered
            </h4>
            <p className="text-xs text-[#9BA8B0]">
              Total free washes redeemed by 10-wash loyal residents: <strong className="text-white">{freeRedeemedCount} free washes</strong> ({formatZAR(loyaltyValueGifted)} resident rewards granted).
            </p>
          </div>
        </div>
        <div className="font-mono text-lg font-bold text-[#B7E34A] tabular-nums whitespace-nowrap">
          {freeRedeemedCount} Free Washes
        </div>
      </div>

      {/* Cash Paid Ledger Table */}
      <div className="overflow-hidden rounded-2xl border border-[#333C42] bg-[#22292E] shadow-xl">
        <div className="border-b border-[#333C42] bg-[#191E21] px-5 py-3.5 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold uppercase tracking-tight text-white">
            Completed Cash Transactions ({filteredPaid.length})
          </h3>
          <span className="text-xs text-[#9BA8B0]">Real-time cash ledger</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#333C42] bg-[#191E21]/60 text-[#9BA8B0] uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Time Slot</th>
                <th className="py-3 px-4">Unit #</th>
                <th className="py-3 px-4">Resident Name</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4 text-right">Cash Received</th>
                <th className="py-3 px-4 text-center">Receipt Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#333C42]/60 text-[#C6D2D9]">
              {filteredPaid.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#9BA8B0]">
                    No cash transactions recorded for this filter.
                  </td>
                </tr>
              ) : (
                filteredPaid.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[#191E21]/60 transition-colors">
                    <td className="py-3 px-4 font-medium text-white">{booking.date}</td>
                    <td className="py-3 px-4 font-mono text-neutral-400">{booking.timeSlot}</td>
                    <td className="py-3 px-4">
                      <span className="font-display text-sm font-bold text-[#B7E34A]">
                        {booking.unitNumber}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-white">{booking.residentName}</td>
                    <td className="py-3 px-4">
                      {booking.serviceType === 'outside' ? 'Outside Wash' : 'Outside Wash + Vacuum'}
                      {booking.isLoyaltyRedemption && (
                        <span className="ml-1 text-[10px] text-[#B7E34A] font-bold uppercase">
                          · Freebie
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-white text-right tabular-nums text-sm">
                      {formatZAR(booking.price)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Cash Paid</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
