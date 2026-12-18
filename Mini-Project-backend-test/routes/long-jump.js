// routes/long-jump.js
const express = require('express');
const router = express.Router();

const LONG_JUMP_DATA = [
  {
    id: "approach-run",
    name: "Approach Run",
    subtitle: "Acceleration & Rhythm Control",
    description: "Building speed through a consistent 14-16 step approach with emphasis on relaxed posture, proper stride rhythm, and acceleration control.",
    typeOfTraining: [
      {
        title: "Max Velocity Approach Segments",
        description: "Practicing final 3-4 strides at 90-95% of max speed to hit the board with optimal runway speed."
      },
      {
        title: "Rhythm Consistency Drills",
        description: "Low-to-medium intensity runs focusing on maintaining equal strides and natural arm swing timing."
      }
    ],
    typesOfExercises: [
      {
        refId: "LJ-APP-001",
        name: "Flying 20m Sprint Blocks",
        category: "Speed",
        equipment: "Track",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Hamstrings", "Calves", "Hip Flexors"],
        prescription: { sets: 4, repsOrDuration: "4 x 20m flying sprints", restSeconds: 60 },
        instructions: "Begin 20m build-up at 70% effort, accelerate to max speed, and focus on driving knees over toes.",
        athleteBenefit: "Conditions the neuromuscular system for maximum sprint speed at takeoff."
      },
      {
        refId: "LJ-APP-002",
        name: "Stride Length & Frequency Drills",
        category: "Technique",
        equipment: "Track Chalk",
        primaryMuscle: "Calves",
        secondaryMuscles: ["Hamstrings", "Quadriceps"],
        prescription: { sets: 3, repsOrDuration: "10 approaches w/ stride markers", restSeconds: 45 },
        instructions: "Run 12–14 step approach, marking foot strikes to achieve consistent ground contact time.",
        athleteBenefit: "Optimizes approach cadence so athlete hits board at peak angular momentum."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Technique & Approach Runs", details: "Warm-up -> Flying 30m sprints -> Approach rhythm drills -> Board contact timing." },
      { day: "Tuesday", sessionType: "Hurdle Mobility & Flexibility", details: "Dynamic stretching -> Hip mobility -> Leg swing patterns -> Light activation." },
      { day: "Wednesday", sessionType: "Takeoff Mechanics", details: "Wall leaps & single-leg bounding -> Countermovement jumps -> Arm-drive coordination." },
      { day: "Thursday", sessionType: "Active Recovery", details: "Easy running -> Foam rolling -> Core strength -> Visualization." },
      { day: "Friday", sessionType: "Full Jump Comp", details: "Practice jumps with video analysis -> Focus on arm swing synergy and takeoff angle." },
      { day: "Saturday", sessionType: "Competition Simulation", details: "Warm-up protocol -> 4–6 jumps -> Performance review." },
      { day: "Sunday", sessionType: "Rest", details: "Complete rest or light walking -> Recovery modalities." }
    ]
  },
  {
    id: "takeoff",
    name: "Takeoff & Arm Drive",
    subtitle: "Explosive Power & Coordination",
    description: "Mastering the countermovement, arm swing, and vertical force generation needed to launch into the pit at optimal angle.",
    typeOfTraining: [
      {
        title: "Vertical Jump Power Development",
        description: "Using squats, plyometrics, and ballistic movements to increase leg power and ground reaction force."
      },
      {
        title: "Arm Swing Coordination",
        description: "Developing synchronized arm drive to assist hip extension and flight path trajectory."
      }
    ],
    typesOfExercises: [
      {
        refId: "LJ-TAK-001",
        name: "Barbell Back Squat",
        category: "Strength",
        equipment: "Barbell & Rack",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 4, repsOrDuration: "4–6 reps", restSeconds: 150 },
        instructions: "Deep squat with barbell over mid-foot, explode upward with arms overhead.",
        athleteBenefit: "Develops maximal hip and knee extensor strength for powerful launch."
      },
      {
        refId: "LJ-TAK-002",
        name: "Knee-Bend Drill",
        category: "Explosive",
        equipment: "Foam Box (30–40cm)",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Hamstrings", "Glutes"],
        prescription: { sets: 3, repsOrDuration: "6 reps each leg", restSeconds: 60 },
        instructions: "Stand on one leg, explode upward to step onto box without using hands.",
        athleteBenefit: "Builds single-leg power transfer and balance needed for takeoff."
      },
      {
        refId: "LJ-TAK-003",
        name: "Countermovement Jump",
        category: "Plyometric",
        equipment: "Foam Mat",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Arms"],
        prescription: { sets: 5, repsOrDuration: "5 reps with maximal intent", restSeconds: 60 },
        instructions: "Perform a quick drop into half-squat, then jump vertically aiming for hand elevation.",
        athleteBenefit: "Enhances stretch-shortening cycle efficiency for explosive takeoff."
      },
      {
        refId: "LJ-TAK-004",
        name: "Standing Long Jump",
        category: "Distance",
        equipment: "Chalk Line",
        primaryMuscle: "Full Body",
        secondaryMuscles: ["Arms", "Core"],
        prescription: { sets: 5, repsOrDuration: "5 standing jumps", restSeconds: 60 },
        instructions: "From two-foot stance, perform maximal effort horizontal jump and mark distance.",
        athleteBenefit: "Develops coordination between arm swing, hip drive, and horizontal velocity."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Heavy Strength Day", details: "Barbell squats -> Pull-ups -> Planks -> Standing long jumps." },
      { day: "Tuesday", sessionType: "Explosive Plyos", details: "Knee-bend drills -> CMJs -> Depth jumps -> Agility ladder." },
      { day: "Wednesday", sessionType: "Arm-Swing Integration", details: "Seated jumps -> Standing jumps with arm coordination -> Video breakdown." },
      { day: "Thursday", sessionType: "Mobility & Activation", details: "Hip openers -> Glute bridges -> Banded walks -> Light jog." },
      { day: "Friday", sessionType: "Takeoff Practice", details: "Box drills -> Single-leg bounds -> Max-effort standing jumps." },
      { day: "Saturday", sessionType: "Full Attempt Jumps", details: "Warm-up -> 5–7 full attempts -> Feedback & analysis." },
      { day: "Sunday", sessionType: "Recovery", details: "REST or gentle stroll -> Stretch -> Hydration focus." }
    ]
  },
  {
    id: "flight",
    name: "Flight & Landing",
    subtitle: "Air Position & Safe Touchdown",
    description: "Maintaining balanced posture mid-flight and executing a controlled, injury-preventative landing with minimal ground time.",
    typeOfTraining: [
      {
        title: "Gliding Flight Posture",
        description: "Athletes learn to 'fly' with knees slightly bent, arms extended forward, and torso upright for distance."
      },
      {
        title: "Landing Mechanics",
        description: "Soft, quiet landing with knees bent, weight forward over feet, and immediate deceleration control."
      }
    ],
    typesOfExercises: [
      {
        refId: "LJ-FLT-001",
        name: "Balance Board Jumps",
        category: "Stability",
        equipment: "Balance Board",
        primaryMuscle: "Ankle Stabilizers",
        secondaryMuscles: ["Core", "Calves"],
        prescription: { sets: 3, repsOrDuration: "10 single-leg hops", restSeconds: 45 },
        instructions: "Stand on balance board, hop forward/backward while keeping board flat and core tight.",
        athleteBenefit: "Improves proprioception and shock absorption during landing."
      },
      {
        refId: "LJ-FLT-002",
        name: "Soft Landing Drill",
        category: "Technique",
        equipment: "Foam Pits or Mats",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Spine", "Core"],
        prescription: { sets: 5, repsOrDuration: "5 jumps to soft land", restSeconds: 60 },
        instructions: "Jump from low box onto crash mat, focus on quiet knee bend and straight posture.",
        athleteBenefit: "Teaches safe landing technique even under fatigue."
      },
      {
        refId: "LJ-FLT-003",
        name: "Lateral Bounds",
        category: "Power",
        equipment: "Cones",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Adductors", "Hamstrings"],
        prescription: { sets: 3, repsOrDuration: "6 bounds each direction", restSeconds: 60 },
        instructions: "Explode sideways between two lines, stick landing, and drive through the front leg.",
        athleteBenefit: "Develops lateral power and landing control for directional changes."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Strength & Stability", details: "Squats -> Planks -> Balance board work -> Cool-down stretch." },
      { day: "Tuesday", sessionType: "Flight Posture Drills", details: "Seated jumps -> Tuck jumps -> Standing long jumps with flight focus." },
      { day: "Wednesday", sessionType: "Landing Tech", details: "Soft landing drills -> Foam pit practice -> Mat landings." },
      { day: "Thursday", sessionType: "Active Recovery", details: "Light jog -> Mobility -> Core -> Visualization." },
      { day: "Friday", sessionType: "Combined Jump Flow", details: "Full approach -> Takeoff -> Flight -> Landing sequence practice." },
      { day: "Saturday", sessionType: "Practice Meets", details: "Full attempts in competition-like setup -> Scoring & feedback." },
      { day: "Sunday", sessionType: "Rest", details: "Full recovery day." }
    ]
  },
  {
    id: "strength-conditioning",
    name: "Strength & Conditioning",
    subtitle: "Power, Stability & Injury Resilience",
    description: "General strength, power, and injury prevention through targeted gym and agility-based programs.",
    typeOfTraining: [
      {
        title: "Functional Strength",
        description: "Using compound movements like squats, deadlifts, and pull-ups to build whole-body power."
      },
      {
        title: "Injury Prevention",
        description: "Core stability, glute activation, and hamstring curl work to reduce strain risk."
      }
    ],
    typesOfExercises: [
      {
        refId: "LJ-CON-001",
        name: "Barbell Back Squat",
        category: "Strength",
        equipment: "Barbell",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 4, repsOrDuration: "4–6 reps", restSeconds: 150 },
        instructions: "Control descent under tension, drive through heels ascending with arms overhead.",
        athleteBenefit: "Builds explosive power through the hip extension phase."
      },
      {
        refId: "LJ-CON-002",
        name: "Romanian Deadlift",
        category: "Strength",
        equipment: "Barbell",
        primaryMuscle: "Hamstrings",
        secondaryMuscles: ["Glutes", "Spine Erectors"],
        prescription: { sets: 3, repsOrDuration: "8–10 reps", restSeconds: 90 },
        instructions: "Hinge at hips maintaining neutral spine; return by squeezing glutes at top.",
        athleteBenefit: "Supports lower back and knee health crucial for repeated jumping."
      },
      {
        refId: "LJ-CON-003",
        name: "Pull-ups",
        category: "Upper Body",
        equipment: "Pull-up Bar",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Core"],
        prescription: { sets: 3, repsOrDuration: "6–10 reps", restSeconds: 90 },
        instructions: "Start from dead hang, pull vertically until chin clears bar.",
        athleteBenefit: "Strengthens upper back and lats for arm-swing assistance."
      },
      {
        refId: "LJ-CON-004",
        name: "Plank to Push-up",
        category: "Core",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Chest"],
        prescription: { sets: 3, repsOrDuration: "10 total", restSeconds: 45 },
        instructions: "Begin in forearm plank; push up onto hands, then lower back down.",
        athleteBenefit: "Improves core endurance and shoulder stability in flight."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Lower Body Strength", details: "Squats -> RDLs -> Calf raises -> Cool-down walk." },
      { day: "Tuesday", sessionType: "Upper/Lower Circuit", details: "Pull-ups -> Push-ups -> Lateral bounds -> Plank variations." },
      { day: "Wednesday", sessionType: "Active Recovery", details: "Swimming or cycling -> Mobility -> Foam rolling." },
      { day: "Thursday", sessionType: "Power & Agility", details: "Bounding -> Ladder drills -> Plyo jumps -> Agility cone drills." },
      { day: "Friday", sessionType: "Integrated Strength", details: "Full-body circuits -> Functional movement prep -> Restorative stretches." },
      { day: "Saturday", sessionType: "Light Activation", details: "Dynamic warm-up -> Short strides -> Light stretching." },
      { day: "Sunday", sessionType: "Full Rest", details: "Sleep early -> Nutrition focus -> Mental recharge." }
    ]
  }
];

const LongJumpEngine = {
  getAllDisciplines() {
    return LONG_JUMP_DATA.map((d) => ({
      id: d.id,
      name: d.name,
      subtitle: d.subtitle,
      exerciseCount: d.typesOfExercises.length,
      daysInTimetable: d.weeklyTimetable.length,
    }));
  },

  getDiscipline(id) {
    if (!id || typeof id !== "string") return null;
    return (
      LONG_JUMP_DATA.find((d) => d.id.toLowerCase() === id.trim().toLowerCase()) || null
    );
  },

  getWeeklyTimetable(id) {
    const discipline = this.getDiscipline(id);
    return discipline ? [...discipline.weeklyTimetable] : null;
  },

  getExercises(id) {
    const discipline = this.getDiscipline(id);
    return discipline ? [...discipline.typesOfExercises] : null;
  },
};

// ================= ROUTES =================

// GET /api/workouts/long-jump
router.get("/", (req, res) => {
  res.json(LONG_JUMP_DATA);
});

// GET /api/workouts/long-jump/:id
router.get("/:id", (req, res) => {
  const disc = LongJumpEngine.getDiscipline(req.params.id);
  if (!disc) {
    return res.status(404).json({ error: "Role not found in long jump training" });
  }
  res.json(disc);
});

// GET /api/workouts/long-jump/:id/exercises
router.get("/:id/exercises", (req, res) => {
  const ex = LongJumpEngine.getExercises(req.params.id);
  if (!ex) {
    return res.status(404).json({ error: "Role not found in long jump training" });
  }
  res.json(ex);
});

// GET /api/workouts/long-jump/:id/timetable
router.get("/:id/timetable", (req, res) => {
  const tt = LongJumpEngine.getWeeklyTimetable(req.params.id);
  if (!tt) {
    return res.status(404).json({ error: "Role not found in long jump training" });
  }
  res.json(tt);
});

module.exports = router;