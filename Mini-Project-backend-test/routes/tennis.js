// routes/tennis.js
const express = require('express');
const router = express.Router();

const TENNIS_DATA = [
  {
    id: "serve-return-precision",
    name: "Serve & Return Precision",
    subtitle: "Tactical Serving & Response Accuracy",
    description:
      "Focuses on developing consistent first and second serves, placement variety, and returning under pressure with timing and accuracy.",
    typeOfTraining: [
      {
        title: "Serve Mechanics & Placement",
        description:
          "Refining toss consistency, body alignment, and contact point to place serves effectively."
      },
      {
        title: "Return of Serve Reactivity",
        description:
          "Improving split-step timing and preparation for quick replies to diverse serve speeds/angles."
      }
    ],
    typesOfExercises: [
      {
        refId: "TN-SRV-001",
        name: "Target Serve Board Drill",
        category: "Placement",
        equipment: "Target Board or Tape Grid",
        primaryMuscle: "Forearm",
        secondaryMuscles: ["Core", "Legs"],
        prescription: { sets: 3, repsOrDuration: "10 serves each zone", restSeconds: 60 },
        instructions:
          "Divide service box into 4 zones. Serve intentionally into each zone with consistent toss height.",
        athleteBenefit: "Enhances accuracy and tactical variety in serve placement."
      },
      {
        refId: "TN-SRV-002",
        name: "Second Serve Under Pressure",
        category: "Mental",
        equipment: "Tennis Ball Machine",
        primaryMuscle: "Wrist",
        secondaryMuscles: ["Calves", "Confidence"],
        prescription: { sets: 2, repsOrDuration: "8 under-pressure second serves", restSeconds: 90 },
        instructions:
          "Simulated pressure: coach calls ‘second serve’ randomly mid-toss. Must adjust grip/toss on the fly.",
        athleteBenefit: "Builds composure when forced to change serve type mid-trial."
      },
      {
        refId: "TN-SRV-003",
        name: "Mini Tennis Return Reaction",
        category: "Timing",
        equipment: "Partner",
        primaryMuscle: "Reaction Speed",
        secondaryMuscles: ["Eyes", "Shoulders"],
        prescription: { sets: 3, repsOrDuration: "15 return sequences", restSeconds: 45 },
        instructions:
          "Partner lob short balls; return cleanly with forehand/backhand volley-style.",
        athleteBenefit: "Sharpens return reaction and prepares for aggressive replies."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Serve Mechanics & Targets",
        details: "Toss refinement -> Target drills -> Video analysis -> Light rallying",
      },
      {
        day: "Tuesday",
        sessionType: "Return Practice",
        details: "Return to forehand -> Backhand -> Crosscourt -> Down-the-line returns",
      },
      {
        day: "Wednesday",
        sessionType: "Serve Simulation",
        details: "First serve focus -> Second serve under stress -> Match point scenarios",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Easy rolling -> Stretching -> Core work -> Visualization",
      },
      {
        day: "Friday",
        sessionType: "Serve Variability",
        details: "Wide/tout/corner serves -> Deceptive tosses -> Intense intervals",
      },
      {
        day: "Saturday",
        sessionType: "Mini-Match Serve Sets",
        details: "Play points starting with serve only -> Track first and second serve %",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Complete rest or light walking -> Recovery modalities -> Mental prep",
      },
    ],
  },
  {
    id: "baseline-consistency",
    name: "Baseline Consistency & Rally Play",
    subtitle: "Depth, Angle & Point Construction",
    description:
      "Building rally endurance, shot depth control, crosscourt/down-the-line variation, and point-building strategies from the baseline.",
    typeOfTraining: [
      {
        title: "Depth & Angle Control",
        description:
          "Shots hit with proper clearance behind service line and precise angles to corner."
      },
      {
        title: "Rally Endurance",
        description:
          "Extended rally play to build stamina and maintain technique through long points."
      }
    ],
    typesOfExercises: [
      {
        refId: "TN-BSE-001",
        name: "Crosscourt Drill",
        category: "Pattern",
        equipment: "Court Lines",
        primaryMuscle: "Forehand",
        secondaryMuscles: ["Core", "Legs"],
        prescription: { sets: 3, repsOrDuration: "10 crosscourt repetitions each side", restSeconds: 60 },
        instructions:
          "Hit crosscourt winners or controlled shots repeatedly aiming for deep alley.",
        athleteBenefit: "Improves consistency and placement under fatigue."
      },
      {
        refId: "TN-BSE-002",
        name: "Down-the-Line Challenge",
        category: "Pattern",
        equipment: "Lines Marked",
        primaryMuscle: "Backhand",
        secondaryMuscles: ["Core", "Hip Rotation"],
        prescription: { sets: 3, repsOrDuration: "10 down-the-line shots per side", restSeconds: 60 },
        instructions:
          "Execute down-the-line backhands aiming for baseline corner.",
        athleteBenefit: "Enhances backhand depth and angles crucial in rallies."
      },
      {
        refId: "TN-BSE-003",
        name: "30-Hit Rally Challenge",
        category: "Endurance",
        equipment: "Racquet & Balls",
        primaryMuscle: "Whole Body",
        secondaryMuscles: ["Core", "Stability"],
        prescription: { sets: 5, repsOrDuration: "Rally to 30 hits", restSeconds: 60 },
        instructions:
          "Two players rally without error until reaching 30 hits. Increase target with difficulty.",
        athleteBenefit: "Builds mental focus, hand-eye synchronization, and rally control."
      },
      {
        refId: "TN-BSE-004",
        name: "Point-Building Ladder",
        category: "Strategy",
        equipment: "Mini Court",
        primaryMuscle: "Tactics",
        secondaryMuscles: ["Decision Making"],
        prescription: { sets: 1, repsOrDuration: "Run 10-point winning pattern ladder", restSeconds: 0 },
        instructions:
          "Start rally by playing safest shot. After each point, escalate attack style until winner.",
        athleteBenefit: "Teaches controlled aggression and point construction."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Forehand Dominance",
        details: "Crosscourt drills -> Topspin depth tests -> Rally to 20",
      },
      {
        day: "Tuesday",
        sessionType: "Backhand Focus",
        details: "Down-the-line -> Slice drills -> Crosscourt consistency",
      },
      {
        day: "Wednesday",
        sessionType: "Rally Endurance",
        details: "30-hit rallies -> Extended games -> Mental reset breaks",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Light shadow swings -> Core -> Yoga -> Meditation",
      },
      {
        day: "Friday",
        sessionType: "Strategy Ladder",
        details: "Point-building ladder -> Aggressive rally winners -> Controlled finishers",
      },
      {
        day: "Saturday",
        sessionType: "Structured Match Sets",
        details: "Play sets with rally minimums -> Track depth consistency -> Analysis",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Full rest or gentle walk -> Hydration -> Mental visualization",
      },
    ],
  },
  {
    id: "net-play-volleys",
    name: "Net Play & Volleys",
    subtitle: "Aggression & Precision at the Net",
    description:
      "Training reflexive volleys, poaching, and aggressive half-volleys to finish points decisively at the net.",
    typeOfTraining: [
      {
        title: "Standing Volley Drills",
        description:
          "Developing reflexive reactions and balance when volleying stationary shots."
      },
      {
        title: "Approach & Poach Patterns",
        description:
          "Learning to advance for doubles poaches and singles approach volleys with timing."
      }
    ],
    typesOfExercises: [
      {
        refId: "TN-NET-001",
        name: "Standing Volley Challenge",
        category: "Reaction",
        equipment: "Ladder Net Setup",
        primaryMuscle: "Forearm",
        secondaryMuscles: ["Core", "Shoulders"],
        prescription: { sets: 4, repsOrDuration: "8 volleys each side", restSeconds: 45 },
        instructions:
          "Opponent feeds balls to all zones. Focus on soft hands and ready stance.",
        athleteBenefit: "Builds composure and control for quick net reactions."
      },
      {
        refId: "TN-NET-002",
        name: "Approach & Volley Combo",
        category: "Timing",
        equipment: "Court Boundaries",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Arms"],
        prescription: { sets: 3, repsOrDuration: "5 approaches each side", restSeconds: 60 },
        instructions:
          "Approach net after baseline shot, volley landing shot with controlled movement.",
        athleteBenefit: "Teaches smooth transition and balanced volley contact."
      },
      {
        refId: "TN-NET-003",
        name: "Poaching Drill (Doubles)",
        category: "Tactics",
        equipment: "Net Position Markings",
        primaryMuscle: "Anticipation",
        secondaryMuscles: ["Communication", "Reflexes"],
        prescription: { sets: 3, repsOrDuration: "8 poaches per player", restSeconds: 60 },
        instructions:
          "One player stays back while the other poaches; switch roles after each point.",
        athleteBenefit: "Improves partnership awareness and aggressive net defense."
      },
      {
        refId: "TN-NET-004",
        name: "Half-Volley Reaction",
        category: "Speed",
        equipment: "Short Court Zone",
        primaryMuscle: "Quick Hands",
        secondaryMuscles: ["Hip Drive"],
        prescription: { sets: 3, repsOrDuration: "10 half-volleys each zone", restSeconds: 60 },
        instructions:
          "Feed balls slightly above net with short bounce; react quickly with half-volley.",
        athleteBenefit: "Sharpens reflexes and timing for short-ball aggression."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Stationary Volleys",
        details: "Standing volleys -> Soft hands drill -> Recovery footwork -> Cool-down jog",
      },
      {
        day: "Tuesday",
        sessionType: "Approach Volleys & Timing",
        details: "Full approach -> Net reach drills -> Balance control -> Light rally",
      },
      {
        day: "Wednesday",
        sessionType: "Doubles Poach Work",
        details: "Partner communication -> Poach pattern drills -> Reaction time -> Review",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Swimming or cycling -> Mobility -> Core -> Visualization",
      },
      {
        day: "Friday",
        sessionType: "Half-Volley Speed",
        details: "High-speed feeding -> Quick reactions -> Net finishers -> Match simulation",
      },
      {
        day: "Saturday",
        sessionType: "Full Court Net Points",
        details: "Play points starting at net -> Emphasis on poaching and transition",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Complete rest or light walk -> Recovery -> Mental prep",
      },
    ],
  },
  {
    id: "match-fitness-mental-toughness",
    name: "Match Fitness & Mental Toughness",
    subtitle: "Stamina, Decision-Making & Resilience",
    description:
      "Building physical endurance, tactical acumen, and psychological resilience to dominate opponents over long matches and tournaments.",
    typeOfTraining: [
      {
        title: "Extended Rally Endurance",
        description:
          "Simulating long, fatigued matches without losing form or decision-making accuracy."
      },
      {
        title: "Stress Inoculation Training",
        description:
          "Replicating tournament stress like crowd noise, score pressure, and equipment issues."
      }
    ],
    typesOfExercises: [
      {
        refId: "TN-FIT-001",
        name: "Extended Rally Sets",
        category: "Conditioning",
        equipment: "Tennis Ball Machine",
        primaryMuscle: "Cardio",
        secondaryMuscles: ["Core", "Concentration"],
        prescription: { sets: 4, repsOrDuration: "5 sets of 40-hit rallies", restSeconds: 90 },
        instructions:
          "Ball machine provides consistent feed. Players must sustain focus and form through fatigue.",
        athleteBenefit: "Prepares athlete mentally and physically for 4-hour matches."
      },
      {
        refId: "TN-FIT-002",
        name: "Stress Scenario Drills",
        category: "Psychological",
        equipment: "Tournament Simulation Board",
        primaryMuscle: "Decision Making",
        secondaryMuscles: ["Composure", "Focus"],
        prescription: { sets: 3, repsOrDuration: "3 simulated tiebreakers", restSeconds: 120 },
        instructions:
          "Simulate final point scenarios with loudspeaker crowd noise and countdown clock.",
        athleteBenefit: "Builds composure when matches are on the line."
      },
      {
        refId: "TN-FIT-003",
        name: "Goal Setting & Journaling",
        category: "Mental",
        equipment: "Journal",
        primaryMuscle: "Focus",
        secondaryMuscles: ["Confidence", "Planning"],
        prescription: { sets: 1, repsOrDuration: "10-minute reflection session", restSeconds: 0 },
        instructions:
          "Set weekly micro-goals, reflect on recent match performances, track progress.",
        athleteBenefit: "Enhances self-awareness and long-term improvement mindset."
      },
      {
        refId: "TN-FIT-004",
        name: "Match Simulation Marathon",
        category: "Full Body",
        equipment: "Two Courts",
        primaryMuscle: "Full Endurance",
        secondaryMuscles: ["All Skills"],
        prescription: { sets: 1, repsOrDuration: "Play 2 sets to 6 games each", restSeconds: 60 },
        instructions:
          "Play full-length sets with coaching feedback. Rotate opponents mid-session.",
        athleteBenefit: "Simulates real-match physical and mental load."
      }
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Endurance Rally Sets",
        details: "Ball machine rallies -> Match pace -> Short breaks -> Cool-down walk",
      },
      {
        day: "Tuesday",
        sessionType: "Tactical Decision Drills",
        details: "Pattern play -> Weak side targeting -> Aggressive defense -> Video review",
      },
      {
        day: "Wednesday",
        sessionType: "Stress Inoculation",
        details: "Tiebreak simulations -> Crowd noise -> Penalty points -> Recovery",
      },
      {
        day: "Thursday",
        sessionType: "Active Recovery",
        details: "Light stretching -> Yoga -> Meditation -> Hydration focus",
      },
      {
        day: "Friday",
        sessionType: "Match Simulation Marathon",
        details: "Two full sets -> Coach feedback -> Score analysis -> Mental debrief",
      },
      {
        day: "Saturday",
        sessionType: "Competition Match",
        details: "Official practice match or league game -> Post-match recovery routine",
      },
      {
        day: "Sunday",
        sessionType: "Rest",
        details: "Complete rest or easy mobility -> Journaling -> Early sleep",
      },
    ],
  },
];

const TennisEngine = {
  getAllDisciplines() {
    return TENNIS_DATA.map((d) => ({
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
      TENNIS_DATA.find((d) => d.id.toLowerCase() === id.trim().toLowerCase()) || null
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

// GET /api/workouts/tennis
router.get("/", (req, res) => {
  res.json(TENNIS_DATA);
});

// GET /api/workouts/tennis/:id
router.get("/:id", (req, res) => {
  const disc = TennisEngine.getDiscipline(req.params.id);
  if (!disc) {
    return res.status(404).json({ error: "Role not found in tennis training" });
  }
  res.json(disc);
});

// GET /api/workouts/tennis/:id/exercises
router.get("/:id/exercises", (req, res) => {
  const ex = TennisEngine.getExercises(req.params.id);
  if (!ex) {
    return res.status(404).json({ error: "Role not found in tennis training" });
  }
  res.json(ex);
});

// GET /api/workouts/tennis/:id/timetable
router.get("/:id/timetable", (req, res) => {
  const tt = TennisEngine.getWeeklyTimetable(req.params.id);
  if (!tt) {
    return res.status(404).json({ error: "Role not found in tennis training" });
  }
  res.json(tt);
});

module.exports = router;