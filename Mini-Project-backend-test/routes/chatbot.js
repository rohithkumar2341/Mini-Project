const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { dbGet, dbAll, dbRun } = require('../utils/dbHelpers');
const { computeBodyMetrics } = require('../utils/bodyMetrics');

const VALID_FOCUSES = ['CORE', 'LEGS', 'UPPER', 'MOBILITY'];

const SPORT_GUIDES = [
  { key: 'cricket', label: 'Cricket', endpoint: '/api/workouts/cricket', note: 'Role-based conditioning for batters, bowlers, and fielders.' },
  { key: 'badminton', label: 'Badminton', endpoint: '/api/workouts/badminton', note: 'Footwork agility, lunges, and overhead shoulder endurance.' },
  { key: 'tennis', label: 'Tennis', endpoint: '/api/workouts/tennis', note: 'Lateral split-step power, rotational core, and shoulder stability.' },
  { key: 'swimming', label: 'Swimming', endpoint: '/api/workouts/swimming', note: 'Pool endurance, dryland pull strength, and shoulder mobility.' },
  { key: 'cycling', label: 'Cycling', endpoint: '/api/workouts/cycling', note: 'Aerobic cadence blocks, quad endurance, and hip mobility.' },
  { key: 'athletics', label: 'Athletics / Running', endpoint: '/api/workouts/athletics', note: 'Track sprints, running mechanics, and stamina conditioning.' },
  { key: 'long jump', label: 'Long Jump', endpoint: '/api/workouts/long-jump', note: 'Approach speed, single-leg takeoff power, and landing control.' },
  { key: 'shot put', label: 'Shot Put', endpoint: '/api/workouts/shot-put', note: 'Rotational hip drive, explosive pressing, and trunk bracing.' },
  { key: 'gym', label: 'Gym Workouts', endpoint: '/api/workouts/gym', note: 'Structured beginner-to-advanced hypertrophy, bulk, and shred splits.' },
  { key: 'yoga', label: 'Yoga Library', endpoint: '/api/workouts/yoga', note: 'Beginner, intermediate, and advanced asanas for mobility and recovery.' }
];

const DEFAULT_SUGGESTIONS = [
  'What should I do first?',
  'Check my BMI & daily calories',
  'Recommend a CORE or LEGS workout',
  'Nutrition & hydration tips'
];

const uid = () => crypto.randomUUID();
const nowISO = () => new Date().toISOString();
const todayISO = () => new Date().toISOString().split('T')[0];

function optionalAuthenticate(req, res, next) {
  if (!req.headers.authorization) {
    req.user = null;
    return next();
  }
  return authenticate(req, res, next);
}

function summarizeContext(context) {
  if (!context) return null;
  const hasBodyDetails = Boolean(
    context.details.age &&
    context.details.heightCm &&
    context.details.weightKg &&
    context.details.gender &&
    context.details.activityLevel
  );
  return {
    name: context.user.name,
    role: context.user.role,
    hasBodyDetails,
    bmi: context.metrics.bmi,
    bmiCategory: context.metrics.bmiCategory,
    dailyCalories: context.metrics.dailyCalories,
    simpleStreak: context.simpleStreak.current,
    totalSessions: context.workoutCount + context.simpleSessionCount,
    activePlanTitle: context.activePlan?.title || null
  };
}

async function loadUserContext(userId) {
  const row = await dbGet(
    `SELECT id, name, email, role, streak, workout_done_today,
            preferred_sport AS preferredSport,
            preferred_role AS preferredRole,
            training_category AS trainingCategory,
            goal, experience, is_onboarded AS isOnboarded,
            age, height_cm AS heightCm, weight_kg AS weightKg,
            gender, activity_level AS activityLevel
     FROM users
     WHERE id = ?`,
    [userId]
  );
  if (!row) return null;

  const details = {
    age: row.age ?? null,
    heightCm: row.heightCm ?? null,
    weightKg: row.weightKg ?? null,
    gender: row.gender || null,
    activityLevel: row.activityLevel || null
  };
  const metrics = computeBodyMetrics(details);

  const today = todayISO();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const todayLog = await dbGet(
    'SELECT count FROM simple_workout_streak_logs WHERE user_id = ? AND date = ?',
    [userId, today]
  );
  const yesterdayLog = todayLog
    ? null
    : await dbGet(
        'SELECT count FROM simple_workout_streak_logs WHERE user_id = ? AND date = ?',
        [userId, yesterday]
      );
  const bestRow = await dbGet(
    'SELECT MAX(count) AS max FROM simple_workout_streak_logs WHERE user_id = ?',
    [userId]
  );

  const workoutRow = await dbGet(
    'SELECT COUNT(*) AS count FROM workout_sessions WHERE user_id = ?',
    [userId]
  );
  const simpleSessionRow = await dbGet(
    'SELECT COUNT(*) AS count FROM simple_workout_sessions WHERE user_id = ?',
    [userId]
  );
  const activePlan = await dbGet(
    'SELECT title, sport, duration, sessions_per_week AS sessionsPerWeek, level, focus FROM training_plans WHERE user_id = ? AND is_active = 1 LIMIT 1',
    [userId]
  );

  return {
    user: {
      id: row.id,
      name: row.name || 'Athlete',
      role: row.role || 'customer',
      preferredSport: row.preferredSport || '',
      preferredRole: row.preferredRole || '',
      trainingCategory: row.trainingCategory || '',
      goal: row.goal || '',
      experience: row.experience || '',
      streak: row.streak || 0
    },
    details,
    metrics,
    simpleStreak: {
      current: todayLog?.count ?? yesterdayLog?.count ?? 0,
      best: bestRow?.max || 0,
      completedToday: Boolean(todayLog)
    },
    workoutCount: workoutRow?.count || 0,
    simpleSessionCount: simpleSessionRow?.count || 0,
    activePlan: activePlan || null
  };
}

async function getSampleExercises(focus) {
  const cleanFocus = VALID_FOCUSES.includes(focus) ? focus : 'CORE';
  return dbAll(
    'SELECT name, target_sets, target_reps, description, is_silent_safe FROM simple_workout_exercises WHERE focus = ? ORDER BY "order" ASC LIMIT 6',
    [cleanFocus]
  );
}

function detectRequestedFocus(lower) {
  if (/\bcore\b|abs|plank|dead bug|hollow/.test(lower)) return 'CORE';
  if (/\blegs?\b|squat|lunge|rdl|lower body|wall sit/.test(lower)) return 'LEGS';
  if (/\bupper\b|push[- ]?up|row|pike|shoulder|arms|chest/.test(lower)) return 'UPPER';
  if (/\bmobility\b|stretch|breathing|recovery|flexibility|yoga/.test(lower)) return 'MOBILITY';
  return null;
}

async function buildGuideReply(message, context) {
  const lower = message.toLowerCase();
  const userName = context ? context.user.name : 'there';

  if (/\b(pain|injur|hurt|dizzy|chest pain|fracture|medical|doctor)\b/.test(lower)) {
    return {
      reply: [
        'Safety first: stop any movement immediately if you feel sharp pain, dizziness, or joint discomfort.',
        'For mild stiffness, stick to gentle MOBILITY work (such as Child\'s Pose or Cat-Cow) with slow breathing, and consult a qualified coach or healthcare professional before resuming intense training.'
      ].join('\n\n'),
      suggestions: ['Show MOBILITY exercises', 'Check my BMI & daily calories', 'Nutrition & hydration tips']
    };
  }

  if (/\b(admin|register|sign ?up|login|sign ?in|account|password|secret)\b/.test(lower)) {
    const lines = [
      'Here is how accounts and roles work in KINETIQ:',
      '• Regular User Signup (`POST /api/auth/register`): provide `name`, `email`, and an 8–128 character `password`.',
      '• Administrator Signup (`POST /api/auth/register`): include `role: "admin"` and `adminSecret` matching the server\'s pre-set `ADMIN_REGISTRATION_SECRET` in `.env` (never shared publicly).',
      '• Sign In (`POST /api/auth/login`): enter your email and password (optional `loginAs: "admin"` blocks non-admin accounts with HTTP 403).',
      '• You can test all registration and login flows interactively on the Admin & Auth Tester page (`admin-auth-tester.html`).'
    ];
    return {
      reply: lines.join('\n'),
      suggestions: ['What should I do first?', 'How do I save age, height & weight?', 'Recommend a CORE or LEGS workout']
    };
  }

  if (/\b(bmi|bmr|calorie|calories|tdee|age|height|weight|body|details|metric|metrics)\b/.test(lower)) {
    if (!context) {
      return {
        reply: [
          'You can save your age, height (cm), weight (kg), gender, and activity level on the Body Details page (`user-details.html` / `PUT /api/user-details`).',
          'Sign in first so KINETIQ can store your details in SQLite and automatically calculate your BMI, BMR, and daily calorie estimate.'
        ].join('\n\n'),
        suggestions: ['How do I create an account?', 'What workouts are available?', 'Nutrition & hydration tips']
      };
    }

    const { details, metrics } = context;
    if (!metrics.bmi) {
      return {
        reply: [
          `Hi ${userName}, you haven't saved your height and weight yet.`,
          'Open the Body Details page (`user-details.html`) or send `PUT /api/user-details` with:',
          '• `age` (10–120)\n• `heightCm` (50–280 cm)\n• `weightKg` (20–400 kg)\n• `gender` (`male`, `female`, `other`, `prefer_not_to_say`)\n• `activityLevel` (`sedentary`, `light`, `moderate`, `very`, `extra`)',
          'Once saved, I can personalize your daily calorie and workout guidance right here.'
        ].join('\n\n'),
        suggestions: ['Recommend a CORE or LEGS workout', 'Nutrition & hydration tips', 'Show my progress & streak']
      };
    }

    const lines = [
      `Here are your saved body metrics, ${userName}:`,
      `• Age: ${details.age ?? '—'} yrs | Height: ${details.heightCm} cm | Weight: ${details.weightKg} kg`,
      `• BMI: ${metrics.bmi} (${metrics.bmiCategory})`,
      metrics.bmr != null
        ? `• Estimated BMR: ${metrics.bmr} kcal/day | Daily Calorie Estimate (${details.activityLevel}): ~${metrics.dailyCalories} kcal/day`
        : '• Save age, gender, and activity level too to unlock your BMR and daily calorie estimate.',
      'Tip: You can update these anytime on `user-details.html`. These estimates are general fitness references, not medical advice.'
    ];
    return {
      reply: lines.join('\n'),
      suggestions: ['Nutrition & hydration tips', 'Recommend a CORE or LEGS workout', 'Show my progress & streak']
    };
  }

  const matchedFocus = detectRequestedFocus(lower);
  if (matchedFocus || /\b(drill|simple ?workout|backpack|silent|exercise|workout|routine|split|today)\b/.test(lower)) {
    const focus = matchedFocus || 'CORE';
    const exercises = await getSampleExercises(focus);
    const listText = exercises.map((ex, idx) => (
      `${idx + 1}. ${ex.name} — ${ex.target_sets} sets × ${ex.target_reps}${ex.is_silent_safe ? ' (Silent-safe)' : ''}\n   ${ex.description}`
    )).join('\n');

    const lines = [
      `Here is the ${focus} Simple Workout (Daily Drill) routine (${exercises.length} exercises):`,
      listText,
      '',
      'How to track it via API:',
      `• Start session: \`POST /api/simpleworkout/sessions\` with \`{ "focus": "${focus}" }\``,
      '• Log sets: `PUT /api/simpleworkout/sessions/:sessionId/sets`',
      '• Finish & update streak: `PATCH /api/simpleworkout/sessions/:sessionId/finish`',
      context
        ? `Your current Simple Workout streak: ${context.simpleStreak.current} day(s) (Best: ${context.simpleStreak.best}).`
        : 'Sign in to track sets, backpack load, weekly volume, and daily streaks.'
    ];
    return {
      reply: lines.join('\n'),
      suggestions: [
        focus === 'CORE' ? 'Show LEGS exercises' : 'Show CORE exercises',
        'Show UPPER or MOBILITY exercises',
        'Show my progress & streak'
      ]
    };
  }

  const matchedSport = SPORT_GUIDES.find(s => lower.includes(s.key));
  if (matchedSport || /\b(sport|sports|library|training plan|plan)\b/.test(lower)) {
    if (matchedSport) {
      return {
        reply: [
          `${matchedSport.label}: ${matchedSport.note}`,
          `Backend endpoint: \`GET ${matchedSport.endpoint}\``,
          context?.user.preferredSport
            ? `Your profile currently has Preferred Sport set to **${context.user.preferredSport}** (${context.user.experience || 'Beginner'}).`
            : 'You can pair sport drills with CORE, LEGS, UPPER, or MOBILITY sessions from `/api/simpleworkout`.'
        ].join('\n\n'),
        suggestions: ['Show LEGS exercises', 'Show MOBILITY exercises', 'Nutrition & hydration tips']
      };
    }

    const sportSummary = SPORT_GUIDES.map(s => `• ${s.label} (\`${s.endpoint}\`)`).join('\n');
    return {
      reply: [
        'KINETIQ includes structured routines across 4 Daily Drill focuses and 10 sport/fitness libraries:',
        sportSummary
      ].join('\n'),
      suggestions: ['Tell me about Cricket training', 'Tell me about Gym workouts', 'Recommend a CORE or LEGS workout']
    };
  }

  if (/\b(nutrition|diet|food|eat|protein|water|hydrat|meal|macro)\b/.test(lower)) {
    const calorieHint = context?.metrics?.dailyCalories
      ? `Based on your saved profile, your estimated daily energy need is around **${context.metrics.dailyCalories} kcal/day** (${context.metrics.bmiCategory}).`
      : 'Save your age, height, weight, and activity level on `user-details.html` if you want an estimated daily calorie target.';
    return {
      reply: [
        'KINETIQ Nutrition Guide highlights (`GET /api/nutrition`):',
        '1. **Sports Nutrition**: Center meals on complex carbs before training and balanced meals afterward.',
        '2. **Protein & Recovery**: Include a steady protein source at each meal to support muscle repair.',
        '3. **Hydration**: Drink water consistently throughout the day, during exercise, and after sessions.',
        '4. **Balanced Diet**: Combine fruits/vegetables, whole grains, healthy fats, and lean proteins.',
        calorieHint
      ].join('\n'),
      suggestions: ['Check my BMI & daily calories', 'Recommend a CORE or LEGS workout', 'Show MOBILITY exercises']
    };
  }

  if (/\b(progress|streak|history|stat|stats|summary|how am i doing|volume)\b/.test(lower)) {
    if (!context) {
      return {
        reply: 'Sign in first so I can read your saved workout sessions, daily streak, training plan, and body metrics.',
        suggestions: ['How do I create an account?', 'What should I do first?', 'Recommend a CORE or LEGS workout']
      };
    }

    const lines = [
      `Progress summary for ${userName}:`,
      `• Simple Workout Streak: ${context.simpleStreak.current} day(s) (Best: ${context.simpleStreak.best}, Done today: ${context.simpleStreak.completedToday ? 'Yes' : 'Not yet'})`,
      `• Completed / Logged Sessions: ${context.simpleSessionCount} Simple Workout session(s), ${context.workoutCount} general workout session(s)`,
      context.activePlan
        ? `• Active Training Plan: ${context.activePlan.title} (${context.activePlan.sport} · ${context.activePlan.duration})`
        : '• Active Training Plan: None selected yet',
      context.metrics.bmi
        ? `• Body Metrics: BMI ${context.metrics.bmi} (${context.metrics.bmiCategory}), ~${context.metrics.dailyCalories ?? '—'} kcal/day`
        : '• Body Metrics: Not saved yet — fill in age, height, and weight on `user-details.html`.'
    ];
    return {
      reply: lines.join('\n'),
      suggestions: ['Recommend a CORE or LEGS workout', 'Check my BMI & daily calories', 'Nutrition & hydration tips']
    };
  }

  if (/\b(hi|hello|hey|start|first|guide|help|how to|what can you|menu|tour)\b/.test(lower)) {
    const nextStep = !context
      ? 'Start by signing in or creating a user account on the left (or in `admin-auth-tester.html`).'
      : !context.metrics.bmi
        ? 'Your next best step is filling in your age, height, and weight in `user-details.html` so we can compute your BMI and daily calories.'
        : context.simpleSessionCount === 0
          ? 'Your body details are saved! Try starting your first Simple Workout (`CORE`, `LEGS`, `UPPER`, or `MOBILITY`).'
          : `You are all set up with ${context.simpleSessionCount} Simple Workout session(s) and a ${context.simpleStreak.current}-day streak!`;

    return {
      reply: [
        `Hi ${userName}! I am the KINETIQ Guide.`,
        nextStep,
        'Here is the quick 4-step workflow for using this app:\n1. **Account**: Register or sign in (`admin-auth-tester.html` or the sidebar here).\n2. **Body Details**: Enter age, height, weight, gender, and activity level (`user-details.html`) for BMI & daily calories.\n3. **Workouts & Drills**: Follow Simple Workouts (`CORE`, `LEGS`, `UPPER`, `MOBILITY`) or sport-specific routines (`Cricket`, `Gym`, `Yoga`, etc.).\n4. **Track & Fuel**: Log sessions, backpack weight, streaks, and check nutrition basics.'
      ].join('\n\n'),
      suggestions: [
        'Check my BMI & daily calories',
        'Recommend a CORE or LEGS workout',
        'Show available sports & workouts',
        'How does Admin signup work?'
      ]
    };
  }

  return {
    reply: [
      `I can guide you through KINETIQ, ${userName}! Ask me about:`,
      '• **Getting started**: account creation, admin secret registration, and step-by-step setup\n• **Your body stats**: BMI, BMR, and daily calorie estimate from age, height, and weight\n• **Daily Drills (Simple Workout)**: CORE, LEGS, UPPER, or MOBILITY exercises and streak tracking\n• **Sports & Fitness**: Cricket, Badminton, Tennis, Swimming, Cycling, Gym, Yoga, and Nutrition',
      'Pick one of the quick prompts below or type what you want help with.'
    ].join('\n\n'),
    suggestions: DEFAULT_SUGGESTIONS
  };
}

async function tryGeminiReply(message, context, recentHistory) {
  const apiKey = typeof process.env.GEMINI_API_KEY === 'string' ? process.env.GEMINI_API_KEY.trim() : '';
  if (!apiKey) return null;

  const model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const summary = summarizeContext(context);
  const systemPrompt = [
    'You are the KINETIQ User Guide Chatbot inside a fitness & sports backend app.',
    'Help the user navigate the app clearly and concisely (max ~150 words).',
    'Never invent user metrics or claim medical authority. Remind users to stop on sharp pain.',
    'Available pages/routes in this project: admin-auth-tester.html (/api/auth), user-details.html (/api/user-details), Simple Workout (/api/simpleworkout for CORE, LEGS, UPPER, MOBILITY), Nutrition (/api/nutrition), and Sports/Gym/Yoga (/api/workouts/*).',
    summary
      ? `Signed-in user context (do not expose raw internals): ${JSON.stringify(summary)}`
      : 'User is currently browsing as a guest (not signed in).'
  ].join('\n');

  const contents = [];
  for (const item of recentHistory.slice(-6)) {
    contents.push({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.message }]
    });
  }
  contents.push({ role: 'user', parts: [{ text: message }] });

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 350 }
      })
    });
    if (!response.ok) return null;
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts
      ?.map(part => part?.text || '')
      .join('')
      .trim();
    if (!text) return null;

    return {
      reply: text,
      source: 'gemini',
      suggestions: DEFAULT_SUGGESTIONS
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

router.get('/starter', optionalAuthenticate, async (req, res) => {
  try {
    const context = req.user ? await loadUserContext(req.user.id) : null;
    const welcome = context
      ? `Welcome back, ${context.user.name}! Ask me anything about your body metrics, workouts, nutrition, or how to use KINETIQ.`
      : 'Welcome to KINETIQ! I can guide you step-by-step through registration, body metrics (age/height/weight), workouts, and nutrition. Sign in anytime to save your chat and get personalized coaching.';

    res.json({
      welcome,
      aiEnabled: Boolean(typeof process.env.GEMINI_API_KEY === 'string' && process.env.GEMINI_API_KEY.trim()),
      authenticated: Boolean(context),
      contextSummary: summarizeContext(context),
      suggestions: DEFAULT_SUGGESTIONS
    });
  } catch {
    res.status(500).json({ error: 'Could not load chatbot starter info.' });
  }
});

router.get('/history', authenticate, async (req, res) => {
  const rawLimit = req.query.limit ?? '50';
  const limit = Number.parseInt(rawLimit, 10);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'limit must be an integer between 1 and 100.' });
  }

  try {
    const rows = await dbAll(
      `SELECT id, role, message, source, suggestions_json AS suggestionsJson, created_at AS createdAt
       FROM chat_messages
       WHERE user_id = ?
       ORDER BY created_at DESC, rowid DESC
       LIMIT ?`,
      [req.user.id, limit]
    );
    const messages = rows.reverse().map(row => {
      let suggestions = [];
      try { suggestions = JSON.parse(row.suggestionsJson || '[]'); } catch {}
      return {
        id: row.id,
        role: row.role,
        message: row.message,
        source: row.source,
        suggestions,
        createdAt: row.createdAt
      };
    });
    res.json({ messages });
  } catch {
    res.status(500).json({ error: 'Could not load chat history.' });
  }
});

router.delete('/history', authenticate, async (req, res) => {
  try {
    const result = await dbRun('DELETE FROM chat_messages WHERE user_id = ?', [req.user.id]);
    res.json({ message: 'Chat history cleared.', deletedCount: result.changes });
  } catch {
    res.status(500).json({ error: 'Could not clear chat history.' });
  }
});

router.post('/message', optionalAuthenticate, async (req, res) => {
  const rawMessage = req.body?.message;
  if (typeof rawMessage !== 'string' || !rawMessage.trim()) {
    return res.status(400).json({ error: 'Message text is required.' });
  }
  const cleanMessage = rawMessage.trim();
  if (cleanMessage.length > 1000) {
    return res.status(400).json({ error: 'Message must be 1000 characters or fewer.' });
  }

  try {
    const context = req.user ? await loadUserContext(req.user.id) : null;
    const recentHistory = req.user
      ? (await dbAll(
          `SELECT role, message
           FROM chat_messages
           WHERE user_id = ?
           ORDER BY created_at DESC, rowid DESC
           LIMIT 6`,
          [req.user.id]
        )).reverse()
      : [];

    const geminiResult = await tryGeminiReply(cleanMessage, context, recentHistory);
    const guideResult = geminiResult || {
      ...(await buildGuideReply(cleanMessage, context)),
      source: 'guide'
    };

    const userTimestamp = nowISO();
    const assistantTimestamp = new Date(Date.now() + 1).toISOString();
    const userMsg = {
      id: uid(),
      role: 'user',
      message: cleanMessage,
      source: 'user',
      suggestions: [],
      createdAt: userTimestamp
    };
    const assistantMsg = {
      id: uid(),
      role: 'assistant',
      message: guideResult.reply,
      source: guideResult.source,
      suggestions: guideResult.suggestions || [],
      createdAt: assistantTimestamp
    };

    if (req.user) {
      await dbRun(
        `INSERT INTO chat_messages (id, user_id, role, message, source, suggestions_json, created_at)
         VALUES (?, ?, 'user', ?, 'user', '[]', ?)`,
        [userMsg.id, req.user.id, userMsg.message, userMsg.createdAt]
      );
      await dbRun(
        `INSERT INTO chat_messages (id, user_id, role, message, source, suggestions_json, created_at)
         VALUES (?, ?, 'assistant', ?, ?, ?, ?)`,
        [
          assistantMsg.id,
          req.user.id,
          assistantMsg.message,
          assistantMsg.source,
          JSON.stringify(assistantMsg.suggestions),
          assistantMsg.createdAt
        ]
      );
    }

    res.status(201).json({
      saved: Boolean(req.user),
      reply: assistantMsg.message,
      source: assistantMsg.source,
      suggestions: assistantMsg.suggestions,
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      contextSummary: summarizeContext(context)
    });
  } catch {
    res.status(500).json({ error: 'Could not generate a chatbot response.' });
  }
});

module.exports = router;
