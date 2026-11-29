import React, { useState } from 'react';
import { History, Search, Download, CheckCircle2, Clock, AlertTriangle, XCircle, MessageSquare, Filter } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BookingStatus, ServiceType } from '../types';
import { formatZAR, createWhatsAppUrl } from '../utils/bookingUtils';

export const AdminHistory: React.FC = () => {
  const { bookings, updateBookingStatus } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');

  const filteredBookings = bookings.filter((b) => {
    // Status filter
    if (statusFilter !== 'all' && b.status !== statusFilter) return false;

    // Service filter
    if (serviceFilter !== 'all' && b.serviceType !== serviceFilter) return false;

    // Search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = b.residentName.toLowerCase().includes(q);
      const matchUnit = b.unitNumber.toLowerCase().includes(q);
      const matchDate = b.date.includes(q);
      const matchCar = (b.carDetails || '').toLowerCase().includes(q);
      return matchName || matchUnit || matchDate || matchCar;
    }

    return true;
  });

  const handleExportCSV = () => {
    const headers = ['Booking ID', 'Date', 'Time Slot', 'Unit Number', 'Resident', 'WhatsApp', 'Service', 'Price (ZAR)', 'Status', 'Car Details', 'Notes'];
    const rows = filteredBookings.map((b) => [
      `"${b.id}"`,
      `"${b.date}"`,
      `"${b.timeSlot}"`,
      `"${b.unitNumber}"`,
      `"${b.residentName}"`,
      `"${b.whatsapp}"`,
      `"${b.serviceType === 'outside' ? 'Outside Wash' : 'Outside Wash + Vacuum'}"`,
      b.price,
      `"${b.status}"`,
      `"${b.carDetails || ''}"`,
      `"${b.notes || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `jedi_bookings_history_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'completed':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
            Paid Cash
          </span>
        );
      case 'confirmed':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7E34A] bg-[#B7E34A]/10 border border-[#B7E34A]/20 px-2 py-0.5 rounded">
            Confirmed
          </span>
        );
      case 'pending':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
            Pending
          </span>
        );
      case 'suggested_time':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
            Suggested
          </span>
        );
      case 'cancelled':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 bg-neutral-800 border border-neutral-700 px-2 py-0.5 rounded">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 px-2 py-0.5 rounded">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#333C42] bg-[#22292E] p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#B7E34A]" />
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
              Appointment History & Booking Log
            </h2>
          </div>
          <p className="text-xs text-[#9BA8B0] mt-1">
            Historical audit log of all car wash reservations, cancellations, and completed services.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 rounded-lg border border-[#333C42] bg-[#191E21] px-3.5 py-2 text-xs font-bold uppercase text-[#C6D2D9] hover:text-white hover:border-[#B7E34A] transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export All History</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by resident name, unit #, date (YYYY-MM-DD), or car..."
            className="w-full rounded-xl border border-[#333C42] bg-[#22292E] py-2.5 pl-10 pr-4 text-xs text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none"
          />
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-1 p-1 bg-[#22292E] border border-[#333C42] rounded-xl text-xs font-bold uppercase">
          {['all', 'completed', 'confirmed', 'pending', 'suggested_time', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                statusFilter === st
                  ? 'bg-[#B7E34A] text-[#191E21]'
                  : 'text-[#9BA8B0] hover:text-white'
              }`}
            >
              {st === 'all' ? 'All Status' : st === 'suggested_time' ? 'Suggested' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings History Table */}
      <div className="overflow-hidden rounded-2xl border border-[#333C42] bg-[#22292E] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#333C42] bg-[#191E21] text-[#9BA8B0] uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Unit #</th>
                <th className="py-3 px-4">Resident</th>
                <th className="py-3 px-4">Service</th>
                <th className="py-3 px-4">Vehicle / Bay</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#333C42]/60 text-[#C6D2D9]">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#9BA8B0]">
                    No bookings found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const waUrl = createWhatsAppUrl(
                    b.whatsapp,
                    `Hi ${b.residentName}, checking in from Jedi Car Care regarding your wash for ${b.unitNumber}.`
                  );

                  return (
                    <tr key={b.id} className="hover:bg-[#191E21]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-white">{b.date}</div>
                        <div className="font-mono text-[11px] text-[#9BA8B0]">{b.timeSlot} – {b.endTimeSlot}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span className="font-display text-base font-bold text-[#B7E34A]">
                          {b.unitNumber}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-white">{b.residentName}</div>
                        <div className="text-[11px] text-[#9BA8B0]">{b.whatsapp}</div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium">
                          {b.serviceType === 'outside' ? 'Outside Wash' : 'Outside + Vacuum'}
                        </div>
                        {b.isLoyaltyRedemption && (
                          <div className="text-[10px] text-[#B7E34A] font-bold uppercase">
                            10-Wash Freebie
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-[11px] text-[#9BA8B0]">
                        <div>{b.carDetails || '—'}</div>
                        <div className="text-[#5C6A72]">{b.parkingBay || b.unitNumber}</div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-white text-right tabular-nums text-sm">
                        {formatZAR(b.price)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {getStatusBadge(b.status)}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {b.status !== 'completed' && (
                            <button
                              onClick={() => updateBookingStatus(b.id, 'completed')}
                              className="rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[11px] font-bold text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                              title="Mark Cash Paid & Completed"
                            >
                              Cash Paid
                            </button>
                          )}
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded bg-[#191E21] border border-[#333C42] text-[#25D366] hover:border-[#25D366]"
                            title="Chat on WhatsApp"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
