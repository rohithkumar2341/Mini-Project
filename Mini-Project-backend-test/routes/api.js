
const express = require('express');
const router = express.Router();
const db = require('../db');
const authenticate = require('../middleware/auth');

// Protect all routes in this file.
router.use(authenticate);

function getDateStrings() {
    const now = Date.now();
    const today = new Date(now).toISOString().split('T')[0];
    const yesterday = new Date(now - 86400000).toISOString().split('T')[0];
    return { today, yesterday };
}

function isValidDateString(value) {
    if (typeof value !== 'string' || value.length !== 10 || value[4] !== '-' || value[7] !== '-') {
        return false;
    }

    const [year, month, day] = value.split('-').map(Number);
    if (![year, month, day].every(Number.isInteger)) return false;

    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day;
}

function parseNonNegativeNumber(value, fieldName) {
    const num = Number(value);

    if (
        value === null ||
        value === '' ||
        typeof value === 'boolean' ||
        !Number.isFinite(num) ||
        num < 0
    ) {
        return { error: `${fieldName} must be a non-negative number` };
    }

    return { value: num };
}

// GET AND UPDATE THE SIGNED-IN USER PROFILE
router.get('/profile', (req, res) => {
    db.get(
        `SELECT id, name, email,
                preferred_sport AS preferredSport,
                preferred_role AS preferredRole,
                training_category AS trainingCategory,
                goal, experience,
                is_onboarded AS isOnboarded,
                role
         FROM users WHERE id = ?`,
        [req.user.id],
        (err, user) => {
            if (err) return res.status(500).json({ error: 'Could not load profile.' });
            if (!user) return res.status(404).json({ error: 'User not found.' });
            const role = user.role || 'customer';
            res.json({
                user: {
                    ...user,
                    role,
                    isOnboarded: role === 'admin' ? true : Boolean(user.isOnboarded)
                }
            });
        }
    );
});

router.put('/profile', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const allowed = {
        name: 'name',
        preferredSport: 'preferred_sport',
        preferredRole: 'preferred_role',
        trainingCategory: 'training_category',
        goal: 'goal',
        experience: 'experience',
        isOnboarded: 'is_onboarded'
    };
    const updates = [];
    const values = [];

    for (const [field, column] of Object.entries(allowed)) {
        if (!Object.prototype.hasOwnProperty.call(body, field)) continue;
        const value = body[field];
        if (field === 'isOnboarded') {
            if (typeof value !== 'boolean') {
                return res.status(400).json({ error: 'Onboarding status must be true or false.' });
            }
            updates.push(`${column} = ?`);
            values.push(value ? 1 : 0);
        } else {
            if (typeof value !== 'string' || value.trim().length > (field === 'name' ? 60 : 120)) {
                return res.status(400).json({ error: `${field} is invalid.` });
            }
            if (field === 'name' && value.trim().length < 2) {
                return res.status(400).json({ error: 'Name must contain at least 2 characters.' });
            }
            if (field === 'trainingCategory' && value.trim() !== '' && !['Sports', 'Yoga', 'Gym Workouts', 'Home Workouts', 'General Fitness'].includes(value.trim())) {
                return res.status(400).json({ error: 'Training category is not supported.' });
            }
            if (field === 'goal' && ![
                'Build Explosive Speed & Power',
                'Increase Mobility & Injury Prevention',
                'Improve Aerobic Engine & Stamina',
                'Build Strength & Movement Confidence'
            ].includes(value.trim())) {
                return res.status(400).json({ error: 'Training goal is not supported.' });
            }
            if (field === 'experience' && !['Beginner', 'Intermediate', 'Advanced'].includes(value.trim())) {
                return res.status(400).json({ error: 'Training experience is not supported.' });
            }
            updates.push(`${column} = ?`);
            values.push(value.trim());
        }
    }

    if (!updates.length) {
        return res.status(400).json({ error: 'No profile changes were supplied.' });
    }

    values.push(req.user.id);
    db.run(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values, function (err) {
        if (err) return res.status(500).json({ error: 'Could not save profile.' });
        db.get(
            `SELECT id, name, email,
                    preferred_sport AS preferredSport,
                    preferred_role AS preferredRole,
                    training_category AS trainingCategory,
                    goal, experience,
                    is_onboarded AS isOnboarded,
                    role
             FROM users WHERE id = ?`,
            [req.user.id],
            (readErr, user) => {
                if (readErr) return res.status(500).json({ error: 'Profile saved but could not be reloaded.' });
                const role = user.role || 'customer';
                res.json({
                    message: 'Profile updated successfully.',
                    user: {
                        ...user,
                        role,
                        isOnboarded: role === 'admin' ? true : Boolean(user.isOnboarded)
                    }
                });
            }
        );
    });
});

// WORKOUT SESSION HISTORY
router.get('/workout-sessions', (req, res) => {
    db.all(
        `SELECT id, client_session_id AS clientSessionId, name, category, training_category AS trainingCategory,
                sport_name AS sportName, role_name AS roleName, type, session_date AS date,
                duration_seconds AS durationSecs, sets, reps
         FROM workout_sessions
         WHERE user_id = ?
         ORDER BY session_date DESC, id DESC`,
        [req.user.id],
        (err, sessions) => {
            if (err) return res.status(500).json({ error: 'Could not load workout sessions.' });
            res.json({ sessions });
        }
    );
});

router.post('/workout-sessions', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { name, category = '', trainingCategory = '', sportName = null, roleName = null, type = 'exercise', date, durationSecs = 0, sets = 0, reps = 0, clientSessionId } = body;

    if (typeof name !== 'string' || !name.trim() || name.trim().length > 120) {
        return res.status(400).json({ error: 'A valid workout name is required.' });
    }
    if (!isValidDateString(date)) {
        return res.status(400).json({ error: 'Session date must be a real calendar date in YYYY-MM-DD format.' });
    }
    const allowedTrainingCategories = new Set(['Sports', 'Yoga', 'Gym Workouts', 'Home Workouts', 'General Fitness']);
    if (typeof category !== 'string' || category.length > 80 || typeof trainingCategory !== 'string' || trainingCategory.length > 80 || (trainingCategory !== '' && !allowedTrainingCategories.has(trainingCategory)) || (sportName !== null && (typeof sportName !== 'string' || sportName.length > 80)) || (roleName !== null && (typeof roleName !== 'string' || roleName.length > 80)) || typeof type !== 'string' || type.length > 40) {
        return res.status(400).json({ error: 'Workout category or type is invalid.' });
    }
    if (clientSessionId !== undefined &&
        (typeof clientSessionId !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(clientSessionId))) {
        return res.status(400).json({ error: 'Session identifier is invalid.' });
    }

    const numericFields = { durationSecs, sets, reps };
    for (const [field, value] of Object.entries(numericFields)) {
        if (!Number.isInteger(value) || value < 0 || value > 100000) {
            return res.status(400).json({ error: `${field} must be a valid non-negative whole number.` });
        }
    }

    db.run(
        `INSERT OR IGNORE INTO workout_sessions
         (user_id, client_session_id, name, category, training_category, sport_name, role_name, type, session_date, duration_seconds, sets, reps)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, clientSessionId || null, name.trim(), category, trainingCategory, sportName, roleName, type, date, durationSecs, sets, reps],
        function (err) {
            if (err) return res.status(500).json({ error: 'Could not save workout session.' });

            const loadSavedSession = () => db.get(
                `SELECT id, client_session_id AS clientSessionId, name, category,
                        training_category AS trainingCategory, sport_name AS sportName, role_name AS roleName, type,
                        session_date AS date, duration_seconds AS durationSecs, sets, reps
                 FROM workout_sessions
                 WHERE user_id = ? AND client_session_id = ?`,
                [req.user.id, clientSessionId],
                (readErr, session) => {
                    if (readErr || !session) return res.status(500).json({ error: 'Could not confirm saved workout session.' });

                    const sameRequest =
                        session.name === name.trim() &&
                        session.category === category &&
                        session.trainingCategory === trainingCategory &&
                        session.sportName === sportName &&
                        session.roleName === roleName &&
                        session.type === type &&
                        session.date === date &&
                        session.durationSecs === durationSecs &&
                        session.sets === sets &&
                        session.reps === reps;

                    if (!sameRequest) {
                        return res.status(409).json({
                            error: 'This session identifier was already used for different workout details. Refresh and submit again.'
                        });
                    }

                    res.status(this.changes === 0 ? 200 : 201).json({ session, alreadySaved: this.changes === 0 });
                }
            );

            if (clientSessionId) return loadSavedSession();

            res.status(201).json({
                session: {
                    id: this.lastID, name: name.trim(), category, trainingCategory, sportName, roleName, type,
                    date, durationSecs, sets, reps
                }
            });
        }
    );
});

// USER TRAINING PLANS
router.get('/training-plans', (req, res) => {
    db.all(
        `SELECT id, plan_key AS planKey, title, sport, duration,
                sessions_per_week AS sessionsPerWeek, level, focus,
                drills_json AS drillsJson, is_active AS isActive         FROM training_plans WHERE user_id = ?
         ORDER BY created_at DESC, id DESC`,
        [req.user.id],
        (err, rows) => {
            if (err) return res.status(500).json({ error: 'Could not load training plans.' });
            const plans = rows.map(row => {
                let drills = [];
                try { drills = JSON.parse(row.drillsJson || '[]'); } catch { drills = []; }
                return { ...row, drills, isActive: Boolean(row.isActive) };
            });
            res.json({ plans });
        }
    );
});

router.post('/training-plans', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { planKey, title, sport, duration, sessionsPerWeek, level, focus, drills = [], activate = false } = body;
    const fields = [planKey, title, sport, duration, sessionsPerWeek, level, focus];
    if (fields.some(value => typeof value !== 'string' || !value.trim() || value.length > 180)) {
        return res.status(400).json({ error: 'Please provide all required training plan details.' });
    }
    if (typeof activate !== 'boolean') {
        return res.status(400).json({ error: 'Activation status must be true or false.' });
    }
    if (!Array.isArray(drills) || drills.length > 30 || drills.some(item => typeof item !== 'string' || item.length > 120)) {
        return res.status(400).json({ error: 'Training plan drills are invalid.' });
    }

    db.serialize(() => {
        db.run('BEGIN IMMEDIATE TRANSACTION', (beginErr) => {
            if (beginErr) return res.status(500).json({ error: 'Could not start training plan update.' });
            const rollback = (message) => db.run('ROLLBACK', () => res.status(500).json({ error: message }));

            const savePlan = () => {
                db.run(
                    `INSERT INTO training_plans
                     (user_id, plan_key, title, sport, duration, sessions_per_week, level, focus, drills_json, is_active)
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                     ON CONFLICT(user_id, plan_key) DO UPDATE SET
                       title=excluded.title, sport=excluded.sport, duration=excluded.duration,
                       sessions_per_week=excluded.sessions_per_week, level=excluded.level,
                       focus=excluded.focus, drills_json=excluded.drills_json,
                       is_active=excluded.is_active`,
                    [req.user.id, planKey, title.trim(), sport.trim(), duration.trim(), sessionsPerWeek.trim(), level.trim(), focus.trim(), JSON.stringify(drills), activate ? 1 : 0],
                    (saveErr) => {
                        if (saveErr) return rollback('Could not save training plan.');
                        db.get(
                            `SELECT id, plan_key AS planKey, title, sport, duration,
                                    sessions_per_week AS sessionsPerWeek, level, focus,
                                    drills_json AS drillsJson, is_active AS isActive
                             FROM training_plans WHERE user_id = ? AND plan_key = ?`,
                            [req.user.id, planKey],
                            (readErr, row) => {
                                if (readErr || !row) return rollback('Plan saved but could not be reloaded.');
                                let savedDrills = [];
                                try { savedDrills = JSON.parse(row.drillsJson || '[]'); } catch {}
                                db.run('COMMIT', (commitErr) => {
                                    if (commitErr) return rollback('Could not finish saving the training plan.');
                                    res.status(201).json({ plan: { ...row, drills: savedDrills, isActive: Boolean(row.isActive) } });
                                });
                            }
                        );
                    }
                );
            };

            if (!activate) return savePlan();
            db.run('UPDATE training_plans SET is_active = 0 WHERE user_id = ?', [req.user.id], (clearErr) => {
                if (clearErr) return rollback('Could not update the active training plan.');
                savePlan();
            });
        });
    });
});

router.put('/training-plans/:planKey/activate', (req, res) => {
    const { planKey } = req.params;

    db.serialize(() => {
        db.run('BEGIN IMMEDIATE TRANSACTION', (beginErr) => {
            if (beginErr) return res.status(500).json({ error: 'Could not start plan activation.' });
            const rollback = (status, message) => db.run('ROLLBACK', () => res.status(status).json({ error: message }));

            db.get(
                'SELECT id FROM training_plans WHERE user_id = ? AND plan_key = ?',
                [req.user.id, planKey],
                (findErr, plan) => {
                    if (findErr) return rollback(500, 'Could not find training plan.');
                    if (!plan) return rollback(404, 'Training plan not found.');

                    db.run('UPDATE training_plans SET is_active = 0 WHERE user_id = ?', [req.user.id], (clearErr) => {
                        if (clearErr) return rollback(500, 'Could not update active training plan.');
                        db.run('UPDATE training_plans SET is_active = 1 WHERE id = ? AND user_id = ?', [plan.id, req.user.id], (activateErr) => {
                            if (activateErr) return rollback(500, 'Could not activate training plan.');
                            db.run('COMMIT', (commitErr) => {
                                if (commitErr) return rollback(500, 'Could not finish plan activation.');
                                res.json({ message: 'Training plan activated.' });
                            });
                        });
                    });
                }
            );
        });
    });
});

// GET USER STATS
router.get('/stats', (req, res) => {
    const requestedDate = req.query.date;
    if (requestedDate !== undefined && !isValidDateString(requestedDate)) {
        return res.status(400).json({ error: 'Date must be a real calendar date in YYYY-MM-DD format.' });
    }
    const today = requestedDate || getDateStrings().today;
    const yesterdayDate = new Date(`${today}T00:00:00Z`);
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
    const yesterday = yesterdayDate.toISOString().slice(0, 10);
    const userId = req.user.id;

    db.get(
        `SELECT streak, workout_done_today, last_active_date
         FROM users WHERE id = ?`,
        [userId],
        (err, userStats) => {
            if (err) return res.status(500).json({ error: 'Could not load stats.' });

            const lastActive = userStats ? userStats.last_active_date : null;
            const workoutDoneToday = Boolean(
                userStats &&
                userStats.workout_done_today === 1 &&
                lastActive === today
            );

            const streakActive = lastActive === today || lastActive === yesterday;
            const currentStreak = userStats && streakActive ? userStats.streak : 0;

            db.get(
                `SELECT
                    SUM(steps) AS totalSteps,
                    SUM(distance) AS totalDistance,
                    SUM(calories) AS totalCalories,
                    SUM(duration_minutes) AS totalDuration
                 FROM activity_logs
                 WHERE user_id = ?`,
                [userId],
                (err, logs) => {
                    if (err) return res.status(500).json({ error: 'Could not load activity.' });

                    db.get(
                        `SELECT COUNT(*) AS totalWorkoutSessions,
                                COALESCE(SUM(duration_seconds), 0) AS totalTrainingSeconds
                         FROM workout_sessions
                         WHERE user_id = ?`,
                        [userId],
                        (sessionErr, training) => {
                            if (sessionErr) return res.status(500).json({ error: 'Could not load workout totals.' });

                            res.json({
                                user: req.user,
                                streak: currentStreak,
                                workoutDoneToday,
                                totalSteps: logs?.totalSteps || 0,
                                totalDistance: logs?.totalDistance || 0,
                                totalCalories: logs?.totalCalories || 0,
                                totalDuration: logs?.totalDuration || 0,
                                totalWorkoutSessions: training?.totalWorkoutSessions || 0,
                                totalTrainingMinutes: Math.round((training?.totalTrainingSeconds || 0) / 60)
                            });
                        }
                    );
                }
            );
        }
    );
});

// STANDINGS LEADERBOARD
router.get('/leaderboard', (req, res) => {
    db.all(
        `SELECT u.id,
                COALESCE(NULLIF(TRIM(u.name), ''), 'Athlete') AS name,
                COALESCE(NULLIF(TRIM(u.preferred_sport), ''), '') AS preferredSport,
                COALESCE(NULLIF(TRIM(u.training_category), ''), 'General Fitness') AS trainingCategory,
                COALESCE(u.streak, 0) AS streak,
                COALESCE(SUM(a.steps), 0) AS totalSteps
         FROM users u
         LEFT JOIN activity_logs a ON a.user_id = u.id
         WHERE u.role = 'customer' AND u.name IS NOT NULL AND TRIM(u.name) != ''
         GROUP BY u.id
         ORDER BY streak DESC, totalSteps DESC, u.id ASC
         LIMIT 10`,
        [],
        (err, rows) => {
            if (err) return res.status(500).json({ error: 'Could not load standings leaderboard.' });
            const standings = (rows || []).map((row, idx) => ({
                rank: idx + 1,
                id: row.id,
                name: row.name,
                sport: row.preferredSport || row.trainingCategory || 'Fitness',
                streak: Number(row.streak) || 0,
                totalSteps: Number(row.totalSteps) || 0,
                isCurrentUser: row.id === req.user.id,
            }));
            res.json({ standings });
        }
    );
});

// GET STEP TOTAL FOR A SPECIFIC LOCAL CALENDAR DATE
router.get('/logs', (req, res) => {
    const date = req.query.date;
    if (!isValidDateString(date)) {
        return res.status(400).json({ error: 'Date must be a real calendar date in YYYY-MM-DD format.' });
    }
    db.get(
        'SELECT COALESCE(SUM(steps), 0) AS steps FROM activity_logs WHERE user_id = ? AND date = ?',
        [req.user.id, date],
        (err, row) => {
            if (err) return res.status(500).json({ error: 'Could not load daily steps.' });
            res.json({ date, steps: row?.steps || 0, goal: 10000 });
        }
    );
});

// GET RECENT DAILY STEP HISTORY
router.get('/logs/history', (req, res) => {
    const { fromDate, toDate } = req.query;
    if (!isValidDateString(fromDate) || !isValidDateString(toDate) || fromDate > toDate) {
        return res.status(400).json({ error: 'A valid fromDate and toDate range is required.' });
    }

    db.all(
        `SELECT date, COALESCE(SUM(steps), 0) AS steps
         FROM activity_logs
         WHERE user_id = ? AND date >= ? AND date <= ?
         GROUP BY date
         ORDER BY date DESC`,
        [req.user.id, fromDate, toDate],
        (err, rows) => {
            if (err) return res.status(500).json({ error: 'Could not load step history.' });
            res.json({ history: rows || [] });
        }
    );
});
// SAVE USER ACTIVITY
router.post('/logs', (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { steps, distance, duration, date, clientRequestId } = body;

    if (date !== undefined && !isValidDateString(date)) {
        return res.status(400).json({ error: 'Activity date must be a real calendar date in YYYY-MM-DD format.' });
    }
    if (clientRequestId !== undefined &&
        (typeof clientRequestId !== 'string' || !/^[a-zA-Z0-9-]{8,80}$/.test(clientRequestId))) {
        return res.status(400).json({ error: 'Activity request identifier is invalid.' });
    }

    if (steps === undefined && distance === undefined) {
        return res.status(400).json({
            error: 'At least one of steps or distance is required'
        });
    }

    const parsedSteps = steps === undefined
        ? { value: 0 }
        : parseNonNegativeNumber(steps, 'steps');

    if (parsedSteps.error) {
        return res.status(400).json({ error: parsedSteps.error });
    }
    if (steps !== undefined && (!Number.isSafeInteger(parsedSteps.value) || parsedSteps.value > 100000)) {
        return res.status(400).json({ error: 'steps must be a whole number between 0 and 100,000.' });
    }

    const parsedDistance = distance === undefined
        ? { value: 0 }
        : parseNonNegativeNumber(distance, 'distance');

    if (parsedDistance.error) {
        return res.status(400).json({ error: parsedDistance.error });
    }

    const parsedDuration = duration === undefined
        ? { value: 15 }
        : parseNonNegativeNumber(duration, 'duration');

    if (parsedDuration.error) {
        return res.status(400).json({ error: parsedDuration.error });
    }

    // Use the device's local date when supplied; retain the UTC fallback for older clients.
    const activityDate = date || getDateStrings().today;

    const cleanSteps = Math.round(parsedSteps.value);
    const cleanDistance = parsedDistance.value;
    const cleanDuration = Math.round(parsedDuration.value);
    const estimatedCalories = Math.round(
        (cleanSteps * 0.045) + (cleanDistance * 60)
    );

    const insertSql = clientRequestId
        ? `INSERT OR IGNORE INTO activity_logs
           (date, steps, distance, calories, duration_minutes, user_id, client_request_id)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        : `INSERT INTO activity_logs
           (date, steps, distance, calories, duration_minutes, user_id)
           VALUES (?, ?, ?, ?, ?, ?)`;
    const insertValues = [
        activityDate, cleanSteps, cleanDistance, estimatedCalories, cleanDuration, req.user.id
    ];
    if (clientRequestId) insertValues.push(clientRequestId);

    db.run(insertSql, insertValues, function (err) {
        if (err) return res.status(500).json({ error: 'Could not save activity.' });

        const inserted = this.changes > 0;
        if (!clientRequestId) {
            return res.status(201).json({
                message: 'Activity logged successfully.',
                id: this.lastID,
                estimatedCalories
            });
        }

        db.get(
            'SELECT id, date, steps, distance, duration_minutes AS durationMinutes FROM activity_logs WHERE user_id = ? AND client_request_id = ?',
            [req.user.id, clientRequestId],
            (readErr, row) => {
                if (readErr || !row) return res.status(500).json({ error: 'Could not confirm saved activity.' });

                if (
                    row.date !== activityDate ||
                    row.steps !== cleanSteps ||
                    Number(row.distance) !== cleanDistance ||
                    row.durationMinutes !== cleanDuration
                ) {
                    return res.status(409).json({
                        error: 'This request identifier was already used for different activity details. Refresh and submit again.'
                    });
                }

                res.status(inserted ? 201 : 200).json({
                    message: inserted ? 'Activity logged successfully.' : 'Activity was already saved.',
                    id: row.id,
                    alreadySaved: !inserted
                });
            }
        );
    });
});

// COMPLETE WORKOUT
router.post('/complete-workout', (req, res) => {
    const requestedDate = req.body?.date;
    const timezoneOffsetMinutes = req.body?.timezoneOffsetMinutes;

    if (!Number.isInteger(timezoneOffsetMinutes) || timezoneOffsetMinutes < -840 || timezoneOffsetMinutes > 840) {
        return res.status(400).json({ error: 'A valid device timezone offset is required.' });
    }
    if (!isValidDateString(requestedDate)) {
        return res.status(400).json({ error: 'Date must be a real calendar date in YYYY-MM-DD format.' });
    }

    // Convert the current UTC time to the device's local calendar date.
    const localToday = new Date(Date.now() - timezoneOffsetMinutes * 60000)
        .toISOString()
        .slice(0, 10);

    // This endpoint records today's completion only; history belongs in workout-sessions.
    if (requestedDate !== localToday) {
        return res.status(400).json({ error: 'Only a workout completed today can update the current streak.' });
    }

    const today = localToday;
    const yesterdayDate = new Date(`${today}T00:00:00Z`);
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
    const yesterday = yesterdayDate.toISOString().slice(0, 10);
    const userId = req.user.id;

    db.get(
        `SELECT streak, workout_done_today, last_active_date
         FROM users WHERE id = ?`,
        [userId],
        (err, user) => {
            if (err) return res.status(500).json({ error: 'Could not load workout status.' });

            if (!user) {
                return res.status(404).json({ error: 'User not found.' });
            }

            if (
                user.last_active_date === today &&
                user.workout_done_today === 1
            ) {
                return res.json({
                    message: 'Workout already logged for today!',
                    streak: user.streak,
                    alreadyCompleted: true
                });
            }

            const newStreak =
                user.last_active_date === yesterday
                    ? user.streak + 1
                    : 1;

            db.run(
                `UPDATE users
                 SET streak = ?,
                     workout_done_today = 1,
                     last_active_date = ?
                 WHERE id = ?`,
                [newStreak, today, userId],
                (err) => {
                    if (err) {
                        return res.status(500).json({ error: 'Could not complete workout.' });
                    }

                    res.json({
                        message: 'Workout completed successfully!',
                        streak: newStreak
                    });
                }
            );
        }
    );
});

module.exports = router;