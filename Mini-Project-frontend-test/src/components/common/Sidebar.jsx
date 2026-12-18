import React, { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import {
  Bot,
  Calendar,
  Dumbbell,
  Flame,
  Home,
  LayoutDashboard,
  PieChart,
  ShieldCheck,
  Trophy,
  User,
  Utensils,
  Zap,
} from 'lucide-react';

export const Sidebar = () => {
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const isAdmin = user?.role === 'admin';

  const primaryLinks = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', dot: 'text-orange-400' },
    ...(isAdmin ? [{ name: 'Admin', icon: ShieldCheck, path: '/admin', dot: 'text-amber-400' }] : []),
    { name: 'Athletics & Sports', icon: Trophy, path: '/sports', dot: 'text-rose-400' },
    { name: 'Gym', icon: Dumbbell, path: '/gym', dot: 'text-emerald-400' },
    { name: 'Home', icon: Home, path: '/home-workouts', dot: 'text-indigo-400' },
    { name: 'Yoga', icon: Flame, path: '/yoga', dot: 'text-amber-400' },
    { name: 'Daily Drills', icon: Zap, path: '/simple-workout', dot: 'text-cyan-400' },
  ];

  const utilityLinks = [
    { name: 'Plans', icon: PieChart, path: '/plans', dot: 'text-violet-400' },
    { name: 'Calendar', icon: Calendar, path: '/activity', dot: 'text-sky-400' },
    { name: 'Nutrition', icon: Utensils, path: '/nutrition', dot: 'text-lime-400' },
    { name: 'Coach Bot', icon: Bot, path: '/ai-assistant', dot: 'text-indigo-400' },
    { name: 'Profile', icon: User, path: '/profile', dot: 'text-orange-400' },
  ];

  const renderNavLink = (item) => {
    const Icon = item.icon;
    const active =
      location.pathname === item.path ||
      (item.path === '/sports' && (location.pathname.startsWith('/sports/') || location.pathname === '/athletics'));

    return (
      <Link
        key={item.path}
        to={item.path}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all ${
          active
            ? 'bg-gradient-to-r from-orange-500/20 via-rose-500/10 to-transparent text-white border border-orange-400/35 shadow-sm'
            : 'text-slate-400 hover:text-white hover:bg-white/[0.05] border border-transparent'
        }`}
      >
        <span
          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition ${
            active
              ? 'bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow'
              : `bg-white/[0.04] ${item.dot}`
          }`}
        >
          <Icon size={15} />
        </span>
        <span className="truncate">{item.name}</span>
      </Link>
    );
  };

  return (
    <aside className="hidden lg:flex w-52 shrink-0 flex-col bg-[#080d1a]/95 border-r border-white/10 min-h-[calc(100vh-4rem)] px-3 py-4">
      <nav aria-label="Sidebar Navigation" className="flex flex-col gap-1">
        {primaryLinks.map(renderNavLink)}
        <div className="my-2.5 border-t border-white/10" />
        {utilityLinks.map(renderNavLink)}
      </nav>
    </aside>
  );
};
