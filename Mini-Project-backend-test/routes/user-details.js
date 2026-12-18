const express = require('express');
const router = express.Router();
const db = require('../db');
const authenticate = require('../middleware/auth');
const {
  ALLOWED_GENDERS,
  ACTIVITY_MULTIPLIERS,
  computeBodyMetrics
} = require('../utils/bodyMetrics');

router.use(authenticate);

function parsePositiveNumber(raw, { label, min, max, integer = false }) {
  if (raw === undefined || raw === null || raw === '' || typeof raw === 'boolean') {
    return { error: `${label} is required.` };
  }
  const num = Number(raw);
  if (!Number.isFinite(num)) {
    return { error: `${label} must be a valid number.` };
  }
  if (integer && !Number.isInteger(num)) {
    return { error: `${label} must be a whole number.` };
  }
  if (num < min || num > max) {
    return { error: `${label} must be between ${min} and ${max}.` };
  }
  return { value: integer ? num : Math.round(num * 10) / 10 };
}

function formatRow(row) {
  const details = {
    age: row.age ?? null,
    heightCm: row.heightCm ?? null,
    weightKg: row.weightKg ?? null,
    gender: row.gender || null,
    activityLevel: row.activityLevel || null
  };
  return {
    user: {
      id: row.id,
      name: row.name,
      email: row.email
    },
    details,
    metrics: computeBodyMetrics(details)
  };
}

function loadUserDetails(userId, callback) {
  db.get(
    `SELECT id, name, email, age,
            height_cm AS heightCm,
            weight_kg AS weightKg,
            gender,
            activity_level AS activityLevel
     FROM users
     WHERE id = ?`,
    [userId],
    callback
  );
}

router.get('/', (req, res) => {
  loadUserDetails(req.user.id, (err, row) => {
    if (err) return res.status(500).json({ error: 'Could not load user details.' });
    if (!row) return res.status(404).json({ error: 'User not found.' });
    res.json(formatRow(row));
  });
});

function saveUserDetails(req, res) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};

  const ageCheck = parsePositiveNumber(body.age, { label: 'Age', min: 10, max: 120, integer: true });
  if (ageCheck.error) return res.status(400).json({ error: ageCheck.error });

  const rawHeight = body.heightCm !== undefined ? body.heightCm : body.height;
  const heightCheck = parsePositiveNumber(rawHeight, { label: 'Height (cm)', min: 50, max: 280 });
  if (heightCheck.error) return res.status(400).json({ error: heightCheck.error });

  const rawWeight = body.weightKg !== undefined ? body.weightKg : body.weight;
  const weightCheck = parsePositiveNumber(rawWeight, { label: 'Weight (kg)', min: 20, max: 400 });
  if (weightCheck.error) return res.status(400).json({ error: weightCheck.error });

  const gender = typeof body.gender === 'string' ? body.gender.trim().toLowerCase() : '';
  if (!ALLOWED_GENDERS.has(gender)) {
    return res.status(400).json({
      error: 'Gender must be male, female, other, or prefer_not_to_say.'
    });
  }

  const activityLevel = typeof body.activityLevel === 'string'
    ? body.activityLevel.trim().toLowerCase()
    : '';
  if (!Object.prototype.hasOwnProperty.call(ACTIVITY_MULTIPLIERS, activityLevel)) {
    return res.status(400).json({
      error: 'Activity level must be sedentary, light, moderate, very, or extra.'
    });
  }

  db.run(
    `UPDATE users
     SET age = ?, height_cm = ?, weight_kg = ?, gender = ?, activity_level = ?
     WHERE id = ?`,
    [ageCheck.value, heightCheck.value, weightCheck.value, gender, activityLevel, req.user.id],
    (updateErr) => {
      if (updateErr) return res.status(500).json({ error: 'Could not save user details.' });

      loadUserDetails(req.user.id, (readErr, row) => {
        if (readErr || !row) {
          return res.status(500).json({ error: 'Details saved but could not be reloaded.' });
        }
        res.json({
          message: 'User details saved successfully.',
          ...formatRow(row)
        });
      });
    }
  );
}

router.put('/', saveUserDetails);
router.post('/', saveUserDetails);

module.exports = router;
