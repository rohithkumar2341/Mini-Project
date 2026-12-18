
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key) || process.env[key] !== undefined) {
      continue;
    }
    let value = line.slice(eqIndex + 1).trim();
    if (
      value.length >= 2 &&
      ((value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'")))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile(path.join(__dirname, '.env'));

const app = express();
const PORT = process.env.PORT || 5000;
const db = require('./db');

app.use(cors());
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({ success: true, service: 'KINETIQ API', status: 'healthy' });
});
app.get('/nutrition-test', (req, res) => {
  res.json({ success: true, message: 'Nutrition route is reachable!' });
});

// Workout and training routes
app.use('/api/workouts/yoga', require('./routes/yoga'));
app.use('/api/workouts/gym', require('./routes/gym'));
app.use('/api/workouts/cycling', require('./routes/cycling'));
app.use('/api/workouts/swimming', require('./routes/swimming'));
app.use('/api/workouts/athletics', require('./routes/athletics'));
app.use('/api/workouts/cricket', require('./routes/cricket'));
app.use('/api/workouts/long-jump', require('./routes/long-jump'));
app.use('/api/workouts/shot-put', require('./routes/shot-put'));
app.use('/api/workouts/badminton', require('./routes/badminton'));
app.use('/api/workouts/tennis', require('./routes/tennis'));

// Simple Workout (Daily Drill) routes
const simpleWorkoutRouter = require('./routes/simpleworkout');
app.use('/api/simpleworkout', simpleWorkoutRouter);
app.use('/api/workouts/simpleworkout', simpleWorkoutRouter);

// Nutrition route
app.use('/api/nutrition', require('./routes/nutrition'));

// Authentication routes
app.use('/api/auth', require('./routes/auth'));

// User body profile routes (age, height, weight, gender, activity level)
app.use('/api/user-details', require('./routes/user-details'));

// User guide chatbot routes
app.use('/api/chatbot', require('./routes/chatbot'));

// General protected API routes — keep this last
app.use('/api', require('./routes/api'));

db.ready.then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}).catch((error) => {
  console.error('Database initialization failed. Server will not start:', error.message);
  process.exit(1);
});
