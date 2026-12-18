import React, { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { workoutsService, SUPPORTED_BACKEND_SPORTS } from '../services/workoutsService';
import { simpleWorkoutService } from '../services/simpleWorkoutService';
import { useApiStatus } from '../hooks/useApiStatus';
import { DISCIPLINE_MEDIA, getSportMedia } from '../utils/mediaCatalog';
import {
  ArrowRight,
  Activity,
  Dumbbell,
  Trophy,
  Flame,
  Zap,
  Timer,
  Bot,
  HeartPulse,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Apple,
  UserPlus,
  LogIn,
  Sparkles,
} from 'lucide-react';

export const Home = () => {
  const { user, isAdmin } = useContext(AuthContext);
  const { status: apiStatus } = useApiStatus();
  const [nutritionCount, setNutritionCount] = useState(null);
  const [drillCount, setDrillCount] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      workoutsService.getNutrition(),
      simpleWorkoutService.getLibrary(),
    ]).then(([nutRes, drillRes]) => {
      if (!active) return;
      if (nutRes.status === 'fulfilled') setNutritionCount(nutRes.value.length);
      if (drillRes.status === 'fulfilled') {
        setDrillCount(drillRes.value?.exercises?.length ?? null);
      }
    });
    return () => { active = false; };
  }, []);

  const categories = [
    {
      icon: Dumbbell,
      title: 'Gym & Strength Workouts',
      desc: 'Goal-based beginner to advanced programs across hypertrophy, weight gain, weight loss, strength, and general fitness.',
      tone: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
      image: DISCIPLINE_MEDIA.gym.image,
    },
    {
      icon: Trophy,
      title: 'Sports Training & Drills',
      desc: 'Role-specific drills and weekly schedules for Cricket, Badminton, Tennis, Cycling, Swimming, Long Jump, and Shot Put.',
      tone: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
      image: DISCIPLINE_MEDIA.sports.image,
    },
    {
      icon: Zap,
      title: 'Daily Home & Core Circuits',
      desc: 'Interactive CORE, LEGS, UPPER & MOBILITY sessions with set-by-set rep/load logging, rest timers, and streak tracking.',
      tone: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
      image: DISCIPLINE_MEDIA.home.image,
    },
    {
      icon: Flame,
      title: '85-Asana Yoga Library',
      desc: 'Beginner, intermediate, and advanced yoga poses with alignment instructions, breathing notes, and 3D posture models.',
      tone: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
      image: DISCIPLINE_MEDIA.yoga.image,
    },
    {
      icon: MapPin,
      title: 'Live Activity & GPS Tracking',
      desc: 'Permission-based outdoor GPS distance, route path plotting, stopwatch tracking, and daily step goal monitoring.',
      tone: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
      image: '/images/cycling.jpg',
    },
    {
      icon: HeartPulse,
      title: 'Body Metrics & Nutrition',
      desc: 'Save age, height, weight, gender, and activity level for instant BMI, BMR, and daily calorie targets.',
      tone: 'bg-violet-500/15 text-violet-300 border-violet-400/30',
      image: '/images/swimming.jpg',
    },
  ];

  return (
    <div className="min-h-screen bg-[#080c17] text-slate-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-500/15 border border-orange-400/30 text-orange-300 text-xs font-bold">
              <Sparkles size={13} />
              KINETIQ · Colorful Campus Athletic &amp; 3D Posture System
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.06]">
              Train smarter with{' '}
              <span className="bg-gradient-to-r from-orange-400 via-rose-400 to-amber-300 bg-clip-text text-transparent">
                interactive 3D postures
              </span>{' '}
              &amp; live sports plans.
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
              Explore Cricket, Badminton, Tennis, Swimming, Cycling, Gym splits, Home circuits, and 85 Yoga asanas with real reference photography and 360° 3D posture guidance.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <Link
                  to={isAdmin ? '/admin' : user.isOnboarded ? '/dashboard' : '/onboarding'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white text-sm font-bold shadow-lg shadow-orange-500/25 transition"
                >
                  Open {isAdmin ? 'Admin Console' : 'My Dashboard'} <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 hover:brightness-110 text-white text-sm font-bold shadow-lg shadow-orange-500/25 transition"
                  >
                    <UserPlus size={17} /> Create Free Account
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-100 text-sm font-bold transition"
                  >
                    <LogIn size={17} /> User Login
                  </Link>
                  <Link
                    to="/login?mode=admin"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-amber-400/30 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-sm font-bold transition"
                  >
                    <ShieldCheck size={17} /> Admin Login
                  </Link>
                </>
              )}
            </div>

            <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-emerald-400" />
                Service: {apiStatus === 'online' ? 'Online' : apiStatus === 'offline' ? 'Offline' : 'Connecting…'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-orange-400" />
                {SUPPORTED_BACKEND_SPORTS.length} Sport Disciplines
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-cyan-400" />
                {drillCount ?? 24} Daily Drills · {nutritionCount ?? 4} Nutrition Modules
              </span>
            </div>
          </div>

          {/* Right Colorful Preview Card with Sports Collage */}
          <div className="lg:col-span-5">
            <div className="bg-[#111829]/95 border border-white/10 rounded-3xl p-5 shadow-2xl space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                {['cricket', 'badminton', 'tennis', 'gym'].map((id) => {
                  const m = getSportMedia(id);
                  return (
                    <div key={id} className="relative h-28 rounded-2xl overflow-hidden border border-white/10">
                      <img src={m.image} alt={m.alt} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                      <span className="absolute bottom-2 left-2.5 text-[11px] font-extrabold capitalize text-white">
                        {id}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#0a0f1d] border border-white/10">
                  <Activity size={18} className="text-cyan-400 mb-1" />
                  <p className="text-xs font-bold text-white">3D Studio Postures</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Rotate 360° &amp; animate</p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0a0f1d] border border-white/10">
                  <Timer size={18} className="text-orange-400 mb-1" />
                  <p className="text-xs font-bold text-white">GPS &amp; Live Timer</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Route path &amp; streaks</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-indigo-500/20 to-cyan-500/15 border border-indigo-400/30 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Bot size={14} className="text-cyan-300" /> Try the Guide Chatbot
                  </p>
                  <p className="text-[11px] text-slate-300">Ask about workouts, BMI &amp; drills.</p>
                </div>
                <Link
                  to="/guide"
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 text-white text-xs font-bold shrink-0 transition"
                >
                  Open Guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-widest text-orange-400">
            Training Disciplines
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Built around real sports, 3D form &amp; daily progress
          </h2>
          <p className="text-sm text-slate-400">
            Every discipline features vivid reference photography, interactive 3D postures, and structured daily training logs.
          </p>
        </div>

        <div id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <article
              key={cat.title}
              className="bg-[#111829]/95 border border-white/10 hover:border-orange-400/40 rounded-2xl overflow-hidden shadow-xl transition space-y-3"
            >
              <div className="relative h-36 overflow-hidden">
                <img src={cat.image} alt={cat.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111829] via-[#111829]/30 to-transparent" />
                <div className={`absolute bottom-3 left-5 w-10 h-10 rounded-xl border backdrop-blur-md grid place-items-center ${cat.tone}`}>
                  <cat.icon size={19} />
                </div>
              </div>
              <div className="px-5 pb-5 space-y-2">
                <h3 className="text-lg font-bold text-white">{cat.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{cat.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Live Tracking & Chatbot Feature Split */}
      <section id="live-tracking" className="border-y border-white/10 bg-[#0b1020]/75">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#111829] border border-white/10 rounded-2xl p-6 shadow-xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
              <MapPin size={15} /> Live Activity &amp; 3D Studio
            </span>
            <h3 className="text-xl font-extrabold text-white">
              GPS route tracking &amp; 360° 3D biomechanics
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Track outdoor runs with device GPS, log daily steps toward your 10,000-step goal, or inspect interactive 3D postures across gym splits, yoga asanas, and sports drills.
            </p>
          </div>

          <div id="chatbot-guide" className="bg-[#111829] border border-white/10 rounded-2xl p-6 shadow-xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <Apple size={15} /> Quick Biometrics &amp; AI Guide
            </span>
            <h3 className="text-xl font-extrabold text-white">
              Fast age/height/weight setup &amp; personalized guidance
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Enter your age, height, weight, and activity level right after login for instant BMI &amp; daily calorie calculation, then ask the KINETIQ Guide Chatbot anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#080c17] border-t border-white/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2 font-bold text-white">
            <Zap size={16} className="text-orange-400" />
            <span>KINETIQ — Campus Athletic &amp; Sports Training System</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold">
            <Link to="/login" className="hover:text-orange-300">User Login</Link>
            <Link to="/login?mode=admin" className="hover:text-amber-300">Admin Login</Link>
            <Link to="/register" className="hover:text-orange-300">Register</Link>
            <Link to="/guide" className="hover:text-cyan-300">Guest Chatbot</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
