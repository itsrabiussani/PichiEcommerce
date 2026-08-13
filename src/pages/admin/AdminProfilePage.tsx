import React, { useState } from 'react';
import { User, ShieldCheck, Mail, Phone, Lock, Edit3, Trash2, UserPlus, CheckCircle2, Sparkles, KeyRound, Briefcase, Award, X, Save, Crown, ChevronDown, LockKeyhole } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PasswordStrengthIndicator } from '../../components/PasswordStrengthIndicator';

export const ADMIN_DESIGNATIONS = [
  '👑 Chief Executive Admin & Store Owner',
  '🛡️ Super Admin & System Security Manager',
  '✏️ Senior Product Catalog Editor',
  '🚚 Logistics & Regional Courier Manager',
  '💰 Finance & Payment Verification Officer',
  '📞 Customer Care & Support Lead',
] as const;

export interface AdminAccount {
  id: string;
  name: string;
  designation: string;
  email: string;
  password?: string;
  phone: string;
  role: 'super_admin' | 'store_editor' | 'logistics_manager';
  status: 'active' | 'suspended';
  createdAt: string;
  credentialsLocked?: boolean;
}

const DEFAULT_ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    id: 'adm-owner',
    name: 'Sultana Rahman',
    designation: '👑 Chief Executive Admin & Store Owner',
    email: 'admin@pichipie.com',
    password: '●●●●●●●●●●',
    phone: '01712345678',
    role: 'super_admin',
    status: 'active',
    createdAt: '2026-08-01',
    credentialsLocked: false,
  },
  {
    id: 'adm-2',
    name: 'Tariqul Islam',
    designation: '✏️ Senior Product Catalog Editor',
    email: 'tariqul.editor@pichipie.com',
    password: '●●●●●●●●●●',
    phone: '01819876543',
    role: 'store_editor',
    status: 'active',
    createdAt: '2026-08-04',
    credentialsLocked: true,
  },
  {
    id: 'adm-3',
    name: 'Kamrul Hasan',
    designation: '🚚 Logistics & Regional Courier Manager',
    email: 'kamrul.logistics@pichipie.com',
    password: '●●●●●●●●●●',
    phone: '01911223344',
    role: 'logistics_manager',
    status: 'active',
    createdAt: '2026-08-06',
    credentialsLocked: true,
  },
];

export const AdminProfilePage: React.FC = () => {
  const [admins, setAdmins] = useState<AdminAccount[]>(() => {
    try {
      const saved = localStorage.getItem('pichipie_admin_accounts');
      return saved ? JSON.parse(saved) : DEFAULT_ADMIN_ACCOUNTS;
    } catch {
      return DEFAULT_ADMIN_ACCOUNTS;
    }
  });

  // Current Logged-In Admin Profile State
  const [myProfile, setMyProfile] = useState<AdminAccount>(() => {
    try {
      const savedActive = localStorage.getItem('pichipie_active_admin_profile');
      if (savedActive) return JSON.parse(savedActive);
    } catch {}
    return admins[0] || DEFAULT_ADMIN_ACCOUNTS[0];
  });

  const isSuperOwner = myProfile.role === 'super_admin' || myProfile.id === 'adm-owner';

  const [myPassword, setMyPassword] = useState('●●●●●●●●●●');
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');

  // Modal State for Add / Edit Admin
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminAccount | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    designation: string;
    email: string;
    password: string;
    phone: string;
    role: 'super_admin' | 'store_editor' | 'logistics_manager';
  }>({
    name: '',
    designation: ADMIN_DESIGNATIONS[2],
    email: '',
    password: '',
    phone: '017XXXXXXXX',
    role: 'store_editor',
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Helper to map designation to system role
  const getRoleFromDesignation = (desig: string): 'super_admin' | 'store_editor' | 'logistics_manager' => {
    if (desig.includes('Chief') || desig.includes('Super Admin')) return 'super_admin';
    if (desig.includes('Logistics') || desig.includes('Finance')) return 'logistics_manager';
    return 'store_editor';
  };

  // Save My Profile Changes
  const handleSaveMyProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedRole = getRoleFromDesignation(myProfile.designation);
    const updatedProfile = { ...myProfile, role: updatedRole };
    
    const updatedAdmins = admins.map((a) => (a.id === updatedProfile.id ? updatedProfile : a));
    setAdmins(updatedAdmins);
    setMyProfile(updatedProfile);
    
    localStorage.setItem('pichipie_admin_accounts', JSON.stringify(updatedAdmins));
    localStorage.setItem('pichipie_active_admin_profile', JSON.stringify(updatedProfile));
    
    setProfileSuccessMsg(`Profile info & designation (${updatedProfile.designation}) saved!`);
    setTimeout(() => setProfileSuccessMsg(''), 4000);
  };

  // Open Modal for Create or Edit
  const handleOpenModal = (adminToEdit?: AdminAccount) => {
    if (adminToEdit) {
      setEditingAdmin(adminToEdit);
      setFormData({
        name: adminToEdit.name,
        designation: adminToEdit.designation,
        email: adminToEdit.email,
        password: adminToEdit.password || '●●●●●●●●●●',
        phone: adminToEdit.phone,
        role: adminToEdit.role,
      });
    } else {
      setEditingAdmin(null);
      setFormData({
        name: '',
        designation: ADMIN_DESIGNATIONS[2],
        email: '',
        password: '',
        phone: '017XXXXXXXX',
        role: 'store_editor',
      });
    }
    setIsModalOpen(true);
  };

  // Save Add or Edit Admin Credentials
  const handleSaveAdminForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
      alert('Owner Requirement: You must provide a valid Gmail address and login password for sub-admins!');
      return;
    }

    const computedRole = getRoleFromDesignation(formData.designation);
    let updatedAdmins: AdminAccount[];

    if (editingAdmin) {
      updatedAdmins = admins.map((a) =>
        a.id === editingAdmin.id
          ? {
              ...a,
              ...formData,
              role: computedRole,
              credentialsLocked: true, // Enforce locked credentials for sub-admins
            }
          : a
      );
      setToastMsg(`Updated locked credentials & designation for ${formData.name}!`);
    } else {
      const newAdmin: AdminAccount = {
        id: `adm-${Date.now()}`,
        ...formData,
        role: computedRole,
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0],
        credentialsLocked: true, // Credentials assigned by Super Admin / Owner are locked from sub-admin edits
      };
      updatedAdmins = [newAdmin, ...admins];
      setToastMsg(`Created new Admin account for ${newAdmin.name} with assigned Gmail & Password!`);
    }

    setAdmins(updatedAdmins);
    localStorage.setItem('pichipie_admin_accounts', JSON.stringify(updatedAdmins));
    setIsModalOpen(false);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Delete Admin
  const handleDeleteAdmin = (id: string, name: string) => {
    if (confirm(`Are you sure you want to revoke admin access for ${name}?`)) {
      const updatedAdmins = admins.filter((a) => a.id !== id);
      setAdmins(updatedAdmins);
      localStorage.setItem('pichipie_admin_accounts', JSON.stringify(updatedAdmins));
      setToastMsg(`Revoked admin account for ${name}.`);
      setTimeout(() => setToastMsg(null), 3000);
    }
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

      {/* MY ADMIN PROFILE SECTION */}
      <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-6 animated-border-hover">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-xl shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center font-black text-base text-white">
                {myProfile.name.slice(0, 2).toUpperCase()}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black text-white">{myProfile.name}</h2>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black border border-emerald-500/40">
                  {myProfile.designation}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 font-mono">{myProfile.email} • {myProfile.phone}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-300 text-xs font-bold border border-purple-500/30">
              Role: {myProfile.role.toUpperCase()}
            </span>
          </div>
        </div>

        {profileSuccessMsg && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-xs font-bold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{profileSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleSaveMyProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="font-bold text-slate-300 block mb-1">Full Name</label>
            <input
              type="text"
              value={myProfile.name}
              onChange={(e) => setMyProfile({ ...myProfile, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-purple-500 font-bold"
            />
          </div>

          <div>
            <label className="font-bold text-slate-300 block mb-1">Select Official Designation</label>
            <select
              value={myProfile.designation}
              onChange={(e) => setMyProfile({ ...myProfile, designation: e.target.value })}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-purple-500 font-bold cursor-pointer"
            >
              {ADMIN_DESIGNATIONS.map((desig) => (
                <option key={desig} value={desig} className="bg-slate-900">
                  {desig}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-300 block">Assigned Gmail / Login Email</label>
              {!isSuperOwner && (
                <span className="text-[10px] text-rose-400 font-bold flex items-center gap-0.5">
                  <LockKeyhole className="w-3 h-3" /> Locked by Owner
                </span>
              )}
            </div>
            <input
              type="email"
              disabled={!isSuperOwner}
              value={myProfile.email}
              onChange={(e) => isSuperOwner && setMyProfile({ ...myProfile, email: e.target.value })}
              className={`w-full border rounded-xl px-3.5 py-2.5 font-bold ${
                isSuperOwner
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-purple-500'
                  : 'bg-slate-950/50 border-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-bold text-slate-300 block">Assigned Login Password</label>
              {!isSuperOwner && (
                <span className="text-[10px] text-rose-400 font-bold flex items-center gap-0.5">
                  <LockKeyhole className="w-3 h-3" /> Locked by Owner
                </span>
              )}
            </div>
            <input
              type="password"
              disabled={!isSuperOwner}
              value={myPassword}
              onChange={(e) => isSuperOwner && setMyPassword(e.target.value)}
              className={`w-full border rounded-xl px-3.5 py-2.5 font-bold ${
                isSuperOwner
                  ? 'bg-slate-950 border-slate-800 text-white focus:border-purple-500'
                  : 'bg-slate-950/50 border-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            />
          </div>

          <div className="sm:col-span-2 flex justify-end pt-2">
            <button
              type="submit"
              className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs rounded-xl shadow-lg transition-all cursor-pointer flex items-center gap-2"
            >
              <Save className="w-4 h-4" /> Save Profile Details
            </button>
          </div>
        </form>
      </div>

      {/* ALL ADMIN & TEAM MEMBER ACCOUNTS (MANAGED BY SUPER ADMIN / OWNER) */}
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 overflow-hidden shadow-xl space-y-4 p-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" />
              Store Admin & Team Management
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Owner assigns sub-admin Gmail & Password login credentials (locked from sub-admin changes)</p>
          </div>

          {isSuperOwner && (
            <button
              onClick={() => handleOpenModal()}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" /> Add Sub-Admin Account
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800">
              <tr>
                <th className="p-4">Admin Name</th>
                <th className="p-4">Assigned Designation</th>
                <th className="p-4">Assigned Gmail Credential</th>
                <th className="p-4">Login Security</th>
                <th className="p-4 text-right">Owner Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {admins.map((adm) => (
                <tr key={adm.id} className="hover:bg-slate-950/40 transition-colors">
                  <td className="p-4 font-bold text-white flex items-center gap-2">
                    <User className="w-4 h-4 text-purple-400" />
                    <span>{adm.name}</span>
                  </td>
                  <td className="p-4 font-extrabold text-amber-300">
                    {adm.designation}
                  </td>
                  <td className="p-4 font-mono text-slate-300">
                    {adm.email}
                  </td>
                  <td className="p-4">
                    {adm.id === 'adm-owner' ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black border border-amber-500/40">
                        👑 Store Owner
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 text-[10px] font-black border border-rose-500/30 flex items-center gap-1 w-fit">
                        <LockKeyhole className="w-3 h-3 text-rose-400" /> Locked by Owner
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {isSuperOwner && (
                      <button
                        onClick={() => handleOpenModal(adm)}
                        className="px-3 py-1 bg-slate-950 hover:bg-slate-800 text-cyan-400 rounded-lg border border-slate-800 text-xs font-bold transition-all cursor-pointer"
                      >
                        Edit Credentials
                      </button>
                    )}
                    {isSuperOwner && adm.id !== 'adm-owner' && (
                      <button
                        onClick={() => handleDeleteAdmin(adm.id, adm.name)}
                        className="px-3 py-1 bg-slate-950 hover:bg-rose-950 text-rose-400 rounded-lg border border-slate-800 text-xs font-bold transition-all cursor-pointer"
                      >
                        Revoke Access
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SUPER ADMIN / OWNER MODAL FOR ASSIGNING SUB-ADMIN GMAIL & PASSWORD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-purple-500/30 rounded-3xl shadow-2xl p-6 space-y-5">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Crown className="w-4 h-4 text-amber-400" />
                {editingAdmin ? `Edit Credentials for ${editingAdmin.name}` : 'Create Sub-Admin Account & Credentials'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminForm} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-300 block mb-1">Sub-Admin Full Name *</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Tariqul Islam"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-purple-500 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Assign Official Designation Position *</label>
                <select
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-purple-500 font-bold cursor-pointer"
                >
                  {ADMIN_DESIGNATIONS.map((d) => (
                    <option key={d} value={d} className="bg-slate-900">
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/30 space-y-1">
                <span className="font-black text-amber-300 text-[11px] flex items-center gap-1">
                  <LockKeyhole className="w-3.5 h-3.5 text-amber-400" /> Owner Required Credentials:
                </span>
                <p className="text-[10px] text-amber-200/80">
                  You must assign a valid Gmail address and login password. The sub-admin cannot modify these credentials themselves.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-300 block mb-1">Assigned Gmail Address *</label>
                  <input
                    required
                    type="email"
                    placeholder="editor@pichipie.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-300 block mb-1">Assigned Login Password *</label>
                  <input
                    required
                    type="text"
                    placeholder="Set secure password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-amber-300 font-black focus:outline-none focus:border-purple-500"
                  />
                  <PasswordStrengthIndicator password={formData.password} />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-300 block mb-1">Phone Number *</label>
                <input
                  type="text"
                  placeholder="01712345678"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-emerald-500 to-cyan-600 text-slate-950 font-black rounded-xl shadow-lg"
                >
                  Save Sub-Admin Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
