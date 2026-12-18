import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

export const Register = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'admin' ? 'admin' : 'user';
  const [accountRole, setAccountRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [adminSecret, setAdminSecret] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    setAccountRole(searchParams.get('role') === 'admin' ? 'admin' : 'user');
  }, [searchParams]);

  const isAdminReg = accountRole === 'admin';
  const passwordValid = password.length >= 8 && password.length <= 128;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg('');

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2 || cleanName.length > 60) {
      setErrorMsg('Name must contain 2–60 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!passwordValid) {
      setErrorMsg('Password must contain 8–128 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (isAdminReg && !adminSecret) {
      setErrorMsg('Administrator registration secret is required.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: cleanName,
        email: cleanEmail,
        password,
        role: accountRole,
      };
      if (isAdminReg) payload.adminSecret = adminSecret;

      const response = await register(payload);
      if (response.user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(response.user?.isOnboarded ? '/dashboard' : '/onboarding', { replace: true });
      }
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Could not create account. Please review your details.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#080c17] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-orange-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl" />

      <section
        aria-labelledby="register-title"
        className="relative w-full max-w-4xl bg-[#111829]/95 border border-white/10 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
      >
        <aside className="md:col-span-5 bg-gradient-to-br from-[#161f38] via-[#111829] to-[#1a1834] border-b md:border-b-0 md:border-r border-white/10 p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-orange-400 text-xs font-extrabold uppercase tracking-wider">
              <Activity size={16} /> Join KINETIQ
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              Build a profile tailored to your training.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Create your personal fitness account to unlock 3D posture guidance, calculate BMI &amp; daily calories, and track your athletic streaks.
            </p>
          </div>

          <div className="bg-[#0a0f1d] border border-white/10 rounded-2xl p-4 space-y-2 text-xs text-slate-300">
            <p className="font-bold text-white">Account Types</p>
            <p>• <strong className="text-white">User / Athlete</strong>: Quick age/height/weight setup, 3D postures &amp; tracking.</p>
            <p>• <strong className="text-amber-300">Administrator</strong>: Requires the server’s pre-set <code>ADMIN_REGISTRATION_SECRET</code>.</p>
          </div>
        </aside>

        <div className="md:col-span-7 p-6 sm:p-9 space-y-5">
          <div>
            <span
              className={`text-[11px] font-extrabold uppercase tracking-widest ${
                isAdminReg ? 'text-amber-400' : 'text-orange-400'
              }`}
            >
              {isAdminReg ? 'Administrator Registration' : 'New User Account'}
            </span>
            <h2 id="register-title" className="text-2xl font-black text-white mt-1">
              {isAdminReg ? 'Create Administrator Account' : 'Create your account'}
            </h2>
          </div>

          {/* Account Role Toggle */}
          <div
            role="tablist"
            aria-label="Registration account role"
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#0a0f1d] border border-white/10 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isAdminReg}
              onClick={() => {
                setAccountRole('user');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition ${
                !isAdminReg
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserRound size={15} /> New User
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isAdminReg}
              onClick={() => {
                setAccountRole('admin');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition ${
                isAdminReg
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck size={15} /> New Admin (Secret)
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2.5 bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium"
            >
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="reg-name" className="block text-xs font-bold text-slate-300 mb-1">
                Full Name
              </label>
              <div className="relative">
                <UserRound size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-bold text-slate-300 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-bold text-slate-300 mb-1">
                  Password (8–128 chars)
                </label>
                <div className="relative">
                  <LockKeyhole size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    id="reg-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create password"
                    className="w-full pl-10 pr-10 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2 p-1 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <p className={`mt-1 text-[11px] flex items-center gap-1 ${passwordValid ? 'text-emerald-400 font-semibold' : 'text-slate-500'}`}>
                  {passwordValid && <Check size={12} />} Minimum 8 characters
                </p>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-bold text-slate-300 mb-1">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="w-full px-3.5 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
                />
                {confirmPassword && password !== confirmPassword && (
                  <p className="mt-1 text-[11px] text-rose-400 font-medium">Passwords do not match.</p>
                )}
              </div>
            </div>

            {isAdminReg && (
              <div className="bg-amber-500/15 border border-amber-400/30 rounded-2xl p-4 space-y-2">
                <label htmlFor="reg-admin-secret" className="block text-xs font-bold text-amber-200">
                  Admin Registration Secret
                </label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-3 text-amber-400" />
                  <input
                    id="reg-admin-secret"
                    type={showSecret ? 'text' : 'password'}
                    required
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                    placeholder="Enter pre-set admin secret"
                    className="w-full pl-10 pr-10 py-2.5 bg-[#0a0f1d] border border-amber-400/40 rounded-xl text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? 'Hide admin secret' : 'Show admin secret'}
                    className="absolute right-2.5 top-2 p-1 text-amber-300 hover:text-amber-100"
                  >
                    {showSecret ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <p className="text-[11px] text-amber-200/80">
                  Verified server-side against <code>ADMIN_REGISTRATION_SECRET</code>.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition disabled:opacity-60 ${
                isAdminReg
                  ? 'bg-amber-600 hover:bg-amber-500'
                  : 'bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 shadow-lg shadow-orange-500/20'
              }`}
            >
              {loading
                ? 'Creating Account…'
                : isAdminReg
                  ? 'Register Administrator'
                  : 'Create KINETIQ Account'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Already have an account?{' '}
              <Link
                to={isAdminReg ? '/login?mode=admin' : '/login'}
                className="font-bold text-orange-400 hover:underline"
              >
                Sign in
              </Link>
            </span>
            <Link to="/" className="font-semibold text-slate-400 hover:text-white">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Register;
