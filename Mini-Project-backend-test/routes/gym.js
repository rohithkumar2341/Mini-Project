const express = require('express');
const router = express.Router();

const gymData = {
    title: "KINETIQ Master Gym Performance Repository",
    safetyRule: "Universal Safety Rule: Use a load and range of motion you can control with strict form. Stop immediately if you feel sharp pain. Seek coaching for unfamiliar movements.",
    goals: {
        muscleBuilding: {
            title: "Muscle Building (Hypertrophy Focus)",
            levels: {
                beginner: {
                    name: "Beginner Hypertrophy Foundation",
                    schedule: {
                        Monday: { focus: "Chest & Shoulders (Push A)", drills: ["Machine Chest Press [MUS-BEG-001]: Set seat to mid-chest. 3 sets x 8-12 reps.", "Dumbbell Shoulder Press [MUS-BEG-004]: Press overhead, core braced. 2 sets x 8-12 reps."] },
                        Tuesday: { focus: "Back & Arms (Pull A)", drills: ["Lat Pulldown [MUS-BEG-002]: Pull to upper chest. No swinging. 3 sets x 8-12 reps.", "Dumbbell Biceps Curl [MUS-BEG-005]: Elbows pinned, no swinging. 2 sets x 10-15 reps."] },
                        Wednesday: { focus: "Legs (Lower Body A)", drills: ["Leg Press [MUS-BEG-003]: Back against pad, press through whole foot. 3 sets x 10-15 reps."] },
                        Thursday: { focus: "Chest & Shoulders (Push B)", drills: ["Machine Chest Press [MUS-BEG-001]: focus on slow return. 3x12.", "Dumbbell Shoulder Press [MUS-BEG-004]: focus on full lockout. 2x10."] },
                        Friday: { focus: "Back & Arms (Pull B)", drills: ["Lat Pulldown [MUS-BEG-002]: Use wide grip. 3x10.", "Dumbbell Biceps Curl [MUS-BEG-005]: focus on muscle squeeze. 2x12."] },
                        Saturday: { focus: "Legs (Lower Body B)", drills: ["Leg Press [MUS-BEG-003]: narrow foot placement. 3x15."] },
                        Sunday: { focus: "Active Recovery", drills: ["Light Stretching", "20 min walking"] }
                    }
                },
                intermediate: {
                    name: "Intermediate Hypertrophy Phase",
                    schedule: {
                        Monday: { focus: "Chest & Shoulders", drills: ["Barbell Bench Press [MUS-INT-001]: Lower to mid-chest. 3x6-10.", "Incline DB Press [MUS-INT-004]: 30-degree incline. 3x8-12.", "DB Lateral Raise [MUS-INT-005]: Lead with elbows. 3x12-15."] },
                        Tuesday: { focus: "Back & Arms", drills: ["Pull-up [MUS-INT-002]: Controlled dead hang to chin-over-bar. 3x6-10.", "DB Biceps Curl [MUS-BEG-005]: 3x12."] },
                        Wednesday: { focus: "Legs & Core", drills: ["Barbell Back Squat [MUS-INT-003]: Brace trunk, drive through feet. 3x6-10."] },
                        Thursday: { focus: "Chest & Shoulders", drills: ["Barbell Bench Press [MUS-INT-001]: 3x8.", "Incline DB Press [MUS-INT-004]: 3x10.", "DB Lateral Raise [MUS-INT-005]: 3x15."] },
                        Friday: { focus: "Back & Arms", drills: ["Pull-up [MUS-INT-002]: 3xMax.", "DB Biceps Curl [MUS-BEG-005]: 3x10."] },
                        Saturday: { focus: "Legs", drills: ["Barbell Back Squat [MUS-INT-003]: 3x10."] },
                        Sunday: { focus: "Rest", drills: ["Full Body Foam Rolling"] }
                    }
                },
                advanced: {
                    name: "Advanced Elite Hypertrophy",
                    schedule: {
                        Monday: { focus: "Push Focus", drills: ["Weighted Dip [MUS-ADV-001]: Slight forward lean. 3x6-10.", "Cable Triceps Extension [MUS-ADV-005]: Pin elbows. 3x10-15."] },
                        Tuesday: { focus: "Pull Focus", drills: ["Weighted Pull-up [MUS-ADV-002]: Pause at top. 4x5-8.", "Romanian Deadlift [MUS-ADV-003]: Keep bar close to legs. 3x6-10."] },
                        Wednesday: { focus: "Legs (Glutes Focus)", drills: ["Barbell Hip Thrust [MUS-ADV-004]: Full hip extension. 3x8-12.", "Barbell Back Squat [MUS-INT-003]: 3x8."] },
                        Thursday: { focus: "Push Focus", drills: ["Weighted Dip [MUS-ADV-001]: 4x8.", "Cable Triceps Extension [MUS-ADV-005]: 3x12."] },
                        Friday: { focus: "Pull Focus", drills: ["Weighted Pull-up [MUS-ADV-002]: 3x8.", "Romanian Deadlift [MUS-ADV-003]: 3x10."] },
                        Saturday: { focus: "Legs Focus", drills: ["Barbell Hip Thrust [MUS-ADV-004]: 3x10.", "Barbell Back Squat [MUS-INT-003]: 4x6."] },
                        Sunday: { focus: "Rest", drills: ["Deep Tissue Recovery"] }
                    }
                }
            }
        },
        weightGain: {
            title: "Weight Gain (Lean Mass Accretion)",
            levels: {
                beginner: {
                    name: "Beginner Bulk Foundation",
                    schedule: {
                        Monday: { focus: "Chest & Shoulders", drills: ["Machine Chest Press [WGA-BEG-002]: 3x8-12.", "DB Shoulder Press [MUS-BEG-004]: 3x10."] },
                        Tuesday: { focus: "Back & Arms", drills: ["Seated Cable Row [WGA-BEG-003]: Pull to lower ribs. 3x10-12.", "Dumbbell Biceps Curl [MUS-BEG-005]: 2x12."] },
                        Wednesday: { focus: "Legs", drills: ["Goblet Squat [WGA-BEG-001]: Hold weight at chest. 3x8-12.", "Glute Bridge [WGA-BEG-005]: Straight line shoulders-hips-knees. 3x10-15."] },
                        Thursday: { focus: "Chest & Shoulders", drills: ["Machine Chest Press [WGA-BEG-002]: 3x10.", "DB Shoulder Press [MUS-BEG-004]: 3x12."] },
                        Friday: { focus: "Back & Arms", drills: ["Seated Cable Row [WGA-BEG-003]: 3x12.", "Dumbbell Biceps Curl [MUS-BEG-005]: 3x15."] },
                        Saturday: { focus: "Legs", drills: ["Goblet Squat [WGA-BEG-001]: 4x10.", "DB Romanian Deadlift [WGA-BEG-004]: 2x10-12."] },
                        Sunday: { focus: "Rest", drills: ["Nutritional Surplus Focus"] }
                    }
                },
                intermediate: {
                    name: "Intermediate Mass Multiplier",
                    schedule: {
                        Monday: { focus: "Chest & Shoulders", drills: ["Barbell Bench Press [WGA-INT-002]: 3x6-10.", "Dumbbell Shoulder Press [WGA-INT-005]: 3x8-12."] },
                        Tuesday: { focus: "Back & Arms", drills: ["Pull-up [MUS-INT-002]: 3x8.", "Barbell Row [WGA-ADV-004]: 3x6-10."] },
                        Wednesday: { focus: "Legs", drills: ["Barbell Back Squat [WGA-INT-001]: 3x6-10.", "Walking Lunge [WGA-INT-004]: 3x8-12 each leg."] },
                        Thursday: { focus: "Chest & Shoulders", drills: ["Barbell Bench Press [WGA-INT-002]: 3x10.", "Dumbbell Shoulder Press [WGA-INT-005]: 3x10."] },
                        Friday: { focus: "Back & Arms", drills: ["Pull-up [MUS-INT-002]: 3xMax.", "Barbell Row [WGA-ADV-004]: 3x8."] },
                        Saturday: { focus: "Legs", drills: ["Barbell Back Squat [WGA-INT-001]: 4x8.", "Walking Lunge [WGA-INT-004]: 3x12."] },
                        Sunday: { focus: "Rest", drills: ["Active Mobility"] }
                    }
                },
                advanced: {
                    name: "Advanced Power-Bulk Split",
                    schedule: {
                        Monday: { focus: "Push Focus", drills: ["Incline Barbell Bench [WGA-ADV-003]: 4x6-10.", "Dumbbell Shoulder Press [WGA-INT-005]: 4x8."] },
                        Tuesday: { focus: "Pull Focus", drills: ["Conventional Deadlift [WGA-ADV-001]: Bar over mid-foot. 3x3-6.", "Barbell Row [WGA-ADV-004]: 3x10."] },
                        Wednesday: { focus: "Legs Focus", drills: ["Front Squat [WGA-ADV-002]: Elbows high. 3x5-8.", "Bulgarian Split Squat [WGA-ADV-005]: 3x8-10."] },
                        Thursday: { focus: "Push Focus", drills: ["Incline Barbell Bench [WGA-ADV-003]: 3x10.", "Dumbbell Shoulder Press [WGA-INT-005]: 3x10."] },
                        Friday: { focus: "Pull Focus", drills: ["Conventional Deadlift [WGA-ADV-001]: 3x5.", "Barbell Row [WGA-ADV-004]: 4x8."] },
                        Saturday: { focus: "Legs Focus", drills: ["Front Squat [WGA-ADV-002]: 4x6.", "Bulgarian Split Squat [WGA-ADV-005]: 3x10."] },
                        Sunday: { focus: "Rest", drills: ["Hydrotherapy/Massage"] }
                    }
                }
            }
        },
        weightLoss: {
            title: "Weight Loss (Fat Oxidation & Muscle Preservation)",
            levels: {
                beginner: {
                    name: "Beginner Fat Burn",
                    schedule: {
                        Monday: { focus: "Chest & Shoulders + Cardio", drills: ["Wall Push-up [WLS-BEG-004]: 2x8-12.", "Treadmill Brisk Walk [WLS-BEG-001]: 15-25 mins."] },
                        Tuesday: { focus: "Back & Arms + Cardio", drills: ["Seated Cable Row [WGA-BEG-003]: 3x12.", "Stationary Bike [WLS-BEG-002]: 10-20 mins."] },
                        Wednesday: { focus: "Legs & Core", drills: ["Bodyweight Squat [WLS-BEG-003]: 2x8-12.", "Forearm Plank [WLS-BEG-005]: Hold 15-30s. 2 sets."] },
                        Thursday: { focus: "Chest & Shoulders + Cardio", drills: ["Wall Push-up [WLS-BEG-004]: 3x10.", "Treadmill Brisk Walk [WLS-BEG-001]: 20 mins."] },
                        Friday: { focus: "Back & Arms + Cardio", drills: ["Seated Cable Row [WGA-BEG-003]: 3x15.", "Stationary Bike [WLS-BEG-002]: 20 mins."] },
                        Saturday: { focus: "Full Body Burn", drills: ["Bodyweight Squat [WLS-BEG-003]: 3x20.", "Forearm Plank [WLS-BEG-005]: 3x30s."] },
                        Sunday: { focus: "Rest", drills: ["30 min Outdoor Walk"] }
                    }
                },
                intermediate: {
                    name: "Intermediate Metabolic Melt",
                    schedule: {
                        Monday: { focus: "Push + Jogging", drills: ["Push-up [GEN-INT-002]: 3x6-12.", "Treadmill Jog [WLS-INT-001]: 15-25 mins."] },
                        Tuesday: { focus: "Pull + Rowing", drills: ["Dumbbell Row [GEN-INT-003]: 3x10-12.", "Rowing Machine [WLS-INT-002]: 10-15 mins."] },
                        Wednesday: { focus: "Legs + Jump Rope", drills: ["Dumbbell Squat [WLS-INT-004]: 3x10-12.", "Jump Rope [WLS-INT-003]: 3x30-60s."] },
                        Thursday: { focus: "Push + Jogging", drills: ["Push-up [GEN-INT-002]: 3x12.", "Treadmill Jog [WLS-INT-001]: 20 mins."] },
                        Friday: { focus: "Pull + Rowing", drills: ["Dumbbell Row [GEN-INT-003]: 3x12.", "Rowing Machine [WLS-INT-002]: 15 mins."] },
                        Saturday: { focus: "Circuit", drills: ["Mountain Climber [WLS-INT-005]: 3x20-30s.", "Jump Rope [WLS-INT-003]: 5x1 min."] },
                        Sunday: { focus: "Rest", drills: ["Yoga Flow"] }
                    }
                },
                advanced: {
                    name: "Advanced Elite Shred",
                    schedule: {
                        Monday: { focus: "Push + HIIT", drills: ["Burpee [WLS-ADV-005]: 3x6-12.", "Stationary Bike Intervals [WLS-ADV-002]: 8-10 rounds."] },
                        Tuesday: { focus: "Pull + Battle Ropes", drills: ["Weighted Pull-up [MUS-ADV-002]: 4x8.", "Battle Rope Waves [WLS-ADV-003]: 4x20-30s."] },
                        Wednesday: { focus: "Leg Power", drills: ["Kettlebell Swing [WLS-ADV-004]: 3x10-15.", "Running Intervals [WLS-ADV-001]: 10 rounds."] },
                        Thursday: { focus: "Push Focus", drills: ["Burpee [WLS-ADV-005]: 4x12.", "Bike Intervals [WLS-ADV-002]: 10 rounds."] },
                        Friday: { focus: "Pull Focus", drills: ["Weighted Pull-up [MUS-ADV-002]: 3x8.", "Battle Rope Waves [WLS-ADV-003]: 5x30s."] },
                        Saturday: { focus: "Full Body Burn", drills: ["Kettlebell Swing [WLS-ADV-004]: 5x20.", "Burpee [WLS-ADV-005]: 5x15."] },
                        Sunday: { focus: "Rest", drills: ["Active Recovery Swim"] }
                    }
                }
            }
        },
        generalFitness: {
            title: "General Fitness (Vitality & Health)",
            levels: {
                beginner: {
                    name: "Beginner Vitality",
                    schedule: {
                        Monday: { focus: "Push & Walk", drills: ["Incline Push-up [GEN-BEG-003]: 2x8-12.", "Outdoor Walk [GEN-BEG-001]: 15-30 mins."] },
                        Tuesday: { focus: "Pull & Stability", drills: ["Bird Dog [GEN-BEG-004]: 2x8 per side.", "Brisk Walk [GEN-BEG-001]: 20 mins."] },
                        Wednesday: { focus: "Legs & Calf", drills: ["Chair Squat [GEN-BEG-002]: 2x8-12.", "Standing Calf Raise [GEN-BEG-005]: 2x12-15."] },
                        Thursday: { focus: "Push & Walk", drills: ["Incline Push-up [GEN-BEG-003]: 3x10.", "Brisk Walk [GEN-BEG-001]: 25 mins."] },
                        Friday: { focus: "Pull & Stability", drills: ["Bird Dog [GEN-BEG-004]: 3x10.", "Brisk Walk [GEN-BEG-001]: 20 mins."] },
                        Saturday: { focus: "Legs", drills: ["Chair Squat [GEN-BEG-002]: 3x15.", "Calf Raise [GEN-BEG-005]: 3x15."] },
                        Sunday: { focus: "Rest", drills: ["Deep Breathing Exercise"] }
                    }
                },
                intermediate: {
                    name: "Intermediate Longevity",
                    schedule: {
                        Monday: { focus: "Push & Core", drills: ["Push-up [GEN-INT-002]: 3x6-12.", "Front Plank [GEN-INT-005]: 3x20-40s."] },
                        Tuesday: { focus: "Pull & Jog", drills: ["Dumbbell Row [GEN-INT-003]: 3x10-12.", "Easy Jog [GEN-INT-001]: 15-20 mins."] },
                        Wednesday: { focus: "Legs & Glutes", drills: ["Reverse Lunge [GEN-INT-004]: 3x8-10 each leg."] },
                        Thursday: { focus: "Push & Core", drills: ["Push-up [GEN-INT-002]: 3x12.", "Front Plank [GEN-INT-005]: 3x45s."] },
                        Friday: { focus: "Pull & Jog", drills: ["Dumbbell Row [GEN-INT-003]: 3x12.", "Easy Jog [GEN-INT-001]: 20 mins."] },
                        Saturday: { focus: "Legs", drills: ["Reverse Lunge [GEN-INT-004]: 3x12."] },
                        Sunday: { focus: "Rest", drills: ["Full Body Stretching"] }
                    }
                },
                advanced: {
                    name: "Advanced Athletic Health",
                    schedule: {
                        Monday: { focus: "Push & Conditioning", drills: ["Burpee [GEN-ADV-005]: 3x8-12.", "Push Press [STR-ADV-005]: 3x3-5."] },
                        Tuesday: { focus: "Pull & Mobility", drills: ["Strict Pull-up [GEN-ADV-001]: 3x5-10.", "Turkish Get-up [GEN-ADV-004]: 2x2-4 per side."] },
                        Wednesday: { focus: "Leg Power", drills: ["Pistol Squat to Box [GEN-ADV-003]: 3x4-6 per leg.", "Kettlebell Swing [GEN-ADV-002]: 3x12-15."] },
                        Thursday: { focus: "Push", drills: ["Burpee [GEN-ADV-005]: 4x12.", "Push Press [STR-ADV-005]: 3x5."] },
                        Friday: { focus: "Pull", drills: ["Strict Pull-up [GEN-ADV-001]: 3xMax.", "Turkish Get-up [GEN-ADV-004]: 3x4."] },
                        Saturday: { focus: "Legs", drills: ["Pistol Squat [GEN-ADV-003]: 4x6.", "KB Swing [GEN-ADV-002]: 4x20."] },
                        Sunday: { focus: "Rest", drills: ["Active Recovery Activity"] }
                    }
                }
            }
        },
        strengthTraining: {
            title: "Strength Training (Force & Neuromuscular Power)",
            levels: {
                beginner: {
                    name: "Beginner Strength",
                    schedule: {
                        Monday: { focus: "Push (Strength)", drills: ["Dumbbell Bench Press [STR-BEG-002]: 3x6-10.", "Lat Pulldown [STR-BEG-003]: 3x8-10."] },
                        Tuesday: { focus: "Pull (Grip/Core)", drills: ["Farmer Carry [STR-BEG-005]: 3x20-30 meters.", "DB Romanian Deadlift [STR-BEG-004]: 3x8-10."] },
                        Wednesday: { focus: "Leg Power", drills: ["Goblet Squat [STR-BEG-001]: Prioritize technique. 3x6-10."] },
                        Thursday: { focus: "Push Focus", drills: ["Dumbbell Bench Press [STR-BEG-002]: 3x10.", "Lat Pulldown [STR-BEG-003]: 3x10."] },
                        Friday: { focus: "Pull Focus", drills: ["Farmer Carry [STR-BEG-005]: 4x40m.", "DB Romanian Deadlift [STR-BEG-004]: 4x10."] },
                        Saturday: { focus: "Legs", drills: ["Goblet Squat [STR-BEG-001]: 4x10."] },
                        Sunday: { focus: "Rest", drills: ["Nervous System Recovery"] }
                    }
                },
                intermediate: {
                    name: "Intermediate Power Phase",
                    schedule: {
                        Monday: { focus: "Push (Power)", drills: ["Barbell Bench Press [STR-INT-002]: Use spotter. 4x4-6.", "Overhead Press [STR-INT-004]: Tight core. 3x5-8."] },
                        Tuesday: { focus: "Pull (Strength)", drills: ["Conventional Deadlift [STR-INT-003]: Keep bar close to shins. 3x3-5.", "Barbell Row [STR-INT-005]: 3x6-8."] },
                        Wednesday: { focus: "Legs (Power)", drills: ["Barbell Back Squat [STR-INT-001]: controlled depth. 4x4-6."] },
                        Thursday: { focus: "Push Focus", drills: ["Barbell Bench Press [STR-INT-002]: 3x5.", "Overhead Press [STR-INT-004]: 4x6."] },
                        Friday: { focus: "Pull Focus", drills: ["Conventional Deadlift [STR-INT-003]: 2x5.", "Barbell Row [STR-INT-005]: 4x8."] },
                        Saturday: { focus: "Legs Focus", drills: ["Barbell Back Squat [STR-INT-001]: 5x5."] },
                        Sunday: { focus: "Rest", drills: ["Joint Mobility Work"] }
                    }
                },
                advanced: {
                    name: "Advanced Maximum Force",
                    schedule: {
                        Monday: { focus: "Push (Elite)", drills: ["Heavy Bench Press [STR-ADV-002]: Spotter mandatory. 4x3-5.", "Push Press [STR-ADV-005]: 3x3-5."] },
                        Tuesday: { focus: "Pull (Elite)", drills: ["Heavy Deadlift [STR-ADV-003]: Pull slack out of bar. 3x2-5.", "Weighted Pull-up [MUS-ADV-002]: 4x5."] },
                        Wednesday: { focus: "Legs (Elite)", drills: ["Heavy Back Squat [STR-ADV-001]: Brace aggressively. 4x3-5.", "Paused Front Squat [STR-ADV-004]: 3x3-5."] },
                        Thursday: { focus: "Push Focus", drills: ["Heavy Bench Press [STR-ADV-002]: 3x3.", "Push Press [STR-ADV-005]: 4x5."] },
                        Friday: { focus: "Pull Focus", drills: ["Heavy Deadlift [STR-ADV-003]: 2x2.", "Weighted Pull-up [MUS-ADV-002]: 3x8."] },
                        Saturday: { focus: "Legs Focus", drills: ["Heavy Back Squat [STR-ADV-001]: 3x5.", "Paused Front Squat [STR-ADV-004]: 4x5."] },
                        Sunday: { focus: "Rest", drills: ["CNS Rest and Massage"] }
                    }
                }
            }
        }
    }
};

router.get('/', (req, res) => {
    res.json(gymData);
});

module.exports = router;