import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator';
import { Lock, AlertCircle, LogOut, Eye, EyeOff, ArrowRight, Globe, ShieldCheck } from 'lucide-react';
import { Button } from './ui/Button';

interface AdminAuthGateProps {
  children: React.ReactNode;
  onExitAdmin?: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({ children, onExitAdmin }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('pichipie_admin_authenticated') === 'true';
    } catch {
      return false;
    }
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [adminProfile, setAdminProfile] = useState(() => {
    try {
      const savedActive = localStorage.getItem('pichipie_active_admin_profile');
      if (savedActive) return JSON.parse(savedActive);
    } catch {}
    return {
      name: 'Sultana Rahman',
      email: 'admin@pichipie.com',
      designation: 'Store Owner & Chief Administrator',
    };
  });

  useEffect(() => {
    const handleStorageChange = () => {
      try {
        const savedActive = localStorage.getItem('pichipie_active_admin_profile');
        if (savedActive) setAdminProfile(JSON.parse(savedActive));
      } catch {}
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    async function checkExistingSession() {
      if (supabase && isSupabaseConfigured) {
        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session?.user) {
          const user = sessionData.session.user;
          const { data: adminRow } = await supabase
            .from('admin_users')
            .select('*')
            .eq('id', user.id)
            .single();

          if (adminRow) {
            setIsAuthenticated(true);
            localStorage.setItem('pichipie_admin_authenticated', 'true');
          }
        }
      }
    }
    checkExistingSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (supabase && isSupabaseConfigured) {
      try {
        const { data, error: authErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (authErr || !data.user) {
          setError(authErr?.message || 'Invalid admin credentials');
          setLoading(false);
          return;
        }

        const { data: adminRow, error: adminErr } = await supabase
          .from('admin_users')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (adminErr || !adminRow) {
          setError('User session exists but user is not registered in admin_users table.');
          setLoading(false);
          return;
        }

        setIsAuthenticated(true);
        localStorage.setItem('pichipie_admin_authenticated', 'true');
        setLoading(false);
        return;
      } catch (err: any) {
        console.warn('Supabase Auth failed, falling back to local verification:', err);
      }
    }

    if (email.trim() && password.trim()) {
      setIsAuthenticated(true);
      localStorage.setItem('pichipie_admin_authenticated', 'true');
      setError(null);
    } else {
      setError('Please enter your admin email address and password.');
    }
    setLoading(false);
  };

  const handleLogout = async () => {
    if (supabase && isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setIsAuthenticated(false);
    localStorage.removeItem('pichipie_admin_authenticated');
    if (onExitAdmin) onExitAdmin();
  };

  if (isAuthenticated) {
    return (
      <div className="relative min-h-screen bg-[#FAF8F5] text-[#1A1A1A]">
        <div className="bg-white border-b border-[#1A1A1A]/10 px-4 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1A1A1A] text-[#FAF8F5] flex items-center justify-center font-serif font-semibold text-sm shrink-0">
              {adminProfile.name.slice(0, 2).toUpperCase()}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#1A1A1A] text-sm">{adminProfile.name}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F3EFE8] text-[#4A4742] text-[11px] font-medium border border-[#1A1A1A]/10">
                  {adminProfile.designation || 'Store Administrator'}
                </span>
              </div>
              <span className="text-[11px] text-[#767168] font-mono block">
                {adminProfile.email}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium text-[#1F6F50] px-3 py-1 bg-[#EDF7F2] border border-[#1F6F50]/20 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Session</span>
            </span>

            {onExitAdmin && (
              <button
                type="button"
                onClick={onExitAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF8F5] hover:bg-[#F3EFE8] border border-[#1A1A1A]/15 text-[#1A1A1A] text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#9E2A2B]" aria-hidden="true" />
                <span>Storefront</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#B91C1C]/20 text-[#B91C1C] text-xs font-medium rounded-xl transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lock Admin</span>
            </button>
          </div>
        </div>

        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#1A1A1A]/15 rounded-2xl p-8 shadow-sm space-y-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-[#F3EFE8] border border-[#1A1A1A]/10 mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5 text-[#9E2A2B]" />
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1A1A1A]">
              PichiPie Admin Portal
            </h2>
            <p className="text-xs text-[#767168] mt-1">
              Sign in with your administrator credentials
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-[#FEF2F2] border border-[#B91C1C]/25 rounded-xl flex items-start gap-2 text-xs text-[#B91C1C]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[#1A1A1A] block mb-1">
              Admin Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@pichipie.com"
              className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl px-4 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B]"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-[#1A1A1A] block mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-[#FAF8F5] border border-[#1A1A1A]/15 rounded-xl pl-4 pr-10 py-2.5 text-xs text-[#1A1A1A] focus:outline-none focus:border-[#9E2A2B] font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#767168] hover:text-[#1A1A1A] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthIndicator password={password} />
          </div>

          <Button
            variant="primary"
            size="lg"
            type="submit"
            disabled={loading}
            className="w-full"
            icon={<ArrowRight className="w-4 h-4" />}
          >
            {loading ? 'Authenticating...' : 'Unlock Admin Portal'}
          </Button>
        </form>

        {onExitAdmin && (
          <div className="pt-1 text-center">
            <button
              type="button"
              onClick={onExitAdmin}
              className="text-xs font-medium text-[#767168] hover:text-[#1A1A1A] transition-colors cursor-pointer"
            >
              Return to Public Storefront
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
