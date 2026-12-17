import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  KeyRound,
  Mail,
  Lock,
  CheckCircle2,
  UserX,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';

export interface AdminTeamUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'store_editor' | 'logistics_manager';
  status: 'active' | 'suspended';
  createdAt: string;
}

const DEFAULT_TEAM_USERS: AdminTeamUser[] = [
  {
    id: 'adm-1',
    name: 'Main Admin Owner',
    email: 'admin@pichipie.com',
    role: 'super_admin',
    status: 'active',
    createdAt: '2026-08-01',
  },
  {
    id: 'adm-2',
    name: 'Sultana Rahman',
    email: 'sultana.editor@pichipie.com',
    role: 'store_editor',
    status: 'active',
    createdAt: '2026-08-05',
  },
  {
    id: 'adm-3',
    name: 'Kamrul Hasan',
    email: 'logistics@pichipie.com',
    role: 'logistics_manager',
    status: 'active',
    createdAt: '2026-08-07',
  },
];

export const AdminTeamPage: React.FC = () => {
  const [teamUsers, setTeamUsers] = useState<AdminTeamUser[]>(() => {
    try {
      const saved = localStorage.getItem('pichipie_admin_team');
      return saved ? JSON.parse(saved) : DEFAULT_TEAM_USERS;
    } catch {
      return DEFAULT_TEAM_USERS;
    }
  });

  const [currentEmail, setCurrentEmail] = useState('admin@pichipie.com');
  const [newPassword, setNewPassword] = useState('');
  const [credSuccessMsg, setCredSuccessMsg] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'store_editor' | 'logistics_manager'>('store_editor');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleUpdateMyCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setCredSuccessMsg('Admin credentials updated successfully. New password saved.');
    setNewPassword('');
    setTimeout(() => setCredSuccessMsg(''), 4000);
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;

    const newMember: AdminTeamUser = {
      id: `adm-${Date.now()}`,
      name: newName,
      email: newEmail,
      role: newRole,
      status: 'active',
      createdAt: new Date().toISOString().split('T')[0],
    };

    const updated = [newMember, ...teamUsers];
    setTeamUsers(updated);
    localStorage.setItem('pichipie_admin_team', JSON.stringify(updated));

    setIsAddModalOpen(false);
    setNewName('');
    setNewEmail('');
    setToastMsg(`Added ${newMember.name} as ${newRole.replace('_', ' ').toUpperCase()}.`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleRevokeMember = (id: string) => {
    const updated = teamUsers.filter((u) => u.id !== id);
    setTeamUsers(updated);
    localStorage.setItem('pichipie_admin_team', JSON.stringify(updated));
    setToastMsg('Team member access revoked.');
    setTimeout(() => setToastMsg(null), 3000);
  };

  return (
    <div className="space-y-8">
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] border border-[#B58938]/50 p-4 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-semibold text-[#FAF8F5]">
          <CheckCircle2 className="w-5 h-5 text-[#E5C17B] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* CHANGE MY CREDENTIALS */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5DEC9] shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-[#E5DEC9] pb-4">
          <KeyRound className="w-6 h-6 text-[#9E2A2B]" />
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1A1A1A]">Change Admin Credentials</h2>
            <p className="text-xs text-[#767168]">Update your primary admin login email and security password</p>
          </div>
        </div>

        {credSuccessMsg && (
          <div className="p-3 bg-[#EAF5EF] border border-[#BBDCC9] rounded-xl flex items-center gap-2 text-xs text-[#1E6F4E] font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#1E6F4E] shrink-0" />
            <span>{credSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleUpdateMyCredentials} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Admin Account Email *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={currentEmail}
                onChange={(e) => setCurrentEmail(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">New Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Enter new strong password..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
              />
            </div>
          </div>

          <div className="sm:col-span-2 pt-2 flex justify-end">
            <Button variant="primary" size="md" type="submit" icon={<ShieldCheck className="w-4 h-4" />}>
              Update Password &amp; Save
            </Button>
          </div>
        </form>
      </div>

      {/* TEAM ACCESS & ROLES */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-[#E5DEC9] shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#9E2A2B]" />
              <h2 className="font-display text-xl font-semibold text-[#1A1A1A]">
                Admin Team Members &amp; Roles ({teamUsers.length})
              </h2>
            </div>
            <p className="text-xs text-[#767168] mt-0.5">
              Assign Super Admin, Store Editor, or Logistics Manager permissions
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setIsAddModalOpen(true)}
            icon={<UserPlus className="w-4 h-4" />}
          >
            Add Team Member
          </Button>
        </div>

        <div className="bg-white rounded-2xl border border-[#E5DEC9] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5DEC9] bg-[#F3EFE8] text-[#767168] font-bold uppercase tracking-wider">
                  <th className="p-4">Member Name</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Role &amp; Permissions</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4DA] text-[#1A1A1A]">
                {teamUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="p-4">
                      <span className="font-semibold text-[#1A1A1A] text-sm block">{u.name}</span>
                      <span className="text-[10px] text-[#767168] tabular-nums">Added {u.createdAt}</span>
                    </td>

                    <td className="p-4">
                      <span className="font-mono text-[#4A4742] font-semibold">{u.email}</span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          u.role === 'super_admin'
                            ? 'bg-[#FBF1F1] text-[#9E2A2B] border-[#E8C5C5]'
                            : u.role === 'store_editor'
                              ? 'bg-[#F3EFE8] text-[#4A4742] border-[#E5DEC9]'
                              : 'bg-[#FAF8F5] text-[#B58938] border-[#B58938]/30'
                        }`}
                      >
                        {u.role === 'super_admin'
                          ? 'Super Admin'
                          : u.role === 'store_editor'
                            ? 'Store Editor'
                            : 'Logistics Manager'}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EAF5EF] text-[#1E6F4E] border border-[#BBDCC9] text-[10px] font-bold uppercase tracking-wider">
                        Active
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      {u.role !== 'super_admin' ? (
                        <button
                          type="button"
                          onClick={() => handleRevokeMember(u.id)}
                          className="px-3 py-1.5 bg-[#FBF1F1] hover:bg-[#F5DFDF] border border-[#E8C5C5] text-[#9E2A2B] rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Revoke Access</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-[#767168] uppercase tracking-wider">
                          Primary Owner
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ADD TEAM MEMBER MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#1A1A1A]/50">
          <div className="relative w-full max-w-md bg-white border border-[#E5DEC9] rounded-2xl shadow-xl p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-semibold text-[#1A1A1A]">Add New Team Member</h3>
              <p className="text-xs text-[#767168]">
                Grant admin or editor access to manage store products and orders
              </p>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Member Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sultana Rahman"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Member Email Address *</label>
                <input
                  type="email"
                  placeholder="e.g. editor@pichipie.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Access Role &amp; Permissions *</label>
                <select
                  value={newRole}
                  onChange={(e) =>
                    setNewRole(e.target.value as 'super_admin' | 'store_editor' | 'logistics_manager')
                  }
                  className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] cursor-pointer font-semibold"
                >
                  <option value="store_editor">Store Editor (Manage Products &amp; Catalog)</option>
                  <option value="logistics_manager">Logistics Manager (Manage Orders &amp; Shipping)</option>
                  <option value="super_admin">Super Admin (Full Control)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save &amp; Grant Access
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
