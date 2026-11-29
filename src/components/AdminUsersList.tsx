import React, { useState } from 'react';
import {
  Users,
  Search,
  MessageSquare,
  Gift,
  Plus,
  Car,
  Download,
  Check,
  Calendar,
  X,
  Sparkles,
  Phone
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { User, Booking } from '../types';
import { formatZAR, createWhatsAppUrl } from '../utils/bookingUtils';

export const AdminUsersList: React.FC = () => {
  const { users, bookings, updateUserLoyalty, signup } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUserForHistory, setSelectedUserForHistory] = useState<User | null>(null);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);

  // New resident form state
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [addError, setAddError] = useState<string | null>(null);

  const residents = users.filter((u) => u.role === 'resident');

  // Filter residents by search query
  const filteredResidents = residents.filter((u) => {
    const q = searchQuery.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.unitNumber.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.whatsapp.includes(q)
    );
  });

  const handleAddResident = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    if (!newName || !newUnit || !newPhone || !newEmail) {
      setAddError('All fields are required.');
      return;
    }

    const res = signup({
      name: newName,
      unitNumber: newUnit,
      whatsapp: newPhone,
      email: newEmail,
      password: 'password123',
    });

    if (!res.success) {
      setAddError(res.error || 'Failed to add resident');
    } else {
      setIsAddUserOpen(false);
      setNewName('');
      setNewUnit('');
      setNewPhone('');
      setNewEmail('');
    }
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Unit', 'Email', 'WhatsApp', 'Loyalty Stamps', 'Lifetime Washes', 'Total Spend (ZAR)', 'Registered'];
    const rows = residents.map((u) => [
      `"${u.name}"`,
      `"${u.unitNumber}"`,
      `"${u.email}"`,
      `"${u.whatsapp}"`,
      u.loyaltyStamps,
      u.lifetimeWashes,
      u.lifetimeSpend,
      `"${u.registeredAt.split('T')[0]}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `jedi_car_care_residents_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#333C42] bg-[#22292E] p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#B7E34A]" />
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight text-white">
              Registered Residents ({residents.length})
            </h2>
          </div>
          <p className="text-xs text-[#9BA8B0] mt-1">
            Apartment complex unit directory, active loyalty card balances, and lifetime wash stats.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 rounded-lg border border-[#333C42] bg-[#191E21] px-3.5 py-2 text-xs font-bold uppercase text-[#C6D2D9] hover:text-white hover:border-[#B7E34A] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setIsAddUserOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-[#B7E34A] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#191E21] hover:bg-[#a4cf3b] transition-colors shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add Resident</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#9BA8B0]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by resident name, unit number (e.g. Unit 42), email, or phone..."
          className="w-full rounded-xl border border-[#333C42] bg-[#22292E] py-2.5 pl-10 pr-4 text-xs text-white placeholder-[#5C6A72] focus:border-[#B7E34A] focus:outline-none"
        />
      </div>

      {/* Residents Table */}
      <div className="overflow-hidden rounded-2xl border border-[#333C42] bg-[#22292E] shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#333C42] bg-[#191E21] text-[#9BA8B0] uppercase font-bold tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Resident</th>
                <th className="py-3.5 px-4">Unit #</th>
                <th className="py-3.5 px-4">WhatsApp</th>
                <th className="py-3.5 px-4 text-center">Loyalty Stamps</th>
                <th className="py-3.5 px-4 text-center">Washes</th>
                <th className="py-3.5 px-4 text-right">Lifetime Spend</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#333C42]/60 text-[#C6D2D9]">
              {filteredResidents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#9BA8B0]">
                    No residents matching "{searchQuery}"
                  </td>
                </tr>
              ) : (
                filteredResidents.map((resident) => {
                  const stamps = resident.loyaltyStamps || 0;
                  const isReady = stamps >= 10;
                  const waMessage = `Hi ${resident.name}! This is Jedi from Jedi Car Care. Checking in regarding your car wash at ${resident.unitNumber}.`;
                  const waUrl = createWhatsAppUrl(resident.whatsapp, waMessage);

                  return (
                    <tr key={resident.id} className="hover:bg-[#191E21]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">{resident.name}</div>
                        <div className="text-[11px] text-[#9BA8B0]">{resident.email}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-display text-base font-bold text-[#B7E34A]">
                          {resident.unitNumber}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#25D366] hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{resident.whatsapp}</span>
                        </a>
                      </td>

                      {/* Loyalty Stamps with quick adjust */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => updateUserLoyalty(resident.id, stamps - 1)}
                            disabled={stamps <= 0}
                            className="h-5 w-5 rounded bg-[#191E21] border border-[#333C42] text-[#9BA8B0] hover:text-white disabled:opacity-30"
                            title="Decrease stamp"
                          >
                            -
                          </button>

                          <div
                            className={`min-w-[65px] px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                              isReady
                                ? 'bg-[#B7E34A] text-[#191E21] shadow-sm animate-pulse'
                                : 'bg-[#191E21] text-white border border-[#333C42]'
                            }`}
                          >
                            {isReady ? '10/10 FREE' : `${stamps} / 10`}
                          </div>

                          <button
                            onClick={() => updateUserLoyalty(resident.id, stamps + 1)}
                            disabled={stamps >= 10}
                            className="h-5 w-5 rounded bg-[#191E21] border border-[#333C42] text-[#9BA8B0] hover:text-[#B7E34A] disabled:opacity-30"
                            title="Add stamp"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono font-bold text-white">
                        {resident.lifetimeWashes}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-white text-right tabular-nums">
                        {formatZAR(resident.lifetimeSpend)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedUserForHistory(resident)}
                            className="rounded border border-[#333C42] bg-[#191E21] px-2.5 py-1 text-[11px] font-bold uppercase text-[#C6D2D9] hover:text-white hover:border-[#B7E34A] transition-colors"
                          >
                            History
                          </button>
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 rounded bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-colors"
                            title="Send WhatsApp"
                          >
                            <MessageSquare className="w-4 h-4" />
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

      {/* Resident History Modal */}
      {selectedUserForHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-[#333C42] bg-[#22292E] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#333C42] pb-3">
              <div>
                <span className="text-[10px] uppercase font-bold text-[#B7E34A] tracking-wider">
                  Resident Wash Log
                </span>
                <h3 className="font-display text-2xl font-bold uppercase text-white">
                  {selectedUserForHistory.name} · {selectedUserForHistory.unitNumber}
                </h3>
                <p className="text-xs text-[#9BA8B0]">{selectedUserForHistory.whatsapp} · {selectedUserForHistory.email}</p>
              </div>
              <button
                onClick={() => setSelectedUserForHistory(null)}
                className="text-[#9BA8B0] hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Bookings table for this user */}
            <div className="max-h-80 overflow-y-auto">
              {bookings.filter((b) => b.residentId === selectedUserForHistory.id).length === 0 ? (
                <div className="p-8 text-center text-xs text-[#9BA8B0]">
                  No bookings recorded for this resident yet.
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#333C42] bg-[#191E21] text-[#9BA8B0] uppercase font-bold">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Slot</th>
                      <th className="py-2.5 px-3">Service</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#333C42]/50">
                    {bookings
                      .filter((b) => b.residentId === selectedUserForHistory.id)
                      .map((b) => (
                        <tr key={b.id}>
                          <td className="py-2.5 px-3 text-white font-medium">{b.date}</td>
                          <td className="py-2.5 px-3 font-mono text-neutral-400">{b.timeSlot}</td>
                          <td className="py-2.5 px-3">
                            {b.serviceType === 'outside' ? 'Outside Wash' : 'Outside + Vacuum'}
                            {b.isLoyaltyRedemption && (
                              <span className="ml-1 text-[10px] text-[#B7E34A] font-bold">(Free Reward)</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-white text-right tabular-nums">
                            {formatZAR(b.price)}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="text-[10px] uppercase font-bold text-[#C6D2D9] px-2 py-0.5 rounded bg-[#191E21]">
                              {b.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="flex justify-between items-center border-t border-[#333C42] pt-3 text-xs">
              <div className="text-[#9BA8B0]">
                Loyalty: <strong className="text-white">{selectedUserForHistory.loyaltyStamps} of 10 stamps</strong>
              </div>
              <button
                onClick={() => setSelectedUserForHistory(null)}
                className="rounded-lg bg-[#B7E34A] px-4 py-1.5 font-bold uppercase text-[#191E21] hover:bg-[#a4cf3b]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Resident Modal */}
      {isAddUserOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleAddResident}
            className="w-full max-w-md rounded-2xl border border-[#333C42] bg-[#22292E] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#333C42] pb-3">
              <h3 className="font-display text-xl font-bold uppercase text-white">
                Add New Resident
              </h3>
              <button
                type="button"
                onClick={() => setIsAddUserOpen(false)}
                className="text-[#9BA8B0] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {addError && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/40 p-2.5 text-xs text-red-300">
                {addError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Johnathan Smith"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Unit Number</label>
                <input
                  type="text"
                  placeholder="e.g. Unit 54"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">WhatsApp Phone</label>
                <input
                  type="tel"
                  placeholder="082 123 4567"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#C6D2D9] mb-1">Email Address</label>
              <input
                type="email"
                placeholder="john@complex.co.za"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full rounded-lg border border-[#333C42] bg-[#191E21] px-3 py-2 text-xs text-white"
                required
              />
            </div>

            <div className="flex justify-end gap-2 text-xs pt-2">
              <button
                type="button"
                onClick={() => setIsAddUserOpen(false)}
                className="rounded-lg border border-[#333C42] px-4 py-2 text-[#9BA8B0] hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#B7E34A] px-4 py-2 font-bold uppercase text-[#191E21] hover:bg-[#a4cf3b]"
              >
                Add Resident
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
