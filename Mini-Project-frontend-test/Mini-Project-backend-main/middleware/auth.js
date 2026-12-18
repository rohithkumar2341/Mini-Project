
const crypto = require('crypto');
const db = require('../db');

function hashToken(token) {
    return crypto.createHash('sha256').update(token).digest('hex');
}

function authenticate(req, res, next) {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Please log in first.' });
    }

    const token = header.slice(7);

    if (!token || token.length > 200) {
        return res.status(401).json({ error: 'Invalid login session.' });
    }

    const tokenHash = hashToken(token);

    db.get(
        `SELECT users.id, users.name, users.email,
                users.preferred_sport AS preferredSport,
                users.preferred_role AS preferredRole,
                users.training_category AS trainingCategory,
                users.goal, users.experience,
                users.is_onboarded AS isOnboarded,
                users.role
         FROM sessions
         JOIN users ON users.id = sessions.user_id
         WHERE sessions.token_hash = ?
         AND sessions.expires_at > ?`,
        [tokenHash, new Date().toISOString()],
        (err, user) => {
            if (err) {
                return res.status(500).json({ error: 'Authentication failed.' });
            }

            if (!user) {
                return res.status(401).json({ error: 'Session expired. Please log in again.' });
            }

            const role = user.role || 'customer';
            req.user = {
                ...user,
                role,
                isOnboarded: role === 'admin' ? true : Boolean(user.isOnboarded)
            };
            next();
        }
    );
}

module.exports = authenticate;
