// routes/badminton.js
const express = require('express');
const router = express.Router();

const BADMINTON_DATA = [
  {
    id: "rally-footwork",
    name: "Rally & Footwork",
    subtitle: "Agility, Timing & Court Coverage",
    description:
      "Focuses on rapid footwork patterns, split-step timing, and court positioning to cover all areas efficiently during rallies.",
    typeOfTraining: [
      {
        title: "Shadow Footwork Patterns",
        description:
          "Practicing basic and advanced footwork sequences without racquet, focusing on balance and movement speed."
      },
      {
        title: "Split-Step & Reaction Timing",
        description:
          "Developing reflexive movement initiation at the peak of opponent’s serve or shot contact."
      }
    ],
    typesOfExercises: [
      {
        refId: "BD-FTW-001",
        name: "Ladder Agility Drills",
        category: "Agility",
        equipment: "Agility Ladder",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Calves"],
        prescription: { sets: 3, repsOrDuration: "45 sec each pattern", restSeconds: 30 },
        instructions:
          "Perform in-out steps, lateral shuffles, and 1-foot hops in the ladder to enhance foot speed.",
        athleteBenefit: "Improves quick lateral and forward/backward movements with precision."
      },
      {
        refId: "BD-FTW-002",
        name: "Cone Circle Movement",
        category: "Footwork",
        equipment: "Cones in Circle Layout",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Balance"],
        prescription: { sets: 3, repsOrDuration: "Complete circle clockwise/counter-clockwise", restSeconds: 45 },
        instructions:
          "Move through designated cones using forehand and rear foot placements mimicking court coverage.",
        athleteBenefit: "Builds coordinated movement patterns for tight court positioning."
      },
      {
        refId: "BD-FTW-003",
        name: "Shadow Shuttle Drops",
        category: "Coordination",
        equipment: "Shuttlecock (soft)",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Arms"],
        prescription: { sets: 2, repsOrDuration: "8 drops each side", restSeconds: 60 },
        instructions:
          "Practice dropping shuttles using split-step at contact point with smooth landing ready for next shot.",
        athleteBenefit: "Enhances reaction timing and landing readiness after contact."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Footwork Fundamentals",
        details: "Dynamic warm-up -> Ladder drills -> Shadow footwork -> Cool-down jog",
      },
      {
        day: "Tuesday",
        sessionType: "Split-Step & Reaction Work",
        details: "Reaction drills -> Shadow shuttles -> Jump training -> Balance board",
      },
      {
        day: "Wednesday",
        sessionType: "Rally Simulation",
        details: "Doubles rally practice -> Singles court coverage -> Light smashing -> Stretching",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Swimming or cycling -> Mobility -> Core stability -> Visualization",
      },
      {
        day: "Friday",
        sessionType: "High-Speed Footwork",
        details: "Rapid cone drills -> Split-second starts -> Rally sprints -> Video review",
      },
      {
        day: "Saturday",
        sessionType: "Match Practice",
        details: "Game scenario drills -> Serve return -> Doubles exchange -> End-of-session cool-down",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Complete rest or light walking -> Recovery modalities -> Mental relaxation",
      },
    ],
  },
  {
    id: "smash-power-timing",
    name: "Smash Power & Timing",
    subtitle: "Explosive Hitting & Arm Drive",
    description:
      "Building overhead smash strength, timing, and precision for net clearance and smash winner placement.",
    typeOfTraining: [
      {
        title: "Upper Body Explosively",
        description:
          "Using medicine balls and resistance bands to train the snapping motion and wrist power for smash."
      },
      {
        title: "Timing Repetition Drills",
        description:
          "Practicing contact points at various heights and angles to time smashes perfectly."
      }
    ],
    typesOfExercises: [
      {
        refId: "BD-SMH-001",
        name: "Medicine Ball Overhead Slam",
        category: "Power",
        equipment: "Medicine Ball",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Arms", "Core"],
        prescription: { sets: 4, repsOrDuration: "10 slams", restSeconds: 60 },
        instructions:
          "Hold ball overhead with arms extended, then slam downward using full-body drive.",
        athleteBenefit: "Builds explosive shoulder/arm power used in overhead attacks."
      },
      {
        refId: "BD-SMH-002",
        name: "Resistance Band Smash Rotation",
        category: "Strength",
        equipment: "Resistance Band",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Core"],
        prescription: { sets: 3, repsOrDuration: "12 reps each side", restSeconds: 45 },
        instructions:
          "Anchor band at waist height, rotate torso while pulling backwards mimicking smash arm path.",
        athleteBenefit: "Strengthens rotational drive needed for controlled, powerful smashes."
      },
      {
        refId: "BD-SMH-003",
        name: "Drop Shot Accuracy",
        category: "Precision",
        equipment: "Towels on Court",
        primaryMuscle: "Wrist",
        secondaryMuscles: ["Core", "Legs"],
        prescription: { sets: 3, repsOrDuration: "10 drop shots per session", restSeconds: 60 },
        instructions:
          "Hit drops so shuttle lands softly on towel just past net without touching ground first.",
        athleteBenefit: "Enhances finesse, wrist strength, and precision under pressure."
      },
      {
        refId: "BD-SMH-004",
        name: "Fast-Paced Smash Series",
        category: "Conditioning",
        equipment: "Shuttlecock",
        primaryMuscle: "Full Body",
        secondaryMuscles: ["Arms", "Reaction"],
        prescription: { sets: 3, repsOrDuration: "8 consecutive smashes from feed", restSeconds: 60 },
        instructions:
          "Partner feeds shuttles at 70bpm tempo; athlete responds with consecutive full-power smashes.",
        athleteBenefit: "Builds smash consistency and recovery under rapid-fire conditions."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Explosive Power Day",
        details: "Medicine ball slams -> Resistance band work -> Core circuits -> Jump rope",
      },
      {
        day: "Tuesday",
        sessionType: "Timing & Accuracy",
        details: "Drop shots -> Net clearance drills -> Smash angles -> Video check",
      },
      {
        day: "Wednesday",
        sessionType: "High-Intensity Smashing",
        details: "Fast-paced smash series -> Defense to attack transitions -> Light cool-down jog",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Yoga -> Mobility -> Light stretching -> Mental visualization",
      },
      {
        day: "Friday",
        sessionType: "Smash Under Pressure",
        details: "Simulated rally endings -> Smash winners -> End-of-set fatigue -> Recovery",
      },
      {
        day: "Saturday",
        sessionType: "Match Scenarios",
        details: "Set-play smashing -> Match points -> Rally to 21 -> Cool-down",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Full rest or gentle walk -> Hydration -> Mental prep for upcoming matches",
      },
    ],
  },
  {
    id: "serve-return-precision",
    name: "Serve & Return Precision",
    subtitle: "Deception, Placement & Tactical Serve Patterns",
    description:
      "Mastering short serves, long serves, net serves, and deceptive variations to disrupt opponent rhythm from the outset.",
    typeOfTraining: [
      {
        title: "Short Serve Control",
        description:
          "Perfecting low, hidden serves to gain psychological advantage and dominate rally initiation."
      },
      {
        title: "Placement Variations",
        description:
          "Hitting serves to specific target zones (wide, tight, mid-court) to manipulate opponent footwork."
      }
    ],
    typesOfExercises: [
      {
        refId: "BD-SRV-001",
        name: "Target Serve Board",
        category: "Precision",
        equipment: "Serve Board or Tape Targets",
        primaryMuscle: "Wrist",
        secondaryMuscles: ["Forearm", "Timing"],
        prescription: { sets: 3, repsOrDuration: "10 serves each zone", restSeconds: 60 },
        instructions:
          "Place targets on board (short, long, wide, tight). Serve intentionally to hit each area.",
        athleteBenefit: "Develops consistent placement and tactical awareness in serve strategy."
      },
      {
        refId: "BD-SRV-002",
        name: "Hidden Serve Drill",
        category: "Deception",
        equipment: "Full Court",
        primaryMuscle: "Wrist Control",
        secondaryMuscles: ["Core", "Timing"],
        prescription: { sets: 2, repsOrDuration: "15 short serves", restSeconds: 60 },
        instructions:
          "Serve below waist height with wrist snap to keep it hidden until last moment.",
        athleteBenefit: "Increases deception, forcing opponents into poor reactions."
      },
      {
        refId: "BD-SRV-003",
        name: "Serve & Return Combinations",
        category: "Match Play",
        equipment: "Partner",
        primaryMuscle: "Hand-Eye Coordination",
        secondaryMuscles: ["Anticipation", "Reaction"],
        prescription: { sets: 3, repsOrDuration: "Full rally from serve to rally end", restSeconds: 30 },
        instructions:
          "Practice returning different types of serves while staying ready for aggressive next shot.",
        athleteBenefit: "Improves readiness and adaptability to varied serving styles."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Serve Control Day",
        details: "Short serves -> Hidden serves -> Target board practice -> Video feedback",
      },
      {
        day: "Tuesday",
        sessionType: "Serve Variety",
        details: "Long serves -> Net serves -> Tweener serves -> Mixed serve sequences",
      },
      {
        day: "Wednesday",
        sessionType: "Return Practice",
        details: "Backhand returns -> Driving returns -> Net returns -> Cross-court replies",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Light shadow play -> Stretching -> Mobility -> Mental visualization",
      },
      {
        day: "Friday",
        sessionType: "Serve-to-Win Scenarios",
        details: "Serve and attack -> Point-winning patterns -> Deception drills -> Fatigue sets",
      },
      {
        day: "Saturday",
        sessionType: "Match Simulation",
        details: "Full game rules -> Multiple starts -> Serve consistency tracking -> Cool-down analysis",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Complete rest or light activity -> Mental preparation -> Recovery focus",
      },
    ],
  },
  {
    id: "fitness-mental-endurance",
    name: "Fitness & Mental Endurance",
    subtitle: "Conditioning & Match Toughness",
    description:
      "Building cardiovascular stamina, muscular endurance, and mental grit to perform at peak levels throughout long matches and tournaments.",
    typeOfTraining: [
      {
        title: "Cardiovascular Stamina",
        description:
          "Interval-based running, cycling, or rowing sessions to mimic the intense bursts and recovery of badminton matches."
      },
      {
        title: "Mental Resilience",
        description:
          "Psychological drills such as pressure simulations, goal-setting, and mindfulness practices."
      }
    ],
    typesOfExercises: [
      {
        refId: "BD-FIT-001",
        name: "Shuttle Run Intervals",
        category: "Cardio",
        equipment: "Full Court",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Calves"],
        prescription: { sets: 4, repsOrDuration: "30 sec on / 30 sec off x 8", restSeconds: 60 },
        instructions:
          "Sprint across court forward/back diagonally to simulate rally movement.",
        athleteBenefit: "Mimics badminton’s unpredictable sprint demands."
      },
      {
        refId: "BD-FIT-002",
        name: "Burpee with Badminton Smash",
        category: "Conditioning",
        equipment: "Mat & Racquet",
        primaryMuscle: "Full Body",
        secondaryMuscles: ["Arms", "Core"],
        prescription: { sets: 3, repsOrDuration: "5 burpees + 3 smashes", restSeconds: 90 },
        instructions:
          "Do a burpee and end with a full overhead smash motion without racquet.",
        athleteBenefit: "Combines cardio challenge with smash-specific muscle memory."
      },
      {
        refId: "BD-FIT-003",
        name: "Visualization & Goal Setting",
        category: "Mental",
        equipment: "Journal",
        primaryMuscle: "Focus",
        secondaryMuscles: ["Confidence", "Planning"],
        prescription: { sets: 1, repsOrDuration: "15 min daily journal entry", restSeconds: 0 },
        instructions:
          "Write goals and visualize winning match scenarios with sensory immersion.",
        athleteBenefit: "Sharpens focus and builds competitive mindset."
      },
      {
        refId: "BD-FIT-004",
        name: "Pressure Scenario Training",
        category: "Psychological",
        equipment: "Dummy Ball or Wall",
        primaryMuscle: "Stress Response",
        secondaryMuscles: ["Composure", "Execution"],
        prescription: { sets: 3, repsOrDuration: "5 mini-matches w/ rules penalty", restSeconds: 60 },
        instructions:
          "Play simulated matches where missing a shot adds a timed penalty (e.g., 30 sec plank).",
        athleteBenefit: "Trains stress resilience and execution under duress."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Cardio Conditioning",
        details: "Shuttle runs -> Cycling intervals -> Core circuits -> Stretching",
      },
      {
        day: "Tuesday",
        sessionType: "Strength & Mobility",
        details: "Bodyweight circuits -> Resistance bands -> Yoga flow -> Journaling",
      },
      {
        day: "Wednesday",
        sessionType: "High-Intensity Intervals",
        details: "Burpee-smash combos -> Agility ladder -> Jump training -> Cool-down",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Swimming or light jog -> Foam rolling -> Meditation -> Visualization",
      },
      {
        day: "Friday",
        sessionType: "Mental Toughness",
        details: "Pressure drills -> Mini-matches -> Goal setting -> Journal reflection",
      },
      {
        day: "Saturday",
        sessionType: "Full Match Simulation",
        details: "Multiple games -> Tired-state drills -> Tactical review -> Recovery",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Full rest or gentle walk -> Mental relaxation -> Early sleep",
      },
    ],
  },
];

const BadmintonEngine = {
  getAllDisciplines() {
    return BADMINTON_DATA.map((d) => ({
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
      BADMINTON_DATA.find((d) => d.id.toLowerCase() === id.trim().toLowerCase()) || null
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

// GET /api/workouts/badminton
router.get("/", (req, res) => {
  res.json(BADMINTON_DATA);
});

// GET /api/workouts/badminton/:id
router.get("/:id", (req, res) => {
  const disc = BadmintonEngine.getDiscipline(req.params.id);
  if (!disc) {
    return res.status(404).json({ error: "Role not found in badminton training" });
  }
  res.json(disc);
});

// GET /api/workouts/badminton/:id/exercises
router.get("/:id/exercises", (req, res) => {
  const ex = BadmintonEngine.getExercises(req.params.id);
  if (!ex) {
    return res.status(404).json({ error: "Role not found in badminton training" });
  }
  res.json(ex);
});

// GET /api/workouts/badminton/:id/timetable
router.get("/:id/timetable", (req, res) => {
  const tt = BadmintonEngine.getWeeklyTimetable(req.params.id);
  if (!tt) {
    return res.status(404).json({ error: "Role not found in badminton training" });
  }
  res.json(tt);
});

module.exports = router;