import React, { lazy, Suspense, useContext } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { WorkoutProvider } from './context/WorkoutContext';

import { Navbar } from './components/common/Navbar';
import { Sidebar } from './components/common/Sidebar';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const Login = lazy(() => import('./pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('./pages/Register').then((m) => ({ default: m.Register })));
const Onboarding = lazy(() => import('./pages/Onboarding').then((m) => ({ default: m.Onboarding })));
const Dashboard = lazy(() => import('./pages/Dashboard').then((m) => ({ default: m.Dashboard })));
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const Sports = lazy(() => import('./pages/Sports').then((m) => ({ default: m.Sports })));
const SportDetail = lazy(() =>
  import('./pages/SportDetail').then((m) => ({ default: m.SportDetail }))
);
const GymWorkouts = lazy(() =>
  import('./pages/GymWorkouts').then((m) => ({ default: m.GymWorkouts }))
);
const HomeWorkouts = lazy(() =>
  import('./pages/HomeWorkouts').then((m) => ({ default: m.HomeWorkouts }))
);
const SimpleWorkout = lazy(() =>
  import('./pages/SimpleWorkout').then((m) => ({ default: m.SimpleWorkout }))
);
const YogaLibrary = lazy(() =>
  import('./pages/YogaLibrary').then((m) => ({ default: m.YogaLibrary }))
);
const ExerciseLibrary = lazy(() =>
  import('./pages/ExerciseLibrary').then((m) => ({ default: m.ExerciseLibrary }))
);
const TrainingPlans = lazy(() =>
  import('./pages/TrainingPlans').then((m) => ({ default: m.TrainingPlans }))
);
const Nutrition = lazy(() => import('./pages/Nutrition').then((m) => ({ default: m.Nutrition })));
const ActivityCalendar = lazy(() =>
  import('./pages/ActivityCalendar').then((m) => ({ default: m.ActivityCalendar }))
);
const AIAssistant = lazy(() =>
  import('./pages/AIAssistant').then((m) => ({ default: m.AIAssistant }))
);
const Profile = lazy(() => import('./pages/Profile').then((m) => ({ default: m.Profile })));

function PageLoader() {
  return (
    <div className="min-h-[60vh] grid place-items-center bg-[#080c17]" role="status">
      <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-300">
        <span className="h-2.5 w-2.5 rounded-full bg-orange-500 animate-pulse" />
        <span>Loading KINETIQ...</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <WorkoutProvider>
        <AuthLayout />
      </WorkoutProvider>
    </AuthProvider>
  );
}

function AuthLayout() {
  const { user, isAdmin, loading } = useContext(AuthContext);
  const location = useLocation();
  const isLandingOrAuth = ['/', '/login', '/register'].includes(location.pathname);
  const isPublicRoute = isLandingOrAuth || location.pathname === '/guide';

  if (loading) {
    return <PageLoader />;
  }

  // Signed-in accounts should not remain on Login or Register forms.
  if (user && ['/login', '/register'].includes(location.pathname)) {
    const dest = isAdmin ? '/admin' : user.isOnboarded ? '/dashboard' : '/onboarding';
    return <Navigate to={dest} replace />;
  }

  // First-time customer accounts complete onboarding before entering app workspaces.
  if (
    user &&
    !isAdmin &&
    !user.isOnboarded &&
    location.pathname !== '/onboarding' &&
    !isPublicRoute
  ) {
    return <Navigate to="/onboarding" replace />;
  }

  // Prevent completed users or admins from getting stuck in onboarding.
  if (user && (isAdmin || user.isOnboarded) && location.pathname === '/onboarding') {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }

  return (
    <div className="min-h-screen bg-[#080c17] text-slate-100 flex flex-col overflow-x-hidden">
      <Navbar />
      <div className="flex-1 flex">
        {user && !isLandingOrAuth && <Sidebar />}
        <main className="flex-1 min-w-0 overflow-x-hidden bg-transparent">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/guide" element={<AIAssistant />} />

              <Route
                path="/onboarding"
                element={user ? <Onboarding /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/dashboard"
                element={user ? <Dashboard /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/admin"
                element={user ? <AdminDashboard /> : <Navigate to="/login?mode=admin" replace />}
              />
              <Route
                path="/sports"
                element={user ? <Sports /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/athletics"
                element={user ? <Navigate to="/sports" replace /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/sports/:sportId"
                element={user ? <SportDetail /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/gym"
                element={user ? <GymWorkouts /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/home-workouts"
                element={user ? <HomeWorkouts /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/simple-workout"
                element={user ? <SimpleWorkout /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/yoga"
                element={user ? <YogaLibrary /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/exercises"
                element={user ? <ExerciseLibrary /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/plans"
                element={user ? <TrainingPlans /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/nutrition"
                element={user ? <Nutrition /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/activity"
                element={user ? <ActivityCalendar /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/ai-assistant"
                element={user ? <AIAssistant /> : <Navigate to="/login" replace />}
              />
              <Route
                path="/profile"
                element={user ? <Profile /> : <Navigate to="/login" replace />}
              />
              <Route path="*" element={<Navigate to={user ? (isAdmin ? '/admin' : '/dashboard') : '/'} replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
