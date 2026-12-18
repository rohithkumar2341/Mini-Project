// routes/cycling.js
const express = require('express');
const router = express.Router();

const CYCLING_MASTER_DATA = [
  {
    id: "road-cycling",
    name: "Road Cycling",
    subtitle: "Endurance & Strategic Power",
    description: "Multi-hour road racing requiring high aerobic capacity, high sustained power at lactate threshold, and fatigue resistance for late-race climbs and sprints.",
    typeOfTraining: [
      {
        title: "Aerobic Base Building",
        description: "3 to 6 hours of low-intensity riding (Zone 2) to build mitochondrial density, fat oxidation, and cardiovascular stamina."
      },
      {
        title: "Lactate Threshold Training (Sweet-Spot)",
        description: "20-minute repeats at 88%–94% of FTP to expand threshold power for mountain climbs and fast pacing."
      },
      {
        title: "Group Paceline & Drafting Drills",
        description: "Pack riding at high speed to refine drafting efficiency, cornering dynamics, and surge response."
      },
      {
        title: "Postural Stamina",
        description: "Prolonged core and spinal conditioning to maintain a low, aerodynamic drop-bar position for hours without pain."
      }
    ],
    typesOfExercises: [
      {
        refId: "MUS-INT-003",
        name: "Barbell Back Squat",
        category: "Compound",
        equipment: "Barbell and rack",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 3, repsOrDuration: "6-10", restSeconds: 150 },
        instructions: "Brace trunk, sit between hips keeping feet flat, descend to a comfortable depth, and drive upward with control.",
        racerBenefit: "Builds raw leg extension power for steep mountain climbs and headwind grinds."
      },
      {
        refId: "WGA-INT-004",
        name: "Walking Lunge",
        category: "Compound",
        equipment: "Bodyweight or dumbbells",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Hamstrings"],
        prescription: { sets: 3, repsOrDuration: "8-12 each leg", restSeconds: 90 },
        instructions: "Take a controlled step forward, lower back knee toward floor, and push through front foot to step into next stride.",
        racerBenefit: "Eliminates unilateral left/right power imbalances across the pedal stroke."
      },
      {
        refId: "MUS-ADV-003",
        name: "Romanian Deadlift",
        category: "Compound",
        equipment: "Barbell",
        primaryMuscle: "Hamstrings",
        secondaryMuscles: ["Glutes", "Spinal erectors"],
        prescription: { sets: 3, repsOrDuration: "6-10", restSeconds: 150 },
        instructions: "Soften knees slightly, hinge hips back, and keep bar close to legs. Stop when hamstring tension limits hinge, then drive hips forward to stand.",
        racerBenefit: "Strengthens posterior chain to protect the lumbar spine and balance quad-dominant pedaling."
      },
      {
        refId: "GEN-INT-005",
        name: "Front Plank",
        category: "Isometric",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Glutes"],
        prescription: { sets: 3, repsOrDuration: "30-60 seconds", restSeconds: 45 },
        instructions: "Brace abdominals and maintain a straight horizontal line from head to heels on forearms and toes.",
        racerBenefit: "Builds anterior core endurance to sustain an aerodynamic tuck without collapsing weight onto the hands."
      },
      {
        refId: "GEN-BEG-004",
        name: "Bird Dog",
        category: "Stability",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Glutes", "Back"],
        prescription: { sets: 2, repsOrDuration: "8 reps each side", restSeconds: 45 },
        instructions: "On hands and knees, reach opposite arm forward and opposite leg back without rotating hips. Return slowly.",
        racerBenefit: "Deep lumbar-pelvic stabilization to counteract chronic riding spinal flexion."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & Active Recovery", details: "Complete rest from cycling; 20 minutes foam rolling and gentle mobility." },
      { day: "Tuesday", sessionType: "Intervals & Gym Strength A", details: "Morning: 90 min on-bike Sweet-Spot intervals (2 × 20 min @ 90% FTP). Evening: Gym (Barbell Back Squat, Romanian Deadlift, Front Plank)." },
      { day: "Wednesday", sessionType: "Aerobic Base Ride", details: "2.5 to 3 hours Zone 2 conversational pace on rolling roads." },
      { day: "Thursday", sessionType: "Recovery Spin & Core", details: "45–60 min easy spin (Zone 1) at high cadence (>95 RPM) + Bird Dog core session." },
      { day: "Friday", sessionType: "Gym Strength B & Openers", details: "Morning: Gym (Walking Lunges, Romanian Deadlift, Front Plank). Afternoon: 45 min light spin with 3 × 30-sec sprint openers." },
      { day: "Saturday", sessionType: "Long Base Ride", details: "4 to 6 hours Zone 2 endurance ride featuring extended climbs." },
      { day: "Sunday", sessionType: "Paceline & Race Simulation", details: "2.5 to 3 hours fast group ride practicing drafting, pacelines, and late-ride surges." }
    ]
  },
  {
    id: "track-cycling",
    name: "Track Cycling",
    subtitle: "Explosive Speed & High RPMs",
    description: "Fixed-gear, brakeless sprint and endurance events on velodromes demanding maximal anaerobic power and pedaling cadences exceeding 130 RPM.",
    typeOfTraining: [
      {
        title: "Maximal Rate of Force Development (RFD)",
        description: "Instantaneous explosive power production to overcome massive fixed gear resistance from a standstill."
      },
      {
        title: "Neuromuscular Cadence Training",
        description: "High-speed overspeed drills and motor-pacing to spin pedals efficiently at 130–160+ RPM without freewheeling."
      },
      {
        title: "Standing Starts",
        description: "Repeated 100% all-out acceleration drills from a complete stop to develop maximum initial starting torque."
      },
      {
        title: "Flying 200m Sprints",
        description: "Banked velodrome sprints at maximal velocity to train peak terminal sprint speed."
      }
    ],
    typesOfExercises: [
      {
        refId: "STR-ADV-003",
        name: "Heavy Deadlift",
        category: "Compound",
        equipment: "Barbell",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Back", "Grip"],
        prescription: { sets: 3, repsOrDuration: "2-5", restSeconds: 240 },
        instructions: "Pull slack out of bar prior to floor break. Drive with maximum leg force and stop set if spinal alignment degrades.",
        racerBenefit: "Maximizes hip-extension force for standing starts."
      },
      {
        refId: "STR-ADV-001",
        name: "Heavy Back Squat",
        category: "Compound",
        equipment: "Barbell and rack with safeties",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 4, repsOrDuration: "3-5", restSeconds: 240 },
        instructions: "Brace aggressively, descend under control to deep parallel, and drive up forcefully out of the hole.",
        racerBenefit: "Fundamental raw strength builder for explosive track acceleration."
      },
      {
        refId: "MUS-BEG-003",
        name: "Leg Press",
        category: "Compound",
        equipment: "Leg press machine",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Hamstrings"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 120 },
        instructions: "Keep lower back against pad. Lower sled until comfortable, then press through the whole foot without locking knees.",
        racerBenefit: "Allows safe maximal mechanical loading directly on quads without balance constraints."
      },
      {
        refId: "STR-ADV-005",
        name: "Push Press",
        category: "Power Compound",
        equipment: "Barbell",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Triceps", "Legs"],
        prescription: { sets: 3, repsOrDuration: "3-5", restSeconds: 180 },
        instructions: "Use a short 2-3 inch vertical knee dip and explosive leg drive to press overhead. Finish balanced and lower safely.",
        racerBenefit: "Couples leg drive with upper-body handlebar leverage for high-torque accelerations."
      },
      {
        refId: "WEI-ADV-004",
        name: "Kettlebell Swing",
        category: "Power Conditioning",
        equipment: "Kettlebell",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Core"],
        prescription: { sets: 3, repsOrDuration: "10-15", restSeconds: 90 },
        instructions: "Hinge at hips and snap them forward to propel bell to chest level. Do not lift with arms or over-arch lower back.",
        racerBenefit: "Conditions rapid rate of force development in posterior chain."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & CNS Recovery", details: "Total rest; complete central nervous system recovery." },
      { day: "Tuesday", sessionType: "Heavy Gym Strength & Starts", details: "Morning: Gym (Heavy Back Squat 4×3–5, Heavy Deadlift 3×2–5). Evening: Track Standing Starts (6–8 gate starts from a standstill)." },
      { day: "Wednesday", sessionType: "Track High-RPM & Flying Sprints", details: "Velodrome session: Flying 200m repeats and high-cadence motor-pacing (>130 RPM)." },
      { day: "Thursday", sessionType: "Active Recovery", details: "45 min low-resistance spin on rollers (Zone 1) + mobility/hip flexor release." },
      { day: "Friday", sessionType: "Explosive Power Gym", details: "Gym (Leg Press 3×8–12, Push Press 3×3–5, Kettlebell Swings 3×10–15)." },
      { day: "Saturday", sessionType: "Match Sprint & Velodrome Tactics", details: "2 hours race simulations: match sprints, keirin line-ups, and tactical surges." },
      { day: "Sunday", sessionType: "Aerobic Flush", details: "60–75 min steady spin on road or rollers to clear metabolic fatigue." }
    ]
  },
  {
    id: "mountain-biking",
    name: "Mountain Biking (MTB)",
    subtitle: "Agility & Punchy Power",
    description: "Navigating technical, unstable off-road terrain, steep punchy climbs, and rough descents requiring upper-body control and unilateral leg drive.",
    typeOfTraining: [
      {
        title: "Repeated Anaerobic Micro-Intervals",
        description: "10 to 15 rounds of 30-second all-out surges followed by 30-second active recoveries to simulate punchy trail climbs."
      },
      {
        title: "Technical Bike Handling",
        description: "Technical flow sessions over rock gardens, roots, drop-offs, and switchbacks to refine balance and line choice."
      },
      {
        title: "Upper-Body Eccentric Shock Absorption",
        description: "Arm and shoulder conditioning to absorb continuous impacts through handlebars on long descents."
      },
      {
        title: "Unilateral Balance",
        description: "Stabilizing the bike dynamically over unstable, loose terrain with fluctuating traction."
      }
    ],
    typesOfExercises: [
      {
        refId: "GEN-ADV-002",
        name: "Kettlebell Swing",
        category: "Power Conditioning",
        equipment: "Kettlebell",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Core"],
        prescription: { sets: 3, repsOrDuration: "12-15", restSeconds: 60 },
        instructions: "Use a hip hinge to drive the bell forward. Keep spine neutral and stop set if hip snap changes.",
        racerBenefit: "Powers aggressive out-of-the-saddle punchy climbs and bunny-hops."
      },
      {
        refId: "GEN-ADV-003",
        name: "Pistol Squat to Box",
        category: "Single-Leg Strength",
        equipment: "Box or bench",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 3, repsOrDuration: "4-6 each leg", restSeconds: 90 },
        instructions: "Balance on one leg with other extended. Lower hips under control to touch box; press through standing foot to ascend.",
        racerBenefit: "Essential unilateral leg strength and stabilizer control on shifting pedals."
      },
      {
        refId: "GEN-ADV-001",
        name: "Strict Pull-up",
        category: "Compound",
        equipment: "Pull-up bar",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Forearms"],
        prescription: { sets: 3, repsOrDuration: "6-10", restSeconds: 90 },
        instructions: "Start from a complete dead hang and pull vertically until chin clears bar without swinging. Lower under control.",
        racerBenefit: "Upper-body pulling power to lift and maneuver the bike over trail obstacles."
      },
      {
        refId: "GEN-INT-002",
        name: "Push-up",
        category: "Compound",
        equipment: "Mat",
        primaryMuscle: "Chest",
        secondaryMuscles: ["Triceps", "Shoulders", "Core"],
        prescription: { sets: 3, repsOrDuration: "10-15", restSeconds: 60 },
        instructions: "Keep body aligned, lower chest under control until near floor, and press floor away.",
        racerBenefit: "Absorbs downward suspension shocks through chest, triceps, and shoulders."
      },
      {
        refId: "GEN-ADV-004",
        name: "Turkish Get-up",
        category: "Stability",
        equipment: "Light kettlebell",
        primaryMuscle: "Full body",
        secondaryMuscles: ["Shoulders", "Core", "Hips"],
        prescription: { sets: 2, repsOrDuration: "2-4 each side", restSeconds: 90 },
        instructions: "Move through positions from lying to standing and back down while holding kettlebell vertically overhead with eyes on weight.",
        racerBenefit: "Rotational core armor and 360-degree shoulder stability against trail crashes."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & Prehab", details: "Rest day; wrist, shoulder, and thoracic spine mobility." },
      { day: "Tuesday", sessionType: "On-Bike Micro-Intervals", details: "75 min trail session: 12 rounds of 30-sec max sprint / 30-sec spin recovery." },
      { day: "Wednesday", sessionType: "Gym Single-Leg & Upper Strength", details: "Gym (Pistol Squat to Box, Strict Pull-ups, Push-ups, Turkish Get-up)." },
      { day: "Thursday", sessionType: "Aerobic Trail Flow Ride", details: "90 min easy aerobic base ride focusing on line choice and smooth braking." },
      { day: "Friday", sessionType: "Gym Explosive Power", details: "Gym (Kettlebell Swings, Strict Pull-ups, Push-ups)." },
      { day: "Saturday", sessionType: "Long Technical MTB Trail Ride", details: "3 to 4 hours navigating rock gardens, drop-offs, and technical climbs." },
      { day: "Sunday", sessionType: "Skills & Punchy Repeats", details: "2 hours practicing tight switchbacks, steep berms, and log hops." }
    ]
  },
  {
    id: "cyclocross",
    name: "Cyclocross (CX)",
    subtitle: "High-Intensity & Running",
    description: "Fast-paced 1-hour autumn/winter races featuring mud, sand, obstacles, and repeated dismounts to run with the bike.",
    typeOfTraining: [
      {
        title: "VO2 Max Surges",
        description: "6 to 8 repeats of 2 to 3 minutes at 110%–120% FTP with minimal recovery to handle continuous anaerobic red-line pacing."
      },
      {
        title: "High-Speed Transition Mechanics",
        description: "Repeated drills unclipping, dismounting at high speed, hoisting the bike over obstacles, and remounting cleanly."
      },
      {
        title: "Loaded Running Conditioning",
        description: "Running through deep sand, sticky mud, and steep embankments while carrying an 8–9 kg bike."
      },
      {
        title: "Plyometric Barrier Jumping",
        description: "Explosive vertical spring to clear 40 cm barriers cleanly without loss of forward momentum."
      }
    ],
    typesOfExercises: [
      {
        refId: "WLS-ADV-001",
        name: "Running Intervals",
        category: "Interval Cardio",
        equipment: "Track or treadmill",
        primaryMuscle: "Cardiovascular system",
        secondaryMuscles: ["Legs"],
        prescription: { sets: 1, repsOrDuration: "8-10 rounds (1 min hard / 1 min easy)", restSeconds: 90 },
        instructions: "Warm up thoroughly. Alternate hard, controlled running with easy walking/jogging recovery.",
        racerBenefit: "Sustains off-bike running speed so racers do not blow up when running through mud and sand pits."
      },
      {
        refId: "WGA-ADV-005",
        name: "Bulgarian Split Squat",
        category: "Compound",
        equipment: "Bench and dumbbells",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Hamstrings"],
        prescription: { sets: 3, repsOrDuration: "8-10 each leg", restSeconds: 90 },
        instructions: "Place rear foot on bench behind you, descend vertically with balance, and drive through front foot to return.",
        racerBenefit: "Builds single-leg leaping power to hurdle barriers and remount cleanly."
      },
      {
        refId: "STR-BEG-005",
        name: "Farmer Carry",
        category: "Carry",
        equipment: "Dumbbells or kettlebells",
        primaryMuscle: "Grip",
        secondaryMuscles: ["Core", "Traps", "Forearms"],
        prescription: { sets: 3, repsOrDuration: "25-30 meters", restSeconds: 60 },
        instructions: "Carry two heavy weights with tall posture and controlled steps without swaying.",
        racerBenefit: "Develops shoulder and grip strength to shoulder the bike frame effortlessly."
      },
      {
        refId: "WLS-ADV-005",
        name: "Burpee",
        category: "Conditioning",
        equipment: "Bodyweight",
        primaryMuscle: "Full body",
        secondaryMuscles: ["Chest", "Shoulders", "Legs", "Core"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 75 },
        instructions: "Transition between standing, high plank, and vertical jump under control.",
        racerBenefit: "Conditions total-body agility, scrambling after falls, and rapid vertical posture recovery."
      },
      {
        refId: "WLS-INT-005",
        name: "Mountain Climber",
        category: "Conditioning",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Hip flexors"],
        prescription: { sets: 3, repsOrDuration: "30 seconds", restSeconds: 45 },
        instructions: "Start in a stable high plank and alternate knee drives toward chest without letting hips bounce excessively.",
        racerBenefit: "Increases hip flexor speed and core stability for churning through deep mud."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & Recovery", details: "Total rest; foam rolling and hip flexor stretching." },
      { day: "Tuesday", sessionType: "VO2 Max Surges", details: "75 min on-bike: 6 × 2.5 min repeats @ 115% FTP with 2 min recovery." },
      { day: "Wednesday", sessionType: "Gym Single-Leg & Carry", details: "Gym (Bulgarian Split Squat, Farmer Carry, Burpees, Mountain Climbers)." },
      { day: "Thursday", sessionType: "Barrier Drills & Running", details: "60 min: High-speed dismount/remount drills, barrier hopping, and grass hill runs." },
      { day: "Friday", sessionType: "Track Running Intervals & Openers", details: "Track running intervals (8 × 1 min) + Farmer Carry + 30 min easy spin." },
      { day: "Saturday", sessionType: "Race Simulation / Hot Laps", details: "60 min all-out race effort on a local CX course with sand and mud." },
      { day: "Sunday", sessionType: "Aerobic Recovery Endurance", details: "2 to 2.5 hours steady Zone 2 ride on road or gravel." }
    ]
  },
  {
    id: "bmx-racing",
    name: "BMX Racing",
    subtitle: "Sprints & Flight Control",
    description: "30 to 45 seconds of explosive, high-power dirt track sprinting featuring gate snaps, tabletop jumps, and pump tracks.",
    typeOfTraining: [
      {
        title: "Reaction Time & Gate Snaps",
        description: "Hundreds of start gate drops to optimize the sub-second transition from starting cadence to maximal pedaling torque."
      },
      {
        title: "Pumping Mechanics",
        description: "Pump track training to master accelerating purely through arm and leg compression over dirt rollers without pedaling."
      },
      {
        title: "High Rate of Force Development (RFD)",
        description: "Maximizing the amount of force delivered into the pedals in the first 3 pedal revolutions."
      },
      {
        title: "Mid-Air Flight Equilibrium",
        description: "Core and upper-body orientation to absorb steep landings and tabletop transitions."
      }
    ],
    typesOfExercises: [
      {
        refId: "STR-INT-003",
        name: "Conventional Deadlift",
        category: "Compound",
        equipment: "Barbell",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Back", "Grip"],
        prescription: { sets: 3, repsOrDuration: "3-5", restSeconds: 180 },
        instructions: "Brace core, keep bar close to shins, and push floor away with legs. Maintain neutral spine.",
        racerBenefit: "Maximizes ground force generation to launch out of the starting gate."
      },
      {
        refId: "STR-ADV-005",
        name: "Push Press",
        category: "Power Compound",
        equipment: "Barbell",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Triceps", "Legs"],
        prescription: { sets: 3, repsOrDuration: "3-5", restSeconds: 180 },
        instructions: "Use a short vertical knee dip and explosive leg drive to press overhead. Lock out arms and lower safely.",
        racerBenefit: "Couples leg drive with upper-body handlebar leverage for high-torque accelerations."
      },
      {
        refId: "STR-INT-001",
        name: "Barbell Back Squat",
        category: "Compound",
        equipment: "Barbell and rack",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 4, repsOrDuration: "4-6", restSeconds: 180 },
        instructions: "Brace core prior to each rep, descend under control to deep parallel, and drive evenly through feet.",
        racerBenefit: "Provides primary leg extension horsepower for short dirt sprints."
      },
      {
        refId: "WLS-ADV-003",
        name: "Battle Rope Waves",
        category: "Conditioning",
        equipment: "Battle ropes",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Arms", "Core"],
        prescription: { sets: 4, repsOrDuration: "20-30 seconds", restSeconds: 60 },
        instructions: "Stand in an athletic quarter-squat stance. Create alternating waves with ropes using shoulders while keeping trunk braced.",
        racerBenefit: "Builds upper-body muscular endurance for aggressive manual pumping through berms."
      },
      {
        refId: "STR-BEG-002",
        name: "Dumbbell Bench Press",
        category: "Compound",
        equipment: "Dumbbells and bench",
        primaryMuscle: "Chest",
        secondaryMuscles: ["Triceps", "Shoulders"],
        prescription: { sets: 3, repsOrDuration: "6-10", restSeconds: 120 },
        instructions: "Keep feet planted and shoulder blades stable. Lower dumbbells evenly to chest level and press upward smoothly.",
        racerBenefit: "Upper-body pressing stability to absorb hard landing impacts."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & Neural Recovery", details: "Complete rest; recovery for high-threshold motor units." },
      { day: "Tuesday", sessionType: "Max Strength Gym & Gate Practice", details: "Morning: Gym (Conventional Deadlift 3×3–5, Barbell Back Squat 4×4–6). Evening: 25 gate start snaps on BMX track." },
      { day: "Wednesday", sessionType: "Pump Track & Rhythm Session", details: "60 min pump track workout: generating momentum exclusively through rollers without pedaling." },
      { day: "Thursday", sessionType: "Active Recovery", details: "Light mobility, foam rolling, and mental visualization of track lines." },
      { day: "Friday", sessionType: "Explosive Upper Gym", details: "Gym (Push Press 3×3–5, Battle Rope Waves 4×20–30s, Dumbbell Bench Press 3×6–10)." },
      { day: "Saturday", sessionType: "Full-Track Time Trials & Moto Simulation", details: "2 hours: Full-track 35–45 second race runs from the starting hill." },
      { day: "Sunday", sessionType: "Recovery Spin or Rest", details: "30 min easy spin on flat ground or complete rest." }
    ]
  },
  {
    id: "gravel-racing",
    name: "Gravel Racing",
    subtitle: "Ultra-Endurance & Grit",
    description: "Self-supported ultra-endurance racing across 50 to 200+ miles of unpaved, vibrating gravel roads demanding deep resilience.",
    typeOfTraining: [
      {
        title: "Ultra-Endurance Stamina",
        description: "5 to 8-hour mixed-terrain rides to condition the body to self-supported fueling, hydration, and pacing over 100 to 200 miles."
      },
      {
        title: "Sub-Threshold Tempo Conditioning",
        description: "Multi-hour tempo blocks at 75%–85% FTP on loose surfaces without drafting benefit."
      },
      {
        title: "Micro-Vibration Resistance",
        description: "Conditioning the body to withstand continuous bone-rattling gravel chatter without muscle cramping or nerve numbness."
      },
      {
        title: "Digestive System Adaptation",
        description: "Training the gut to process 60–90 grams of carbohydrates per hour while riding hard on bumpy terrain."
      }
    ],
    typesOfExercises: [
      {
        refId: "STR-BEG-005",
        name: "Farmer Carry",
        category: "Carry",
        equipment: "Dumbbells or kettlebells",
        primaryMuscle: "Grip",
        secondaryMuscles: ["Core", "Traps", "Forearms"],
        prescription: { sets: 4, repsOrDuration: "30-40 meters", restSeconds: 60 },
        instructions: "Carry two heavy weights with tall posture and controlled steps without swaying.",
        racerBenefit: "Toughens forearms and hands against handlebar numbness and gravel road chatter."
      },
      {
        refId: "GEN-BEG-004",
        name: "Bird Dog",
        category: "Stability",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Glutes", "Back"],
        prescription: { sets: 3, repsOrDuration: "8-10 reps each side", restSeconds: 45 },
        instructions: "On hands and knees, reach opposite arm forward and opposite leg back without rotating hips. Return slowly.",
        racerBenefit: "Protects deep spinal erectors from fatigue over 100+ miles of unpaved roads."
      },
      {
        refId: "GEN-INT-005",
        name: "Front Plank",
        category: "Isometric",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Glutes"],
        prescription: { sets: 3, repsOrDuration: "40-60 seconds", restSeconds: 45 },
        instructions: "Brace abdominals and maintain a straight horizontal line from head to heels on forearms and toes.",
        racerBenefit: "Provides anterior core support to relieve pressure on the hands and saddle."
      },
      {
        refId: "STR-BEG-004",
        name: "Dumbbell Romanian Deadlift",
        category: "Compound",
        equipment: "Dumbbells",
        primaryMuscle: "Hamstrings",
        secondaryMuscles: ["Glutes", "Back"],
        prescription: { sets: 3, repsOrDuration: "8-10", restSeconds: 120 },
        instructions: "Hinge at hips with a neutral spine, sliding weights close to legs. Drive hips forward to stand.",
        racerBenefit: "Develops posterior chain endurance so the lower back does not fatigue in drop bars."
      },
      {
        refId: "GEN-BEG-005",
        name: "Standing Calf Raise",
        category: "Isolation",
        equipment: "Bodyweight or support",
        primaryMuscle: "Calves",
        secondaryMuscles: ["Ankle stabilizers"],
        prescription: { sets: 3, repsOrDuration: "12-15", restSeconds: 45 },
        instructions: "Rise onto balls of feet, hold briefly at top, and lower through a comfortable range of motion.",
        racerBenefit: "Protects Achilles tendon and stabilizes foot arch through hours of rough pedaling."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & Regeneration", details: "Total rest; foam rolling and lower-back decompression." },
      { day: "Tuesday", sessionType: "Sub-Threshold Tempo Ride", details: "2.5 to 3 hours gravel ride featuring 2 × 30-min tempo blocks @ 80% FTP." },
      { day: "Wednesday", sessionType: "Gym Grip & Core Resilience", details: "Gym (Farmer Carry 4×30–40m, Dumbbell Romanian Deadlift 3×8–10, Front Plank, Bird Dog)." },
      { day: "Thursday", sessionType: "Aerobic Base Ride", details: "2 hours Zone 2 mixed gravel and tarmac ride." },
      { day: "Friday", sessionType: "Light Gym & Mobility", details: "Gym (Farmer Carry, Standing Calf Raise, Front Plank) + 30 min easy spin." },
      { day: "Saturday", sessionType: "Ultra-Long Gravel Adventure", details: "5 to 7 hours self-supported gravel ride practicing continuous carbohydrate intake (70–90g/hr)." },
      { day: "Sunday", sessionType: "Recovery Spin", details: "60 to 75 min easy spin on flat tarmac (Zone 1)." }
    ]
  },
  {
    id: "trials-indoor",
    name: "Trials & Indoor Cycling",
    subtitle: "Balance & Precision",
    description: "Extreme balance and bike control over obstacles (trials) or gymnastics and acrobatics performed on fixed moving bicycles (artistic cycling).",
    typeOfTraining: [
      {
        title: "Static Balance & Track Stands",
        description: "Extended sessions holding motionless balance on wheels without placing a foot on the ground."
      },
      {
        title: "Rear-Wheel Precision Hopping",
        description: "Drills hopping on the rear wheel across narrow rails, boulders, and gaps."
      },
      {
        title: "Spatial & Mid-Air Body Orientation",
        description: "Extreme neuromuscular body-bike manipulation, 180-degree pivots, and soft wheel landings."
      },
      {
        title: "Isometric Forearm Clamping",
        description: "Training fingers and forearms to maintain continuous 100% hydraulic brake lock without slipping."
      }
    ],
    typesOfExercises: [
      {
        refId: "GEN-ADV-004",
        name: "Turkish Get-up",
        category: "Stability",
        equipment: "Light kettlebell",
        primaryMuscle: "Full body",
        secondaryMuscles: ["Shoulders", "Core", "Hips"],
        prescription: { sets: 2, repsOrDuration: "2-4 each side", restSeconds: 90 },
        instructions: "Move through positions from lying to standing and back down while holding kettlebell vertically overhead with eyes on weight.",
        racerBenefit: "Enhances whole-body coordination, overhead shoulder lockout, and spatial orientation."
      },
      {
        refId: "GEN-ADV-003",
        name: "Pistol Squat to Box",
        category: "Single-Leg Strength",
        equipment: "Box or bench",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 3, repsOrDuration: "4-6 each leg", restSeconds: 90 },
        instructions: "Balance on one leg with other leg extended. Lower hips under control to touch box; press through standing foot to ascend.",
        racerBenefit: "Develops unilateral leg control for sticking single-pedal landings."
      },
      {
        refId: "GEN-ADV-001",
        name: "Strict Pull-up",
        category: "Compound",
        equipment: "Pull-up bar",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Forearms"],
        prescription: { sets: 3, repsOrDuration: "6-10", restSeconds: 90 },
        instructions: "Start from a complete dead hang and pull vertically until chin clears bar without swinging. Lower under control.",
        racerBenefit: "Upper-body strength required to hoist the bicycle onto high obstacles."
      },
      {
        refId: "STR-BEG-005",
        name: "Farmer Carry",
        category: "Carry",
        equipment: "Dumbbells or kettlebells",
        primaryMuscle: "Grip",
        secondaryMuscles: ["Core", "Traps", "Forearms"],
        prescription: { sets: 3, repsOrDuration: "20-30 meters", restSeconds: 60 },
        instructions: "Carry two heavy weights with tall posture and controlled steps without swaying.",
        racerBenefit: "Maximizes forearm crushing power for holding hydraulic disc brakes on rock edges."
      },
      {
        refId: "GEN-BEG-005",
        name: "Standing Calf Raise",
        category: "Isolation",
        equipment: "Bodyweight or support",
        primaryMuscle: "Calves",
        secondaryMuscles: ["Ankle stabilizers"],
        prescription: { sets: 3, repsOrDuration: "12-15", restSeconds: 45 },
        instructions: "Rise onto balls of feet, hold briefly at top, and lower through a comfortable range of motion.",
        racerBenefit: "Builds spring-like ankle stiffness needed to hop the bike vertically."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & Forearm Therapy", details: "Rest; wrist extensor therapy, hand massage, and mobility." },
      { day: "Tuesday", sessionType: "Static Balance & Gym Balance", details: "Morning: 60 min motionless track stands and rear-wheel balancing. Afternoon: Gym (Turkish Get-up, Pistol Squat to Box)." },
      { day: "Wednesday", sessionType: "Rear-Wheel Hopping Drills", details: "90 min technical trials drills on boulders, pallets, and narrow rails." },
      { day: "Thursday", sessionType: "Gym Upper-Body & Grip Power", details: "Gym (Strict Pull-ups, Farmer Carry, Standing Calf Raises)." },
      { day: "Friday", sessionType: "Precision Obstacle Lines", details: "90 min indoor or outdoor technical flow: 180° pivots and gap jumps." },
      { day: "Saturday", sessionType: "Full Trials Section Simulation", details: "2 to 3 hours riding multi-obstacle sections with competitive clean/dab scoring." },
      { day: "Sunday", sessionType: "Active Play & Mobility", details: "45 min low-stress balance games, core stability, and stretching." }
    ]
  },
  {
    id: "para-cycling",
    name: "Para-cycling",
    subtitle: "Adapted Athleticism (e.g., Handcycling)",
    description: "Athletes competing in handcycles, tricycles, tandems, or adapted road bikes, with an emphasis on upper-body crank propulsion and shoulder resilience.",
    typeOfTraining: [
      {
        title: "Upper-Body Aerobic & Threshold Capacity",
        description: "Handcycle sweet-spot intervals (3 × 12–15 minutes) at 88%–92% of arm-crank threshold power to develop upper-body cardiovascular stamina."
      },
      {
        title: "360-Degree Crank Power Delivery",
        description: "Refining synchronous or asynchronous hand-cranking power through both push and pull phases of the stroke."
      },
      {
        title: "Scapular & Rotator Cuff Health",
        description: "Dedicated structural training to prevent impingement and overuse syndromes in shoulders and elbows."
      },
      {
        title: "Aerodynamic Arm Cranking",
        description: "Sustaining high power output while tucked in a low recumbent aerodynamic pod."
      }
    ],
    typesOfExercises: [
      {
        refId: "WGA-BEG-003",
        name: "Seated Cable Row",
        category: "Compound",
        equipment: "Cable row machine",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Rear deltoids"],
        prescription: { sets: 3, repsOrDuration: "10-12", restSeconds: 90 },
        instructions: "Sit tall with knees slightly flexed. Pull handle toward lower ribs and avoid leaning back to create momentum.",
        racerBenefit: "Strengthens scapular retractors and latissimus dorsi for the pull phase of arm-cranking."
      },
      {
        refId: "MUS-BEG-001",
        name: "Machine Chest Press",
        category: "Compound",
        equipment: "Chest press machine",
        primaryMuscle: "Chest",
        secondaryMuscles: ["Triceps", "Front deltoids"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Set the seat so handles align with mid-chest. Press smoothly without locking elbows, then return under control.",
        racerBenefit: "Builds pectoral and anterior deltoid force for the forward push phase of handcycling."
      },
      {
        refId: "MUS-BEG-002",
        name: "Lat Pulldown",
        category: "Compound",
        equipment: "Lat-pulldown machine",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Secure thighs under the pad, brace torso, and pull the bar toward upper chest without momentum.",
        racerBenefit: "Generates downward pulling power on the top stroke of the hand crank."
      },
      {
        refId: "MUS-BEG-004",
        name: "Dumbbell Shoulder Press",
        category: "Compound",
        equipment: "Dumbbells",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Triceps"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Start with dumbbells near shoulder height. Press overhead while keeping core braced, then lower with control.",
        racerBenefit: "Conditions deltoids through the top transition of the 360-degree crank cycle."
      },
      {
        refId: "MUS-ADV-005",
        name: "Cable Triceps Extension",
        category: "Isolation",
        equipment: "Cable machine",
        primaryMuscle: "Triceps",
        secondaryMuscles: ["Anconeus"],
        prescription: { sets: 3, repsOrDuration: "10-15", restSeconds: 60 },
        instructions: "Keep elbows pinned close to torso and extend forearms downward smoothly. Return slowly under tension.",
        racerBenefit: "Builds triceps endurance essential for sustained elbow extension under load."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Rest & Shoulder Prehab", details: "Complete rest; rotator cuff band exercises and scapular mobility." },
      { day: "Tuesday", sessionType: "Sweet-Spot Handcycle & Pull Gym", details: "Morning: 60 min handcycle intervals (3 × 12 min @ 90% arm threshold). Evening: Gym (Seated Cable Row 3×10–12, Lat Pulldown 3×8–12)." },
      { day: "Wednesday", sessionType: "Aerobic Arm-Crank Ride", details: "90 to 120 min steady Zone 2 ride on handcycle." },
      { day: "Thursday", sessionType: "Active Recovery Spin", details: "40 min easy spin on handcycle (Zone 1) with high cadence." },
      { day: "Friday", sessionType: "Push & Shoulder Gym", details: "Gym (Machine Chest Press 3×8–12, Dumbbell Shoulder Press 3×8–12, Cable Triceps Extension 3×10–15)." },
      { day: "Saturday", sessionType: "Long Handcycle Endurance", details: "2 to 3 hours road handcycling over rolling terrain." },
      { day: "Sunday", sessionType: "Sprint Drills & Aerodynamic Pacing", details: "60 min practicing 15-second max arm sprints and maintaining aero tuck." }
    ]
  }
];

/**
 * Programmatic Engine
 */
const CyclingEngine = {
  getAllDisciplines() {
    return CYCLING_MASTER_DATA.map(d => ({
      id: d.id,
      name: d.name,
      subtitle: d.subtitle,
      exerciseCount: d.typesOfExercises.length,
      daysInTimetable: d.weeklyTimetable.length
    }));
  },

  getDiscipline(id) {
    return CYCLING_MASTER_DATA.find(d => d.id.toLowerCase() === id.toLowerCase()) || null;
  },

  getWeeklyTimetable(id) {
    const discipline = this.getDiscipline(id);
    return discipline ? discipline.weeklyTimetable : null;
  },

  getExercises(id) {
    const discipline = this.getDiscipline(id);
    return discipline ? discipline.typesOfExercises : null;
  }
};

// ================= API ENDPOINTS =================

// GET /api/workouts/cycling
router.get('/', (req, res) => {
    res.json(CYCLING_MASTER_DATA);
});

// GET /api/workouts/cycling/:id
router.get('/:id', (req, res) => {
    const discipline = CyclingEngine.getDiscipline(req.params.id);
    if (!discipline) {
        return res.status(404).json({ error: "Discipline not found" });
    }
    res.json(discipline);
});

// GET /api/workouts/cycling/:id/exercises
router.get('/:id/exercises', (req, res) => {
    const exercises = CyclingEngine.getExercises(req.params.id);
    if (!exercises) {
        return res.status(404).json({ error: "Discipline not found" });
    }
    res.json(exercises);
});

// GET /api/workouts/cycling/:id/timetable
router.get('/:id/timetable', (req, res) => {
    const timetable = CyclingEngine.getWeeklyTimetable(req.params.id);
    if (!timetable) {
        return res.status(404).json({ error: "Discipline not found" });
    }
    res.json(timetable);
});

// Export Router
module.exports = router;