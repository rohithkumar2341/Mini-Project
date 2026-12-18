import React, { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { authService } from '../services/authService';
import {
  SUPPORTED_BACKEND_SPORTS,
  parseGymWorkouts,
  parseYogaAsanas,
  workoutsService,
} from '../services/workoutsService';
import { simpleWorkoutService } from '../services/simpleWorkoutService';
import { chatbotService } from '../services/chatbotService';
import { getApiErrorMessage } from '../config/apiConfig';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Database,
  RefreshCw,
  Server,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

export const AdminDashboard = () => {
  const { user, isAdmin } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verifiedAdmin, setVerifiedAdmin] = useState(null);
  const [health, setHealth] = useState(null);
  const [chatbotStarter, setChatbotStarter] = useState(null);
  const [inventory, setInventory] = useState({
    gymCount: 0,
    yogaCount: 0,
    simpleDrillsCount: 0,
    nutritionCount: 0,
    sports: [],
  });

  const loadDiagnostics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [
        meRes,
        healthRes,
        gymRes,
        yogaRes,
        simpleRes,
        nutRes,
        chatRes,
        ...sportResults
      ] = await Promise.allSettled([
        authService.getMe(),
        authService.checkHealth(),
        workoutsService.getGymWorkouts(),
        workoutsService.getYogaLibrary(),
        simpleWorkoutService.getLibrary(),
        workoutsService.getNutrition(),
        chatbotService.getStarter(),
        ...SUPPORTED_BACKEND_SPORTS.map((s) => workoutsService.getSportCatalog(s.id)),
      ]);

      if (meRes.status === 'fulfilled') setVerifiedAdmin(meRes.value.user);
      if (healthRes.status === 'fulfilled') setHealth(healthRes.value);
      if (chatRes.status === 'fulfilled') setChatbotStarter(chatRes.value);

      const sportsSummary = SUPPORTED_BACKEND_SPORTS.map((sport, index) => {
        const res = sportResults[index];
        if (res?.status !== 'fulfilled') {
          return { ...sport, rolesCount: 0, exercisesCount: 0, ok: false };
        }
        const roles = res.value.roles || [];
        const exercisesCount = roles.reduce(
          (sum, r) => sum + (Array.isArray(r.typesOfExercises) ? r.typesOfExercises.length : 0),
          0
        );
        return { ...sport, rolesCount: roles.length, exercisesCount, ok: true };
      });

      setInventory({
        gymCount: gymRes.status === 'fulfilled' ? parseGymWorkouts(gymRes.value).length : 0,
        yogaCount: yogaRes.status === 'fulfilled' ? parseYogaAsanas(yogaRes.value).length : 0,
        simpleDrillsCount:
          simpleRes.status === 'fulfilled' ? simpleRes.value?.exercises?.length || 0 : 0,
        nutritionCount: nutRes.status === 'fulfilled' ? nutRes.value.length : 0,
        sports: sportsSummary,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load backend diagnostics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDiagnostics();
  }, [loadDiagnostics]);

  if (!isAdmin) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="bg-rose-500/15 border border-rose-400/30 rounded-2xl p-6 space-y-3">
          <h1 className="text-lg font-bold text-rose-200">Administrator Access Required</h1>
          <p className="text-sm text-rose-200/90">
            Your signed-in account has role <strong className="text-white">{user?.role === 'admin' ? 'admin' : 'user'}</strong>. Sign in via the Administrator tab with an admin account to access this console.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
          >
            Return to User Dashboard <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-r from-[#1a152e] via-[#111829] to-[#12202d] border border-amber-400/25 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-400">
            <ShieldCheck size={15} /> KINETIQ Administrator Console
          </span>
          <h1 className="text-2xl lg:text-3xl font-black text-white mt-1">
            Platform Overview &amp; Diagnostics
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Signed in as <strong className="text-white">{verifiedAdmin?.name || user?.name}</strong> ({verifiedAdmin?.email || user?.email}) · Role verified via <code>/api/auth/me</code>.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadDiagnostics}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-xs font-bold text-slate-200"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh Diagnostics
          </button>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold"
          >
            Personal Training View <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-rose-500/15 border border-rose-400/30 text-rose-200 rounded-xl p-3 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Backend Health & Capabilities Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl space-y-2">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <Server size={15} className="text-emerald-400" /> Backend Health (`/api/health`)
          </span>
          <p className="text-xl font-black text-white">
            {loading ? 'Checking…' : health?.status === 'healthy' ? 'Healthy' : 'Unavailable'}
          </p>
          <p className="text-xs text-slate-400">Service: {health?.service || 'KINETIQ API'}</p>
        </div>

        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl space-y-2">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <UserCheck size={15} className="text-amber-400" /> Authenticated Role
          </span>
          <p className="text-xl font-black text-amber-300 uppercase">
            {((verifiedAdmin?.role || user?.role) === 'customer' ? 'user' : (verifiedAdmin?.role || user?.role))}
          </p>
          <p className="text-xs text-slate-400">
            Admin Onboarding Flag: {String(verifiedAdmin?.isOnboarded ?? true)}
          </p>
        </div>

        <div className="bg-[#111829]/95 border border-white/10 rounded-2xl p-5 shadow-xl space-y-2">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
            <Database size={15} className="text-indigo-400" /> Chatbot Engine (`/api/chatbot`)
          </span>
          <p className="text-xl font-black text-white">
            {chatbotStarter?.aiEnabled ? 'Gemini AI + Guide' : 'Built-in Guide Active'}
          </p>
          <p className="text-xs text-slate-400">
            {chatbotStarter?.aiEnabled
              ? 'GEMINI_API_KEY configured in backend .env'
              : 'Offline mode (set GEMINI_API_KEY in .env to enable Gemini)'}
          </p>
        </div>
      </div>

      {/* Real Catalog Content Inventory */}
      <section className="bg-[#111829]/95 border border-white/10 rounded-2xl p-6 space-y-4 shadow-xl">
        <div>
          <h2 className="text-lg font-bold text-white">Live Backend Catalog Inventory</h2>
          <p className="text-xs text-slate-400">
            Counts retrieved directly from the backend workout, yoga, drill, and nutrition APIs.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-xl bg-[#0a0f1d] border border-white/10">
            <p className="text-xs font-semibold text-slate-400">Gym Split Drills</p>
            <p className="text-2xl font-black text-emerald-300 mt-1">{inventory.gymCount}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0a0f1d] border border-white/10">
            <p className="text-xs font-semibold text-slate-400">Yoga Asanas</p>
            <p className="text-2xl font-black text-amber-300 mt-1">{inventory.yogaCount}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0a0f1d] border border-white/10">
            <p className="text-xs font-semibold text-slate-400">Daily Drill Library</p>
            <p className="text-2xl font-black text-cyan-300 mt-1">{inventory.simpleDrillsCount}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#0a0f1d] border border-white/10">
            <p className="text-xs font-semibold text-slate-400">Nutrition Modules</p>
            <p className="text-2xl font-black text-indigo-300 mt-1">{inventory.nutritionCount}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 uppercase">
                <th className="py-2.5 px-3">Sport Module</th>
                <th className="py-2.5 px-3">API Route</th>
                <th className="py-2.5 px-3">Disciplines / Roles</th>
                <th className="py-2.5 px-3">Exercises</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {inventory.sports.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 px-3 font-bold text-white">{s.name}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-400">/api{s.endpoint}</td>
                  <td className="py-2.5 px-3 text-slate-200">{s.rolesCount}</td>
                  <td className="py-2.5 px-3 text-slate-200">{s.exercisesCount}</td>
                  <td className="py-2.5 px-3">
                    {s.ok ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <CheckCircle2 size={13} /> Online
                      </span>
                    ) : (
                      <span className="text-rose-400 font-bold">Error</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Honest Missing Backend Admin Functionality Disclosure */}
      <section className="bg-amber-500/10 border border-amber-400/25 rounded-2xl p-6 space-y-3">
        <div className="flex items-start gap-2.5">
          <AlertTriangle size={20} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-amber-200">
              Backend Admin Scope &amp; Missing Endpoints
            </h2>
            <p className="text-xs text-amber-200/80 mt-1 leading-relaxed">
              No fake user lists or non-functional CRUD forms are shown here. Currently, the backend provides:
            </p>
            <ul className="list-disc list-inside text-xs text-amber-200/80 mt-2 space-y-1">
              <li>
                <strong className="text-amber-100">Supported:</strong> Admin registration via <code>ADMIN_REGISTRATION_SECRET</code> (<code>POST /api/auth/register</code>), pre-configured admin seeding, admin-only login enforcement, and <code>requireRole('admin')</code>.
              </li>
              <li>
                <strong className="text-amber-100">Not Implemented in Backend:</strong> Cross-user admin CRUD endpoints (<code>/api/admin/users</code>) or catalog image upload endpoints.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
