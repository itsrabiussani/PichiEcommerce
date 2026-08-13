import React, { useState } from 'react';
import { ShieldCheck, UserPlus, KeyRound, Mail, Lock, Trash2, Edit3, CheckCircle2, AlertCircle, Sparkles, User, UserX } from 'lucide-react';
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

  // Admin Change Credentials Form State
  const [currentEmail, setCurrentEmail] = useState('admin@pichipie.com');
  const [newPassword, setNewPassword] = useState('');
  const [credSuccessMsg, setCredSuccessMsg] = useState('');

  // Add Member Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'super_admin' | 'store_editor' | 'logistics_manager'>('store_editor');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleUpdateMyCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    setCredSuccessMsg('Admin credentials updated successfully! New password saved.');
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
    setToastMsg(`Added ${newMember.name} as ${newRole.replace('_', ' ').toUpperCase()}!`);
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
      
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-emerald-950 via-slate-900 to-cyan-950 border border-emerald-500/50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 text-xs font-bold text-emerald-300 animate-bounce">
          <Sparkles className="w-5 h-5 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* CHANGE MY CREDENTIALS & SECURITY CARD */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-6 animated-border-hover">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <KeyRound className="w-6 h-6 text-pink-400" />
          <div>
            <h2 className="text-xl font-black text-white">Change Admin Credentials</h2>
            <p className="text-xs text-slate-400">Update your primary admin login email and security password</p>
          </div>
        </div>

        {credSuccessMsg && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/40 rounded-2xl flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{credSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleUpdateMyCredentials} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Admin Account Email *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={currentEmail}
                onChange={(e) => setCurrentEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">New Password *</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                placeholder="Enter new strong password..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <div className="sm:col-span-2 pt-2 flex justify-end">
            <Button variant="primary" size="md" type="submit" className="shadow-lg cursor-pointer">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Update Password & Save</span>
            </Button>
          </div>
        </form>
      </div>

      {/* TEAM ACCESS & ROLES CONTROL TABLE */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-slate-900/90 rounded-3xl border border-slate-800 shadow-xl animated-border-hover">
          <div>
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-pink-400" />
              <h2 className="text-xl font-black text-white">Admin Team Members & Roles ({teamUsers.length})</h2>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Assign Super Admin, Store Editor, or Logistics Manager permissions</p>
          </div>

          <Button
            variant="neon"
            size="md"
            onClick={() => setIsAddModalOpen(true)}
            className="shadow-xl cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-slate-950" />
            <span>Add Team Member</span>
          </Button>
        </div>

        {/* Members Table */}
        <div className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="p-4">Member Name</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Role & Permissions</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {teamUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <span className="font-bold text-white text-sm block">{u.name}</span>
                      <span className="text-[10px] text-slate-500">Added {u.createdAt}</span>
                    </td>

                    <td className="p-4">
                      <span className="font-mono text-cyan-300 font-bold">{u.email}</span>
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        u.role === 'super_admin'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : u.role === 'store_editor'
                          ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      }`}>
                        {u.role === 'super_admin' ? '🛡️ Super Admin' : u.role === 'store_editor' ? '✏️ Store Editor' : '🚚 Logistics Manager'}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                        ● Active
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      {u.role !== 'super_admin' ? (
                        <button
                          onClick={() => handleRevokeMember(u.id)}
                          className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1 animated-border-hover"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Revoke Access</span>
                        </button>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-500 uppercase">Primary Owner</span>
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
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6">
            
            <div className="space-y-1">
              <h3 className="text-xl font-black text-white">Add New Team Member</h3>
              <p className="text-xs text-slate-400">Grant admin or editor access to manage store products and orders</p>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Member Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sultana Rahman"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Member Email Address *</label>
                <input
                  type="email"
                  placeholder="e.g. editor@pichipie.com"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Access Role & Permissions *</label>
                <select
                  value={newRole}
                  onChange={(e: any) => setNewRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-pink-500 cursor-pointer font-bold"
                >
                  <option value="store_editor">✏️ Store Editor (Manage Products & Catalog)</option>
                  <option value="logistics_manager">🚚 Logistics Manager (Manage Orders & Shipping)</option>
                  <option value="super_admin">🛡️ Super Admin (Full Control)</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setIsAddModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  Save & Grant Access
                </Button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
