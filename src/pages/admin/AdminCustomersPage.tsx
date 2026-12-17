import React, { useState } from 'react';
import { Customer } from '../../types/database';
import { I18N } from '../../constants/i18n';
import { Users, ShieldCheck, MapPin, Search } from 'lucide-react';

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
  const [customers] = useState<MockCustomerWithStats[]>(() => {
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-[#1A1A1A]/10">
        <div>
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#9E2A2B]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-[#1A1A1A] tabular-nums">
              Customer Directory ({customers.length})
            </h2>
          </div>
          <p className="text-xs text-[#767168] mt-0.5">
            Verified Bangladesh mobile numbers, divisions, and lifetime spend
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search name, phone, email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-10 pr-4 py-2 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#1A1A1A]/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-[#1A1A1A]/10 bg-[#FAF8F5] text-[#767168] font-semibold">
                <th className="p-4">Customer</th>
                <th className="p-4">Phone &amp; Email</th>
                <th className="p-4">Division</th>
                <th className="p-4">Orders</th>
                <th className="p-4">Lifetime Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1A]/8">
              {filtered.map((cust) => (
                <tr key={cust.id} className="hover:bg-[#FAF8F5] transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#1A1A1A]">{cust.name}</span>
                      {cust.isVerified && (
                        <span className="px-2 py-0.5 rounded-full bg-[#EDF7F2] text-[#1F6F50] font-medium text-[10px] border border-[#1F6F50]/20 inline-flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                          <span>Verified</span>
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-[#767168]">Joined {cust.created_at}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-mono font-medium text-[#1A1A1A] block">
                      {cust.phone}
                    </span>
                    <span className="text-[11px] text-[#767168]">{cust.email}</span>
                  </td>

                  <td className="p-4">
                    <span className="font-medium text-[#4A4742] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
                      <span>{cust.division}</span>
                    </span>
                  </td>

                  <td className="p-4 tabular-nums">
                    <span className="font-medium text-[#1A1A1A] px-2.5 py-1 rounded-lg bg-[#F3EFE8] border border-[#1A1A1A]/10">
                      {cust.total_orders} orders
                    </span>
                  </td>

                  <td className="p-4 tabular-nums">
                    <span className="font-semibold text-[#1A1A1A]">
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
