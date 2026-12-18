const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const authenticate = require('../middleware/auth');
const { dbGet, dbAll, dbRun } = require('../utils/dbHelpers');

const VALID_FOCUSES = ['CORE', 'LEGS', 'UPPER', 'MOBILITY'];
const VALID_SET_STATUSES = new Set(['PENDING', 'COMPLETED', 'SKIPPED']);

const uid = () => crypto.randomUUID();
const nowISO = () => new Date().toISOString();
const todayISO = () => new Date().toISOString().split('T')[0];

function normalizeFocus(value) {
  if (typeof value !== 'string') return '';
  const clean = value.trim().toUpperCase();
  return VALID_FOCUSES.includes(clean) ? clean : '';
}

function parseOptionalInt(value, { label, min, max }) {
  if (value === undefined || value === null) return { value: null };
  if (typeof value === 'boolean' || value === '' || !Number.isInteger(value) || value < min || value > max) {
    return { error: `${label} must be a whole number between ${min} and ${max}.` };
  }
  return { value };
}

function parseOptionalFlag(value, label) {
  if (typeof value === 'boolean') return { value: value ? 1 : 0 };
  if (value === 0 || value === 1) return { value };
  return { error: `${label} must be true/false or 0/1.` };
}

async function updateStreak(userId) {
  const today = todayISO();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const existing = await dbGet(
    'SELECT count FROM simple_workout_streak_logs WHERE user_id = ? AND date = ?',
    [userId, today]
  );
  if (existing) return existing.count;

  const yesterdayLog = await dbGet(
    'SELECT count FROM simple_workout_streak_logs WHERE user_id = ? AND date = ?',
    [userId, yesterday]
  );
  const newCount = yesterdayLog ? yesterdayLog.count + 1 : 1;
  await dbRun(
    'INSERT INTO simple_workout_streak_logs (user_id, date, count) VALUES (?, ?, ?)',
    [userId, today, newCount]
  );
  return newCount;
}

// ────────────────── LIBRARY ROUTES ──────────────────
router.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'KINETIQ Simple Workout (Daily Drill)',
    focuses: VALID_FOCUSES,
    endpoints: [
      'GET /library',
      'GET /library/:focus',
      'POST /sessions',
      'GET /sessions',
      'GET /sessions/:sessionId',
      'PUT /sessions/:sessionId/sets',
      'PATCH /sessions/:sessionId/finish',
      'POST /progress/backpack',
      'GET /progress/backpack',
      'GET /progress/volume',
      'GET /progress/streak',
      'GET /settings',
      'PATCH /settings'
    ]
  });
});

router.get('/library', async (req, res) => {
  try {
    const exercises = await dbAll(
      'SELECT * FROM simple_workout_exercises ORDER BY focus ASC, "order" ASC'
    );
    res.json({ focuses: VALID_FOCUSES, exercises });
  } catch {
    res.status(500).json({ error: 'Could not load exercise library.' });
  }
});

router.get('/library/:focus', async (req, res) => {
  const focus = normalizeFocus(req.params.focus);
  if (!focus) {
    return res.status(400).json({ error: 'Invalid focus. Use CORE, LEGS, UPPER, or MOBILITY.' });
  }
  try {
    const exercises = await dbAll(
      'SELECT * FROM simple_workout_exercises WHERE focus = ? ORDER BY "order" ASC',
      [focus]
    );
    res.json({ focus, exercises });
  } catch {
    res.status(500).json({ error: 'Could not load exercises for this focus.' });
  }
});

// Require authentication for personal sessions, progress logs, and settings.
router.use(authenticate);

// ────────────────── WORKOUT SESSION ROUTES ──────────────────
router.post('/sessions', async (req, res) => {
  const focus = normalizeFocus(req.body?.focus);
  if (!focus) {
    return res.status(400).json({ error: 'Invalid focus. Use CORE, LEGS, UPPER, or MOBILITY.' });
  }

  try {
    const exercises = await dbAll(
      'SELECT id, name, target_sets, target_reps FROM simple_workout_exercises WHERE focus = ? ORDER BY "order" ASC',
      [focus]
    );
    if (!exercises.length) {
      return res.status(404).json({ error: 'No exercises found for this focus.' });
    }

    const sessionId = uid();
    const startedAt = nowISO();

    await dbRun('BEGIN IMMEDIATE TRANSACTION');
    try {
      await dbRun(
        'INSERT INTO simple_workout_sessions (id, user_id, focus, started_at) VALUES (?, ?, ?, ?)',
        [sessionId, req.user.id, focus, startedAt]
      );

      for (const ex of exercises) {
        for (let setNum = 1; setNum <= ex.target_sets; setNum += 1) {
          await dbRun(
            `INSERT INTO simple_workout_session_sets
             (id, session_id, exercise_id, set_number, target_reps, status)
             VALUES (?, ?, ?, ?, ?, 'PENDING')`,
            [uid(), sessionId, ex.id, setNum, ex.target_reps]
          );
        }
      }

      await dbRun('COMMIT');
    } catch (txErr) {
      await dbRun('ROLLBACK').catch(() => {});
      throw txErr;
    }

    const session = await dbGet('SELECT * FROM simple_workout_sessions WHERE id = ?', [sessionId]);
    const sets = await dbAll(
      `SELECT se.*, e.name, e.is_silent_safe
       FROM simple_workout_session_sets se
       JOIN simple_workout_exercises e ON se.exercise_id = e.id
       WHERE se.session_id = ?
       ORDER BY e."order" ASC, se.set_number ASC`,
      [sessionId]
    );

    res.status(201).json({ session, sets });
  } catch {
    res.status(500).json({ error: 'Could not start workout session.' });
  }
});

router.get('/sessions', async (req, res) => {
  const { cursor, limit: rawLimit = '20', focus: rawFocus } = req.query;
  const limit = Number.parseInt(rawLimit, 10);
  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'limit must be an integer between 1 and 100.' });
  }

  let focus = '';
  if (rawFocus !== undefined && rawFocus !== '') {
    focus = normalizeFocus(rawFocus);
    if (!focus) {
      return res.status(400).json({ error: 'Invalid focus filter.' });
    }
  }

  try {
    let sql = 'SELECT * FROM simple_workout_sessions WHERE user_id = ?';
    const params = [req.user.id];

    if (focus) {
      sql += ' AND focus = ?';
      params.push(focus);
    }

    if (cursor) {
      const cursorRow = await dbGet(
        'SELECT started_at FROM simple_workout_sessions WHERE id = ? AND user_id = ?',
        [String(cursor), req.user.id]
      );
      if (!cursorRow) {
        return res.status(400).json({ error: 'Invalid pagination cursor.' });
      }
      sql += ' AND (started_at < ? OR (started_at = ? AND id < ?))';
      params.push(cursorRow.started_at, cursorRow.started_at, String(cursor));
    }

    sql += ' ORDER BY started_at DESC, id DESC LIMIT ?';
    params.push(limit + 1);

    const sessions = await dbAll(sql, params);
    let nextCursor = null;
    if (sessions.length > limit) {
      sessions.pop();
      nextCursor = sessions[sessions.length - 1]?.id || null;
    }

    res.json({ sessions, nextCursor });
  } catch {
    res.status(500).json({ error: 'Could not load workout sessions.' });
  }
});

router.get('/sessions/:sessionId', async (req, res) => {
  try {
    const session = await dbGet(
      'SELECT * FROM simple_workout_sessions WHERE id = ? AND user_id = ?',
      [req.params.sessionId, req.user.id]
    );
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }

    const sets = await dbAll(
      `SELECT se.*, e.name, e.is_silent_safe
       FROM simple_workout_session_sets se
       JOIN simple_workout_exercises e ON se.exercise_id = e.id
       WHERE se.session_id = ?
       ORDER BY e."order" ASC, se.set_number ASC`,
      [session.id]
    );

    res.json({ session, sets });
  } catch {
    res.status(500).json({ error: 'Could not load workout session.' });
  }
});

router.put('/sessions/:sessionId/sets', async (req, res) => {
  const { sessionId } = req.params;
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const { exerciseId, setNumber, actualReps, actualWeightLbs, status = 'COMPLETED', restSec } = body;

  if (typeof exerciseId !== 'string' || !exerciseId.trim()) {
    return res.status(400).json({ error: 'exerciseId is required.' });
  }
  if (!Number.isInteger(setNumber) || setNumber < 1 || setNumber > 50) {
    return res.status(400).json({ error: 'setNumber must be a valid positive integer.' });
  }

  const cleanStatus = typeof status === 'string' ? status.trim().toUpperCase() : '';
  if (!VALID_SET_STATUSES.has(cleanStatus)) {
    return res.status(400).json({ error: 'status must be PENDING, COMPLETED, or SKIPPED.' });
  }

  const repsCheck = parseOptionalInt(actualReps, { label: 'actualReps', min: 0, max: 10000 });
  if (repsCheck.error) return res.status(400).json({ error: repsCheck.error });

  let cleanWeight = null;
  if (actualWeightLbs !== undefined && actualWeightLbs !== null) {
    if (
      typeof actualWeightLbs !== 'number' ||
      !Number.isFinite(actualWeightLbs) ||
      actualWeightLbs < 0 ||
      actualWeightLbs > 2000
    ) {
      return res.status(400).json({ error: 'actualWeightLbs must be a number between 0 and 2000.' });
    }
    cleanWeight = Math.round(actualWeightLbs * 10) / 10;
  }

  const restCheck = parseOptionalInt(restSec, { label: 'restSec', min: 0, max: 3600 });
  if (restCheck.error) return res.status(400).json({ error: restCheck.error });

  try {
    const session = await dbGet(
      'SELECT id, finished_at FROM simple_workout_sessions WHERE id = ? AND user_id = ?',
      [sessionId, req.user.id]
    );
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    if (session.finished_at) {
      return res.status(400).json({ error: 'Cannot modify sets on a finished session.' });
    }

    const result = await dbRun(
      `UPDATE simple_workout_session_sets
       SET actual_reps = ?, actual_weight_lbs = ?, status = ?, rest_sec = ?
       WHERE session_id = ? AND exercise_id = ? AND set_number = ?`,
      [repsCheck.value, cleanWeight, cleanStatus, restCheck.value, sessionId, exerciseId.trim(), setNumber]
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Set not found.' });
    }

    const updatedSet = await dbGet(
      `SELECT * FROM simple_workout_session_sets
       WHERE session_id = ? AND exercise_id = ? AND set_number = ?`,
      [sessionId, exerciseId.trim(), setNumber]
    );

    res.json({ success: true, set: updatedSet });
  } catch {
    res.status(500).json({ error: 'Could not update set.' });
  }
});

router.patch('/sessions/:sessionId/finish', async (req, res) => {
  const { sessionId } = req.params;
  const rawNotes = req.body?.notes;
  if (rawNotes !== undefined && rawNotes !== null && (typeof rawNotes !== 'string' || rawNotes.length > 500)) {
    return res.status(400).json({ error: 'notes must be text up to 500 characters.' });
  }
  const cleanNotes = typeof rawNotes === 'string' && rawNotes.trim() ? rawNotes.trim() : null;

  try {
    const session = await dbGet(
      'SELECT * FROM simple_workout_sessions WHERE id = ? AND user_id = ?',
      [sessionId, req.user.id]
    );
    if (!session) {
      return res.status(404).json({ error: 'Session not found.' });
    }
    if (session.finished_at) {
      return res.status(400).json({ error: 'Session is already finished.' });
    }

    const finishedAt = nowISO();
    const startMs = Date.parse(session.started_at);
    const durationSec = Number.isFinite(startMs)
      ? Math.max(0, Math.floor((Date.parse(finishedAt) - startMs) / 1000))
      : 0;

    await dbRun(
      'UPDATE simple_workout_sessions SET finished_at = ?, duration_sec = ?, notes = ? WHERE id = ?',
      [finishedAt, durationSec, cleanNotes, sessionId]
    );

    const streak = await updateStreak(req.user.id);
    const updatedSession = await dbGet('SELECT * FROM simple_workout_sessions WHERE id = ?', [sessionId]);

    res.json({ session: updatedSession, streak });
  } catch {
    res.status(500).json({ error: 'Could not finish workout session.' });
  }
});

// ────────────────── PROGRESS & BACKPACK ROUTES ──────────────────
router.post('/progress/backpack', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const focus = normalizeFocus(body.focus);
  if (!focus) {
    return res.status(400).json({ error: 'focus must be CORE, LEGS, UPPER, or MOBILITY.' });
  }

  const weightLbs = Number(body.weightLbs);
  if (
    body.weightLbs === undefined ||
    body.weightLbs === null ||
    body.weightLbs === '' ||
    typeof body.weightLbs === 'boolean' ||
    !Number.isFinite(weightLbs) ||
    weightLbs <= 0 ||
    weightLbs > 500
  ) {
    return res.status(400).json({ error: 'weightLbs must be a number between 0.1 and 500.' });
  }

  if (body.note !== undefined && body.note !== null && (typeof body.note !== 'string' || body.note.length > 200)) {
    return res.status(400).json({ error: 'note must be text up to 200 characters.' });
  }

  const log = {
    id: uid(),
    user_id: req.user.id,
    focus,
    weight_lbs: Math.round(weightLbs * 10) / 10,
    note: typeof body.note === 'string' && body.note.trim() ? body.note.trim() : null,
    logged_at: nowISO()
  };

  try {
    await dbRun(
      'INSERT INTO simple_workout_backpack_logs (id, user_id, focus, weight_lbs, note, logged_at) VALUES (?, ?, ?, ?, ?, ?)',
      [log.id, log.user_id, log.focus, log.weight_lbs, log.note, log.logged_at]
    );
    res.status(201).json({ log });
  } catch {
    res.status(500).json({ error: 'Could not save backpack log.' });
  }
});

router.get('/progress/backpack', async (req, res) => {
  try {
    const logs = await dbAll(
      'SELECT * FROM simple_workout_backpack_logs WHERE user_id = ? ORDER BY logged_at ASC',
      [req.user.id]
    );
    const progress = logs.reduce((acc, row) => {
      if (!acc[row.focus]) acc[row.focus] = [];
      acc[row.focus].push({
        id: row.id,
        date: row.logged_at,
        weight: row.weight_lbs,
        note: row.note
      });
      return acc;
    }, {});
    res.json({ progress });
  } catch {
    res.status(500).json({ error: 'Could not load backpack progress.' });
  }
});

router.get('/progress/volume', async (req, res) => {
  try {
    const rows = await dbAll(
      `SELECT ws.started_at, se.actual_reps, se.actual_weight_lbs
       FROM simple_workout_sessions ws
       JOIN simple_workout_session_sets se ON ws.id = se.session_id
       WHERE ws.user_id = ?
         AND ws.finished_at IS NOT NULL
         AND se.actual_reps IS NOT NULL
         AND se.actual_weight_lbs IS NOT NULL`,
      [req.user.id]
    );

    const weeklyVolume = rows.reduce((acc, row) => {
      const date = new Date(row.started_at);
      if (Number.isNaN(date.getTime())) return acc;
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(date.getUTCDate() - date.getUTCDay());
      const weekKey = date.toISOString().split('T')[0];
      const vol = row.actual_reps * row.actual_weight_lbs;
      acc[weekKey] = Math.round(((acc[weekKey] || 0) + vol) * 10) / 10;
      return acc;
    }, {});

    res.json({ weeklyVolume });
  } catch {
    res.status(500).json({ error: 'Could not calculate training volume.' });
  }
});

router.get('/progress/streak', async (req, res) => {
  try {
    const today = todayISO();
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    const todayLog = await dbGet(
      'SELECT count FROM simple_workout_streak_logs WHERE user_id = ? AND date = ?',
      [req.user.id, today]
    );
    const yesterdayLog = todayLog
      ? null
      : await dbGet(
          'SELECT count FROM simple_workout_streak_logs WHERE user_id = ? AND date = ?',
          [req.user.id, yesterday]
        );
    const bestRow = await dbGet(
      'SELECT MAX(count) AS max FROM simple_workout_streak_logs WHERE user_id = ?',
      [req.user.id]
    );

    res.json({
      current: todayLog?.count ?? yesterdayLog?.count ?? 0,
      best: bestRow?.max || 0,
      completedToday: Boolean(todayLog)
    });
  } catch {
    res.status(500).json({ error: 'Could not load streak.' });
  }
});

// ────────────────── SETTINGS ROUTES ──────────────────
async function ensureAndLoadSettings(userId) {
  await dbRun('INSERT OR IGNORE INTO simple_workout_settings (user_id) VALUES (?)', [userId]);
  return dbGet('SELECT * FROM simple_workout_settings WHERE user_id = ?', [userId]);
}

router.get(['/settings', '/user/settings'], async (req, res) => {
  try {
    const settings = await ensureAndLoadSettings(req.user.id);
    res.json({ settings });
  } catch {
    res.status(500).json({ error: 'Could not load settings.' });
  }
});

router.patch(['/settings', '/user/settings'], async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const updates = [];
  const values = [];

  if (body.workSec !== undefined) {
    const check = parseOptionalInt(body.workSec, { label: 'workSec', min: 5, max: 600 });
    if (check.error) return res.status(400).json({ error: check.error });
    updates.push('work_sec = ?');
    values.push(check.value);
  }

  if (body.restSec !== undefined) {
    const check = parseOptionalInt(body.restSec, { label: 'restSec', min: 5, max: 600 });
    if (check.error) return res.status(400).json({ error: check.error });
    updates.push('rest_sec = ?');
    values.push(check.value);
  }

  const flagFields = [
    ['silentMode', 'silent_mode'],
    ['hapticEnabled', 'haptic_enabled'],
    ['wakeLockEnabled', 'wake_lock_enabled']
  ];
  for (const [key, column] of flagFields) {
    if (body[key] === undefined) continue;
    const check = parseOptionalFlag(body[key], key);
    if (check.error) return res.status(400).json({ error: check.error });
    updates.push(`${column} = ?`);
    values.push(check.value);
  }

  if (body.timezone !== undefined) {
    if (typeof body.timezone !== 'string' || !body.timezone.trim() || body.timezone.trim().length > 80) {
      return res.status(400).json({ error: 'timezone must be a non-empty string up to 80 characters.' });
    }
    updates.push('timezone = ?');
    values.push(body.timezone.trim());
  }

  try {
    await ensureAndLoadSettings(req.user.id);
    if (updates.length) {
      values.push(req.user.id);
      await dbRun(`UPDATE simple_workout_settings SET ${updates.join(', ')} WHERE user_id = ?`, values);
    }
    const settings = await dbGet('SELECT * FROM simple_workout_settings WHERE user_id = ?', [req.user.id]);
    res.json({ settings });
  } catch {
    res.status(500).json({ error: 'Could not update settings.' });
  }
});

module.exports = router;
