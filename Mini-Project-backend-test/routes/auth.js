
const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const db = require('../db');
const authenticate = require('../middleware/auth');

const TOKEN_EXPIRY_DAYS = 7;

function hashPassword(password, salt) {
    return new Promise((resolve, reject) => {
        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) return reject(err);
            resolve(derivedKey.toString('hex'));
        });
    });
}

function createToken() {
    return crypto.randomBytes(32).toString('hex');
}

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

// REGISTER
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role: requestedRole, adminSecret } = req.body || {};

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string'
        ) {
            return res.status(400).json({ error: 'Name, email and password are required.' });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const rawRole = typeof requestedRole === 'string'
            ? requestedRole.trim().toLowerCase()
            : 'customer';

        if (!['user', 'customer', 'admin'].includes(rawRole)) {
            return res.status(400).json({ error: 'Role must be either user or admin.' });
        }
        const role = rawRole === 'user' ? 'customer' : rawRole;

        if (role === 'admin') {
            const configuredSecret = process.env.ADMIN_REGISTRATION_SECRET;
            if (!configuredSecret) {
                return res.status(503).json({ error: 'Admin registration is not configured.' });
            }

            if (typeof adminSecret !== 'string') {
                return res.status(401).json({ error: 'Invalid admin registration secret.' });
            }

            const providedSecretBuffer = Buffer.from(adminSecret, 'utf8');
            const configuredSecretBuffer = Buffer.from(configuredSecret, 'utf8');
            if (
                providedSecretBuffer.length !== configuredSecretBuffer.length ||
                !crypto.timingSafeEqual(providedSecretBuffer, configuredSecretBuffer)
            ) {
                return res.status(401).json({ error: 'Invalid admin registration secret.' });
            }
        }

        if (cleanName.length < 2 || cleanName.length > 60) {
            return res.status(400).json({ error: 'Name must contain 2–60 characters.' });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({ error: 'Enter a valid email address.' });
        }

        if (password.length < 8 || password.length > 128) {
            return res.status(400).json({ error: 'Password must contain 8–128 characters.' });
        }

        db.get('SELECT id FROM users WHERE email = ?', [cleanEmail], async (err, existing) => {
            if (err) return res.status(500).json({ error: 'Database error.' });

            if (existing) {
                return res.status(409).json({ error: 'This email is already registered.' });
            }

            try {
                const salt = crypto.randomBytes(16).toString('hex');
                const passwordHash = `${salt}:${await hashPassword(password, salt)}`;

                const isOnboarded = role === 'admin' ? 1 : 0;

                db.run(
                    `INSERT INTO users (name, email, password_hash, role, is_onboarded, streak, workout_done_today)
                     VALUES (?, ?, ?, ?, ?, 0, 0)`,
                    [cleanName, cleanEmail, passwordHash, role, isOnboarded],
                    function (insertErr) {
                        if (insertErr) {
                            if (insertErr.code === 'SQLITE_CONSTRAINT') {
                                return res.status(409).json({ error: 'This email is already registered.' });
                            }
                            return res.status(500).json({ error: 'Could not create account.' });
                        }

                        res.status(201).json({
                            message: 'Account created successfully.',
                            user: {
                                id: this.lastID,
                                name: cleanName,
                                email: cleanEmail,
                                role,
                                isOnboarded: Boolean(isOnboarded)
                            }
                        });
                    }
                );
            } catch {
                res.status(500).json({ error: 'Could not secure the password.' });
            }
        });
    } catch {
        res.status(500).json({ error: 'Registration failed.' });
    }
});

// LOGIN
router.post('/login', (req, res) => {
    const { email, password, loginAs } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    let requestedLoginAs = '';
    if (loginAs !== undefined) {
        if (typeof loginAs !== 'string') {
            return res.status(400).json({ error: 'Invalid login mode.' });
        }
        requestedLoginAs = loginAs.trim().toLowerCase();
        if (!['user', 'customer', 'admin'].includes(requestedLoginAs)) {
            return res.status(400).json({ error: 'Invalid login mode.' });
        }
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({ error: 'Enter a valid email address.' });
    }

    if (password.length < 8 || password.length > 128) {
        return res.status(400).json({ error: 'Password must contain 8–128 characters.' });
    }

    db.get(
        `SELECT id, name, email, password_hash,
                preferred_sport AS preferredSport,
                preferred_role AS preferredRole,
                training_category AS trainingCategory,
                goal, experience,
                is_onboarded AS isOnboarded,
                role
         FROM users WHERE email = ?`,
        [cleanEmail],
        async (err, user) => {
            if (err) return res.status(500).json({ error: 'Database error.' });

            if (!user || !user.password_hash) {
                return res.status(401).json({ error: 'Invalid email or password.' });
            }

            try {
                const [salt, storedHash] = user.password_hash.split(':');
                const calculatedHash = await hashPassword(password, salt);

                const stored = Buffer.from(storedHash, 'hex');
                const calculated = Buffer.from(calculatedHash, 'hex');

                if (
                    stored.length !== calculated.length ||
                    !crypto.timingSafeEqual(stored, calculated)
                ) {
                    return res.status(401).json({ error: 'Invalid email or password.' });
                }

                const role = user.role || 'customer';
                if (requestedLoginAs === 'admin' && role !== 'admin') {
                    return res.status(403).json({ error: 'This account does not have administrator access.' });
                }

                const token = createToken();
                const tokenHash = hashToken(token);
                const expiresAt = new Date(
                    Date.now() + TOKEN_EXPIRY_DAYS * 86400000
                ).toISOString();

                db.run(
                    'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
                    [user.id, tokenHash, expiresAt],
                    (sessionErr) => {
                        if (sessionErr) {
                            return res.status(500).json({ error: 'Could not create session.' });
                        }

                        res.json({
                            message: 'Login successful.',
                            token,
                            user: {
                                id: user.id,
                                name: user.name,
                                email: user.email,
                                preferredSport: user.preferredSport || '',
                                preferredRole: user.preferredRole || '',
                                trainingCategory: user.trainingCategory || '',
                                goal: user.goal || '',
                                experience: user.experience || '',
                                isOnboarded: role === 'admin' ? true : Boolean(user.isOnboarded),
                                role
                            }
                        });
                    }
                );
            } catch {
                res.status(500).json({ error: 'Login failed.' });
            }
        }
    );
});

// CURRENT USER
router.get('/me', authenticate, (req, res) => {
    const role = req.user.role || 'customer';
    res.json({
        user: {
            ...req.user,
            role,
            isOnboarded: role === 'admin' ? true : Boolean(req.user.isOnboarded)
        }
    });
});

// LOGOUT
router.post('/logout', (req, res) => {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';

    if (!token) {
        return res.status(400).json({ error: 'Login token is required.' });
    }

    db.run(
        'DELETE FROM sessions WHERE token_hash = ?',
        [hashToken(token)],
        (err) => {
            if (err) return res.status(500).json({ error: 'Logout failed.' });
            res.json({ message: 'Logged out successfully.' });
        }
    );
});

function requireRole(...allowedRoles) {
    return (req, res, next) => {
        const role = req.user && req.user.role
            ? String(req.user.role).toLowerCase()
            : 'customer';

        if (!allowedRoles.map(value => String(value).toLowerCase()).includes(role)) {
            return res.status(403).json({ error: 'You do not have permission to access this resource.' });
        }

        next();
    };
}

router.requireRole = requireRole;
module.exports = router;
