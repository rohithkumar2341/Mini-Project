// routes/cricket.js
const express = require('express');
const router = express.Router();

/**
 * Flexible daily training flow based on:
 * Department of Physical Education, NIT Andhra Pradesh —
 * Cricket-Fitness Monthly Training Schedule (no fixed clock times or duration limits).
 */
const SCHEDULE_FRAMEWORK = {
  morningFlow: [
    {
      phase: "Warm-Up",
      drills: ["Jogging", "Jumping", "Hopping", "Mobility", "Rotational Exercises"],
    },
    {
      phase: "Conditioning Focus",
      dailyThemes: [
        { day: "Monday", theme: "Endurance", baseIntensity: "40-60%", hrZone: "140-160 BPM" },
        { day: "Tuesday", theme: "Speed", baseIntensity: "50-70%", hrZone: "160-180 BPM" },
        { day: "Wednesday", theme: "Strength Endurance", baseIntensity: "40-60%", hrZone: "140-160 BPM" },
        { day: "Thursday", theme: "Agility", baseIntensity: "50-60%", hrZone: "160-180 BPM" },
        { day: "Friday", theme: "Flexibility", baseIntensity: "20-30%", hrZone: "120-130 BPM" },
        { day: "Saturday", theme: "Speed & Strength", baseIntensity: "50-70%", hrZone: "170-190 BPM" },
      ],
    },
    {
      phase: "Skill Development & Game Play",
      focus: ["Batting skills", "Bowling skills", "Fielding skills", "Limbering down"],
    },
    {
      phase: "Evaluation & Discussion",
      focus: ["Self/Coach Evaluation", "Group Discussion"],
    },
  ],
  eveningFlowMonToSat: [
    { phase: "Warm Up", activity: "Jogging & Stretching Exercises" },
    { phase: "Skill Development", activity: "Batting, Bowling & Fielding Practice" },
    { phase: "Cool Down", activity: "Limbering Down & Stretching Exercises" },
    { phase: "Review", activity: "Evaluation, Group Discussion & Team Meeting" },
  ],
};

const CRICKET_ROLES_DATA = [
  {
    id: "batter",
    name: "Batter",
    subtitle: "Footwork, Power Hitting & Shot Endurance",
    description:
      "A successful batter combines crisp footwork, rotational core power, aerobic endurance for long innings, and repeat-sprint speed between the wickets.",
    typeOfTraining: [
      {
        title: "Aerobic & Innings Stamina (Endurance)",
        description:
          "Continuous running and between-the-wickets conditioning to prevent concentration drop-offs late in an innings.",
      },
      {
        title: "Explosive Running & Bat-Swing Power (Speed & Strength)",
        description:
          "50m/100m/200m sprint intervals, flying starts, push-ups, squats, and rotational core circuits for quick singles and boundary power.",
      },
      {
        title: "Footwork Agility & Whole-Body Mobility",
        description:
          "Ladder drills, zig-zag cone runs, and pectoral/hamstring/quadriceps stretching for rapid crease movement and full shot reach.",
      },
    ],
    typesOfExercises: [
      {
        refId: "CRK-BAT-001",
        name: "Continuous Endurance Run & Pulse Check",
        category: "Endurance",
        equipment: "Track or Ground",
        primaryMuscle: "Cardiovascular System",
        secondaryMuscles: ["Quadriceps", "Calves"],
        prescription: { sets: 1, repsOrDuration: "Steady run at 140-160 BPM (flexible duration)", restSeconds: 0 },
        instructions:
          "Run at a steady aerobic pace for as long as suits your session to build cardiac endurance for long innings, then stretch and record post-workout pulse.",
      },
      {
        refId: "CRK-BAT-002",
        name: "Progressive Sprint Intervals (50m / 100m / 200m)",
        category: "Speed",
        equipment: "Track or Pitch Cones",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Hamstrings", "Glutes", "Calves"],
        prescription: {
          sets: 3,
          repsOrDuration: "3x50m, 3x100m, 3x200m (walk/jog recovery)",
          restSeconds: 180,
        },
        instructions:
          "Sprint each distance explosively with a walk/jog recovery over the same distance, resting between 3-rep blocks to sharpen running between the wickets.",
      },
      {
        refId: "CRK-BAT-003",
        name: "Strength Circuit (Push-ups, Sit-ups, Plank & Half Squats)",
        category: "Strength Endurance",
        equipment: "Bodyweight / Mat",
        primaryMuscle: "Full Body",
        secondaryMuscles: ["Chest", "Core", "Quadriceps", "Glutes"],
        prescription: {
          sets: 3,
          repsOrDuration: "10-15 push-ups, 15-20 sit-ups, 30-count plank, 30-count squat hold",
          restSeconds: 45,
        },
        instructions:
          "Perform bodyweight push-ups, diamond press-ups (8-10 reps), sit-ups, planks, and squat holds/half-squats in circuit style to build batting posture and shot stability.",
      },
      {
        refId: "CRK-BAT-004",
        name: "Zig-Zag Cone & Shuttle Agility Runs",
        category: "Agility",
        equipment: "Cones",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Ankle Stabilizers"],
        prescription: { sets: 5, repsOrDuration: "5 repetitions", restSeconds: 60 },
        instructions:
          "Sprint through zig-zag cone layouts and shuttle turns with low hips and quick deceleration to mimic sharp turns for two- and three-run calls.",
      },
      {
        refId: "CRK-BAT-005",
        name: "Rotational Mobility & Whole-Body Stretching",
        category: "Flexibility",
        equipment: "Mat",
        primaryMuscle: "Pectorals & Obliques",
        secondaryMuscles: ["Latissimus", "Hamstrings", "Quadriceps", "Calves"],
        prescription: { sets: 2, repsOrDuration: "Full-body stretch sequence", restSeconds: 15 },
        instructions:
          "Stretch pectorals major/minor, abdominals, obliques, lats, hamstrings, quads, and calves to maximize backlift freedom and follow-through range.",
      },
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Endurance & Skill Play",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Continuous Run + Pulse Check -> Batting/Fielding Game Play -> Evaluation.",
        evening: "Warm-up -> Net Batting (Forward Defense & Straight Drives) -> Cool Down -> Team Review.",
      },
      {
        day: "Tuesday",
        sessionType: "Speed & Pace Exposure",
        intensity: "50-70% (HR 160-180 BPM)",
        morning: "Warm-up -> Flying Starts (5 reps) or 50m/100m/200m Sprints -> Skill Play -> Evaluation.",
        evening: "Warm-up -> Facing Pace Bowling (75-85+ mph) & Leaving Outside Off -> Cool Down -> Review.",
      },
      {
        day: "Wednesday",
        sessionType: "Strength Endurance Circuit & Spin Nets",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Circuit (Push-ups, Diamond Press-ups, Crunches/Sit-ups, Planks, Half-Squats, Burpee Jumps) -> Game Play.",
        evening: "Warm-up -> Footwork vs Spin (Sweeps, Stepping Out & Strike Rotation) -> Cool Down -> Review.",
      },
      {
        day: "Thursday",
        sessionType: "Agility & Shot Challenges",
        intensity: "50-60% (HR 160-180 BPM)",
        morning: "Warm-up -> Shuttle Runs & Zig-Zag Cone Runs (5 reps) -> Batting/Fielding Scenarios -> Evaluation.",
        evening: "Warm-up -> Situational Nets (Field Placements & Running Between Wickets) -> Cool Down -> Review.",
      },
      {
        day: "Friday",
        sessionType: "Whole-Body Flexibility & Range",
        intensity: "20-30% (HR 120-130 BPM)",
        morning: "Warm-up -> Total Body Stretching (Pecs, Abs/Obliques, Lats, Hamstrings, Quads, Calves) -> Light Skill Play.",
        evening: "Warm-up -> High-Tempo Match Simulation & Power Hitting -> Limbering Down -> Team Meeting.",
      },
      {
        day: "Saturday",
        sessionType: "Speed & Strength + Match Play",
        intensity: "50-70% (HR 170-190 BPM)",
        morning: "Warm-up -> Flying Starts & Specific Strength Variations (5 reps) -> Match Simulation -> Evaluation.",
        evening: "Warm-up -> Practice Match / Scenario Batting -> Cool Down -> Weekly Group Evaluation.",
      },
      {
        day: "Sunday",
        sessionType: "Rest & Video Analysis",
        intensity: "Rest",
        morning: "Complete physical rest and hydration.",
        evening: "Review batting video footage and visualize opponent bowling plans.",
      },
    ],
  },

  {
    id: "keeper",
    name: "Keeper (Wicket-Keeper)",
    subtitle: "Squat Endurance, Reflexes & Stumping Agility",
    description:
      "A modern wicket-keeper performs hundreds of deep squats per match, requiring lower-body strength endurance, lightning-fast lateral agility, soft-hand catching, and lower-order batting.",
    typeOfTraining: [
      {
        title: "Glove Work & Reaction Catching",
        description:
          "Soft-hand catching against edges, variable bounce, and quick-release stumping drills behind the stumps.",
      },
      {
        title: "Squat Endurance & Lateral Agility",
        description:
          "Isometric squat holds, half-squats, ladder drills, and zig-zag direction changes to stay low and spring laterally.",
      },
      {
        title: "Lower-Body Mobility & Lower-Order Batting",
        description:
          "Hip, hamstring, and calf flexibility for sustained crouching alongside strike-rotation batting drills.",
      },
    ],
    typesOfExercises: [
      {
        refId: "CRK-WKP-001",
        name: "Squat Position Hold & Half-Squats",
        category: "Strength Endurance",
        equipment: "Bodyweight",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Calves", "Core"],
        prescription: { sets: 3, repsOrDuration: "30-count hold / 15 half-squats", restSeconds: 45 },
        instructions:
          "Hold a balanced wicket-keeping crouch with chest up and weight on the balls of the feet to build innings-long thigh endurance.",
      },
      {
        refId: "CRK-WKP-002",
        name: "Quick-Feet Agility Ladder & Direction Changes",
        category: "Agility",
        equipment: "Agility Ladder & Cones",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Calves", "Core", "Balance"],
        prescription: { sets: 5, repsOrDuration: "5 ladder & cone passes", restSeconds: 30 },
        instructions:
          "Execute lateral shuffles, in-out steps, and sudden direction-change sprints to close down leg-side glances and wide deliveries.",
      },
      {
        refId: "CRK-WKP-003",
        name: "Burpee Jumps & Upper-Body Push-ups",
        category: "Strength Endurance",
        equipment: "Mat",
        primaryMuscle: "Full Body",
        secondaryMuscles: ["Chest", "Shoulders", "Core", "Quadriceps"],
        prescription: { sets: 3, repsOrDuration: "3 burpee jump circuits / 10-15 push-ups", restSeconds: 45 },
        instructions:
          "Drop cleanly to the ground and spring back up to simulate diving stops and rapid recovery for run-out throws.",
      },
      {
        refId: "CRK-WKP-004",
        name: "Reaction Ball & Deflection Glove Drill",
        category: "Glove Skill",
        equipment: "Reaction Ball & Keeping Gloves",
        primaryMuscle: "Hand-Eye Coordination",
        secondaryMuscles: ["Forearms", "Core"],
        prescription: { sets: 3, repsOrDuration: "15 catches", restSeconds: 45 },
        instructions:
          "Track and catch unpredictably bouncing reaction balls from a low crouch with soft hands and smooth bring-to-stumps transfer.",
      },
      {
        refId: "CRK-WKP-005",
        name: "Hamstring, Quad, Calf & Hip Stretch Routine",
        category: "Flexibility",
        equipment: "Mat",
        primaryMuscle: "Hamstrings & Quadriceps",
        secondaryMuscles: ["Calves", "Obliques", "Lower Back"],
        prescription: { sets: 2, repsOrDuration: "Full lower-body stretch sequence", restSeconds: 15 },
        instructions:
          "Perform controlled stretches for calves, quads, hamstrings, and obliques to prevent lower-back and knee stiffness from crouching.",
      },
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Endurance & Behind-the-Stumps Volume",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Continuous Run + Pulse Check -> Fielding/Keeping Game Play -> Evaluation.",
        evening: "Warm-up -> Standing Up to Spinners (Stumping Footwork & Soft Hands) -> Cool Down -> Review.",
      },
      {
        day: "Tuesday",
        sessionType: "Speed & Standing-Back Reactions",
        intensity: "50-70% (HR 160-180 BPM)",
        morning: "Warm-up -> Flying Starts (5 reps) & 50m/100m/200m Sprints -> Skill Play -> Evaluation.",
        evening: "Warm-up -> Standing Back to Fast Bowlers (Diving Catches & High Takes) -> Cool Down -> Review.",
      },
      {
        day: "Wednesday",
        sessionType: "Strength Endurance Circuit (Squat & Core Focus)",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Circuit (Push-ups, Diamond Press-ups, Sit-ups, Planks, Squat Holds, Burpee Jumps).",
        evening: "Warm-up -> Lower-Order Batting (Bowling Machine Leg-Side Flicks & Straight Drives) -> Cool Down.",
      },
      {
        day: "Thursday",
        sessionType: "Agility & Footwork Precision",
        intensity: "50-60% (HR 160-180 BPM)",
        morning: "Warm-up -> Ladder Drills, Shuttle Runs & Zig-Zag Cone Runs (5 reps) -> Game Play -> Evaluation.",
        evening: "Warm-up -> Deflection Board & Reaction Ball Glove Drills -> Cool Down -> Review.",
      },
      {
        day: "Friday",
        sessionType: "Whole-Body Flexibility & Recovery",
        intensity: "20-30% (HR 120-130 BPM)",
        morning: "Warm-up -> Major Muscle Stretching (Pecs, Abs/Obliques, Lats, Hamstrings, Quads, Calves) -> Light Play.",
        evening: "Warm-up -> Run-Out Gather & Stump-Taking Scenarios -> Limbering Down -> Team Meeting.",
      },
      {
        day: "Saturday",
        sessionType: "Speed & Strength + Match Simulation",
        intensity: "50-70% (HR 170-190 BPM)",
        morning: "Warm-up -> Flying Starts & Specific Strength Variations (5 reps) -> Match Play -> Evaluation.",
        evening: "Warm-up -> Full Match Simulation Behind the Stumps -> Cool Down -> Group Review.",
      },
      {
        day: "Sunday",
        sessionType: "Rest & Video Review",
        intensity: "Rest",
        morning: "Complete physical rest and knee/hip recovery.",
        evening: "Video review of stance height, head stillness, and glove presentation.",
      },
    ],
  },

  {
    id: "fast-bowler",
    name: "Fast Bowler",
    subtitle: "Run-Up Speed, Core Locking & Bowling Stamina",
    description:
      "Fast bowlers absorb huge ground-reaction forces at front-foot impact and require cardiac stamina for multi-spell overs, explosive sprint speed, core strength, and lat/shoulder flexibility.",
    typeOfTraining: [
      {
        title: "Cardiac Endurance & Repeat-Spell Stamina",
        description:
          "Continuous endurance runs and pulse monitoring to sustain pace and accuracy across long spells.",
      },
      {
        title: "Run-Up Velocity & Strength Circuit",
        description:
          "Flying starts, 50m/100m/200m sprints, push-ups, diamond press-ups, planks, and squat holds for braced front-leg drive.",
      },
      {
        title: "Posterior-Chain & Shoulder Flexibility",
        description:
          "Latissimus, pectoral, hamstring, quadriceps, and calf stretching to protect the lower back and bowling shoulder.",
      },
    ],
    typesOfExercises: [
      {
        refId: "CRK-FST-001",
        name: "Continuous Run & Post-Workout Pulse Check",
        category: "Endurance",
        equipment: "Track or Ground",
        primaryMuscle: "Cardiovascular System",
        secondaryMuscles: ["Legs", "Core"],
        prescription: { sets: 1, repsOrDuration: "Steady run at 140-160 BPM (flexible duration)", restSeconds: 0 },
        instructions:
          "Maintain a steady aerobic run to build spell recovery capacity; record pulse immediately post-workout.",
      },
      {
        refId: "CRK-FST-002",
        name: "Flying Starts & Start Variations",
        category: "Speed",
        equipment: "Track or Run-Up Strip",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Hamstrings", "Glutes", "Calves"],
        prescription: { sets: 5, repsOrDuration: "5 repetitions (20-30m build + sprint)", restSeconds: 120 },
        instructions:
          "Build smoothly into top-end sprint speed through the flying zone, mimicking rhythmic fast-bowling run-up acceleration.",
      },
      {
        refId: "CRK-FST-003",
        name: "Strength Circuit (Diamond Press-ups, Planks & Squat Holds)",
        category: "Strength Endurance",
        equipment: "Bodyweight / Mat",
        primaryMuscle: "Core & Upper Body",
        secondaryMuscles: ["Chest", "Triceps", "Quadriceps", "Glutes"],
        prescription: {
          sets: 3,
          repsOrDuration: "8-10 diamond press-ups, 10-15 push-ups, 30-count plank, 30-count squat hold",
          restSeconds: 45,
        },
        instructions:
          "Lock the ribcage and pelvis during planks and push-ups, and maintain rigid alignment in squat holds to brace the front leg at delivery stride.",
      },
      {
        refId: "CRK-FST-004",
        name: "Shuttle Runs & Zig-Zag Change of Direction",
        category: "Agility",
        equipment: "Cones & Ladder",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Hip Flexors", "Core", "Ankles"],
        prescription: { sets: 5, repsOrDuration: "5 repetitions", restSeconds: 60 },
        instructions:
          "Perform sharp deceleration and re-acceleration cuts between cones to strengthen ankles and hips for fielding on the boundary.",
      },
      {
        refId: "CRK-FST-005",
        name: "Latissimus, Pectoral & Lower-Body Flexibility",
        category: "Flexibility",
        equipment: "Mat",
        primaryMuscle: "Latissimus & Hamstrings",
        secondaryMuscles: ["Pectorals", "Obliques", "Quadriceps", "Calves"],
        prescription: { sets: 2, repsOrDuration: "Full-body stretch sequence", restSeconds: 15 },
        instructions:
          "Stretch lats, pecs, obliques, hamstrings, quads, and calves to preserve full overhead bowling arc and prevent side-strains.",
      },
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Endurance & Rhythm Bowling",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Continuous Run + Pulse Check -> Skill Play -> Evaluation.",
        evening: "Warm-up -> Run-Up Rhythm & Seam Alignment (6-8 controlled overs) -> Cool Down -> Review.",
      },
      {
        day: "Tuesday",
        sessionType: "Speed & Death-Bowling Nets",
        intensity: "50-70% (HR 160-180 BPM)",
        morning: "Warm-up -> Flying Starts (5 reps) & 50m/100m/200m Sprints -> Skill Play -> Evaluation.",
        evening: "Warm-up -> Yorkers, Bouncers & Off-Stump Corridor Target Nets -> Cool Down -> Review.",
      },
      {
        day: "Wednesday",
        sessionType: "Strength Endurance Circuit (Core & Bracing)",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Strength Circuit (Push-ups, Diamond Press-ups, Crunches, Sit-ups, Planks, Half-Squats, Burpee Jumps).",
        evening: "Warm-up -> Active Recovery, Band Shoulder Activation & Boundary Fielding -> Cool Down -> Review.",
      },
      {
        day: "Thursday",
        sessionType: "Agility & Tactical Variations",
        intensity: "50-60% (HR 160-180 BPM)",
        morning: "Warm-up -> Ladder Drills, Shuttle Runs & Zig-Zag Cone Runs (5 reps) -> Game Play -> Evaluation.",
        evening: "Warm-up -> Slower Balls, Cutters & Round-the-Wicket Angles (6 overs) -> Cool Down -> Review.",
      },
      {
        day: "Friday",
        sessionType: "Flexibility & Injury Prevention",
        intensity: "20-30% (HR 120-130 BPM)",
        morning: "Warm-up -> Whole-Body Stretching (Pecs, Abs/Obliques, Lats, Hamstrings, Quads, Calves) -> Light Play.",
        evening: "Warm-up -> Spot Bowling & Follow-Through Balance -> Limbering Down -> Team Meeting.",
      },
      {
        day: "Saturday",
        sessionType: "Speed & Strength + Match Spells",
        intensity: "50-70% (HR 170-190 BPM)",
        morning: "Warm-up -> Flying Starts & Specific Strength Variations (5 reps) -> Match Simulation -> Evaluation.",
        evening: "Warm-up -> Match Spell Execution (Two 4-Over Spells with Full Warm-Up) -> Cool Down -> Review.",
      },
      {
        day: "Sunday",
        sessionType: "Rest & Workload Review",
        intensity: "Rest",
        morning: "Complete rest; monitor shoulder, lower-back, and ankle soreness.",
        evening: "Log weekly overs bowled and review action video footage.",
      },
    ],
  },

  {
    id: "spin-bowler",
    name: "Spin Bowler",
    subtitle: "Control, Revolutions, Flight & Endurance",
    description:
      "Spin bowlers win with revolutions, subtle flight changes, deceptive variations, core stability at the crease, and high aerobic endurance to bowl long spells.",
    typeOfTraining: [
      {
        title: "Finger/Wrist Spin & Deception",
        description:
          "Consistent seam revolutions, flight variation, and mastering role-specific variations (off-break/carrom ball or leg-break/googly/slider).",
      },
      {
        title: "Core Rotation & Lower-Body Base",
        description:
          "Crunches, lower crunches, planks, and half-squats to create a stable pivot over the front leg at release.",
      },
      {
        title: "Shoulder/Lat Mobility & Agile Follow-Through",
        description:
          "Ladder drills, whole-body stretching, and repeat fielding agility to cut off straight drives in the follow-through.",
      },
    ],
    typesOfExercises: [
      {
        refId: "CRK-SPN-001",
        name: "Core Endurance Circuit (Crunches, Lower Crunches & Planks)",
        category: "Strength Endurance",
        equipment: "Mat",
        primaryMuscle: "Abdominals & Obliques",
        secondaryMuscles: ["Lower Back", "Hip Flexors"],
        prescription: {
          sets: 3,
          repsOrDuration: "15-20 crunches/sit-ups, 30-count plank, 30-count squat hold",
          restSeconds: 45,
        },
        instructions:
          "Strengthens the trunk and hip stabilizers so energy transfers cleanly through the pivot without falling away at release.",
      },
      {
        refId: "CRK-SPN-002",
        name: "Aerobic Endurance Run & Pulse Monitoring",
        category: "Endurance",
        equipment: "Track or Ground",
        primaryMuscle: "Cardiovascular System",
        secondaryMuscles: ["Legs"],
        prescription: { sets: 1, repsOrDuration: "Steady run at 140-160 BPM (flexible duration)", restSeconds: 0 },
        instructions:
          "Builds the aerobic base needed to bowl disciplined, accurate long spells without mental fatigue.",
      },
      {
        refId: "CRK-SPN-003",
        name: "Agility Ladder & Close-In Reflex Shuffles",
        category: "Agility",
        equipment: "Agility Ladder & Cones",
        primaryMuscle: "Legs",
        secondaryMuscles: ["Core", "Ankles"],
        prescription: { sets: 5, repsOrDuration: "5 repetitions", restSeconds: 45 },
        instructions:
          "Sharpens quick lateral steps right after release so the bowler can field return drives and execute run-outs.",
      },
      {
        refId: "CRK-SPN-004",
        name: "Upper-Body Push-ups & Forearm/Wrist Conditioning",
        category: "Strength Endurance",
        equipment: "Mat & Light Dumbbell / Cricket Ball",
        primaryMuscle: "Forearms & Wrists",
        secondaryMuscles: ["Chest", "Shoulders", "Fingers"],
        prescription: { sets: 3, repsOrDuration: "10-15 push-ups + 12-15 wrist rotations", restSeconds: 45 },
        instructions:
          "Combines standard push-ups with controlled wrist pronation/supination (using a light asymmetrical dumbbell) to build spin-finger snap.",
      },
      {
        refId: "CRK-SPN-005",
        name: "Shoulder, Pectoral & Oblique Flexibility Routine",
        category: "Flexibility",
        equipment: "Mat",
        primaryMuscle: "Pectorals & Latissimus",
        secondaryMuscles: ["Obliques", "Hamstrings", "Quadriceps", "Calves"],
        prescription: { sets: 2, repsOrDuration: "Full-body stretch sequence", restSeconds: 15 },
        instructions:
          "Keeps the shoulder capsule, torso rotators, and hips supple for high arm-path loop and smooth hip-to-shoulder separation.",
      },
    ],
    weeklyTimetable: [
      {
        day: "Monday",
        sessionType: "Endurance & Stock-Ball Control",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Continuous Run + Pulse Check -> Skill Play -> Evaluation.",
        evening: "Warm-up -> Spot Bowling (10-12 overs focusing on stock ball dip, drift & length) -> Cool Down -> Review.",
      },
      {
        day: "Tuesday",
        sessionType: "Speed & Rhythm Work",
        intensity: "50-70% (HR 160-180 BPM)",
        morning: "Warm-up -> Flying Starts (5 reps) & 50m/100m/200m Sprints -> Skill Play -> Evaluation.",
        evening: "Warm-up -> Pace-of-Delivery Variations (Slower Loop vs Flatter Arm-Ball) -> Cool Down -> Review.",
      },
      {
        day: "Wednesday",
        sessionType: "Strength Endurance Circuit & Variations",
        intensity: "40-60% (HR 140-160 BPM)",
        morning: "Warm-up -> Circuit (Push-ups, Diamond Press-ups, Crunches, Lower Crunches, Planks, Half-Squats, Burpee Jumps).",
        evening: "Warm-up -> Variation Nets (Googly/Slider for Wrist-Spin or Carrom/Arm-Ball for Finger-Spin) -> Cool Down.",
      },
      {
        day: "Thursday",
        sessionType: "Agility & Follow-Through Fielding",
        intensity: "50-60% (HR 160-180 BPM)",
        morning: "Warm-up -> Ladder Drills, Shuttle Runs & Zig-Zag Cone Runs (5 reps) -> Game Play -> Evaluation.",
        evening: "Warm-up -> Bowling to Left/Right Combos with Set Field Tactics -> Cool Down -> Review.",
      },
      {
        day: "Friday",
        sessionType: "Whole-Body Flexibility & Visualization",
        intensity: "20-30% (HR 120-130 BPM)",
        morning: "Warm-up -> Whole-Body Stretching (Pecs, Abs/Obliques, Lats, Hamstrings, Quads, Calves) -> Light Play.",
        evening: "Warm-up -> Powerplay & Death-Overs Spin Plans -> Limbering Down -> Team Meeting.",
      },
      {
        day: "Saturday",
        sessionType: "Speed & Strength + Match Simulation",
        intensity: "50-70% (HR 170-190 BPM)",
        morning: "Warm-up -> Flying Starts & Specific Strength Variations (5 reps) -> Match Simulation -> Evaluation.",
        evening: "Warm-up -> Match Spell (8-10 overs under pressure with target zones) -> Cool Down -> Review.",
      },
      {
        day: "Sunday",
        sessionType: "Rest & Tactical Analysis",
        intensity: "Rest",
        morning: "Complete physical rest for spinning fingers, wrist, and shoulder.",
        evening: "Video analysis of release point and batter footwork matchups.",
      },
    ],
  },
];

const CricketEngine = {
  getScheduleFramework() {
    return SCHEDULE_FRAMEWORK;
  },

  getAllDisciplines() {
    return CRICKET_ROLES_DATA.map((d) => ({
      id: d.id,
      name: d.name,
      subtitle: d.subtitle,
      exerciseCount: d.typesOfExercises.length,
      daysInTimetable: d.weeklyTimetable.length,
    }));
  },

  getDiscipline(id) {
    if (typeof id !== "string") return null;
    return CRICKET_ROLES_DATA.find((d) => d.id.toLowerCase() === id.trim().toLowerCase()) || null;
  },

  getWeeklyTimetable(id) {
    const discipline = this.getDiscipline(id);
    return discipline ? discipline.weeklyTimetable : null;
  },

  getExercises(id) {
    const discipline = this.getDiscipline(id);
    return discipline ? discipline.typesOfExercises : null;
  },
};

// ================= API ROUTES =================

// GET /api/workouts/cricket
router.get('/', (req, res) => {
  res.json({
    framework: CricketEngine.getScheduleFramework(),
    roles: CRICKET_ROLES_DATA,
  });
});

// GET /api/workouts/cricket/:id
router.get('/:id', (req, res) => {
  const discipline = CricketEngine.getDiscipline(req.params.id);
  if (!discipline) {
    return res.status(404).json({ error: "Cricket role not found" });
  }
  res.json(discipline);
});

// GET /api/workouts/cricket/:id/exercises
router.get('/:id/exercises', (req, res) => {
  const exercises = CricketEngine.getExercises(req.params.id);
  if (!exercises) {
    return res.status(404).json({ error: "Cricket role not found" });
  }
  res.json(exercises);
});

// GET /api/workouts/cricket/:id/timetable
router.get('/:id/timetable', (req, res) => {
  const timetable = CricketEngine.getWeeklyTimetable(req.params.id);
  if (!timetable) {
    return res.status(404).json({ error: "Cricket role not found" });
  }
  res.json(timetable);
});

module.exports = router;