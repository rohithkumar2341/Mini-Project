// routes/shot-put.js
const express = require('express');
const router = express.Router();

const SHOT_PUT_DATA = [
  {
    id: "delivery-technique",
    name: "Delivery & Technique",
    subtitle: "Grip, Rotation & Release Control",
    description:
      "Focuses on mastering the rotational power sequence, precise grip, optimal release angle (~42°), and consistent follow-through mechanics under pressure.",
    typeOfTraining: [
      {
        title: "Rotational Power Sequence",
        description:
          "Learning to sequence legs, hips, torso, and arms for maximum angular momentum transfer."
      },
      {
        title: "Grip & Release Mechanics",
        description:
          "Proper finger placement, wrist snap, and release height/distance refinement."
      }
    ],
    typesOfExercises: [
      {
        refId: "SP-DLY-001",
        name: "Standing Rotational Throws",
        category: "Technique",
        equipment: "Medicine Ball (light)",
        primaryMuscle: "Core",
        secondaryMuscles: ["Glutes", "Shoulders", "Arms"],
        prescription: { sets: 3, repsOrDuration: "10 throws", restSeconds: 45 },
        instructions:
          "From standing position, rotate hips and core like a whip, releasing ball at peak acceleration.",
        athleteBenefit: "Teaches proper kinetic chain sequencing for full-power throws."
      },
      {
        refId: "SP-DLY-002",
        name: "Wall Spin Drill",
        category: "Mobility",
        equipment: "Wall with Chalk Mark",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Thoracic Spine", "Rotator Cuff"],
        prescription: { sets: 2, repsOrDuration: "10–12 reps", restSeconds: 30 },
        instructions:
          "Place one hand on wall; mimic the spinning motion of the shot put throw while maintaining spine alignment.",
        athleteBenefit: "Increases shoulder mobility and teaches correct spin direction."
      },
      {
        refId: "SP-DLY-003",
        name: "Release Angle Practice",
        category: "Precision",
        equipment: "Tape Line & Target",
        primaryMuscle: "Arms",
        secondaryMuscles: ["Core", "Legs"],
        prescription: { sets: 3, repsOrDuration: "6 throws each angle", restSeconds: 60 },
        instructions:
          "Throw at different angles (low, medium, high) to visual learners understanding optimal trajectory.",
        athleteBenefit: "Develops spatial awareness for ideal release height and distance."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Technique Refinement",
        details: "Standing throws -> Wall spins -> Grip stability -> Video feedback",
      },
      {
        day: "Tuesday",
        sessionType: "Mobility & Activation",
        details: "Banded shoulder work -> Cat-cow stretches -> Glute bridges -> Light cardio",
      },
      {
        day: "Wednesday",
        sessionType: "Full-Delivery Practice",
        details: "Half-turn throws -> Full rotation -> Release timing drills -> Dry runs",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Massage -> Foam rolling -> Core strength -> Visualization",
      },
      {
        day: "Friday",
        sessionType: "Precision Throws",
        details: "Angle variations -> Target hits -> Consistency sets -> Competition simulation",
      },
      {
        day: "Saturday",
        sessionType: "Competition Simulation",
        details: "Warm-up protocol -> 5 throws -> Distance measurement -> Review stats",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Complete rest or light walking -> Recovery modalities",
      },
    ],
  },
  {
    id: "strength-conditioning",
    name: "Power & Strength Training",
    subtitle: "Leg Drive & Rotational Force",
    description:
      "Developing explosive leg drive, trunk rotation, and shoulder stability needed for generating supremely powerful throws.",
    typeOfTraining: [
      {
        title: "Lower Body Strength",
        description:
          "Heavy squat patterns and single-leg power development targeting hip extensors and adductors."
      },
      {
        title: "Rotational Power",
        description:
          "Using medicine balls and cables to develop rotational force transfer from legs through core."
      }
    ],
    typesOfExercises: [
      {
        refId: "SP-STR-001",
        name: "Barbell Back Squat",
        category: "Strength",
        equipment: "Barbell",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 4, repsOrDuration: "4–6 reps", restSeconds: 150 },
        instructions:
          "Squat deep with controlled descent and explode upward with arms overhead.",
        athleteBenefit: "Builds explosive power through the hip extension phase."
      },
      {
        refId: "SP-STR-002",
        name: "Single-Leg Bulgarian Split Squat",
        category: "Balance",
        equipment: "Bench",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Hamstrings", "Core"],
        prescription: { sets: 3, repsOrDuration: "6 each leg", restSeconds: 90 },
        instructions:
          "Place rear foot on bench; lower until front thigh is parallel, maintaining balance.",
        athleteBenefit: "Enhances adductor strength and single-leg stability critical for takeoff position."
      },
      {
        refId: "SP-STR-003",
        name: "Pallof Press",
        category: "Stability",
        equipment: "Cable Machine",
        primaryMuscle: "Core",
        secondaryMuscles: ["Chest", "Shoulders"],
        prescription: { sets: 3, repsOrDuration: "12 each side", restSeconds: 45 },
        instructions:
          "From kneeling or standing, resist rotation while extending the cable forward.",
        athleteBenefit: "Improves anti-rotational strength necessary for maintaining posture under load."
      },
      {
        refId: "SP-STR-004",
        name: "Medicine Ball Rotational Slam",
        category: "Power",
        equipment: "Medicine Ball",
        primaryMuscle: "Core",
        secondaryMuscles: ["Legs", "Arms"],
        prescription: { sets: 4, repsOrDuration: "8 slams", restSeconds: 60 },
        instructions:
          "Hinge at hips slightly, hold ball at chest level, then slam downward using entire body.",
        athleteBenefit: "Mimics the full-body acceleration in a real shot put throw."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Heavy Lower Body",
        details: "Squats -> Split squats -> Calf raises -> Cool-down walk",
      },
      {
        day: "Tuesday",
        sessionType: "Core & Rotational Power",
        details:
          "Pallof presses -> Rotational slams -> Side bends -> Plank variations",
      },
      {
        day: "Wednesday",
        sessionType: "Upper/Lower Circuit",
        details: "Push-ups -> Pull-ups -> Medicine ball work -> Agility ladder",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details:
          "Light jogging -> Mobility -> Band work -> Stretching -> Mental prep",
      },
      {
        day: "Friday",
        sessionType: "Power Blast Day",
        details: "Medicine ball combos -> Rotational jumps -> Dry land throws -> Explosive drills",
      },
      {
        day: "Saturday",
        sessionType: "Integrated Strength",
        details: "Full-body circuits -> Functional movement -> Core endurance -> Warmdown stretch",
      },
      {
        day: "Sunday",
        sessionType: "Full Rest",
        details: "Sleep early -> Nutrition focus -> Mental recharge",
      },
    ],
  },
  {
    id: "endurance-consistency",
    name: "Endurance & Consistency",
    subtitle: "Sustained Throwing Accuracy Over Time",
    description:
      "Training to maintain technique and power output over multiple throws, simulating competition conditions.",
    typeOfTraining: [
      {
        title: "Fatigue Resistance Drills",
        description:
          "Performing sets of 6–8 throws with minimal rest to simulate late-meet fatigue."
      },
      {
        title: "Consistency Patterns",
        description:
          "Drills emphasizing identical start positions and follow-throughs to improve repetition accuracy."
      }
    ],
    typesOfExercises: [
      {
        refId: "SP-ENR-001",
        name: "6-Then-9 Throw Fatigue Sets",
        category: "Conditioning",
        equipment: "Shot Put",
        primaryMuscle: "Full Body",
        secondaryMuscles: ["Core", "Arms"],
        prescription: { sets: 4, repsOrDuration: "6 throws then 9 throws with minimal rest", restSeconds: 90 },
        instructions:
          "After 6 throws, rest briefly, then do 9 more throws aiming for consistency. Track accuracy vs. fatigue.",
        athleteBenefit: "Improves form retention late in competition rounds."
      },
      {
        refId: "SP-ENR-002",
        name: "Mirror Rep Drill",
        category: "Repetition",
        equipment: "Mirror or Target Board",
        primaryMuscle: "Form Recall",
        secondaryMuscles: ["Eyes", "Balance"],
        prescription: { sets: 3, repsOrDuration: "10 identical reps", restSeconds: 60 },
        instructions:
          "Watch yourself in mirror or aim at same spot. Try to produce same release every time.",
        athleteBenefit: "Trains muscle memory and visual-motor coordination."
      },
      {
        refId: "SP-ENR-003",
        name: "Breathing Rhythm Drill",
        category: "Breath Control",
        equipment: "None",
        primaryMuscle: "Diaphragm",
        secondaryMuscles: ["Core", "Focus"],
        prescription: { sets: 3, repsOrDuration: "5 controlled breath cycles", restSeconds: 45 },
        instructions:
          "Inhale deeply before each throw, exhale during acceleration, and hold calm during follow-through.",
        athleteBenefit: "Enhances mental clarity and reduces unnecessary tension."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Technique Recall",
        details: "Warm-up -> Mirror drills -> 6-then-9 sets -> Posture & alignment checks",
      },
      {
        day: "Tuesday",
        sessionType: "Breathing & Mindset",
        details: "Breathing drills -> Visualization -> Light technique work -> Meditation",
      },
      {
        day: "Wednesday",
        sessionType: "High-Intensity Sets",
        details: "Fatigue sets -> Target accuracy -> Mental reset breaks -> Cool-down walk",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Swimming or cycling -> Mobility -> Light stretching -> Mental walkthrough",
      },
      {
        day: "Friday",
        sessionType: "Endurance Simulation",
        details: "Mock meet format -> 8 rounds with short rests -> Stats tracking",
      },
      {
        day: "Saturday",
        sessionType: "Light Maintenance",
        details: "Easy throws -> Breathing sync -> Mobility -> Mental visualization",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Complete rest or active recovery -> Mental rehearsal -> Early bedtime",
      },
    ],
  },
  {
    id: "mental-game",
    name: "Mental Game & Competition Prep",
    subtitle: "Focus, Confidence & Pressure Management",
    description:
      "Working on psychological skills including focus, confidence-building, pressure adaptation, and pre-competition routines.",
    typeOfTraining: [
      {
        title: "Pre-Performance Routines",
        description:
          "Developing individualized rituals to enter zone state consistently before each throw."
      },
      {
        title: "Pressure Scenario Training",
        description:
          "Simulating real-meet stressors like crowds, scoring pressure, or finals elimination."
      }
    ],
    typesOfExercises: [
      {
        refId: "SP-MND-001",
        name: "Visualization Sessions",
        category: "Mindset",
        equipment: "Quiet Space",
        primaryMuscle: "Vision",
        secondaryMuscles: ["Focus", "Breathing"],
        prescription: { sets: 2, repsOrDuration: "5–10 minute sessions", restSeconds: 0 },
        instructions:
          "Close eyes, imagine perfect throws under pressure. Feel motion, hear crowd sounds.",
        athleteBenefit: "Mental rehearsal builds confidence and reaction fluency."
      },
      {
        refId: "SP-MND-002",
        name: "Pressure Throw Challenge",
        category: "Psychological",
        equipment: "Shot Put",
        primaryMuscle: "Focus",
        secondaryMuscles: ["Courage", "Confidence"],
        prescription: { sets: 3, repsOrDuration: "3 throws with imagined pressure", restSeconds: 60 },
        instructions:
          "Every third throw, imagine it’s the final round of a championship. Maintain composure.",
        athleteBenefit: "Acclimates athlete to adrenaline-fueled competitive scenarios."
      },
      {
        refId: "SP-MND-003",
        name: "Self-Talk Scripts",
        category: "Motivation",
        equipment: "Notebook",
        primaryMuscle: "Communication",
        secondaryMuscles: ["Confidence", "Focus"],
        prescription: { sets: 1, repsOrDuration: "Write 5 motivational phrases", restSeconds: 0 },
        instructions:
          "Write personal affirmations and routines. Read aloud daily to reinforce belief.",
        athleteBenefit: "Boosts self-efficacy and internal motivation."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Routine Building",
        details: "Create pre-meet checklist -> Write self-talk script -> Morning visualization",
      },
      {
        day: "Tuesday",
        sessionType: "Pressure Exposure",
        details: "Mock competition -> Crowd noise simulation -> Timed rounds with elimination rules",
      },
      {
        day: "Wednesday",
        sessionType: "Mindful Movement",
        details: "Gentle stretching -> Breathing meditation -> Light technique -> Reflective journaling",
      },
      {
        day: "Thursday",
        sessionType: "Confidence Reinforcement",
        details: "Review past successes -> Positive affirmations -> Visualization -> Recovery focus",
      },
      {
        day: "Friday",
        sessionType: "Simulation Finals",
        details: "Full competition routine -> Music playlist -> Final prep -> Mental warm-up",
      },
      {
        day: "Saturday",
        sessionType: "Competition Day!",
        details: "Optimal routine execution -> Stay calm -> Throw smart -> Trust process",
      },
      {
        day: "Sunday",
        sessionType: "Recovery & Reflection",
        details: "Light walk -> Journaling -> Gratitude -> Early sleep -> Plan next week",
      },
    ],
  },
];

const ShotPutEngine = {
  getAllDisciplines() {
    return SHOT_PUT_DATA.map((d) => ({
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
      SHOT_PUT_DATA.find((d) => d.id.toLowerCase() === id.trim().toLowerCase()) || null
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

// GET /api/workouts/shot-put
router.get("/", (req, res) => {
  res.json(SHOT_PUT_DATA);
});

// GET /api/workouts/shot-put/:id
router.get("/:id", (req, res) => {
  const disc = ShotPutEngine.getDiscipline(req.params.id);
  if (!disc) {
    return res.status(404).json({ error: "Role not found in shot put training" });
  }
  res.json(disc);
});

// GET /api/workouts/shot-put/:id/exercises
router.get("/:id/exercises", (req, res) => {
  const ex = ShotPutEngine.getExercises(req.params.id);
  if (!ex) {
    return res.status(404).json({ error: "Role not found in shot put training" });
  }
  res.json(ex);
});

// GET /api/workouts/shot-put/:id/timetable
router.get("/:id/timetable", (req, res) => {
  const tt = ShotPutEngine.getWeeklyTimetable(req.params.id);
  if (!tt) {
    return res.status(404).json({ error: "Role not found in shot put training" });
  }
  res.json(tt);
});

module.exports = router;