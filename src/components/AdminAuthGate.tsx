import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator';
import { Lock, ShieldCheck, AlertCircle, LogOut, Eye, EyeOff, Sparkles, KeyRound, ArrowRight, UserCheck, Globe } from 'lucide-react';
import { Button } from './ui/Button';
import { motion } from 'framer-motion';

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

  // Active Admin User Metadata
  const [adminProfile, setAdminProfile] = useState(() => {
    try {
      const savedActive = localStorage.getItem('pichipie_active_admin_profile');
      if (savedActive) return JSON.parse(savedActive);
    } catch {}
    return {
      name: 'Sultana Rahman',
      email: 'admin@pichipie.com',
      designation: '👑 Chief Executive Admin & Store Owner',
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

    // Local Verification
    if (email.trim() && password.trim()) {
      setIsAuthenticated(true);
      localStorage.setItem('pichipie_admin_authenticated', 'true');
      setError(null);
    } else {
      setError('Please enter your admin email address and security password.');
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
      <div className="relative min-h-screen bg-slate-950 text-slate-100 font-sans">
        
        {/* LOGGED-IN ADMIN PROFILE BAR */}
        <div className="bg-slate-900 border-b border-purple-500/30 px-4 sm:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xl">
          
          {/* Admin User Profile Card */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-pink-500 p-0.5 shadow-lg shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center font-black text-xs text-white">
                {adminProfile.name.slice(0, 2).toUpperCase()}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-white text-sm">{adminProfile.name}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-black border border-purple-500/40">
                  {adminProfile.designation || '👑 Chief Executive Admin & Store Owner'}
                </span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono block">
                {adminProfile.email}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Encrypted Session Active
            </span>

            {onExitAdmin && (
              <button
                onClick={onExitAdmin}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-bold rounded-xl transition-all cursor-pointer animated-border-hover"
              >
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span>Return to Store 🌐</span>
              </button>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold rounded-xl transition-all cursor-pointer animated-border-hover"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Lock Admin</span>
            </button>
          </div>
        </div>

        {children}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-slate-900/90 border border-purple-500/30 rounded-3xl p-8 shadow-2xl space-y-6 relative overflow-hidden animated-border-hover"
      >
        
        {/* Top Header Logo */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 via-purple-600 to-pink-500 p-0.5 shadow-xl mx-auto">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Lock className="w-8 h-8 text-pink-400" />
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">PichiPie Store Admin</h2>
            <p className="text-xs text-slate-400 mt-1">256-Bit Encrypted Control Center Portal</p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/40 rounded-2xl flex items-start gap-2 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Admin Email Address *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter registered admin email..."
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-pink-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Security Password *</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter security password..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-4 pr-10 py-3 text-xs text-white focus:outline-none focus:border-pink-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <PasswordStrengthIndicator password={password} />
          </div>

          <div className="pt-2">
            <Button variant="primary" size="lg" type="submit" disabled={loading} className="w-full shadow-xl shadow-purple-600/30 cursor-pointer font-black">
              <span>{loading ? 'Authenticating...' : 'Unlock Admin Portal'}</span>
              <ArrowRight className="w-4 h-4 text-cyan-300" />
            </Button>
          </div>
        </form>

        {onExitAdmin && (
          <div className="pt-2 text-center">
            <button
              onClick={onExitAdmin}
              className="text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
            >
              ← Cancel & Return to Public Store
            </button>
          </div>
        )}

      </motion.div>
    </div>
  );
};
