// routes/athletics.js
const express = require('express');
const router = express.Router();

// Array of sport names
const athleticsCatalog = [
  "running",
  "longJump",
  "shotPut",
  "badminton",
  "tennis",
  "cricket",
  "swimming",
  "cycling"
];

// GET /api/workouts/athletics
router.get('/', (req, res) => {
    res.json(athleticsCatalog);
});

// Export the router so server.js can use it
module.exports = router;