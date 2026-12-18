import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';

export const Login = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'admin' ? 'admin' : 'user';
  const [loginMode, setLoginMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    setLoginMode(searchParams.get('mode') === 'admin' ? 'admin' : 'user');
  }, [searchParams]);

  const isAdminMode = loginMode === 'admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 8 || password.length > 128) {
      setErrorMsg('Password must contain 8–128 characters.');
      return;
    }

    setLoading(true);
    try {
      const response = await login({
        email: cleanEmail,
        password,
        loginAs: isAdminMode ? 'admin' : 'user',
      });
      const signedUser = response.user;
      if (signedUser?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(signedUser?.isOnboarded ? '/dashboard' : '/onboarding', { replace: true });
      }
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Invalid email or password. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-[#080c17] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-orange-500/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl" />

      <section
        aria-labelledby="login-title"
        className="relative w-full max-w-4xl bg-[#111829]/95 border border-white/10 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
      >
        {/* Left Informational Column */}
        <aside className="md:col-span-5 bg-gradient-to-br from-[#161f38] via-[#111829] to-[#1f1630] border-b md:border-b-0 md:border-r border-white/10 p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-orange-400 text-xs font-extrabold uppercase tracking-wider">
              <Activity size={16} /> KINETIQ Account Access
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight">
              Train consistently. Track every session.
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Sign in as a <strong className="text-white">User / Athlete</strong> to unlock 3D postures, sports drills, and logs, or switch to <strong className="text-amber-300">Administrator</strong> to open the Admin Console.
            </p>
          </div>

          <div className="bg-[#0a0f1d] border border-white/10 rounded-2xl p-4 space-y-2 text-xs text-slate-300">
            <p className="font-bold text-white">Fast post-login setup</p>
            <p>• First-time athletes enter quick body details (age, height, weight).</p>
            <p>• Administrators go directly to the Admin Console.</p>
          </div>
        </aside>

        {/* Right Form Column */}
        <div className="md:col-span-7 p-6 sm:p-9 space-y-6">
          <div>
            <span
              className={`text-[11px] font-extrabold uppercase tracking-widest ${
                isAdminMode ? 'text-amber-400' : 'text-orange-400'
              }`}
            >
              {isAdminMode ? 'Administrator Portal' : 'User Sign In'}
            </span>
            <h2 id="login-title" className="text-2xl font-black text-white mt-1">
              {isAdminMode ? 'Administrator Login' : 'Welcome back'}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {isAdminMode
                ? 'Only accounts registered with role "admin" can sign in here.'
                : 'Enter your registered email and password to continue.'}
            </p>
          </div>

          {/* Role Switcher Tabs */}
          <div
            role="tablist"
            aria-label="Login account role"
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#0a0f1d] border border-white/10 rounded-xl"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isAdminMode}
              onClick={() => {
                setLoginMode('user');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition ${
                !isAdminMode
                  ? 'bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <UserRound size={15} /> User Login
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isAdminMode}
              onClick={() => {
                setLoginMode('admin');
                setErrorMsg('');
              }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition ${
                isAdminMode
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ShieldCheck size={15} /> Admin Login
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
              <label htmlFor="login-email" className="block text-xs font-bold text-slate-300 mb-1.5">
                {isAdminMode ? 'Administrator Email' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminMode ? 'admin@example.com' : 'you@example.com'}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="login-password" className="text-xs font-bold text-slate-300">
                  Password
                </label>
                <span className="text-[11px] text-slate-500">8–128 characters</span>
              </div>
              <div className="relative">
                <LockKeyhole size={16} className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-2.5 bg-[#0a0f1d] border border-white/15 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-orange-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-2 p-1 text-slate-400 hover:text-white rounded-lg"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition disabled:opacity-60 ${
                isAdminMode
                  ? 'bg-amber-600 hover:bg-amber-500'
                  : 'bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 shadow-lg shadow-orange-500/20'
              }`}
            >
              {loading
                ? 'Signing in…'
                : isAdminMode
                  ? 'Sign In as Administrator'
                  : 'Sign In to KINETIQ'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              New to KINETIQ?{' '}
              <Link
                to={isAdminMode ? '/register?role=admin' : '/register'}
                className="font-bold text-orange-400 hover:underline"
              >
                Create an account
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

export default Login;
