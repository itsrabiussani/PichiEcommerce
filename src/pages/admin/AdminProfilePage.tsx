import React, { useState } from 'react';
import {
  UserCheck,
  ShieldCheck,
  KeyRound,
  Mail,
  Lock,
  UserPlus,
  Trash2,
  Edit3,
  CheckCircle2,
  Phone,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import { PasswordStrengthIndicator } from '../../components/PasswordStrengthIndicator';
import { Button } from '../../components/ui/Button';

export const ADMIN_DESIGNATIONS = [
  'Chief Executive Admin & Store Owner',
  'Super Admin & System Security Manager',
  'Senior Product Catalog Editor',
  'Logistics & Regional Courier Manager',
  'Finance & Payment Verification Officer',
  'Customer Care & Support Lead',
] as const;

export interface AdminAccount {
  id: string;
  fullName: string;
  designation: string;
  email: string;
  password: string;
  phone: string;
  department: string;
  role: 'super_admin' | 'store_editor' | 'logistics_manager' | 'finance_officer';
  status: 'active' | 'suspended';
  avatarInitials: string;
  lastLogin: string;
}

const DEFAULT_ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    id: 'adm-owner',
    fullName: 'Mohammad Rabius Sani',
    designation: ADMIN_DESIGNATIONS[0],
    email: 'admin@pichipie.com',
    password: 'PichiPie@2026!Owner',
    phone: '+880 1711-000111',
    department: 'Executive Management',
    role: 'super_admin',
    status: 'active',
    avatarInitials: 'MR',
    lastLogin: 'Today, 04:15 PM',
  },
  {
    id: 'adm-2',
    fullName: 'Sultana Rahman',
    designation: ADMIN_DESIGNATIONS[2],
    email: 'sultana@pichipie.com',
    password: 'Editor@2026!Pass',
    phone: '+880 1812-223344',
    department: 'Merchandise & Catalog',
    role: 'store_editor',
    status: 'active',
    avatarInitials: 'SR',
    lastLogin: 'Yesterday, 11:30 AM',
  },
  {
    id: 'adm-3',
    fullName: 'Kamrul Hasan',
    designation: ADMIN_DESIGNATIONS[3],
    email: 'logistics@pichipie.com',
    password: 'Logistics@2026!BD',
    phone: '+880 1915-556677',
    department: 'Dhaka Hub Delivery',
    role: 'logistics_manager',
    status: 'active',
    avatarInitials: 'KH',
    lastLogin: '2 days ago',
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

  const [myProfile, setMyProfile] = useState<AdminAccount>(() => {
    try {
      const saved = localStorage.getItem('pichipie_active_admin_profile');
      return saved ? JSON.parse(saved) : DEFAULT_ADMIN_ACCOUNTS[0];
    } catch {
      return DEFAULT_ADMIN_ACCOUNTS[0];
    }
  });

  const [myForm, setMyForm] = useState({
    fullName: myProfile.fullName,
    designation: myProfile.designation,
    email: myProfile.email,
    phone: myProfile.phone,
    department: myProfile.department,
    newPassword: '',
  });
  const [showMyPassword, setShowMyPassword] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminAccount | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    designation: ADMIN_DESIGNATIONS[2] as string,
    email: '',
    password: '',
    phone: '+880 17',
    department: 'Merchandise & Catalog',
  });
  const [showModalPassword, setShowModalPassword] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isSuperOwner = myProfile.role === 'super_admin' || myProfile.id === 'adm-owner';

  const getRoleFromDesignation = (desig: string): AdminAccount['role'] => {
    if (desig.includes('Chief') || desig.includes('Super Admin')) return 'super_admin';
    if (desig.includes('Logistics')) return 'logistics_manager';
    if (desig.includes('Finance')) return 'finance_officer';
    return 'store_editor';
  };

  const handleSaveMyProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = myForm.fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const updatedProfile: AdminAccount = {
      ...myProfile,
      fullName: myForm.fullName,
      designation: myForm.designation,
      email: myForm.email,
      phone: myForm.phone,
      department: myForm.department,
      password: myForm.newPassword.trim() ? myForm.newPassword : myProfile.password,
      avatarInitials: initials || 'AD',
    };

    setMyProfile(updatedProfile);
    localStorage.setItem('pichipie_active_admin_profile', JSON.stringify(updatedProfile));

    const updatedList = admins.map((a) => (a.id === updatedProfile.id ? updatedProfile : a));
    setAdmins(updatedList);
    localStorage.setItem('pichipie_admin_accounts', JSON.stringify(updatedList));

    setMyForm({ ...myForm, newPassword: '' });
    setToastMsg('Your Personal Admin Profile & Credentials have been updated.');
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleOpenModal = (adminToEdit?: AdminAccount) => {
    if (adminToEdit) {
      setEditingAdmin(adminToEdit);
      setFormData({
        fullName: adminToEdit.fullName,
        designation: adminToEdit.designation,
        email: adminToEdit.email,
        password: adminToEdit.password,
        phone: adminToEdit.phone,
        department: adminToEdit.department,
      });
    } else {
      setEditingAdmin(null);
      setFormData({
        fullName: '',
        designation: ADMIN_DESIGNATIONS[2],
        email: '',
        password: '',
        phone: '+880 17',
        department: 'Merchandise & Catalog',
      });
    }
    setShowModalPassword(false);
    setIsModalOpen(true);
  };

  const handleSaveAdminForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.email.trim()) return;

    const initials = formData.fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const assignedRole = getRoleFromDesignation(formData.designation);

    if (editingAdmin) {
      const updated = admins.map((a) =>
        a.id === editingAdmin.id
          ? {
              ...a,
              ...formData,
              role: assignedRole,
              avatarInitials: initials || 'AD',
            }
          : a
      );
      setAdmins(updated);
      localStorage.setItem('pichipie_admin_accounts', JSON.stringify(updated));
      setToastMsg(`Updated account details for ${formData.fullName}.`);
    } else {
      const newAdmin: AdminAccount = {
        id: `adm-${Date.now()}`,
        ...formData,
        role: assignedRole,
        status: 'active',
        avatarInitials: initials || 'AD',
        lastLogin: 'Newly Created',
      };
      const updated = [newAdmin, ...admins];
      setAdmins(updated);
      localStorage.setItem('pichipie_admin_accounts', JSON.stringify(updated));
      setToastMsg(`Created Admin account for ${newAdmin.fullName} with locked credentials.`);
    }

    setIsModalOpen(false);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const handleDeleteAdmin = (id: string, name: string) => {
    if (confirm(`Are you sure you want to permanently revoke and remove ${name}'s admin access?`)) {
      const updated = admins.filter((a) => a.id !== id);
      setAdmins(updated);
      localStorage.setItem('pichipie_admin_accounts', JSON.stringify(updated));
      setToastMsg(`Revoked admin access for ${name}.`);
      setTimeout(() => setToastMsg(null), 3500);
    }
  };

  const inputClass =
    'w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B] transition-colors';

  return (
    <div className="space-y-8">
      {/* Feedback Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#1A1A1A] border border-[#B58938]/50 p-4 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-semibold text-[#FAF8F5]">
          <CheckCircle2 className="w-5 h-5 text-[#E5C17B] shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* MY PERSONAL PROFILE & CREDENTIALS MANAGEMENT */}
      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-[#E5DEC9] shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5DEC9] pb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#9E2A2B] flex items-center justify-center text-white font-display font-bold text-2xl shadow-sm shrink-0">
              {myProfile.avatarInitials}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-2xl font-semibold text-[#1A1A1A]">{myProfile.fullName}</h2>
                <span className="px-2.5 py-0.5 bg-[#EAF5EF] border border-[#BBDCC9] text-[#1E6F4E] rounded-full text-[10px] font-bold uppercase tracking-wider">
                  Active
                </span>
              </div>
              <p className="text-sm font-semibold text-[#9E2A2B] mt-0.5">{myProfile.designation}</p>
              <p className="text-[11px] text-[#767168] mt-0.5">
                {myProfile.department} &middot; Logged in: {myProfile.lastLogin}
              </p>
            </div>
          </div>

          <div className="px-4 py-2 bg-[#FAF8F5] rounded-xl border border-[#E5DEC9] flex items-center gap-2 text-xs text-[#4A4742]">
            <ShieldCheck className="w-4 h-4 text-[#1E6F4E]" />
            <span>
              Security Level: <strong className="text-[#1A1A1A]">Primary Super Admin</strong>
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveMyProfile} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Full Display Name *</label>
            <input
              type="text"
              value={myForm.fullName}
              onChange={(e) => setMyForm({ ...myForm, fullName: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Official Designation *</label>
            <select
              value={myForm.designation}
              onChange={(e) => setMyForm({ ...myForm, designation: e.target.value })}
              className={`${inputClass} cursor-pointer font-semibold`}
            >
              {ADMIN_DESIGNATIONS.map((des) => (
                <option key={des} value={des}>
                  {des}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Department / Division</label>
            <input
              type="text"
              value={myForm.department}
              onChange={(e) => setMyForm({ ...myForm, department: e.target.value })}
              className={inputClass}
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Login Email Address *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={myForm.email}
                onChange={(e) => setMyForm({ ...myForm, email: e.target.value })}
                className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Contact Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={myForm.phone}
                onChange={(e) => setMyForm({ ...myForm, phone: e.target.value })}
                className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl pl-10 pr-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Change Password (Optional)</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#767168] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showMyPassword ? 'text' : 'password'}
                placeholder="Enter new strong password..."
                value={myForm.newPassword}
                onChange={(e) => setMyForm({ ...myForm, newPassword: e.target.value })}
                className="w-full bg-[#FAF8F5] border border-[#E5DEC9] rounded-xl pl-10 pr-10 py-2.5 text-xs text-[#1A1A1A] placeholder-[#767168] focus:outline-none focus:border-[#9E2A2B]"
              />
              <button
                type="button"
                onClick={() => setShowMyPassword(!showMyPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767168] hover:text-[#1A1A1A] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showMyPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthIndicator password={myForm.newPassword} />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 pt-3 border-t border-[#E5DEC9] flex justify-end">
            <Button variant="primary" size="md" type="submit" icon={<UserCheck className="w-4 h-4" />}>
              Update Profile & Security Settings
            </Button>
          </div>
        </form>
      </div>

      {/* CENTRALIZED ADMIN & TEAM ACCOUNTS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-2xl border border-[#E5DEC9] shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#9E2A2B]" />
              <h3 className="font-display text-xl font-semibold text-[#1A1A1A]">
                Admin & Team Accounts ({admins.length})
              </h3>
            </div>
            <p className="text-xs text-[#767168] mt-0.5">
              Centralized control: Create sub-admins with locked emails & passwords so only Super Owner controls access
            </p>
          </div>

          {isSuperOwner ? (
            <Button
              variant="primary"
              size="md"
              onClick={() => handleOpenModal()}
              icon={<UserPlus className="w-4 h-4" />}
            >
              Create New Admin Account
            </Button>
          ) : (
            <span className="text-xs font-semibold text-[#9E2A2B] bg-[#FBF1F1] px-3 py-1.5 rounded-xl border border-[#E8C5C5] flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Read-Only Access (Owner Only)
            </span>
          )}
        </div>

        {/* Team Members Table */}
        <div className="bg-white rounded-2xl border border-[#E5DEC9] overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5DEC9] bg-[#F3EFE8] text-[#767168] font-bold uppercase tracking-wider">
                  <th className="p-4">Admin Identity</th>
                  <th className="p-4">Official Designation</th>
                  <th className="p-4">Login Credentials (Locked)</th>
                  <th className="p-4">Phone & Dept</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE4DA] text-[#1A1A1A]">
                {admins.map((adm) => (
                  <tr key={adm.id} className="hover:bg-[#FAF8F5] transition-colors">
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#F3EFE8] border border-[#E5DEC9] flex items-center justify-center font-bold text-[#9E2A2B] shrink-0">
                        {adm.avatarInitials}
                      </div>
                      <div>
                        <span className="font-semibold text-[#1A1A1A] text-sm block">{adm.fullName}</span>
                        <span className="text-[10px] text-[#767168]">Active: {adm.lastLogin}</span>
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold border ${
                          adm.role === 'super_admin'
                            ? 'bg-[#FBF1F1] text-[#9E2A2B] border-[#E8C5C5]'
                            : adm.role === 'store_editor'
                              ? 'bg-[#F3EFE8] text-[#4A4742] border-[#E5DEC9]'
                              : 'bg-[#FAF8F5] text-[#B58938] border-[#B58938]/30'
                        }`}
                      >
                        {adm.designation}
                      </span>
                    </td>

                    <td className="p-4 font-mono">
                      <span className="text-[#1A1A1A] block font-semibold">{adm.email}</span>
                      <span className="text-[10px] text-[#767168] flex items-center gap-1 mt-0.5">
                        <Lock className="w-3 h-3 text-[#B58938]" /> Password: ********
                      </span>
                    </td>

                    <td className="p-4">
                      <span className="text-[#4A4742] block font-medium tabular-nums">{adm.phone}</span>
                      <span className="text-[10px] text-[#767168]">{adm.department}</span>
                    </td>

                    <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                      {isSuperOwner && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenModal(adm)}
                            className="p-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] text-[#4A4742] hover:text-[#9E2A2B] rounded-lg border border-[#E5DEC9] transition-colors cursor-pointer"
                            title="Edit Admin Designation & Credentials"
                            aria-label={`Edit ${adm.fullName}`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          {adm.id !== 'adm-owner' && (
                            <button
                              type="button"
                              onClick={() => handleDeleteAdmin(adm.id, adm.fullName)}
                              className="p-1.5 bg-[#FAF8F5] hover:bg-[#FBF1F1] text-[#9E2A2B] rounded-lg border border-[#E5DEC9] transition-colors cursor-pointer"
                              title="Revoke & Remove Admin"
                              aria-label={`Revoke ${adm.fullName}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* CREATE / EDIT ADMIN ACCOUNT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-[#1A1A1A]/50">
          <div className="relative w-full max-w-lg bg-white border border-[#E5DEC9] rounded-2xl shadow-xl p-6 sm:p-8 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-[#E5DEC9] pb-4">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#1A1A1A]">
                  {editingAdmin ? `Edit Admin: ${editingAdmin.fullName}` : 'Create Sub-Admin Account'}
                </h3>
                <p className="text-xs text-[#767168] mt-0.5">
                  Configure designation, department, and locked login credentials
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-xl text-[#767168] hover:text-[#1A1A1A] hover:bg-[#F3EFE8] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Full Name *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Tariqul Islam"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+880 17..."
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Official Designation *</label>
                <select
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  className={`${inputClass} cursor-pointer font-semibold`}
                >
                  {ADMIN_DESIGNATIONS.map((des) => (
                    <option key={des} value={des}>
                      {des}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A4742] block mb-1.5">Department / Operational Unit</label>
                <input
                  type="text"
                  placeholder="e.g. Dhaka Warehouse Hub"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className={inputClass}
                />
              </div>

              {/* Credential Locking Block */}
              <div className="p-4 bg-[#FAF8F5] rounded-2xl border border-[#B58938]/30 space-y-3">
                <span className="text-xs font-bold text-[#9E2A2B] flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Login Credentials (Assigned &amp; Locked by Owner)
                </span>

                <div>
                  <label className="text-[11px] font-semibold text-[#4A4742] block mb-1">Admin Email Address *</label>
                  <input
                    required
                    type="email"
                    placeholder="e.g. subadmin@pichipie.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white border border-[#E5DEC9] rounded-xl px-3 py-2 text-xs text-[#1A1A1A] font-mono focus:outline-none focus:border-[#9E2A2B]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-[#4A4742] block mb-1">Assigned Password *</label>
                  <div className="relative">
                    <input
                      required={!editingAdmin}
                      type={showModalPassword ? 'text' : 'password'}
                      placeholder="Set strict password for this staff member..."
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-white border border-[#E5DEC9] rounded-xl pl-3 pr-10 py-2 text-xs text-[#1A1A1A] font-mono focus:outline-none focus:border-[#9E2A2B]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowModalPassword(!showModalPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767168] hover:text-[#1A1A1A] cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showModalPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <PasswordStrengthIndicator password={formData.password} />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5DEC9] flex justify-end gap-3">
                <Button variant="secondary" size="sm" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit">
                  {editingAdmin ? 'Save Changes' : 'Create & Grant Access'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
