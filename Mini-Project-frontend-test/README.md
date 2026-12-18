# KINETIQ — AI Powered Fitness & Sports Platform (Frontend)

Light-theme **React 18 + Vite 5 + Tailwind CSS + Capacitor 6** frontend integrated with the **KINETIQ Express + SQLite** backend (`Mini-Project-backend-main`).

---

## 1. Key Features Implemented

- **Public Landing Page (`/`)**: KINETIQ overview, real backend training categories, Customer Login, Admin Login (`?mode=admin`), Register, and Guest Guide Chatbot (`/guide`).
- **Role-Based Authentication (`/login`, `/register`)**:
  - **Customer**: Standard signup/login, onboarding setup (`/onboarding`), dashboard (`/dashboard`), body metrics (`/profile`).
  - **Admin**: Dedicated Admin login (`loginAs: "admin"`), Admin signup with `adminSecret` validated by `ADMIN_REGISTRATION_SECRET`, and Admin Backend Diagnostics Console (`/admin`).
- **Body Details & Onboarding (`/onboarding`, `/profile`)**: Syncs `age`, `heightCm`, `weightKg`, `gender`, and `activityLevel` with `GET`/`PUT /api/user-details` to calculate real BMI, BMR, and daily calorie targets.
- **Training Catalogs & Custom Movement Posture Illustrations**:
  - **Sports Hub & Roles (`/sports`, `/sports/:sportId`)**: Cricket, Badminton, Tennis, Cycling, Swimming, Long Jump, and Shot Put from `/api/workouts/*`.
  - **Gym Workouts (`/gym`)**: Structured goals, levels, and 7-day splits from `/api/workouts/gym`.
  - **Daily Drills (`/simple-workout`) & Home Workouts (`/home-workouts`)**: Core, Legs, Upper, and Mobility drills with live set/rep/weight/finish runner, backpack progress, weekly volume, and streak settings via `/api/simpleworkout/*`.
  - **Yoga Library (`/yoga`) & All Exercises Hub (`/exercises`)**: Combined searchable catalog across gym, yoga, sports drills, and simple-workout drills.
  - **Posture Diagrams (`PostureVisualizer2D`)**: Exercise-specific multi-stage SVG posture illustrations (`Starting Position`, `Execution`, `Finish / Hold`) and form cues.
  - **Add to Daily Basis (`AddToDailyModal`)**: Schedule any exercise, workout, yoga asana, or sport drill to a specific date (`POST /api/workout-sessions`) with duplicate-entry warnings.
- **Live Activity & GPS Tracker (`/live-tracker`)**: Permission-gated `navigator.geolocation` outdoor GPS route canvas, distance, speed, and duration saving to `POST /api/logs`, plus a stopwatch workout timer saving to `POST /api/workout-sessions`.
- **Training Plans (`/plans`) & Activity Calendar (`/activity`)**: Import sports role workouts or save custom plans (`GET`/`POST /api/training-plans`, `PUT /api/training-plans/:planKey/activate`), inspect scheduled dates, and trigger daily streak completion (`POST /api/complete-workout`).
- **Nutrition & Guide Chatbot (`/nutrition`, `/ai-assistant`, `/guide`)**: Educational topics from `/api/nutrition`, backend BMI/BMR targets, local hydration tracking, and guest/authenticated chat via `/api/chatbot/*`.

---

## 2. Running Locally (Web + Backend)

### Step 1 — Start the Backend (`Mini-Project-backend-main`)
```powershell
cd "Mini-Project-backend-main"
npm install
npm start
```
The backend defaults to `http://localhost:5000` (check `PORT` and `ADMIN_REGISTRATION_SECRET` in `Mini-Project-backend-main/.env`).

### Step 2 — Configure & Run the Frontend (`Mini-Project-frontend-main`)
```powershell
cd "Mini-Project-frontend-main"
npm install
npm run dev
```
- Create or verify `.env` (already included for localhost; see `.env.example`):
  ```env
  VITE_BACKEND_URL=http://localhost:5000/api
  ```
- Open **http://localhost:5173** in your browser.
- Production build:
  ```powershell
  npm run build
  ```

---

## 3. Building the Android APK (Capacitor)

The repository includes a configured `android/` Capacitor project (`appId: com.kinetiq.app`, `appName: KINETIQ`, `CapacitorHttp` enabled, cleartext HTTP allowed for local development backends, and `ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` declared in `android/app/src/main/AndroidManifest.xml`).

### Important Before Building for Android
Update `VITE_BACKEND_URL` in `.env` before `npm run build` so the APK points to a reachable server (never `localhost` on a phone):
- **Android Emulator** pointing at backend on host PC:
  ```env
  VITE_BACKEND_URL=http://10.0.2.2:5000/api
  ```
- **Physical Android Phone** on the same Wi-Fi (or deployed HTTPS URL):
  ```env
  VITE_BACKEND_URL=http://192.168.1.100:5000/api
  ```

### Option A — Android Studio (Recommended Locally)
1. Build web assets and sync into the Android project:
   ```powershell
   npm install
   npm run cap:sync
   ```
2. Open the native project in Android Studio:
   ```powershell
   npx cap open android
   ```
3. In Android Studio: **Build > Build Bundle(s) / APK(s) > Build APK(s)** (debug APK output appears under `android/app/build/outputs/apk/debug/app-debug.apk`).

### Option B — Command Line (Requires JDK 17 + Android SDK)
```powershell
npm install
npm run cap:sync
cd android
.\gradlew.bat assembleDebug
```

### Option C — GitHub Actions CI
`.github/workflows/android.yml` builds the Vite bundle, runs `npx cap sync android`, runs `./gradlew -p android assembleDebug`, and uploads `kinetiq-debug-apk`.

---

## 4. Documented Backend Limitations

The frontend does not fabricate unavailable backend endpoints. Specifically:
- **Admin CRUD**: Backend supports role verification (`GET /api/auth/me`, `POST /api/auth/register` with `adminSecret`, `POST /api/auth/login` with `loginAs: 'admin'`), but does **not** implement admin user list/edit/delete or exercise/workout catalog CMS endpoints.
- **Session & Plan Mutation**: `/api/workout-sessions`, `/api/logs`, and `/api/training-plans` do not expose `PUT`/`DELETE` endpoints for editing or deleting past logged sessions or plans.
- **GPS Route Waypoints**: `POST /api/logs` stores total `steps`, `distance`, and `duration` only; live latitude/longitude breadcrumb arrays stay on-device during the session.
- **Hydration & Meal Logs**: `/api/nutrition` provides read-only educational content; daily water glasses are stored locally in browser `localStorage`.
- **Live Camera Posture AI**: No backend computer-vision or WebSocket posture inference endpoint exists; posture guidance is delivered via deterministic 2D multi-stage SVG movement diagrams.
