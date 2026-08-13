import React, { useState, useEffect } from 'react';
import { Customer } from '../../types/database';
import { I18N } from '../../constants/i18n';
import { Users, ShieldCheck, Mail, Phone, MapPin, Search, Calendar, Award } from 'lucide-react';

interface MockCustomerWithStats extends Customer {
  total_orders: number;
  total_spent: number;
  isVerified?: boolean;
}

const DEFAULT_MOCK_CUSTOMERS: MockCustomerWithStats[] = [
  {
    id: 'cust-1',
    name: 'Farhan Ahmed',
    email: 'farhan.dhaka@example.com',
    phone: '01712345678',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    street_address: 'House 42, Road 10/A, Dhanmondi',
    postal_code: '1209',
    created_at: '2026-08-01',
    total_orders: 4,
    total_spent: 18500,
    isVerified: true,
  },
  {
    id: 'cust-2',
    name: 'Nusrat Jahan',
    email: 'nusrat.ctg@example.com',
    phone: '01819876543',
    division: 'Chittagong',
    district: 'Chittagong',
    upazila: 'Agrabad',
    street_address: 'Flat 4B, Agrabad C/A',
    postal_code: '4100',
    created_at: '2026-08-03',
    total_orders: 2,
    total_spent: 12400,
    isVerified: true,
  },
  {
    id: 'cust-3',
    name: 'Tariqul Islam',
    email: 'tariqul.dhaka@example.com',
    phone: '01911223344',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Gulshan',
    street_address: 'Road 11, Gulshan 1',
    postal_code: '1212',
    created_at: '2026-08-05',
    total_orders: 1,
    total_spent: 5200,
    isVerified: true,
  },
];

export const AdminCustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<MockCustomerWithStats[]>(() => {
    try {
      const savedUser = localStorage.getItem('pichipie_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        const activeCust: MockCustomerWithStats = {
          id: u.id || 'cust-active',
          name: u.name || 'Valued Customer',
          email: u.email || 'customer@pichipie.com',
          phone: u.phone || '01712345678',
          division: u.division || 'Dhaka',
          district: 'Dhaka',
          upazila: 'Dhanmondi',
          street_address: 'Address on file',
          postal_code: '1209',
          created_at: u.created_at || new Date().toISOString().split('T')[0],
          total_orders: 1,
          total_spent: 4850,
          isVerified: u.isPhoneVerified ?? true,
        };
        return [activeCust, ...DEFAULT_MOCK_CUSTOMERS];
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_MOCK_CUSTOMERS;
  });

  const [search, setSearch] = useState('');

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-slate-900/80 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-pink-400" />
            <h2 className="text-xl font-black text-white">Registered Customer Database ({customers.length})</h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Verified BD mobile phone numbers, division addresses & lifetime spend stats</p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, phone or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-full pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-pink-500"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-slate-900/80 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950 text-slate-400 font-bold uppercase tracking-wider">
                <th className="p-4">Customer Name & Status</th>
                <th className="p-4">Contact Phone & Email</th>
                <th className="p-4">Primary Division</th>
                <th className="p-4">Orders Count</th>
                <th className="p-4">Lifetime Spend (BDT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{cust.name}</span>
                      {cust.isVerified && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-black text-[9px] border border-emerald-500/40 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-400" /> Verified BD Mobile
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500">Joined {cust.created_at}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-mono font-bold text-cyan-300 block">{cust.phone}</span>
                    <span className="text-[11px] text-slate-400">{cust.email}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-bold text-slate-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-pink-400" />
                      <span>{cust.division} Division</span>
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-white px-2.5 py-1 rounded-xl bg-slate-950 border border-slate-800">
                      {cust.total_orders} Orders
                    </span>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-white text-sm text-gradient-neon">
                      {I18N.formatBDT(cust.total_spent)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
