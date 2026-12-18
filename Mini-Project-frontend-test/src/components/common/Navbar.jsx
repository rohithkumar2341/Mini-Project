import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useApiStatus } from '../../hooks/useApiStatus';
import { trackingService } from '../../services/trackingService';
import { formatLocalDate } from '../../config/apiConfig';
import {
  Download,
  LogOut,
  Sparkles,
  Menu,
  X,
  LayoutDashboard,
  Trophy,
  Dumbbell,
  Flame,
  BookOpen,
  PieChart,
  Utensils,
  Calendar,
  User,
  ShieldCheck,
  Zap,
  Home as HomeIcon,
} from 'lucide-react';

export const Navbar = () => {
  const { user, isAdmin, logout } = useContext(AuthContext);
  const { isInstallable, triggerInstall } = usePWAInstall();
  const { status: apiStatus } = useApiStatus();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [streakCount, setStreakCount] = useState(0);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user?.id) {
      setStreakCount(0);
      return;
    }
    let active = true;
    trackingService
      .getDashboardMetrics(formatLocalDate())
      .then((res) => {
        if (active) setStreakCount(Number(res?.streak) || 0);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const mobileLinks = [
    ['Dashboard', '/dashboard', LayoutDashboard],
    ...(isAdmin ? [['Admin Console', '/admin', ShieldCheck]] : []),
    ['Athletics & Sports', '/sports', Trophy],
    ['Gym Workouts', '/gym', Dumbbell],
    ['Home Workouts', '/home-workouts', HomeIcon],
    ['Daily Drills', '/simple-workout', Zap],
    ['Yoga Library', '/yoga', Flame],
    ['All Exercises', '/exercises', BookOpen],
    ['Training Plans', '/plans', PieChart],
    ['Activity Calendar', '/activity', Calendar],
    ['Nutrition', '/nutrition', Utensils],
    ['AI Guide Chatbot', '/ai-assistant', Sparkles],
    ['Profile & Body', '/profile', User],
  ];

  const isLanding = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1020]/90 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          to={user ? '/dashboard' : '/'}
          className="flex items-center gap-3 shrink-0 group"
          aria-label="KINETIQ Home"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 via-rose-500 to-amber-500 text-white grid place-items-center font-black text-lg shadow-lg shadow-orange-500/25 group-hover:scale-105 transition">
            K
          </span>
          <div className="leading-tight">
            <span className="text-lg font-black tracking-tight bg-gradient-to-r from-orange-400 via-rose-400 to-amber-300 bg-clip-text text-transparent">
              KINETIQ
            </span>
            <span className="hidden sm:block text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              CAMPUS ATHLETIC SYSTEM
            </span>
          </div>
        </Link>

        {!user && isLanding && (
          <nav
            aria-label="Landing sections"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-300"
          >
            <a href="#features" className="hover:text-orange-400 transition">Features</a>
            <a href="#categories" className="hover:text-orange-400 transition">Sports &amp; Disciplines</a>
            <a href="#live-tracking" className="hover:text-cyan-400 transition">3D Postures &amp; GPS</a>
            <a href="#chatbot-guide" className="hover:text-emerald-400 transition">Guide Bot</a>
          </nav>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              apiStatus === 'online'
                ? 'bg-emerald-500/10 border-emerald-400/25 text-emerald-300'
                : apiStatus === 'offline'
                  ? 'bg-rose-500/10 border-rose-400/25 text-rose-300'
                  : 'bg-white/5 border-white/10 text-slate-400'
            }`}
            title="Service connectivity status"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                apiStatus === 'online'
                  ? 'bg-emerald-400'
                  : apiStatus === 'offline'
                    ? 'bg-rose-400'
                    : 'bg-slate-400'
              }`}
            />
            {apiStatus === 'online' ? 'Connected' : apiStatus === 'offline' ? 'Offline' : 'Connecting'}
          </span>

          {isInstallable && (
            <button
              type="button"
              onClick={triggerInstall}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200 transition"
            >
              <Download size={14} /> Install App
            </button>
          )}

          {user ? (
            <>
              <span
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/15 border border-rose-400/30 text-xs font-bold text-amber-200"
                title="Current daily workout streak"
              >
                <Flame size={14} className="text-orange-400" fill="currentColor" />
                <span>{streakCount} Day Streak</span>
              </span>

              <Link
                to="/ai-assistant"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-400/30 bg-indigo-500/15 hover:bg-indigo-500/25 text-xs font-bold text-indigo-200 transition"
              >
                <Sparkles size={14} className="text-indigo-300" /> Guide Bot
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-amber-400/30 bg-amber-500/15 text-xs font-bold text-amber-200 hover:bg-amber-500/25 transition"
                >
                  <ShieldCheck size={14} /> Admin
                </Link>
              )}

              <Link
                to="/profile"
                className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 transition"
              >
                <span className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-500 to-rose-500 text-white text-xs font-bold grid place-items-center">
                  {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                </span>
                <span className="max-w-28 truncate text-xs font-semibold text-slate-100">
                  {user.name}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="hidden sm:grid w-9 h-9 place-items-center rounded-xl border border-white/15 bg-white/5 hover:bg-rose-500/20 hover:border-rose-400/40 text-slate-300 hover:text-rose-200 transition"
              >
                <LogOut size={16} />
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className="lg:hidden w-9 h-9 grid place-items-center rounded-xl border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
              >
                {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-200 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-xs font-bold text-white shadow-sm transition"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {user && mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-white/10 bg-[#0d1426] px-4 py-3 grid grid-cols-2 gap-2 max-h-[78vh] overflow-y-auto shadow-2xl"
        >
          {mobileLinks.map(([label, path, Icon]) => {
            const active = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition ${
                  active
                    ? 'bg-orange-500/15 border-orange-400/40 text-orange-300'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon size={15} />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-rose-400/30 bg-rose-500/15 text-xs font-bold text-rose-200"
          >
            <LogOut size={15} /> Sign Out
          </button>
        </nav>
      )}
    </header>
  );
};

export default Navbar;
