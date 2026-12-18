const { spawn } = require('node:child_process');
const { mkdtemp, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { randomUUID } = require('node:crypto');

async function main() {
const root = join(__dirname, '..');
const workDir = await mkdtemp(join(tmpdir(), 'kinetiq-smoke-'));
const port = 5100 + Math.floor(Math.random() * 1000);
const baseUrl = `http://127.0.0.1:${port}`;
const adminRegistrationSecret = randomUUID();
const seededAdminEmail = `seeded-admin-${randomUUID()}@example.test`;
const seededAdminPassword = `Admin-${randomUUID()}`;
const server = spawn(process.execPath, [join(root, 'server.js')], {
  cwd: workDir,
  env: {
    ...process.env,
    PORT: String(port),
    ADMIN_REGISTRATION_SECRET: adminRegistrationSecret,
    ADMIN_NAME: 'Seeded Admin',
    ADMIN_EMAIL: seededAdminEmail,
    ADMIN_PASSWORD: seededAdminPassword
  },
  stdio: ['ignore', 'pipe', 'pipe']
});

let serverOutput = '';
server.stdout.on('data', chunk => { serverOutput += chunk.toString(); });
server.stderr.on('data', chunk => { serverOutput += chunk.toString(); });

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const data = await response.json();
  return { response, data };
}

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Backend exited before becoming ready.\n${serverOutput}`);
    }
    try {
      const { response, data } = await request('/api/health');
      if (response.ok && data.status === 'healthy') return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error(`Backend did not become ready.\n${serverOutput}`);
}

try {
  await waitForServer();

  const email = `smoke-${randomUUID()}@example.test`;
  const password = 'Kinet iq-Smoke-2026'.replace(' ', '');
  const registration = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'KINETIQ Smoke Test', email, password })
  });
  if (registration.response.status !== 201) {
    throw new Error(`Registration failed: ${JSON.stringify(registration.data)}`);
  }
  if (registration.data.user?.role !== 'customer') {
    throw new Error(`Default customer role was not assigned: ${JSON.stringify(registration.data)}`);
  }

  const adminEmail = `admin-${randomUUID()}@example.test`;
  const rejectedAdminRegistration = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Admin Smoke Test', email: adminEmail, password, role: 'admin', adminSecret: 'wrong-secret' })
  });
  if (rejectedAdminRegistration.response.status !== 401) {
    throw new Error(`Admin registration accepted an invalid secret: ${JSON.stringify(rejectedAdminRegistration.data)}`);
  }

  const adminRegistration = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Admin Smoke Test', email: adminEmail, password, role: 'admin', adminSecret: adminRegistrationSecret })
  });
  if (adminRegistration.response.status !== 201 || adminRegistration.data.user?.role !== 'admin') {
    throw new Error(`Admin registration failed: ${JSON.stringify(adminRegistration.data)}`);
  }

  const adminLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: adminEmail, password })
  });
  if (!adminLogin.response.ok || adminLogin.data.user?.role !== 'admin') {
    throw new Error(`Admin login role failed: ${JSON.stringify(adminLogin.data)}`);
  }

  const seededAdminWrongPassword = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: seededAdminEmail, password: 'wrong-admin-password', loginAs: 'admin' })
  });
  if (seededAdminWrongPassword.response.status !== 401) {
    throw new Error(`Seeded admin accepted wrong password: ${JSON.stringify(seededAdminWrongPassword.data)}`);
  }

  const seededAdminLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: seededAdminEmail.toUpperCase(), password: seededAdminPassword, loginAs: 'admin' })
  });
  if (!seededAdminLogin.response.ok || seededAdminLogin.data.user?.role !== 'admin' || seededAdminLogin.data.user?.isOnboarded !== true) {
    throw new Error(`Seeded admin login failed: ${JSON.stringify(seededAdminLogin.data)}`);
  }

  const seededAdminProfile = await request('/api/profile', {
    headers: { Authorization: `Bearer ${seededAdminLogin.data.token}` }
  });
  if (!seededAdminProfile.response.ok || seededAdminProfile.data.user?.role !== 'admin' || seededAdminProfile.data.user?.isOnboarded !== true) {
    throw new Error(`Seeded admin profile did not preserve role: ${JSON.stringify(seededAdminProfile.data)}`);
  }

  const customerAsAdmin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, loginAs: 'admin' })
  });
  if (customerAsAdmin.response.status !== 403) {
    throw new Error(`Customer account was allowed to sign in as admin: ${JSON.stringify(customerAsAdmin.data)}`);
  }

  const invalidLoginMode = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, loginAs: 'superadmin' })
  });
  if (invalidLoginMode.response.status !== 400) {
    throw new Error(`Invalid loginAs mode was not rejected: ${JSON.stringify(invalidLoginMode.data)}`);
  }

  const duplicateRegistration = await request('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Duplicate Account', email, password })
  });
  if (duplicateRegistration.response.status !== 409) {
    throw new Error(`Duplicate registration was not rejected: ${JSON.stringify(duplicateRegistration.data)}`);
  }

  const invalidLogin = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'incorrect-password' })
  });
  if (invalidLogin.response.status !== 401) {
    throw new Error(`Invalid credentials were not rejected: ${JSON.stringify(invalidLogin.data)}`);
  }

  const login = await request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.toUpperCase(), password })
  });
  if (!login.response.ok || !login.data.token) {
    throw new Error(`Login failed: ${JSON.stringify(login.data)}`);
  }

  const authHeaders = {
    Authorization: `Bearer ${login.data.token}`,
    'Content-Type': 'application/json'
  };

  const profileUpdate = await request('/api/profile', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      trainingCategory: 'Sports',
      preferredSport: 'Cricket',
      preferredRole: 'Batter',
      goal: 'Build Strength & Movement Confidence',
      experience: 'Beginner',
      isOnboarded: true
    })
  });
  if (!profileUpdate.response.ok || profileUpdate.data.user?.trainingCategory !== 'Sports') {
    throw new Error(`Profile update failed: ${JSON.stringify(profileUpdate.data)}`);
  }

  const profileRead = await request('/api/profile', { headers: authHeaders });
  if (!profileRead.response.ok || profileRead.data.user?.trainingCategory !== 'Sports') {
    throw new Error(`Profile read failed: ${JSON.stringify(profileRead.data)}`);
  }

  const invalidGoal = await request('/api/profile', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ goal: 'Unrecognized goal' })
  });
  if (invalidGoal.response.status !== 400) {
    throw new Error(`Invalid profile goal was not rejected: ${JSON.stringify(invalidGoal.data)}`);
  }

  const invalidExperience = await request('/api/profile', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ experience: 'Expert+' })
  });
  if (invalidExperience.response.status !== 400) {
    throw new Error(`Invalid profile experience was not rejected: ${JSON.stringify(invalidExperience.data)}`);
  }

  const clientSessionId = randomUUID();
  const workout = {
    name: 'Smoke Test Workout',
    category: 'Sport Drill',
    trainingCategory: 'Sports',
    sportName: 'Cricket',
    roleName: 'Batter',
    type: 'exercise',
    date: new Date().toISOString().slice(0, 10),
    durationSecs: 120,
    sets: 1,
    reps: 5,
    clientSessionId
  };

  const savedWorkout = await request('/api/workout-sessions', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(workout)
  });
  if (savedWorkout.response.status !== 201) {
    throw new Error(`Workout save failed: ${JSON.stringify(savedWorkout.data)}`);
  }

  const duplicateWorkout = await request('/api/workout-sessions', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(workout)
  });
  if (duplicateWorkout.response.status !== 200 || !duplicateWorkout.data.alreadySaved) {
    throw new Error(`Workout idempotency check failed: ${JSON.stringify(duplicateWorkout.data)}`);
  }

  // Reusing an existing identifier for different workout details must be rejected.
  const conflictingWorkout = await request('/api/workout-sessions', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ ...workout, durationSecs: workout.durationSecs + 30 })
  });
  if (conflictingWorkout.response.status !== 409) {
    throw new Error(`Conflicting session identifier was not rejected: ${JSON.stringify(conflictingWorkout.data)}`);
  }

  const sessions = await request('/api/workout-sessions', { headers: authHeaders });
  if (!sessions.response.ok || sessions.data.sessions?.length !== 1) {
    throw new Error(`Workout history read failed: ${JSON.stringify(sessions.data)}`);
  }

  const unauthDetails = await request('/api/user-details');
  if (unauthDetails.response.status !== 401) {
    throw new Error(`Unauthenticated user-details was not rejected: ${JSON.stringify(unauthDetails.data)}`);
  }

  const invalidDetails = await request('/api/user-details', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ age: 5, heightCm: 175, weightKg: 70, gender: 'male', activityLevel: 'moderate' })
  });
  if (invalidDetails.response.status !== 400) {
    throw new Error(`Invalid user-details age was not rejected: ${JSON.stringify(invalidDetails.data)}`);
  }

  const invalidActivity = await request('/api/user-details', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ age: 24, heightCm: 175, weightKg: 70, gender: 'male', activityLevel: 'invalid' })
  });
  if (invalidActivity.response.status !== 400) {
    throw new Error(`Invalid activityLevel was not rejected: ${JSON.stringify(invalidActivity.data)}`);
  }

  const savedDetails = await request('/api/user-details', {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ age: 25, heightCm: 180, weightKg: 75, gender: 'male', activityLevel: 'moderate' })
  });
  if (
    !savedDetails.response.ok ||
    savedDetails.data.details?.age !== 25 ||
    savedDetails.data.metrics?.bmi !== 23.1 ||
    savedDetails.data.metrics?.bmiCategory !== 'Normal weight' ||
    savedDetails.data.metrics?.bmr !== 1755 ||
    savedDetails.data.metrics?.dailyCalories !== 2720
  ) {
    throw new Error(`Saving user-details failed: ${JSON.stringify(savedDetails.data)}`);
  }

  const readDetails = await request('/api/user-details', { headers: authHeaders });
  if (!readDetails.response.ok || readDetails.data.details?.heightCm !== 180 || readDetails.data.details?.weightKg !== 75) {
    throw new Error(`Reading user-details failed: ${JSON.stringify(readDetails.data)}`);
  }

  // Simple Workout (Daily Drill) checks
  const coreLibrary = await request('/api/simpleworkout/library/CORE');
  if (!coreLibrary.response.ok || coreLibrary.data.exercises?.length !== 6) {
    throw new Error(`Simple workout library CORE failed: ${JSON.stringify(coreLibrary.data)}`);
  }

  const badLibrary = await request('/api/simpleworkout/library/INVALID');
  if (badLibrary.response.status !== 400) {
    throw new Error(`Invalid library focus was not rejected: ${JSON.stringify(badLibrary.data)}`);
  }

  const unauthSimpleSession = await request('/api/simpleworkout/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ focus: 'CORE' })
  });
  if (unauthSimpleSession.response.status !== 401) {
    throw new Error(`Unauthenticated simple workout session was not rejected: ${JSON.stringify(unauthSimpleSession.data)}`);
  }

  const startedCore = await request('/api/simpleworkout/sessions', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ focus: 'CORE' })
  });
  if (startedCore.response.status !== 201 || startedCore.data.sets?.length !== 17) {
    throw new Error(`Starting CORE session failed: ${JSON.stringify(startedCore.data)}`);
  }

  const firstSet = startedCore.data.sets[0];
  const updatedSet = await request(`/api/simpleworkout/sessions/${startedCore.data.session.id}/sets`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({
      exerciseId: firstSet.exercise_id,
      setNumber: firstSet.set_number,
      actualReps: 10,
      actualWeightLbs: 20,
      status: 'COMPLETED',
      restSec: 30
    })
  });
  if (!updatedSet.response.ok || updatedSet.data.set?.actual_reps !== 10 || updatedSet.data.set?.actual_weight_lbs !== 20) {
    throw new Error(`Updating set failed: ${JSON.stringify(updatedSet.data)}`);
  }

  const finishedCore = await request(`/api/simpleworkout/sessions/${startedCore.data.session.id}/finish`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({ notes: 'Solid core session' })
  });
  if (!finishedCore.response.ok || !finishedCore.data.session?.finished_at || finishedCore.data.streak !== 1) {
    throw new Error(`Finishing CORE session failed: ${JSON.stringify(finishedCore.data)}`);
  }

  const doubleFinish = await request(`/api/simpleworkout/sessions/${startedCore.data.session.id}/finish`, {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({})
  });
  if (doubleFinish.response.status !== 400) {
    throw new Error(`Re-finishing completed session was not rejected: ${JSON.stringify(doubleFinish.data)}`);
  }

  const startedLegs = await request('/api/workouts/simpleworkout/sessions', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ focus: 'LEGS' })
  });
  if (startedLegs.response.status !== 201) {
    throw new Error(`Starting LEGS session via /api/workouts/simpleworkout failed: ${JSON.stringify(startedLegs.data)}`);
  }

  const page1 = await request('/api/simpleworkout/sessions?limit=1', { headers: authHeaders });
  if (!page1.response.ok || page1.data.sessions?.length !== 1 || !page1.data.nextCursor) {
    throw new Error(`Simple workout sessions page 1 failed: ${JSON.stringify(page1.data)}`);
  }

  const page2 = await request(`/api/simpleworkout/sessions?limit=1&cursor=${encodeURIComponent(page1.data.nextCursor)}`, { headers: authHeaders });
  if (!page2.response.ok || page2.data.sessions?.length !== 1 || page2.data.sessions[0].id === page1.data.sessions[0].id) {
    throw new Error(`Simple workout sessions cursor pagination failed: ${JSON.stringify(page2.data)}`);
  }

  const backpackPost = await request('/api/simpleworkout/progress/backpack', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ focus: 'LEGS', weightLbs: 25.5, note: 'Textbooks' })
  });
  if (backpackPost.response.status !== 201) {
    throw new Error(`Backpack log save failed: ${JSON.stringify(backpackPost.data)}`);
  }

  const backpackGet = await request('/api/simpleworkout/progress/backpack', { headers: authHeaders });
  if (!backpackGet.response.ok || backpackGet.data.progress?.LEGS?.[0]?.weight !== 25.5) {
    throw new Error(`Backpack progress read failed: ${JSON.stringify(backpackGet.data)}`);
  }

  const volumeGet = await request('/api/simpleworkout/progress/volume', { headers: authHeaders });
  const volumeTotal = Object.values(volumeGet.data.weeklyVolume || {}).reduce((sum, val) => sum + val, 0);
  if (!volumeGet.response.ok || volumeTotal !== 200) {
    throw new Error(`Weekly volume check failed: ${JSON.stringify(volumeGet.data)}`);
  }

  const streakGet = await request('/api/simpleworkout/progress/streak', { headers: authHeaders });
  if (!streakGet.response.ok || streakGet.data.current !== 1 || streakGet.data.best !== 1 || !streakGet.data.completedToday) {
    throw new Error(`Streak check failed: ${JSON.stringify(streakGet.data)}`);
  }

  const settingsPatch = await request('/api/simpleworkout/settings', {
    method: 'PATCH',
    headers: authHeaders,
    body: JSON.stringify({ workSec: 45, silentMode: true, timezone: 'Asia/Kolkata' })
  });
  if (
    !settingsPatch.response.ok ||
    settingsPatch.data.settings?.work_sec !== 45 ||
    settingsPatch.data.settings?.silent_mode !== 1 ||
    settingsPatch.data.settings?.timezone !== 'Asia/Kolkata'
  ) {
    throw new Error(`Settings update failed: ${JSON.stringify(settingsPatch.data)}`);
  }

  // Chatbot (User Guide) checks
  const guestStarter = await request('/api/chatbot/starter');
  if (!guestStarter.response.ok || guestStarter.data.authenticated !== false || !Array.isArray(guestStarter.data.suggestions)) {
    throw new Error(`Chatbot guest starter failed: ${JSON.stringify(guestStarter.data)}`);
  }

  const emptyChat = await request('/api/chatbot/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: '   ' })
  });
  if (emptyChat.response.status !== 400) {
    throw new Error(`Empty chatbot message was not rejected: ${JSON.stringify(emptyChat.data)}`);
  }

  const guestChat = await request('/api/chatbot/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'What should I do first?' })
  });
  if (!guestChat.response.ok || guestChat.data.saved !== false || guestChat.data.source !== 'guide' || !guestChat.data.reply) {
    throw new Error(`Chatbot guest message failed: ${JSON.stringify(guestChat.data)}`);
  }

  const invalidTokenChat = await request('/api/chatbot/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer invalid-token-123' },
    body: JSON.stringify({ message: 'hello' })
  });
  if (invalidTokenChat.response.status !== 401) {
    throw new Error(`Chatbot with invalid token was not rejected: ${JSON.stringify(invalidTokenChat.data)}`);
  }

  const unauthHistory = await request('/api/chatbot/history');
  if (unauthHistory.response.status !== 401) {
    throw new Error(`Unauthenticated chatbot history was not rejected: ${JSON.stringify(unauthHistory.data)}`);
  }

  const bmiChat = await request('/api/chatbot/message', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ message: 'Check my BMI & daily calories' })
  });
  if (
    bmiChat.response.status !== 201 ||
    bmiChat.data.saved !== true ||
    !String(bmiChat.data.reply).includes('23.1') ||
    !String(bmiChat.data.reply).includes('2720')
  ) {
    throw new Error(`Authenticated BMI chatbot check failed: ${JSON.stringify(bmiChat.data)}`);
  }

  const drillChat = await request('/api/chatbot/message', {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ message: 'Show CORE exercises' })
  });
  if (drillChat.response.status !== 201 || !String(drillChat.data.reply).includes('Dead Bug')) {
    throw new Error(`Chatbot CORE workout check failed: ${JSON.stringify(drillChat.data)}`);
  }

  const chatHistory = await request('/api/chatbot/history', { headers: authHeaders });
  if (!chatHistory.response.ok || chatHistory.data.messages?.length !== 4) {
    throw new Error(`Chatbot history check failed: ${JSON.stringify(chatHistory.data)}`);
  }

  const clearedHistory = await request('/api/chatbot/history', { method: 'DELETE', headers: authHeaders });
  if (!clearedHistory.response.ok || clearedHistory.data.deletedCount !== 4) {
    throw new Error(`Chatbot history clear failed: ${JSON.stringify(clearedHistory.data)}`);
  }

  const afterClear = await request('/api/chatbot/history', { headers: authHeaders });
  if (!afterClear.response.ok || afterClear.data.messages?.length !== 0) {
    throw new Error(`Chatbot history was not empty after clear: ${JSON.stringify(afterClear.data)}`);
  }

  const leaderboard = await request('/api/leaderboard', { headers: authHeaders });
  if (!leaderboard.response.ok || !Array.isArray(leaderboard.data.standings) || leaderboard.data.standings.length < 1) {
    throw new Error(`Leaderboard check failed: ${JSON.stringify(leaderboard.data)}`);
  }

  console.log('KINETIQ backend smoke tests passed: health, registration, login, profile persistence, workout persistence, user details, simple workout, chatbot, leaderboard and duplicate protection.');
} finally {
  server.kill('SIGTERM');
  await new Promise(resolve => {
    if (server.exitCode !== null) return resolve();
    server.once('exit', resolve);
    setTimeout(resolve, 3000);
  });
  await rm(workDir, { recursive: true, force: true });
}

}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
