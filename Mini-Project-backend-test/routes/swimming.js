// routes/swimming.js
const express = require('express');
const router = express.Router();

const SWIMMING_MASTER_DATA = [
  {
    id: "sprint-freestyle",
    name: "Sprint Freestyle (50m & 100m)",
    subtitle: "Explosive Velocity & High-Turnover Power",
    description: "Requires maximal anaerobic alactic and lactic power, explosive block starts, high-velocity breakouts, and streamlined execution to minimize hydrodynamic drag.",
    typeOfTraining: [
      {
        title: "Maximal Anaerobic Alactic & Lactic Power",
        description: "15m to 25m all-out sprints with fins, drag chutes, or power towers; sub-maximal stroke counts at maximum velocity."
      },
      {
        title: "Block Start & Breakout Velocity",
        description: "Repeated practice of explosive wedge-block track starts, aerodynamic streamline entry, and high-velocity underwater dolphin kicks to the 15-meter mark."
      },
      {
        title: "High-Turnover Stroke Cadence",
        description: "Assisted overspeed sprint sets using resistance cords or fins to condition arms to cycle above 55–60 strokes per minute."
      },
      {
        title: "Hypoxic & Breathing Restriction Sets",
        description: "Sprint repeats with zero or single-breath protocols to maintain head position and hydrodynamic velocity."
      }
    ],
    typesOfExercises: [
      {
        refId: "STR-ADV-001",
        name: "Heavy Back Squat",
        category: "Compound",
        equipment: "Barbell and rack with safeties",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 4, repsOrDuration: "3-5", restSeconds: 210 },
        instructions: "Brace core, descend with control to parallel, and drive up forcefully out of the hole.",
        swimmerBenefit: "Maximizes horizontal dive launch power off the starting block wedge and wall breakout force."
      },
      {
        refId: "GEN-ADV-001",
        name: "Strict Pull-up",
        category: "Compound",
        equipment: "Pull-up bar",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Forearms"],
        prescription: { sets: 4, repsOrDuration: "6-8", restSeconds: 120 },
        instructions: "From a full dead hang, pull vertically until chin clears bar cleanly without swinging; lower with control.",
        swimmerBenefit: "Directly mimics the initial high-elbow catch phase and vertical pulling power of the freestyle stroke."
      },
      {
        refId: "MUS-ADV-005",
        name: "Cable Triceps Extension",
        category: "Isolation",
        equipment: "Cable machine",
        primaryMuscle: "Triceps",
        secondaryMuscles: ["Anconeus"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 60 },
        instructions: "Pin elbows close to ribs; extend forearms downward forcefully and return with control.",
        swimmerBenefit: "Powers the final backward push phase of the underwater stroke past the hips."
      },
      {
        refId: "GEN-INT-005",
        name: "Front Plank",
        category: "Isometric",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Glutes"],
        prescription: { sets: 3, repsOrDuration: "45-60 seconds", restSeconds: 45 },
        instructions: "Brace abdomen firmly; hold horizontal alignment from crown to heels on forearms and toes.",
        swimmerBenefit: "Prevents hip sagging in the water, maintaining zero-drag streamline alignment."
      },
      {
        refId: "GEN-ADV-002",
        name: "Kettlebell Swing",
        category: "Power Conditioning",
        equipment: "Kettlebell",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Core"],
        prescription: { sets: 3, repsOrDuration: "12-15", restSeconds: 60 },
        instructions: "Hinge at hips with a neutral spine; snap hips forward explosively to propel bell forward.",
        swimmerBenefit: "Conditions rapid posterior-chain hip snaps for high-tempo underwater dolphin kicks."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Swim Sprint Power & Gym Strength A", details: "Morning Swim: 4,000m (Sprint power with chutes & 25m breakouts). Afternoon Gym: Heavy Back Squats, Pull-ups, Front Planks." },
      { day: "Tuesday", sessionType: "Swim Aerobic Recovery & Starts", details: "Pool: 4,500m aerobic threshold recovery + 30 min wedge start practice and dive filming." },
      { day: "Wednesday", sessionType: "High-Turnover Swim & Gym B", details: "Morning Swim: 3,500m assisted sprint & overspeed sets. Afternoon Gym: Cable Triceps Extensions, Kettlebell Swings, Push-ups." },
      { day: "Thursday", sessionType: "Active Recovery & Mobility", details: "Pool: 3,000m light technique recovery, drill work + 30 min shoulder external rotation and thoracic mobility." },
      { day: "Friday", sessionType: "Hypoxic Sprint & Gym Explosive", details: "Morning Swim: 4,000m hypoxic 50m repeats (no-breath sprint blocks). Afternoon Gym: Kettlebell Swings, Strict Pull-ups, Core." },
      { day: "Saturday", sessionType: "Race Simulation & Time Trials", details: "Morning: 3,500m competition warm-up, timed 50m/100m flat-out race trials off blocks." },
      { day: "Sunday", sessionType: "Complete Rest Day", details: "Full rest; sauna, hydration, and nutritional recovery." }
    ]
  },
  {
    id: "distance-freestyle",
    name: "Distance Freestyle (400m, 800m, 1500m)",
    subtitle: "Aerobic Threshold & Metronomic Pace",
    description: "Requires exceptional cardiovascular endurance, critical swim speed (CSS) optimization, high stroke efficiency, and sustained pacing under accumulated fatigue.",
    typeOfTraining: [
      {
        title: "Aerobic Capacity & Threshold Blocks",
        description: "High-volume interval sets (e.g., 10 × 400m or 30 × 100m on tight send-offs) at Critical Swim Speed (CSS)."
      },
      {
        title: "Two-Beat & Four-Beat Kick Economy",
        description: "Rhythm kick sets designed to minimize lower-body energy burn while stabilizing hip rotation."
      },
      {
        title: "Pacing & Split Consistency",
        description: "Negative-split training (second half faster than the first) to master race-pace fatigue resistance."
      },
      {
        title: "Shoulder Endurance & Injury Prehab",
        description: "High-repetition sculling and rotator cuff stabilizer activation to ward off repetitive impingement."
      }
    ],
    typesOfExercises: [
      {
        refId: "MUS-BEG-002",
        name: "Lat Pulldown",
        category: "Compound",
        equipment: "Lat-pulldown machine",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps"],
        prescription: { sets: 3, repsOrDuration: "10-15", restSeconds: 75 },
        instructions: "Secure thighs under pad; pull bar smoothly to upper clavicles with a slight backward torso lean.",
        swimmerBenefit: "Builds high-repetition muscular endurance in lats for thousands of arm cycles."
      },
      {
        refId: "MUS-ADV-003",
        name: "Romanian Deadlift",
        category: "Compound",
        equipment: "Barbell",
        primaryMuscle: "Hamstrings",
        secondaryMuscles: ["Glutes", "Spinal erectors"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Hinge at hips with soft knees, lowering bar down thighs with a flat back; drive hips forward to return.",
        swimmerBenefit: "Strengthens posterior chain to maintain horizontal streamline without leg drop late in the race."
      },
      {
        refId: "GEN-BEG-004",
        name: "Bird Dog",
        category: "Stability",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Glutes", "Back"],
        prescription: { sets: 3, repsOrDuration: "10 reps each side", restSeconds: 45 },
        instructions: "On hands and knees, extend opposite arm forward and leg back without rotating pelvis; hold 2 seconds.",
        swimmerBenefit: "Stabilizes rotational core muscles, transferring torque from hip roll to arm stroke."
      },
      {
        refId: "STR-BEG-005",
        name: "Farmer Carry",
        category: "Carry",
        equipment: "Dumbbells or kettlebells",
        primaryMuscle: "Grip",
        secondaryMuscles: ["Core", "Traps", "Forearms"],
        prescription: { sets: 3, repsOrDuration: "30-40 meters", restSeconds: 60 },
        instructions: "Carry heavy dumbbells with tall posture and level shoulders without swaying laterally.",
        swimmerBenefit: "Improves scapular retraction and posture against rounded swimmer shoulders."
      },
      {
        refId: "GEN-INT-002",
        name: "Push-up",
        category: "Compound",
        equipment: "Mat",
        primaryMuscle: "Chest",
        secondaryMuscles: ["Triceps", "Shoulders", "Core"],
        prescription: { sets: 3, repsOrDuration: "12-18", restSeconds: 60 },
        instructions: "Keep body straight; lower chest until near floor, then press away while keeping core braced.",
        swimmerBenefit: "Balances posterior lat pulling with anterior chest stability and serratus anterior health."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Threshold Volume Swim & Gym A", details: "Morning Swim: 6,500m (Aerobic CSS intervals). Afternoon Gym: Lat Pulldown, Romanian Deadlift, Front Plank." },
      { day: "Tuesday", sessionType: "Aerobic Pull & Kick Endurance", details: "Morning Swim: 6,000m (Pull buoy sets with paddles + continuous aerobic kick sets)." },
      { day: "Wednesday", sessionType: "Pacing Specificity & Gym B", details: "Morning Swim: 7,000m (Negative split 400m/800m repeats). Afternoon Gym: Farmer Carry, Push-ups, Bird Dog." },
      { day: "Thursday", sessionType: "Active Recovery Swim", details: "Pool: 4,000m easy sculling, technique drills, snorkel work, and hip mobility." },
      { day: "Friday", sessionType: "Max Aerobic Overload & Gym C", details: "Morning Swim: 7,500m (Descending pace sets). Afternoon Gym: Romanian Deadlifts, Lat Pulldowns, Core." },
      { day: "Saturday", sessionType: "Long Continuous Swim & Pace Test", details: "Morning Swim: 8,000m broken distance race simulation (e.g. 1500m timed split)." },
      { day: "Sunday", sessionType: "Rest & Recovery", details: "Complete rest; sleep, hydration, and nutritional refuel." }
    ]
  },
  {
    id: "backstroke",
    name: "Backstroke (50m, 100m, 200m)",
    subtitle: "Supine Streamline & Glute-Driven Kick",
    description: "Demands powerful hip extension for upkick mechanics, shoulder endurance, supine torso rotational mobility, and highly coordinated supine underwater dolphin kicking.",
    typeOfTraining: [
      {
        title: "Underwater Supine Dolphin Kicking",
        description: "Vertical kicking in deep water and 15m underwater wall kickouts on back with weight belts or fins."
      },
      {
        title: "Backstroke Rotation & Body Roll",
        description: "One-arm drills and kick-on-side drills to achieve a 45-degree bilateral body roll without head movement."
      },
      {
        title: "Ledge Start Explosiveness",
        description: "Backstroke start ledge foot positioning and explosive arching drive over the water surface."
      },
      {
        title: "Deep Arm Catch & Sweep",
        description: "Practicing the underwater S-curve catch and deep pinky-in, thumb-out hand extraction."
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
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 75 },
        instructions: "Sit tall with knees slightly flexed; pull handle toward lower sternum, squeezing shoulder blades together.",
        swimmerBenefit: "Directly mimics the scapular retraction and rear deltoid pull of the supine stroke."
      },
      {
        refId: "MUS-ADV-004",
        name: "Barbell Hip Thrust",
        category: "Compound",
        equipment: "Barbell and bench",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Core"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Rest upper back across bench with bar across hips. Drive through heels to full hip extension.",
        swimmerBenefit: "Powers the upward kick phase of the backstroke flutter kick and starting ledge drive."
      },
      {
        refId: "MUS-BEG-004",
        name: "Dumbbell Shoulder Press",
        category: "Compound",
        equipment: "Dumbbells",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Triceps"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Press dumbbells vertically overhead with core engaged, maintaining neutral ribs.",
        swimmerBenefit: "Strengthens deltoids for overhead arm entry without impingement."
      },
      {
        refId: "GEN-ADV-004",
        name: "Turkish Get-up",
        category: "Stability",
        equipment: "Light kettlebell",
        primaryMuscle: "Full body",
        secondaryMuscles: ["Shoulders", "Core", "Hips"],
        prescription: { sets: 2, repsOrDuration: "2-4 each side", restSeconds: 90 },
        instructions: "Move from lying to standing and back with kettlebell held vertically overhead with gaze locked on load.",
        swimmerBenefit: "Provides 360-degree shoulder stability and rotational core armor for backstroke roll."
      },
      {
        refId: "GEN-BEG-005",
        name: "Standing Calf Raise",
        category: "Isolation",
        equipment: "Bodyweight or support",
        primaryMuscle: "Calves",
        secondaryMuscles: ["Ankle stabilizers"],
        prescription: { sets: 3, repsOrDuration: "12-15", restSeconds: 45 },
        instructions: "Elevate onto balls of feet, hold briefly at apex, and lower under control.",
        swimmerBenefit: "Improves ankle plantarflexion for a whiplike backstroke kick."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Backstroke Power & Gym A", details: "Morning Swim: 4,500m (Underwater kickouts to 15m + 100m backstroke tempo). Afternoon Gym: Seated Cable Rows, Barbell Hip Thrusts, Calf Raises." },
      { day: "Tuesday", sessionType: "Ledge Starts & Aerobic Sets", details: "Morning Swim: 5,000m (Ledge starts off blocks, flip turn mechanics, and aerobic endurance)." },
      { day: "Wednesday", sessionType: "Backstroke Speed & Gym B", details: "Morning Swim: 4,000m (Race-pace 50m & 100m backstroke sprints). Afternoon Gym: Dumbbell Shoulder Press, Turkish Get-up, Core." },
      { day: "Thursday", sessionType: "Recovery & Supine Rotation Drills", details: "Pool: 3,500m rotational drills, sculling, and thoracic spine foam rolling." },
      { day: "Friday", sessionType: "Threshold Backstroke & Gym C", details: "Morning Swim: 5,500m (200m backstroke pacing sets). Afternoon Gym: Seated Cable Rows, Hip Thrusts, Planks." },
      { day: "Saturday", sessionType: "Time Trials & Relay Prep", details: "Morning Swim: 4,000m timed 100m/200m backstroke splits off ledge starts." },
      { day: "Sunday", sessionType: "Rest & Recovery", details: "Complete rest; recovery modalities." }
    ]
  },
  {
    id: "breaststroke",
    name: "Breaststroke (50m, 100m, 200m)",
    subtitle: "Groin Power & Whip-Kick Coordination",
    description: "Characterized by powerful adductor squeeze, timing of the sweep-and-glide sequence, and knee-groin stability to prevent valgus overload.",
    typeOfTraining: [
      {
        title: "Groin & Hip Adductor Power",
        description: "Kickboard sets with fins or drag socks focusing on the aggressive snap of the knees, heels, and adductors."
      },
      {
        title: "Underwater Pull-out Mastery",
        description: "Perfecting the single downward butterfly kick, giant chest-level breaststroke pull, and glide sequence from turns."
      },
      {
        title: "Stroke Timing & Glide Deceleration",
        description: "Drills matching the breath, outsweep, insweep, and kick snap to avoid dead spots in forward momentum."
      },
      {
        title: "Knee Joint Integrity",
        description: "Strengthening inner thigh and medial collateral ligament (MCL) stabilizing musculature to prevent breaststroker's knee."
      }
    ],
    typesOfExercises: [
      {
        refId: "MUS-BEG-001",
        name: "Machine Chest Press",
        category: "Compound",
        equipment: "Chest press machine",
        primaryMuscle: "Chest",
        secondaryMuscles: ["Triceps", "Front deltoids"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Align handles with mid-chest; press forward smoothly without locking elbows and return under control.",
        swimmerBenefit: "Powers the vigorous inward scull and sweep that propels the torso out of the water."
      },
      {
        refId: "WGA-INT-004",
        name: "Walking Lunge",
        category: "Compound",
        equipment: "Bodyweight or dumbbells",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Hamstrings"],
        prescription: { sets: 3, repsOrDuration: "8-12 each leg", restSeconds: 90 },
        instructions: "Step forward into a lunge, lowering back knee toward floor; press through lead heel to step forward.",
        swimmerBenefit: "Develops unilateral groin, hip adductor, and quadriceps strength for whip-kicking."
      },
      {
        refId: "MUS-ADV-004",
        name: "Barbell Hip Thrust",
        category: "Compound",
        equipment: "Barbell and bench",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Core"],
        prescription: { sets: 3, repsOrDuration: "8-10", restSeconds: 90 },
        instructions: "Drive through feet to elevate pelvis until knees, hips, and shoulders form a horizontal line.",
        swimmerBenefit: "Strengthens hip extension power at the end snap of the breaststroke kick."
      },
      {
        refId: "GEN-ADV-003",
        name: "Pistol Squat to Box",
        category: "Single-Leg Strength",
        equipment: "Box or bench",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 3, repsOrDuration: "4-6 each leg", restSeconds: 90 },
        instructions: "Balance on one leg, lower under control to box, and press upward through standing foot.",
        swimmerBenefit: "Reinforces knee joint stabilization and prevents valgus stress injuries during whip kicks."
      },
      {
        refId: "GEN-INT-005",
        name: "Front Plank",
        category: "Isometric",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Glutes"],
        prescription: { sets: 3, repsOrDuration: "30-45 seconds", restSeconds: 45 },
        instructions: "Hold tight horizontal alignment on forearms, bracing abdominals firmly.",
        swimmerBenefit: "Maintains rigid streamline during the critical glide phase between strokes."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Kick Specificity & Gym A", details: "Morning Swim: 4,000m (Whip-kick power sets with kickboard + 100m pull-out drills). Afternoon Gym: Machine Chest Press, Walking Lunges, Front Plank." },
      { day: "Tuesday", sessionType: "Underwater Pull-out & Threshold", details: "Morning Swim: 4,500m (Underwater pull-out technique off walls, 200m breaststroke pacing)." },
      { day: "Wednesday", sessionType: "Breaststroke Speed & Gym B", details: "Morning Swim: 3,800m (50m sprint breaststroke on short rest). Afternoon Gym: Barbell Hip Thrusts, Pistol Squats to Box, Core." },
      { day: "Thursday", sessionType: "Recovery & Adductor Mobility", details: "Pool: 3,000m easy sculling, snorkel work, and deep groin/hip mobility." },
      { day: "Friday", sessionType: "Race-Pace Pacing & Gym C", details: "Morning Swim: 4,500m (Broken 200m breaststroke sets). Afternoon Gym: Chest Press, Lunges, Knee Prehab." },
      { day: "Saturday", sessionType: "Starts, Turns & Race Trials", details: "Morning Swim: 3,500m timed 100m/200m breaststroke off blocks with full pull-outs." },
      { day: "Sunday", sessionType: "Rest & Regeneration", details: "Total rest; contrast bath therapy and stretching." }
    ]
  },
  {
    id: "butterfly",
    name: "Butterfly (50m, 100m, 200m)",
    subtitle: "Undulating Rhythm & High-Power Recovery",
    description: "Requires dual-arm symmetrical recovery power, thoracic mobility, strong hip snaps to drive dolphin kicks, and high anaerobic fatigue resilience.",
    typeOfTraining: [
      {
        title: "Undulating Body Wave & Dolphin Kicks",
        description: "Vertical kicking, underwater dolphin kicking with fins, and dolphin dives to link chest press with hip snap."
      },
      {
        title: "High-Elbow Double-Arm Catch",
        description: "Paddle and drag chute sets training the initial outward, inward, and backward sweep of both arms simultaneously."
      },
      {
        title: "Anaerobic Lactic Tolerance",
        description: "200m butterfly pacing sets designed to manage extreme lactic acid buildup over the final 50 meters."
      },
      {
        title: "Thoracic Spine Mobility",
        description: "Chest pressing drills in water and dynamic dryland mobility to enable double-arm recovery without straining shoulders."
      }
    ],
    typesOfExercises: [
      {
        refId: "GEN-ADV-001",
        name: "Strict Pull-up",
        category: "Compound",
        equipment: "Pull-up bar",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Forearms"],
        prescription: { sets: 4, repsOrDuration: "6-10", restSeconds: 120 },
        instructions: "Pull strictly from dead hang until chin clears bar; lower slowly without kipping.",
        swimmerBenefit: "Replicates the immense double-arm pulling force demanded by the butterfly catch."
      },
      {
        refId: "WLS-ADV-003",
        name: "Battle Rope Waves",
        category: "Conditioning",
        equipment: "Battle ropes",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Arms", "Core"],
        prescription: { sets: 4, repsOrDuration: "20-30 seconds", restSeconds: 60 },
        instructions: "From athletic quarter squat, whip both ropes simultaneously into continuous high waves.",
        swimmerBenefit: "Builds anaerobic shoulder endurance for double-arm recoveries when fatigued."
      },
      {
        refId: "GEN-ADV-002",
        name: "Kettlebell Swing",
        category: "Power Conditioning",
        equipment: "Kettlebell",
        primaryMuscle: "Glutes",
        secondaryMuscles: ["Hamstrings", "Core"],
        prescription: { sets: 3, repsOrDuration: "12-15", restSeconds: 60 },
        instructions: "Hinge at hips, snap forward powerfully to float bell forward; maintain rigid core.",
        swimmerBenefit: "Directly mirrors the powerful second dolphin kick snap upon hand entry."
      },
      {
        refId: "STR-ADV-005",
        name: "Push Press",
        category: "Power Compound",
        equipment: "Barbell",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Triceps", "Legs"],
        prescription: { sets: 3, repsOrDuration: "4-6", restSeconds: 150 },
        instructions: "Dip knees vertically 2–3 inches and drive explosively to press barbell overhead.",
        swimmerBenefit: "Coordinates hip-extension power with upper-body pressing strength."
      },
      {
        refId: "WLS-ADV-005",
        name: "Burpee",
        category: "Conditioning",
        equipment: "Bodyweight",
        primaryMuscle: "Full body",
        secondaryMuscles: ["Chest", "Shoulders", "Legs", "Core"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 75 },
        instructions: "Drop to high plank, perform push-up, jump feet forward, and explode into vertical jump.",
        swimmerBenefit: "Builds systemic anaerobic stamina needed to withstand the brutal 200m butterfly lactic wall."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Butterfly Power & Gym A", details: "Morning Swim: 4,000m (Underwater dolphin kicks, 25m butterfly sprints with fins). Afternoon Gym: Strict Pull-ups, Kettlebell Swings, Battle Ropes." },
      { day: "Tuesday", sessionType: "Stroke Technique & Wave Flow", details: "Morning Swim: 4,500m (One-arm butterfly drills, body wave tempo, breathing every two strokes)." },
      { day: "Wednesday", sessionType: "Lactic Capacity & Gym B", details: "Morning Swim: 4,200m (Broken 100m/200m fly repeats at race pace). Afternoon Gym: Push Press, Burpees, Battle Rope Waves." },
      { day: "Thursday", sessionType: "Active Recovery & Thoracic Opening", details: "Pool: 3,000m easy freestyle/backstroke, sculling, and thoracic foam rolling." },
      { day: "Friday", sessionType: "200m Fly Pacing & Gym C", details: "Morning Swim: 5,000m (Pacing 50s and 100s with controlled stroke counts). Afternoon Gym: Strict Pull-ups, Kettlebell Swings, Planks." },
      { day: "Saturday", sessionType: "Starts, Finishes & Race Simulation", details: "Morning Swim: 3,500m off blocks; timed 100m/200m butterfly trials." },
      { day: "Sunday", sessionType: "Complete Rest", details: "Full rest; massage and joint recovery." }
    ]
  },
  {
    id: "individual-medley",
    name: "Individual Medley (200m & 400m IM)",
    subtitle: "Multi-Disciplinary Speed & Transition Agility",
    description: "Requires seamless transition turn mechanics, balanced four-stroke proficiency, and specific endurance to transition efficiently between different propulsion patterns.",
    typeOfTraining: [
      {
        title: "Four-Stroke Aerobic & Anaerobic Conditioning",
        description: "Balanced stroke volume ensuring equal stamina across Butterfly, Backstroke, Breaststroke, and Freestyle."
      },
      {
        title: "Transition Turn Agility",
        description: "Specific training for Fly-to-Back turn, Back-to-Breast bucket/crossover turn, and Breast-to-Free flip turn."
      },
      {
        title: "Breaststroke-to-Freestyle Lactic Surge",
        description: "Simulating the grueling switch from the breaststroke pull-out into a flat-out sprint freestyle finish."
      },
      {
        title: "Pacing & Energy Distribution",
        description: "Controlling early butterfly effort to conserve energy for the critical third 100m of breaststroke in the 400 IM."
      }
    ],
    typesOfExercises: [
      {
        refId: "STR-INT-001",
        name: "Barbell Back Squat",
        category: "Compound",
        equipment: "Barbell and rack",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Core"],
        prescription: { sets: 3, repsOrDuration: "6-8", restSeconds: 150 },
        instructions: "Descend under control to deep parallel and drive evenly through the feet.",
        swimmerBenefit: "Develops universal wall push-off and turn-drive power across all four strokes."
      },
      {
        refId: "GEN-ADV-001",
        name: "Strict Pull-up",
        category: "Compound",
        equipment: "Pull-up bar",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps", "Forearms"],
        prescription: { sets: 3, repsOrDuration: "6-10", restSeconds: 90 },
        instructions: "Pull strictly until chin clears bar; lower slowly under full control.",
        swimmerBenefit: "Strengthens lats for both the butterfly double-arm and freestyle single-arm catch."
      },
      {
        refId: "WGA-INT-004",
        name: "Walking Lunge",
        category: "Compound",
        equipment: "Bodyweight or dumbbells",
        primaryMuscle: "Quadriceps",
        secondaryMuscles: ["Glutes", "Hamstrings"],
        prescription: { sets: 3, repsOrDuration: "8-10 each leg", restSeconds: 90 },
        instructions: "Step forward into a lunge with upright torso; push through front heel to step forward.",
        swimmerBenefit: "Builds single-leg agility and groin strength for the breaststroke phase."
      },
      {
        refId: "GEN-ADV-004",
        name: "Turkish Get-up",
        category: "Stability",
        equipment: "Light kettlebell",
        primaryMuscle: "Full body",
        secondaryMuscles: ["Shoulders", "Core", "Hips"],
        prescription: { sets: 2, repsOrDuration: "2-4 each side", restSeconds: 90 },
        instructions: "Move from supine to standing with kettlebell balanced overhead; return with control.",
        swimmerBenefit: "Conditions whole-body multi-planar stability for changing stroke dynamics mid-race."
      },
      {
        refId: "GEN-INT-005",
        name: "Front Plank",
        category: "Isometric",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Glutes"],
        prescription: { sets: 3, repsOrDuration: "45-60 seconds", restSeconds: 45 },
        instructions: "Brace abdomen firmly; maintain straight horizontal posture on forearms and toes.",
        swimmerBenefit: "Ensures unbreakable streamline alignment during every underwater transition turn."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "IM Stroke Order Sets & Gym A", details: "Morning Swim: 5,500m (Fly-Back-Breast-Free 400m IM sets). Afternoon Gym: Barbell Back Squat, Strict Pull-ups, Front Plank." },
      { day: "Tuesday", sessionType: "Transition Turns & Weak Stroke Focus", details: "Morning Swim: 5,000m (Focusing on crossover turns and breaststroke pull-outs)." },
      { day: "Wednesday", sessionType: "Threshold IM & Gym B", details: "Morning Swim: 6,000m (200m IM repeats on descending intervals). Afternoon Gym: Walking Lunges, Turkish Get-up, Core." },
      { day: "Thursday", sessionType: "Active Recovery & Stroke Drills", details: "Pool: 3,500m light multi-stroke drills, sculling, and hip/ankle mobility." },
      { day: "Friday", sessionType: "Race-Pace 400 IM Prep & Gym C", details: "Morning Swim: 6,000m (Broken 400 IM pacing sets). Afternoon Gym: Squats, Pull-ups, Turkish Get-up." },
      { day: "Saturday", sessionType: "Time Trials & Starts", details: "Morning Swim: 4,000m timed 200m & 400m IM trials off blocks." },
      { day: "Sunday", sessionType: "Rest & Recovery", details: "Total rest; restorative nutrition and mobility." }
    ]
  },
  {
    id: "open-water",
    name: "Open Water / Marathon Swimming (5km - 10km+)",
    subtitle: "Ultra-Endurance Grit & Environmental Adaptation",
    description: "Requires thousands of repetitive arm cycles over multi-hour sessions, efficient sighting mechanics, and shoulder/spine stability in open currents.",
    typeOfTraining: [
      {
        title: "Non-Stop Ultra-Endurance Volume",
        description: "Continuous 2-hour to 3-hour uninterrupted swim blocks in pool and open water to build mental toughness and fat metabolism."
      },
      {
        title: "Head-Up Sighting Drills",
        description: "Water polo drills, tarzan drill, and alligator eyes (lifting eyes just above surface without dropping hips) to sight buoys."
      },
      {
        title: "Pack Drafting & Physical Contact",
        description: "Group swimming in close proximity, practicing wake-riding at the hip and direct feet-drafting."
      },
      {
        title: "Cold Water & Feeding Adaptations",
        description: "Practicing carb gel feeding from long poles while treading water, and cold-water adaptation."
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
        prescription: { sets: 4, repsOrDuration: "35-50 meters", restSeconds: 60 },
        instructions: "Walk with tall posture, level shoulders, and tight core without swaying.",
        swimmerBenefit: "Fortifies traps and upper back against fatigue caused by repetitive head-up sighting."
      },
      {
        refId: "MUS-BEG-002",
        name: "Lat Pulldown",
        category: "Compound",
        equipment: "Lat-pulldown machine",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps"],
        prescription: { sets: 4, repsOrDuration: "12-15", restSeconds: 60 },
        instructions: "Pull smoothly to upper chest; control the upward return under continuous tension.",
        swimmerBenefit: "Builds high-repetition muscular endurance for over 10,000 arm strokes in a 10km race."
      },
      {
        refId: "GEN-BEG-004",
        name: "Bird Dog",
        category: "Stability",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Glutes", "Back"],
        prescription: { sets: 3, repsOrDuration: "10-12 reps each side", restSeconds: 45 },
        instructions: "Reach opposite arm forward and leg back on hands and knees without tilting pelvis.",
        swimmerBenefit: "Protects lumbar erectors from strain during hours of uninterrupted prone swimming."
      },
      {
        refId: "MUS-ADV-003",
        name: "Romanian Deadlift",
        category: "Compound",
        equipment: "Barbell",
        primaryMuscle: "Hamstrings",
        secondaryMuscles: ["Glutes", "Spinal erectors"],
        prescription: { sets: 3, repsOrDuration: "10-12", restSeconds: 90 },
        instructions: "Hinge at hips, sliding bar close to legs with flat back; return upright by squeezing glutes.",
        swimmerBenefit: "Conditions hamstrings and glutes to keep the lower body elevated in ocean chop."
      },
      {
        refId: "GEN-INT-005",
        name: "Front Plank",
        category: "Isometric",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Shoulders", "Glutes"],
        prescription: { sets: 3, repsOrDuration: "60-90 seconds", restSeconds: 45 },
        instructions: "Hold rigid horizontal plank alignment without dipping hips.",
        swimmerBenefit: "Prevents body sagging when sighting above waves."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Threshold Base Swim & Gym A", details: "Morning Swim: 7,000m (Continuous 1,000m threshold blocks). Afternoon Gym: Farmer Carry, Lat Pulldowns, Front Plank." },
      { day: "Tuesday", sessionType: "Sighting Drills & Stroke Tempo", details: "Morning Swim: 6,500m (Pool sets with sighting every 4 strokes + buoy turns)." },
      { day: "Wednesday", sessionType: "Long Aerobic Overload & Gym B", details: "Morning Swim: 8,000m continuous mixed pace. Afternoon Gym: Romanian Deadlifts, Bird Dog, Farmer Carry." },
      { day: "Thursday", sessionType: "Active Recovery & Technique", details: "Pool: 4,000m easy sculling, snorkeling, and shoulder prehab." },
      { day: "Friday", sessionType: "Drafting & Sprint Surges & Gym C", details: "Morning Swim: 6,000m (Pack drafting simulation and 50m sprint surge finishes). Afternoon Gym: Core, Lat Pulldown, Planks." },
      { day: "Saturday", sessionType: "Open Water Long Swim", details: "Open Water Lake/Ocean: 2.5 to 3.5 hours (8km to 12km) in wetsuit with feeding pole drills." },
      { day: "Sunday", sessionType: "Rest & Nutrition Recovery", details: "Full rest; thermal warm-up, hydration, and nutritional replenishment." }
    ]
  },
  {
    id: "para-swimming",
    name: "Para-Swimming (Adapted Aquatic Athletics)",
    subtitle: "Customized Propulsion & Asymmetric Compensation",
    description: "Swimmers leverage classification-adapted starts, balanced rotation for asymmetric strokes, and targeted joint conditioning to prevent rotator cuff strains.",
    typeOfTraining: [
      {
        title: "Customized Propulsion Mechanics",
        description: "Tailored stroke adaptations (e.g. single-arm catch, arm-only propulsion, or enhanced torso whip) based on functional classification."
      },
      {
        title: "Balance & Asymmetry Compensation",
        description: "Drills focusing on maintaining linear direction and hydrodynamic balance with asymmetric limb power."
      },
      {
        title: "Adapted Starts & Turn Tactics",
        description: "Starting from in-water tethers, platform sitting starts, or assistant tapper cues for visually impaired swimmers."
      },
      {
        title: "Rotator Cuff & Overuse Protection",
        description: "Intense dryland structural conditioning to protect the shoulder joints from overuse injuries."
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
        instructions: "Sit upright with stable torso; pull cable handle toward lower ribs and retract scapulae with control.",
        swimmerBenefit: "Develops upper-body pulling power and reinforces scapular stability for swimmers with lower-limb impairments."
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
        swimmerBenefit: "Safe, guided pressing movement to build pectoral power for water propulsion."
      },
      {
        refId: "MUS-BEG-002",
        name: "Lat Pulldown",
        category: "Compound",
        equipment: "Lat-pulldown machine",
        primaryMuscle: "Back",
        secondaryMuscles: ["Biceps"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Secure thighs or torso; pull bar toward upper clavicles without momentum.",
        swimmerBenefit: "Builds prime-mover lat strength for swimmers relying primarily on arm propulsion."
      },
      {
        refId: "MUS-BEG-004",
        name: "Dumbbell Shoulder Press",
        category: "Compound",
        equipment: "Dumbbells",
        primaryMuscle: "Shoulders",
        secondaryMuscles: ["Triceps"],
        prescription: { sets: 3, repsOrDuration: "8-12", restSeconds: 90 },
        instructions: "Start with dumbbells near shoulder level; press vertically overhead with control.",
        swimmerBenefit: "Conditions deltoids for overhead arm recovery and entry."
      },
      {
        refId: "GEN-BEG-004",
        name: "Bird Dog",
        category: "Stability",
        equipment: "Mat",
        primaryMuscle: "Core",
        secondaryMuscles: ["Glutes", "Back"],
        prescription: { sets: 2, repsOrDuration: "6-8 each side", restSeconds: 45 },
        instructions: "On hands and knees (or adapted position), extend limbs slowly while bracing core.",
        swimmerBenefit: "Improves cross-body diagonal stability and balances asymmetrical torso torque."
      }
    ],
    weeklyTimetable: [
      { day: "Monday", sessionType: "Adapted Propulsion & Gym Pull", details: "Morning Swim: 3,500m (Classification-adapted stroke catch and power sets). Afternoon Gym: Seated Cable Rows, Lat Pulldowns, Core." },
      { day: "Tuesday", sessionType: "Aerobic Threshold & Tapper Drills", details: "Morning Swim: 4,000m (Endurance pacing, start buzzer reaction, and tapper coordination)." },
      { day: "Wednesday", sessionType: "Sprint Mechanics & Gym Push", details: "Morning Swim: 3,000m (Max velocity 25m/50m sprints). Afternoon Gym: Machine Chest Press, Dumbbell Shoulder Press, Bird Dog." },
      { day: "Thursday", sessionType: "Recovery & Joint Prehab", details: "Pool: 2,500m gentle sculling and adapted recovery; band therapy for rotator cuffs." },
      { day: "Friday", sessionType: "Race Pace Specificity & Gym C", details: "Morning Swim: 4,000m (Broken race sets). Afternoon Gym: Cable Rows, Chest Press, Core." },
      { day: "Saturday", sessionType: "Starts, Turns & Race Trials", details: "Morning Swim: 3,000m competition warm-up and timed trials with classification rules." },
      { day: "Sunday", sessionType: "Complete Rest Day", details: "Full rest; recovery and hydration." }
    ]
  }
];

/**
 * Programmatic Engine
 */
const SwimmingEngine = {
  getAllDisciplines() {
    return SWIMMING_MASTER_DATA.map(d => ({
      id: d.id,
      name: d.name,
      subtitle: d.subtitle,
      exerciseCount: d.typesOfExercises.length,
      daysInTimetable: d.weeklyTimetable.length
    }));
  },

  getDiscipline(id) {
    return SWIMMING_MASTER_DATA.find(d => d.id.toLowerCase() === id.toLowerCase()) || null;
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

// GET /api/workouts/swimming
router.get('/', (req, res) => {
    res.json(SWIMMING_MASTER_DATA);
});

// GET /api/workouts/swimming/:id
router.get('/:id', (req, res) => {
    const discipline = SwimmingEngine.getDiscipline(req.params.id);
    if (!discipline) {
        return res.status(404).json({ error: "Swimming discipline not found" });
    }
    res.json(discipline);
});

// GET /api/workouts/swimming/:id/exercises
router.get('/:id/exercises', (req, res) => {
    const exercises = SwimmingEngine.getExercises(req.params.id);
    if (!exercises) {
        return res.status(404).json({ error: "Swimming discipline not found" });
    }
    res.json(exercises);
});

// GET /api/workouts/swimming/:id/timetable
router.get('/:id/timetable', (req, res) => {
    const timetable = SwimmingEngine.getWeeklyTimetable(req.params.id);
    if (!timetable) {
        return res.status(404).json({ error: "Swimming discipline not found" });
    }
    res.json(timetable);
});

// Export Router
module.exports = router;