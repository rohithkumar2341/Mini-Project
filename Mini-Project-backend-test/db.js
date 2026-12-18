
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sqlite3 = require('sqlite3').verbose();

const dbFilePath = process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.join(__dirname, 'kinetiq.db');

fs.mkdirSync(path.dirname(dbFilePath), { recursive: true });

const db = new sqlite3.Database(dbFilePath, (err) => {
    if (err) {
        console.error('Database connection error:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

function ensureColumn(table, column, definition, callback) {
    db.all(`PRAGMA table_info(${table})`, (err, columns) => {
        if (err) return callback(err);

        const exists = columns.some(col => col.name === column);

        if (exists) return callback(null);

        db.run(
            `ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`,
            callback
        );
    });
}

function hashPassword(password, salt) {
    return new Promise((resolve, reject) => {
        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) return reject(err);
            resolve(derivedKey.toString('hex'));
        });
    });
}

async function verifyPassword(password, storedPasswordHash) {
    if (typeof storedPasswordHash !== 'string' || !storedPasswordHash.includes(':')) {
        return false;
    }
    const [salt, storedHash] = storedPasswordHash.split(':');
    if (!salt || !storedHash) return false;
    const calculatedHash = await hashPassword(password, salt);
    const stored = Buffer.from(storedHash, 'hex');
    const calculated = Buffer.from(calculatedHash, 'hex');
    return stored.length === calculated.length && crypto.timingSafeEqual(stored, calculated);
}

function seedAdminFromEnv() {
    return new Promise((resolve, reject) => {
        const rawEmail = typeof process.env.ADMIN_EMAIL === 'string' ? process.env.ADMIN_EMAIL : '';
        const rawPassword = typeof process.env.ADMIN_PASSWORD === 'string' ? process.env.ADMIN_PASSWORD : '';
        const rawName = typeof process.env.ADMIN_NAME === 'string' ? process.env.ADMIN_NAME.trim() : '';

        const cleanEmail = rawEmail.trim().toLowerCase();
        if (!cleanEmail && !rawPassword) {
            resolve();
            return;
        }

        if (!cleanEmail || !rawPassword) {
            console.warn('Admin seed skipped: both ADMIN_EMAIL and ADMIN_PASSWORD must be set.');
            resolve();
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            console.warn('Admin seed skipped: ADMIN_EMAIL must be a valid email address.');
            resolve();
            return;
        }

        if (rawPassword.length < 8 || rawPassword.length > 128) {
            console.warn('Admin seed skipped: ADMIN_PASSWORD must contain 8-128 characters.');
            resolve();
            return;
        }

        const hasValidEnvName = rawName.length >= 2 && rawName.length <= 60;
        const cleanName = hasValidEnvName ? rawName : 'Administrator';

        db.get(
            'SELECT id, name, role, password_hash, is_onboarded FROM users WHERE email = ?',
            [cleanEmail],
            async (findErr, existing) => {
                if (findErr) {
                    console.error('Admin seed lookup error:', findErr.message);
                    reject(findErr);
                    return;
                }

                try {
                    if (!existing) {
                        const salt = crypto.randomBytes(16).toString('hex');
                        const passwordHash = `${salt}:${await hashPassword(rawPassword, salt)}`;
                        db.run(
                            `INSERT INTO users (name, email, password_hash, role, is_onboarded, streak, workout_done_today)
                             VALUES (?, ?, ?, 'admin', 1, 0, 0)`,
                            [cleanName, cleanEmail, passwordHash],
                            (insertErr) => {
                                if (insertErr) {
                                    if (insertErr.code === 'SQLITE_CONSTRAINT') {
                                        console.warn('Admin seed skipped: ADMIN_EMAIL already exists.');
                                        resolve();
                                        return;
                                    }
                                    console.error('Admin seed insert error:', insertErr.message);
                                    reject(insertErr);
                                    return;
                                }
                                console.log('Pre-configured administrator account created.');
                                resolve();
                            }
                        );
                        return;
                    }

                    if ((existing.role || 'customer') !== 'admin') {
                        console.warn('Admin seed skipped: ADMIN_EMAIL already belongs to a non-admin account.');
                        resolve();
                        return;
                    }

                    const passwordMatches = await verifyPassword(rawPassword, existing.password_hash);
                    if (!passwordMatches) {
                        const salt = crypto.randomBytes(16).toString('hex');
                        const passwordHash = `${salt}:${await hashPassword(rawPassword, salt)}`;
                        const nextName = hasValidEnvName ? cleanName : (existing.name || 'Administrator');
                        db.run(
                            `UPDATE users SET password_hash = ?, name = ?, is_onboarded = 1 WHERE id = ?`,
                            [passwordHash, nextName, existing.id],
                            (updateErr) => {
                                if (updateErr) {
                                    console.error('Admin seed update error:', updateErr.message);
                                    reject(updateErr);
                                    return;
                                }
                                db.run('DELETE FROM sessions WHERE user_id = ?', [existing.id], (sessionErr) => {
                                    if (sessionErr) {
                                        console.error('Admin session revoke error:', sessionErr.message);
                                        reject(sessionErr);
                                        return;
                                    }
                                    console.log('Pre-configured administrator credentials updated.');
                                    resolve();
                                });
                            }
                        );
                        return;
                    }

                    if (!existing.is_onboarded) {
                        db.run('UPDATE users SET is_onboarded = 1 WHERE id = ?', [existing.id], (onboardErr) => {
                            if (onboardErr) {
                                console.error('Admin seed onboarding update error:', onboardErr.message);
                                reject(onboardErr);
                                return;
                            }
                            resolve();
                        });
                        return;
                    }

                    resolve();
                } catch (hashErr) {
                    console.error('Admin seed hashing error:', hashErr.message);
                    reject(hashErr);
                }
            }
        );
    });
}

const SEED_SIMPLE_WORKOUT_EXERCISES = [
    // CORE
    { name: 'Dead Bug', focus: 'CORE', targetSets: 3, targetReps: '8/side', desc: 'Low back GLUED to floor. Exhale hard.', silent: 1, order: 1 },
    { name: 'Hardstyle Plank', focus: 'CORE', targetSets: 3, targetReps: '20-30s', desc: 'Elbows→toes. Glutes MAX. Quads flexed.', silent: 1, order: 2 },
    { name: 'Side Plank', focus: 'CORE', targetSets: 3, targetReps: '20s/side', desc: 'Elbow under shoulder. Top hip forward.', silent: 1, order: 3 },
    { name: 'Bird Dog', focus: 'CORE', targetSets: 3, targetReps: '8/side', desc: 'Hips still. Fist forward, heel back. Hold 3s.', silent: 1, order: 4 },
    { name: 'Hollow Body Hold', focus: 'CORE', targetSets: 3, targetReps: '20s', desc: 'Lower back pressed. Arms overhead, legs low.', silent: 1, order: 5 },
    { name: 'Single Leg Glute Bridge', focus: 'CORE', targetSets: 2, targetReps: '10/side', desc: 'Drive heel. Hips level. Pause 2s top.', silent: 1, order: 6 },
    // LEGS
    { name: 'Goblet Squat (Pack)', focus: 'LEGS', targetSets: 3, targetReps: '15-20', desc: 'Elbows inside knees. Sit back. Heels down.', silent: 1, order: 1 },
    { name: 'B-Stance RDL', focus: 'LEGS', targetSets: 3, targetReps: '10/side', desc: '90% front leg. Hinge back. Slow eccentric (3s).', silent: 1, order: 2 },
    { name: 'Rev Lunge → Knee Drive', focus: 'LEGS', targetSets: 3, targetReps: '10/side', desc: 'Explosive up. Balance 1s. Control down (3s).', silent: 1, order: 3 },
    { name: 'Lateral Lunge', focus: 'LEGS', targetSets: 3, targetReps: '8/side', desc: 'Toes forward. Sit into hip. Groin stretch.', silent: 1, order: 4 },
    { name: 'Wall Sit', focus: 'LEGS', targetSets: 2, targetReps: '45-60s', desc: '90° knees. Back flat. Breathe.', silent: 1, order: 5 },
    { name: 'Pogo Hops', focus: 'LEGS', targetSets: 3, targetReps: '20s', desc: 'Stiff ankles. Silent landing. React fast.', silent: 0, order: 6 },
    // UPPER
    { name: 'Push-Up (Incline→Decline)', focus: 'UPPER', targetSets: 3, targetReps: '8-15', desc: 'Elbows 45°. Chest to deck. Protract top.', silent: 1, order: 1 },
    { name: 'Doorframe Row', focus: 'UPPER', targetSets: 3, targetReps: '12-15', desc: 'Lean back. Pull chest to frame. Squeeze scaps.', silent: 1, order: 2 },
    { name: 'Pike Push-Up', focus: 'UPPER', targetSets: 3, targetReps: '6-10', desc: 'Hips high. Head to floor between hands.', silent: 1, order: 3 },
    { name: 'Backpack Floor Press', focus: 'UPPER', targetSets: 3, targetReps: '10-12', desc: 'Lying down. Elbows 45°. Pause 1s bottom.', silent: 1, order: 4 },
    { name: 'Y-T-W-L (Prone)', focus: 'UPPER', targetSets: 2, targetReps: '8 each', desc: 'Thumbs UP. Glutes on. Low back relaxed.', silent: 1, order: 5 },
    { name: 'Plank Shoulder Taps', focus: 'UPPER', targetSets: 3, targetReps: '16 total', desc: 'Hips STILL. Feet wide. Touch slow.', silent: 1, order: 6 },
    // MOBILITY
    { name: "Child's Pose + Side Reach", focus: 'MOBILITY', targetSets: 1, targetReps: '60s', desc: 'Breathe into ribs. Walk fingers wide.', silent: 1, order: 1 },
    { name: 'Cat-Cow + Thread Needle', focus: 'MOBILITY', targetSets: 1, targetReps: '60s', desc: 'Inhale cow, exhale cat. Rotate T-spine.', silent: 1, order: 2 },
    { name: '90/90 Hip Switches', focus: 'MOBILITY', targetSets: 1, targetReps: '60s', desc: 'Internal/External rotation. Hands free.', silent: 1, order: 3 },
    { name: 'Deep Squat Hold', focus: 'MOBILITY', targetSets: 1, targetReps: '60s', desc: 'Elbows push knees out. Heels down.', silent: 1, order: 4 },
    { name: 'Pigeon / Figure-4', focus: 'MOBILITY', targetSets: 1, targetReps: '60s/side', desc: 'Glute release. Chest up.', silent: 1, order: 5 },
    { name: 'Box Breathing 4-4-4-4', focus: 'MOBILITY', targetSets: 1, targetReps: '2 min', desc: 'Inhale 4, Hold 4, Exhale 4, Hold 4.', silent: 1, order: 6 }
];

function seedSimpleWorkoutExercises() {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare(
            `INSERT OR IGNORE INTO simple_workout_exercises
             (id, name, focus, target_sets, target_reps, description, is_silent_safe, "order")
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        );

        db.serialize(() => {
            for (const ex of SEED_SIMPLE_WORKOUT_EXERCISES) {
                stmt.run(
                    crypto.randomUUID(),
                    ex.name,
                    ex.focus,
                    ex.targetSets,
                    ex.targetReps,
                    ex.desc,
                    ex.silent,
                    ex.order
                );
            }
            stmt.finalize((err) => {
                if (err) return reject(err);
                resolve();
            });
        });
    });
}

db.ready = new Promise((resolve, reject) => {
    db.serialize(() => {
    db.run('PRAGMA foreign_keys = ON');
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            streak INTEGER DEFAULT 0,
            workout_done_today INTEGER DEFAULT 0,
            last_active_date TEXT,
            name TEXT,
            email TEXT,
            password_hash TEXT
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS activity_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            date TEXT,
            steps INTEGER,
            distance REAL,
            calories INTEGER,
            duration_minutes INTEGER,
            user_id INTEGER
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS workout_sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            category TEXT,
            type TEXT,
            session_date TEXT NOT NULL,
            duration_seconds INTEGER DEFAULT 0,
            sets INTEGER DEFAULT 0,
            reps INTEGER DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS training_plans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            plan_key TEXT NOT NULL,
            title TEXT NOT NULL,
            sport TEXT NOT NULL,
            duration TEXT NOT NULL,
            sessions_per_week TEXT NOT NULL,
            level TEXT NOT NULL,
            focus TEXT NOT NULL,
            drills_json TEXT NOT NULL DEFAULT '[]',
            is_active INTEGER NOT NULL DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            UNIQUE(user_id, plan_key),
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS sessions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            token_hash TEXT NOT NULL UNIQUE,
            expires_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS simple_workout_exercises (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            focus TEXT NOT NULL,
            description TEXT,
            video_url TEXT,
            is_silent_safe INTEGER DEFAULT 1,
            target_sets INTEGER DEFAULT 3,
            target_reps TEXT,
            "order" INTEGER DEFAULT 0,
            UNIQUE(name, focus)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS simple_workout_settings (
            user_id INTEGER PRIMARY KEY,
            work_sec INTEGER DEFAULT 40,
            rest_sec INTEGER DEFAULT 30,
            silent_mode INTEGER DEFAULT 0,
            haptic_enabled INTEGER DEFAULT 1,
            wake_lock_enabled INTEGER DEFAULT 1,
            timezone TEXT DEFAULT 'UTC',
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS simple_workout_streak_logs (
            user_id INTEGER NOT NULL,
            date TEXT NOT NULL,
            count INTEGER DEFAULT 1,
            PRIMARY KEY (user_id, date),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS simple_workout_sessions (
            id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            focus TEXT NOT NULL,
            started_at TEXT DEFAULT (datetime('now')),
            finished_at TEXT,
            duration_sec INTEGER,
            notes TEXT,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS simple_workout_session_sets (
            id TEXT PRIMARY KEY,
            session_id TEXT NOT NULL,
            exercise_id TEXT NOT NULL,
            set_number INTEGER NOT NULL,
            target_reps TEXT,
            actual_reps INTEGER,
            actual_weight_lbs REAL,
            status TEXT DEFAULT 'COMPLETED',
            rest_sec INTEGER,
            created_at TEXT DEFAULT (datetime('now')),
            UNIQUE(session_id, exercise_id, set_number),
            FOREIGN KEY (session_id) REFERENCES simple_workout_sessions(id) ON DELETE CASCADE,
            FOREIGN KEY (exercise_id) REFERENCES simple_workout_exercises(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS simple_workout_backpack_logs (
            id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            focus TEXT NOT NULL,
            weight_lbs REAL NOT NULL,
            note TEXT,
            logged_at TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS chat_messages (
            id TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            source TEXT NOT NULL DEFAULT 'guide',
            suggestions_json TEXT NOT NULL DEFAULT '[]',
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    db.run(`
        CREATE INDEX IF NOT EXISTS idx_chat_messages_user_time
        ON chat_messages(user_id, created_at)
    `);

    const migrations = [
        ['users', 'last_active_date', 'TEXT'],
        ['users', 'name', 'TEXT'],
        ['users', 'email', 'TEXT'],
        ['users', 'password_hash', 'TEXT'],
        ['users', 'preferred_sport', 'TEXT'],
        ['users', 'preferred_role', 'TEXT'],
        ['users', 'training_category', 'TEXT'],
        ['users', 'goal', 'TEXT'],
        ['users', 'experience', 'TEXT'],
        ['users', 'is_onboarded', 'INTEGER DEFAULT 0'],
        ['users', 'role', "TEXT NOT NULL DEFAULT 'customer'"],
        ['users', 'age', 'INTEGER'],
        ['users', 'height_cm', 'REAL'],
        ['users', 'weight_kg', 'REAL'],
        ['users', 'gender', 'TEXT'],
        ['users', 'activity_level', 'TEXT'],
        ['activity_logs', 'calories', 'INTEGER DEFAULT 0'],
        ['activity_logs', 'duration_minutes', 'INTEGER DEFAULT 0'],
        ['activity_logs', 'user_id', 'INTEGER'],
        ['activity_logs', 'client_request_id', 'TEXT'],
        ['workout_sessions', 'client_session_id', 'TEXT'],
        ['workout_sessions', 'training_category', 'TEXT'],
        ['workout_sessions', 'sport_name', 'TEXT'],
        ['workout_sessions', 'role_name', 'TEXT']
    ];

    function runMigrations(index) {
        if (index >= migrations.length) {
            db.run(`
                CREATE UNIQUE INDEX IF NOT EXISTS
                idx_workout_sessions_client_id
                ON workout_sessions(user_id, client_session_id)
                WHERE client_session_id IS NOT NULL
            `, (sessionIndexErr) => {
                if (sessionIndexErr) {
                    console.error('Workout session index error:', sessionIndexErr.message);
                    reject(sessionIndexErr);
                    return;
                }

            db.run(`
                CREATE UNIQUE INDEX IF NOT EXISTS
                idx_activity_logs_client_request
                ON activity_logs(user_id, client_request_id)
                WHERE client_request_id IS NOT NULL
            `, (activityIndexErr) => {
                if (activityIndexErr) {
                    console.error('Activity request index error:', activityIndexErr.message);
                    reject(activityIndexErr);
                    return;
                }

                db.run(`
                    CREATE UNIQUE INDEX IF NOT EXISTS
                    idx_users_email ON users(email)
                    WHERE email IS NOT NULL
                `, (err) => {
                    if (err) {
                        console.error('Email index error:', err.message);
                        reject(err);
                        return;
                    }

                    db.run(`
                        INSERT OR IGNORE INTO users
                        (id, streak, workout_done_today)
                        VALUES (1, 0, 0)
                    `, (insertErr) => {
                        if (insertErr) {
                            console.error('Default user error:', insertErr.message);
                            reject(insertErr);
                        } else {
                            Promise.all([seedAdminFromEnv(), seedSimpleWorkoutExercises()])
                                .then(() => {
                                    console.log('Database setup completed.');
                                    resolve();
                                })
                                .catch(reject);
                        }
                    });
                });
            });
            });

            return;
        }

        const [table, column, definition] = migrations[index];

        ensureColumn(table, column, definition, (err) => {
            if (err) {
                console.error(`Migration error (${table}.${column}):`, err.message);
                reject(err);
                return;
            }

            runMigrations(index + 1);
        });
    }

    runMigrations(0);
    });
});

module.exports = db;
