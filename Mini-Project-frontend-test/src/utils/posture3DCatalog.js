// True 3D Biomechanical Pose Definitions (Euler radians 'YXZ' + grounding + muscle target tags + pure-JS FK)
// Coordinate system: +Y = UP, +Z = FORWARD (athlete's front), +X = ATHLETE'S LEFT, -X = ATHLETE'S RIGHT.
// Bone Euler order 'YXZ' => M = Ry(y) * Rx(x) * Rz(z):
// - Hanging limbs (0, -L, 0):
//   * Rz(+): abducts LEFT limb outward (+X); Rz(-): abducts RIGHT limb outward (-X).
//   * Rx(-): swings forward (+Z); Rx(+): swings backward (-Z).
//   * Elbows: Rx(-) flexes forearm forward/up. Knees: Rx(+) bends shin backward.
// - Spine (0, +L, 0):
//   * Rx(+): leans forward (+Z); Rx(-): arches backward (-Z).
//   * Rz(-): tilts side-left (+X); Rz(+): tilts side-right (-X).

const BASE_POSE = {
  bodyPitch: 0,
  bodyRoll: 0,
  bodyYaw: 0,
  hipY: 0.92,
  autoGround: true,
  groundOffset: 0,
  torsoPitch: 0.02,
  torsoRoll: 0,
  torsoYaw: 0,
  headPitch: 0,
  headYaw: 0,
  lShoulder: [-0.06, 0, 0.16],
  rShoulder: [-0.06, 0, -0.16],
  lElbow: -0.18,
  rElbow: -0.18,
  lHip: [-0.04, 0, 0.07],
  rHip: [-0.04, 0, -0.07],
  lKnee: 0.08,
  rKnee: 0.08,
  lAnkle: -0.04,
  rAnkle: -0.04,
};

function pose(overrides = {}) {
  return {
    ...BASE_POSE,
    ...overrides,
    lShoulder: overrides.lShoulder || BASE_POSE.lShoulder,
    rShoulder: overrides.rShoulder || BASE_POSE.rShoulder,
    lHip: overrides.lHip || BASE_POSE.lHip,
    rHip: overrides.rHip || BASE_POSE.rHip,
  };
}

export const POSES_3D = {
  standing: pose(),

  mountainPose: pose({
    torsoPitch: 0,
    lShoulder: [0.02, 0, 0.24],
    rShoulder: [0.02, 0, -0.24],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [0, 0, 0.03],
    rHip: [0, 0, -0.03],
    lKnee: 0.02,
    rKnee: 0.02,
  }),

  // ── Squats, Lunges & Lower Body ──
  squatBottom: pose({
    torsoPitch: 0.44,
    lShoulder: [-1.32, 0, 0.16],
    rShoulder: [-1.32, 0, -0.16],
    lElbow: -0.22,
    rElbow: -0.22,
    lHip: [-1.52, 0, 0.24],
    rHip: [-1.52, 0, -0.24],
    lKnee: 1.84,
    rKnee: 1.84,
    lAnkle: -0.34,
    rAnkle: -0.34,
  }),

  barbellSquatStart: pose({
    torsoPitch: 0.05,
    lShoulder: [-0.85, 0.25, 1.05],
    rShoulder: [-0.85, -0.25, -1.05],
    lElbow: -1.98,
    rElbow: -1.98,
  }),
  barbellSquatBottom: pose({
    torsoPitch: 0.46,
    lShoulder: [-0.85, 0.25, 1.05],
    rShoulder: [-0.85, -0.25, -1.05],
    lElbow: -1.98,
    rElbow: -1.98,
    lHip: [-1.52, 0, 0.24],
    rHip: [-1.52, 0, -0.24],
    lKnee: 1.86,
    rKnee: 1.86,
    lAnkle: -0.36,
    rAnkle: -0.36,
  }),

  gobletSquat: pose({
    torsoPitch: 0.34,
    lShoulder: [-0.95, -0.35, 0.25],
    rShoulder: [-0.95, 0.35, -0.25],
    lElbow: -1.52,
    rElbow: -1.52,
    lHip: [-1.55, 0, 0.26],
    rHip: [-1.55, 0, -0.26],
    lKnee: 1.88,
    rKnee: 1.88,
    lAnkle: -0.35,
    rAnkle: -0.35,
  }),

  frontSquat: pose({
    torsoPitch: 0.24,
    lShoulder: [-1.52, 0, 0.14],
    rShoulder: [-1.52, 0, -0.14],
    lElbow: -2.05,
    rElbow: -2.05,
    lHip: [-1.55, 0, 0.24],
    rHip: [-1.55, 0, -0.24],
    lKnee: 1.88,
    rKnee: 1.88,
    lAnkle: -0.35,
    rAnkle: -0.35,
  }),

  legPressStart: pose({
    autoGround: false,
    hipY: 0.56,
    bodyPitch: -0.82,
    torsoPitch: 0,
    lShoulder: [0.25, 0, 0.34],
    rShoulder: [0.25, 0, -0.34],
    lElbow: -0.85,
    rElbow: -0.85,
    lHip: [-0.55, 0, 0.12],
    rHip: [-0.55, 0, -0.12],
    lKnee: 0.16,
    rKnee: 0.16,
  }),
  legPressBottom: pose({
    autoGround: false,
    hipY: 0.56,
    bodyPitch: -0.82,
    torsoPitch: 0,
    lShoulder: [0.25, 0, 0.34],
    rShoulder: [0.25, 0, -0.34],
    lElbow: -0.85,
    rElbow: -0.85,
    lHip: [-1.62, 0, 0.18],
    rHip: [-1.62, 0, -0.18],
    lKnee: 1.72,
    rKnee: 1.72,
  }),

  pistolSquat: pose({
    torsoPitch: 0.42,
    lShoulder: [-1.35, 0, 0.16],
    rShoulder: [-1.35, 0, -0.16],
    lElbow: -0.12,
    rElbow: -0.12,
    lHip: [-1.58, 0, 0.08],
    lKnee: 1.82,
    lAnkle: -0.28,
    rHip: [-1.48, 0, -0.06],
    rKnee: 0.08,
    rAnkle: -0.1,
  }),

  bulgarianSplitSquat: pose({
    torsoPitch: 0.18,
    lShoulder: [-0.08, 0, 0.18],
    rShoulder: [-0.08, 0, -0.18],
    lElbow: -0.25,
    rElbow: -0.25,
    lHip: [-1.32, 0, 0.08],
    lKnee: 1.42,
    lAnkle: -0.1,
    rHip: [0.58, 0, -0.08],
    rKnee: 1.12,
    rAnkle: 0.38,
  }),

  wallSit: pose({
    torsoPitch: 0,
    lShoulder: [-0.25, 0, 0.2],
    rShoulder: [-0.25, 0, -0.2],
    lHip: [-1.54, 0, 0.12],
    rHip: [-1.54, 0, -0.12],
    lKnee: 1.56,
    rKnee: 1.56,
    lAnkle: -0.02,
    rAnkle: -0.02,
  }),

  calfRaise: pose({
    lShoulder: [-0.06, 0, 0.16],
    rShoulder: [-0.06, 0, -0.16],
    lAnkle: 0.45,
    rAnkle: 0.45,
  }),

  lunge: pose({
    torsoPitch: 0.1,
    lShoulder: [-0.42, 0, 0.18],
    rShoulder: [0.28, 0, -0.18],
    lElbow: -0.95,
    rElbow: -0.95,
    lHip: [-1.32, 0, 0.07],
    lKnee: 1.42,
    lAnkle: -0.1,
    rHip: [0.52, 0, -0.07],
    rKnee: 1.24,
    rAnkle: 0.35,
  }),

  lateralLunge: pose({
    torsoPitch: 0.38,
    lShoulder: [-1.05, 0, 0.18],
    rShoulder: [-1.05, 0, -0.18],
    lElbow: -0.95,
    rElbow: -0.95,
    lHip: [-1.1, 0, 0.72],
    lKnee: 1.38,
    lAnkle: -0.25,
    rHip: [-0.14, 0, -0.62],
    rKnee: 0.06,
    rAnkle: 0.1,
  }),

  // ── Hinge, Deadlift, Glutes ──
  hinge: pose({
    torsoPitch: 1.04,
    headPitch: -0.45,
    lShoulder: [-0.96, 0, 0.12],
    rShoulder: [-0.96, 0, -0.12],
    lElbow: -0.1,
    rElbow: -0.1,
    lHip: [-0.88, 0, 0.09],
    rHip: [-0.88, 0, -0.09],
    lKnee: 0.36,
    rKnee: 0.36,
  }),

  deadlift: pose({
    torsoPitch: 1.12,
    headPitch: -0.48,
    lShoulder: [-1.08, 0, 0.1],
    rShoulder: [-1.08, 0, -0.1],
    lElbow: -0.06,
    rElbow: -0.06,
    lHip: [-1.1, 0, 0.12],
    rHip: [-1.1, 0, -0.12],
    lKnee: 0.72,
    rKnee: 0.72,
    lAnkle: -0.14,
    rAnkle: -0.14,
  }),

  // Supine formula: world thigh dir = bodyPitch + torsoPitch? No: hip is child of pelvis -> net = bodyPitch + hipX!
  // For feet flat on floor: shin net angle = 0 => kneeX = -(bodyPitch + hipX).
  hipThrustLow: pose({
    autoGround: false,
    hipY: 0.24,
    bodyPitch: -1.08,
    torsoPitch: 0.04,
    headPitch: 0.28,
    lShoulder: [0.22, 0, 0.5],
    rShoulder: [0.22, 0, -0.5],
    lElbow: -0.25,
    rElbow: -0.25,
    lHip: [-1.16, 0, 0.16], // knees stay raised high (~0.45)!
    rHip: [-1.16, 0, -0.16],
    lKnee: 2.24, // feet stay planted at y=0.06 on floor!
    rKnee: 2.24,
  }),
  hipThrust: pose({
    autoGround: false,
    hipY: 0.45,
    bodyPitch: -1.57, // horizontal tabletop from shoulders on bench (0.45) to hips (0.45) to knees (0.45)!
    torsoPitch: 0.04,
    headPitch: 0.28,
    lShoulder: [0.35, 0, 0.55],
    rShoulder: [0.35, 0, -0.55],
    lElbow: -0.25,
    rElbow: -0.25,
    lHip: [0, 0, 0.16], // net thigh = -1.57 (horizontal forward!)
    rHip: [0, 0, -0.16],
    lKnee: 1.57, // net shin = 0 (vertical down straight to floor!)
    rKnee: 1.57,
  }),

  bridgeLow: pose({
    autoGround: false,
    hipY: 0.11,
    bodyPitch: -1.57,
    headPitch: 0.1,
    lShoulder: [0.05, 0, 0.28],
    rShoulder: [0.05, 0, -0.28],
    lElbow: -0.05,
    rElbow: -0.05,
    lHip: [-0.88, 0, 0.14], // knees raised cleanly above mat
    rHip: [-0.88, 0, -0.14],
    lKnee: 2.15, // feet planted right at y=0.00!
    rKnee: 2.15,
  }),
  bridge: pose({
    autoGround: false,
    hipY: 0.42,
    bodyPitch: -2.14,
    torsoPitch: 0.06,
    headPitch: 0.52,
    lShoulder: [0.58, 0, 0.24],
    rShoulder: [0.58, 0, -0.24],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [0.57, 0, 0.14], // net thigh = -1.57
    rHip: [0.57, 0, -0.14],
    lKnee: 1.57, // vertical shins straight down to feet at y=0.00!
    rKnee: 1.57,
  }),

  // ── Pressing, Push-ups & Chest ──
  pushup: pose({
    bodyPitch: 1.24,
    torsoPitch: 0,
    headPitch: -0.45,
    lShoulder: [-1.24, 0, 0.22], // vertical down to floor
    rShoulder: [-1.24, 0, -0.22],
    lElbow: -0.06,
    rElbow: -0.06,
    lAnkle: 0.42,
    rAnkle: 0.42,
  }),
  pushupLow: pose({
    bodyPitch: 1.48,
    torsoPitch: 0,
    headPitch: -0.5,
    lShoulder: [-0.62, 0.18, 0.72],
    rShoulder: [-0.62, -0.18, -0.72],
    lElbow: -1.55,
    rElbow: -1.55,
    lAnkle: 0.42,
    rAnkle: 0.42,
  }),

  pikePushup: pose({
    bodyPitch: 2.32, // inverted V!
    headPitch: -0.2,
    lShoulder: [-2.32, 0, 0.22], // hands straight down to floor
    rShoulder: [-2.32, 0, -0.22],
    lElbow: -0.12,
    rElbow: -0.12,
    lHip: [-1.52, 0, 0.12],
    rHip: [-1.52, 0, -0.12],
    lKnee: 0.1,
    rKnee: 0.1,
  }),
  pikePushupLow: pose({
    bodyPitch: 2.26,
    headPitch: -0.2,
    lShoulder: [-1.55, 0.2, 0.65],
    rShoulder: [-1.55, -0.2, -0.65],
    lElbow: -1.55,
    rElbow: -1.55,
    lHip: [-1.52, 0, 0.12],
    rHip: [-1.52, 0, -0.12],
    lKnee: 0.12,
    rKnee: 0.12,
  }),

  inclinePushup: pose({
    bodyPitch: 0.9,
    headPitch: -0.35,
    lShoulder: [-1.05, 0, 0.22],
    rShoulder: [-1.05, 0, -0.22],
    lElbow: -0.1,
    rElbow: -0.1,
    lAnkle: 0.35,
    rAnkle: 0.35,
  }),
  inclinePushupLow: pose({
    bodyPitch: 1.06,
    headPitch: -0.4,
    lShoulder: [-0.62, 0.15, 0.72],
    rShoulder: [-0.62, -0.15, -0.72],
    lElbow: -1.48,
    rElbow: -1.48,
    lAnkle: 0.35,
    rAnkle: 0.35,
  }),

  wallPushup: pose({
    bodyPitch: 0.25,
    lShoulder: [-1.32, 0, 0.18],
    rShoulder: [-1.32, 0, -0.18],
    lElbow: -0.08,
    rElbow: -0.08,
  }),
  wallPushupLow: pose({
    bodyPitch: 0.42,
    lShoulder: [-0.85, 0.12, 0.68],
    rShoulder: [-0.85, -0.12, -0.68],
    lElbow: -1.5,
    rElbow: -1.5,
  }),

  // Bench press: 45-60 deg elbow tuck, barbell over mid-chest
  benchPress: pose({
    autoGround: false,
    hipY: 0.52,
    bodyPitch: -1.57,
    torsoPitch: 0,
    lShoulder: [-1.57, 0, 0.16],
    rShoulder: [-1.57, 0, -0.16],
    lElbow: -0.04,
    rElbow: -0.04,
    lHip: [0.22, 0, 0.16],
    rHip: [0.22, 0, -0.16],
    lKnee: 1.35,
    rKnee: 1.35,
  }),
  benchPressLow: pose({
    autoGround: false,
    hipY: 0.52,
    bodyPitch: -1.57,
    torsoPitch: 0,
    lShoulder: [-0.42, 0.25, 0.68], // ~55 deg tucked elbows!
    rShoulder: [-0.42, -0.25, -0.68],
    lElbow: -1.52,
    rElbow: -1.52,
    lHip: [0.22, 0, 0.16],
    rHip: [0.22, 0, -0.16],
    lKnee: 1.35,
    rKnee: 1.35,
  }),

  floorPress: pose({
    autoGround: false,
    hipY: 0.11,
    bodyPitch: -1.57,
    lShoulder: [-1.57, 0, 0.2],
    rShoulder: [-1.57, 0, -0.2],
    lElbow: -0.06,
    rElbow: -0.06,
    lHip: [-0.88, 0, 0.16],
    rHip: [-0.88, 0, -0.16],
    lKnee: 2.15,
    rKnee: 2.15,
  }),
  floorPressLow: pose({
    autoGround: false,
    hipY: 0.11,
    bodyPitch: -1.57,
    lShoulder: [-0.12, 0, 0.85],
    rShoulder: [-0.12, 0, -0.85],
    lElbow: -1.55,
    rElbow: -1.55,
    lHip: [-0.88, 0, 0.16],
    rHip: [-0.88, 0, -0.16],
    lKnee: 2.15,
    rKnee: 2.15,
  }),

  dip: pose({
    autoGround: false,
    hipY: 1.18,
    torsoPitch: 0.16,
    lShoulder: [0.14, 0, 0.28],
    rShoulder: [0.14, 0, -0.28],
    lElbow: -0.14,
    rElbow: -0.14,
    lHip: [-0.24, 0, 0.08],
    rHip: [-0.24, 0, -0.08],
    lKnee: 1.12,
    rKnee: 1.12,
  }),
  dipLow: pose({
    autoGround: false,
    hipY: 0.9,
    torsoPitch: 0.26,
    lShoulder: [0.76, 0, 0.3],
    rShoulder: [0.76, 0, -0.3],
    lElbow: -1.52,
    rElbow: -1.52,
    lHip: [-0.24, 0, 0.08],
    rHip: [-0.24, 0, -0.08],
    lKnee: 1.12,
    rKnee: 1.12,
  }),

  // ── Arms, Shoulders, Back ──
  shoulderPressStart: pose({
    lShoulder: [-0.35, 0, 1.42],
    rShoulder: [-0.35, 0, -1.42],
    lElbow: -1.58,
    rElbow: -1.58,
  }),
  shoulderPress: pose({
    lShoulder: [-2.88, 0, 0.14],
    rShoulder: [-2.88, 0, -0.14],
    lElbow: -0.08,
    rElbow: -0.08,
  }),

  turkishGetup: pose({
    torsoPitch: -0.05,
    torsoRoll: -0.14,
    headPitch: -0.35,
    rShoulder: [-2.98, 0, -0.1],
    rElbow: -0.06,
    lShoulder: [-0.45, 0, 0.95],
    lElbow: -0.25,
    lHip: [-1.38, 0, 0.12],
    lKnee: 1.45,
    rHip: [0.18, 0, -0.12],
    rKnee: 1.48,
  }),

  pallofPress: pose({
    torsoPitch: 0.18,
    torsoYaw: -0.12,
    lShoulder: [-1.45, -0.25, 0.18],
    rShoulder: [-1.45, 0.25, -0.18],
    lElbow: -0.18,
    rElbow: -0.18,
    lHip: [-0.52, 0, 0.18],
    rHip: [-0.52, 0, -0.18],
    lKnee: 0.72,
    rKnee: 0.72,
  }),

  lateralRaise: pose({
    torsoPitch: 0.04,
    lShoulder: [-0.08, 0, 1.5],
    rShoulder: [-0.08, 0, -1.5],
    lElbow: -0.18,
    rElbow: -0.18,
  }),

  bicepCurl: pose({
    lShoulder: [-0.06, 0, 0.16],
    rShoulder: [-0.06, 0, -0.16],
    lElbow: -2.1,
    rElbow: -2.1,
  }),

  tricepsExtStart: pose({
    lShoulder: [-2.92, 0, 0.14],
    rShoulder: [-2.92, 0, -0.14],
    lElbow: -1.85,
    rElbow: -1.85,
  }),
  tricepsExt: pose({
    lShoulder: [-2.92, 0, 0.14],
    rShoulder: [-2.92, 0, -0.14],
    lElbow: -0.1,
    rElbow: -0.1,
  }),

  row: pose({
    torsoPitch: 0.9,
    headPitch: -0.4,
    lShoulder: [0.32, 0, 0.28],
    rShoulder: [0.32, 0, -0.28],
    lElbow: -1.58,
    rElbow: -1.58,
    lHip: [-0.72, 0, 0.1],
    rHip: [-0.72, 0, -0.1],
    lKnee: 0.44,
    rKnee: 0.44,
  }),

  seatedRowStart: pose({
    autoGround: false,
    hipY: 0.44,
    torsoPitch: 0.14,
    lShoulder: [-1.42, 0, 0.16],
    rShoulder: [-1.42, 0, -0.16],
    lElbow: -0.12,
    rElbow: -0.12,
    lHip: [-1.5, 0, 0.12],
    rHip: [-1.5, 0, -0.12],
    lKnee: 0.34,
    rKnee: 0.34,
  }),
  seatedRow: pose({
    autoGround: false,
    hipY: 0.44,
    torsoPitch: -0.04,
    lShoulder: [0.22, 0, 0.22],
    rShoulder: [0.22, 0, -0.22],
    lElbow: -1.78,
    rElbow: -1.78,
    lHip: [-1.5, 0, 0.12],
    rHip: [-1.5, 0, -0.12],
    lKnee: 0.34,
    rKnee: 0.34,
  }),

  pullup: pose({
    autoGround: false,
    hipY: 1.05,
    lShoulder: [-2.96, 0, 0.36],
    rShoulder: [-2.96, 0, -0.36],
    lElbow: -0.12,
    rElbow: -0.12,
    lKnee: 0.42,
    rKnee: 0.42,
  }),
  pullupTop: pose({
    autoGround: false,
    hipY: 1.48,
    torsoPitch: -0.12,
    lShoulder: [-1.1, 0, 0.95],
    rShoulder: [-1.1, 0, -0.95],
    lElbow: -2.06,
    rElbow: -2.06,
    lKnee: 0.52,
    rKnee: 0.52,
  }),

  latPulldownStart: pose({
    autoGround: false,
    hipY: 0.56,
    lShoulder: [-2.88, 0, 0.38],
    rShoulder: [-2.88, 0, -0.38],
    lElbow: -0.14,
    rElbow: -0.14,
    lHip: [-1.52, 0, 0.14],
    rHip: [-1.52, 0, -0.14],
    lKnee: 1.56,
    rKnee: 1.56,
  }),
  latPulldown: pose({
    autoGround: false,
    hipY: 0.56,
    torsoPitch: -0.16,
    lShoulder: [-0.52, 0, 1.12],
    rShoulder: [-0.52, 0, -1.12],
    lElbow: -1.96,
    rElbow: -1.96,
    lHip: [-1.52, 0, 0.14],
    rHip: [-1.52, 0, -0.14],
    lKnee: 1.56,
    rKnee: 1.56,
  }),

  carry: pose({
    torsoPitch: 0.04,
    lShoulder: [0, 0, 0.24],
    rShoulder: [0, 0, -0.24],
    lHip: [-0.35, 0, 0.07],
    rHip: [0.28, 0, -0.07],
    lKnee: 0.42,
    rKnee: 0.22,
  }),

  // ── Core & Conditioning ──
  plank: pose({
    bodyPitch: 1.46,
    headPitch: -0.35,
    lShoulder: [-1.42, 0, 0.12],
    rShoulder: [-1.42, 0, -0.12],
    lElbow: -1.55,
    rElbow: -1.55,
    lAnkle: 0.44,
    rAnkle: 0.44,
  }),

  sidePlank: pose({
    bodyRoll: 1.3,
    lShoulder: [0, 0, 1.55],
    rShoulder: [0, 0, -1.32],
    lElbow: -0.08,
    rElbow: -0.06,
    lHip: [0, 0, 0.04],
    rHip: [0, 0, -0.04],
  }),

  quadruped: pose({
    bodyPitch: 1.57,
    headPitch: -0.45,
    lShoulder: [-1.57, 0, 0.12],
    rShoulder: [-1.57, 0, -0.12],
    lElbow: -0.06,
    rElbow: -0.06,
    lHip: [-1.57, 0, 0.12],
    rHip: [-1.57, 0, -0.12],
    lKnee: 1.57,
    rKnee: 1.57,
  }),

  birdDog: pose({
    bodyPitch: 1.57,
    headPitch: -0.45,
    lShoulder: [-3.08, 0, 0.08], // left arm reaches straight forward
    rShoulder: [-1.57, 0, -0.12], // right arm plants straight down
    lElbow: -0.04,
    rElbow: -0.06,
    lHip: [-1.57, 0, 0.12], // left knee plants straight down
    rHip: [0.04, 0, -0.04], // right leg extends straight back
    lKnee: 1.57,
    rKnee: 0.06,
  }),

  deadBug: pose({
    autoGround: false,
    hipY: 0.11,
    bodyPitch: -1.57,
    lShoulder: [-1.57, 0, 0.12], // arms vertical to ceiling
    rShoulder: [-1.57, 0, -0.12],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [-1.57, 0, 0.12], // thighs vertical to ceiling (tabletop)
    rHip: [-1.57, 0, -0.12],
    lKnee: 1.57, // shins horizontal (+Z)
    rKnee: 1.57,
  }),
  deadBugReach: pose({
    autoGround: false,
    hipY: 0.11,
    bodyPitch: -1.57,
    lShoulder: [-2.85, 0, 0.1], // left arm extends overhead (-Z)
    rShoulder: [-1.57, 0, -0.12],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [-1.57, 0, 0.12],
    rHip: [-0.22, 0, -0.08], // right leg extends low (+Z)
    lKnee: 1.57,
    rKnee: 0.08,
  }),

  hollowHold: pose({
    autoGround: false,
    hipY: 0.1,
    bodyPitch: -1.52,
    torsoPitch: 0.36,
    lShoulder: [-2.85, 0, 0.12],
    rShoulder: [-2.85, 0, -0.12],
    lHip: [-0.32, 0, 0.05],
    rHip: [-0.32, 0, -0.05],
    lKnee: 0.06,
    rKnee: 0.06,
  }),

  crunch: pose({
    autoGround: false,
    hipY: 0.11,
    bodyPitch: -1.57,
    torsoPitch: 0.62,
    lShoulder: [-2.2, 0, 0.38],
    rShoulder: [-2.2, 0, -0.38],
    lElbow: -2.0,
    rElbow: -2.0,
    lHip: [-0.88, 0, 0.14],
    rHip: [-0.88, 0, -0.14],
    lKnee: 2.15,
    rKnee: 2.15,
  }),

  mountainClimber: pose({
    bodyPitch: 1.24,
    headPitch: -0.35,
    lShoulder: [-1.24, 0, 0.18],
    rShoulder: [-1.24, 0, -0.18],
    lHip: [-1.42, 0, 0.08],
    lKnee: 1.65,
    rHip: [-0.04, 0, -0.08],
    rKnee: 0.08,
  }),

  burpeeJump: pose({
    autoGround: false,
    hipY: 1.22,
    lShoulder: [-2.95, 0, 0.22],
    rShoulder: [-2.95, 0, -0.22],
    lElbow: -0.1,
    rElbow: -0.1,
    lHip: [-0.14, 0, 0.12],
    rHip: [-0.14, 0, -0.12],
    lKnee: 0.26,
    rKnee: 0.26,
  }),

  jumpRopeLow: pose({
    torsoPitch: 0.08,
    lShoulder: [-0.12, 0, 0.36],
    rShoulder: [-0.12, 0, -0.36],
    lElbow: -1.15,
    rElbow: -1.15,
    lHip: [-0.16, 0, 0.08],
    rHip: [-0.16, 0, -0.08],
    lKnee: 0.28,
    rKnee: 0.28,
    lAnkle: 0.15,
    rAnkle: 0.15,
  }),
  jumpRopeHigh: pose({
    autoGround: false,
    hipY: 1.08,
    torsoPitch: 0.06,
    lShoulder: [-0.16, 0, 0.4],
    rShoulder: [-0.16, 0, -0.4],
    lElbow: -1.08,
    rElbow: -1.08,
    lHip: [-0.08, 0, 0.08],
    rHip: [-0.08, 0, -0.08],
    lKnee: 0.14,
    rKnee: 0.14,
    lAnkle: 0.38,
    rAnkle: 0.38,
  }),

  kettlebellSwing: pose({
    torsoPitch: 0.06,
    lShoulder: [-1.52, -0.22, 0.08],
    rShoulder: [-1.52, 0.22, -0.08],
    lElbow: -0.1,
    rElbow: -0.1,
    lHip: [-0.06, 0, 0.16],
    rHip: [-0.06, 0, -0.16],
  }),

  battleRope: pose({
    torsoPitch: 0.38,
    lShoulder: [-1.18, 0, 0.18],
    rShoulder: [-0.62, 0, -0.18],
    lElbow: -0.62,
    rElbow: -0.95,
    lHip: [-0.72, 0, 0.18],
    rHip: [-0.72, 0, -0.18],
    lKnee: 0.92,
    rKnee: 0.92,
  }),

  cycling: pose({
    autoGround: false,
    hipY: 0.86,
    torsoPitch: 0.78,
    headPitch: -0.5,
    lShoulder: [-1.32, 0, 0.16],
    rShoulder: [-1.32, 0, -0.16],
    lElbow: -0.35,
    rElbow: -0.35,
    lHip: [-1.25, 0, 0.09],
    lKnee: 1.52,
    rHip: [-0.42, 0, -0.09],
    rKnee: 0.62,
  }),

  rowing: pose({
    autoGround: false,
    hipY: 0.48,
    torsoPitch: -0.22,
    lShoulder: [-0.32, 0, 0.18],
    rShoulder: [-0.32, 0, -0.18],
    lElbow: -1.48,
    rElbow: -1.48,
    lHip: [-1.38, 0, 0.12],
    rHip: [-1.38, 0, -0.12],
    lKnee: 0.28,
    rKnee: 0.28,
  }),

  jog: pose({
    torsoPitch: 0.16,
    lShoulder: [-0.65, 0, 0.16],
    rShoulder: [0.48, 0, -0.16],
    lElbow: -1.35,
    rElbow: -1.25,
    lHip: [0.42, 0, 0.06],
    lKnee: 0.36,
    rHip: [-0.78, 0, -0.06],
    rKnee: 0.92,
  }),
  jogOpposite: pose({
    torsoPitch: 0.16,
    lShoulder: [0.48, 0, 0.16],
    rShoulder: [-0.65, 0, -0.16],
    lElbow: -1.25,
    rElbow: -1.35,
    lHip: [-0.78, 0, 0.06],
    lKnee: 0.92,
    rHip: [0.42, 0, -0.06],
    rKnee: 0.36,
  }),

  sprint: pose({
    torsoPitch: 0.36,
    lShoulder: [-1.18, 0, 0.15],
    rShoulder: [0.85, 0, -0.15],
    lElbow: -1.45,
    rElbow: -1.35,
    lHip: [0.76, 0, 0.06],
    lKnee: 0.42,
    rHip: [-1.32, 0, -0.06],
    rKnee: 1.48,
  }),
  sprintOpposite: pose({
    torsoPitch: 0.36,
    lShoulder: [0.85, 0, 0.15],
    rShoulder: [-1.18, 0, -0.15],
    lElbow: -1.35,
    rElbow: -1.45,
    lHip: [-1.32, 0, 0.06],
    lKnee: 1.48,
    rHip: [0.76, 0, -0.06],
    rKnee: 0.42,
  }),

  // ── Sports-Specific Skill Actions ──
  cricketBatStance: pose({
    bodyYaw: 0.92,
    torsoPitch: 0.28,
    headYaw: -0.82,
    lShoulder: [-0.76, -0.34, 0.12],
    rShoulder: [-0.64, 0.32, -0.12],
    lElbow: -1.12,
    rElbow: -1.18,
    lHip: [-0.36, 0, 0.22],
    rHip: [-0.36, 0, -0.22],
    lKnee: 0.48,
    rKnee: 0.48,
  }),
  cricketBatDrive: pose({
    bodyYaw: 0.65,
    torsoPitch: 0.38,
    torsoYaw: -0.22,
    headYaw: -0.5,
    lShoulder: [-1.32, -0.26, 0.1],
    rShoulder: [-1.18, 0.22, -0.1],
    lElbow: -0.38,
    rElbow: -0.45,
    lHip: [-1.12, 0, 0.16],
    lKnee: 1.24,
    rHip: [0.46, 0, -0.16],
    rKnee: 0.36,
  }),

  // Fast bowling: braced front knee (~175 deg), trunk lateral tilt away from bowling arm, high release
  cricketBowlLoad: pose({
    torsoPitch: 0.12,
    torsoYaw: 0.65,
    torsoRoll: 0.14,
    lShoulder: [-2.22, 0, 0.24],
    rShoulder: [-0.32, 0, -0.52],
    lElbow: -0.28,
    rElbow: -1.32,
    lHip: [-0.88, 0, 0.08],
    lKnee: 0.95,
    rHip: [0.44, 0, -0.08],
    rKnee: 0.62,
  }),
  cricketBowlRelease: pose({
    torsoPitch: 0.36,
    torsoYaw: -0.35,
    torsoRoll: 0.24,
    lShoulder: [0.42, 0, 0.25],
    rShoulder: [-3.04, 0, -0.1],
    lElbow: -1.25,
    rElbow: -0.04,
    lHip: [-0.52, 0, 0.08], // firm braced front leg!
    lKnee: 0.08,
    rHip: [0.68, 0, -0.08],
    rKnee: 0.85,
  }),

  cricketKeep: pose({
    torsoPitch: 0.58,
    headPitch: -0.36,
    lShoulder: [-0.95, -0.28, 0.24],
    rShoulder: [-0.95, 0.28, -0.24],
    lElbow: -1.12,
    rElbow: -1.12,
    lHip: [-1.58, 0, 0.3],
    rHip: [-1.58, 0, -0.3],
    lKnee: 1.94,
    rKnee: 1.94,
  }),

  badmintonSmash: pose({
    autoGround: false,
    hipY: 1.06,
    bodyYaw: 0.42,
    torsoPitch: -0.16,
    torsoYaw: -0.32,
    rShoulder: [-2.85, 0.14, -0.22],
    rElbow: -0.36,
    lShoulder: [-1.15, 0, 0.44],
    lElbow: -0.62,
    lHip: [-0.62, 0, 0.1],
    lKnee: 0.92,
    rHip: [0.42, 0, -0.1],
    rKnee: 1.12,
  }),

  tennisServeTrophy: pose({
    bodyYaw: 0.62,
    torsoPitch: -0.2,
    torsoYaw: 0.35,
    lShoulder: [-2.78, 0, 0.16],
    rShoulder: [-1.85, 0, -0.92],
    lElbow: -0.12,
    rElbow: -1.58,
    lHip: [-0.36, 0, 0.12],
    rHip: [0.16, 0, -0.12],
    lKnee: 0.54,
    rKnee: 0.44,
  }),
  tennisServeContact: pose({
    autoGround: false,
    hipY: 1.05,
    bodyYaw: 0.24,
    torsoPitch: 0.1,
    torsoYaw: -0.26,
    rShoulder: [-2.98, 0, -0.12],
    rElbow: -0.1,
    lShoulder: [-0.65, 0.35, 0.26],
    lElbow: -1.25,
    lHip: [-0.18, 0, 0.08],
    rHip: [0.18, 0, -0.08],
    lKnee: 0.25,
    rKnee: 0.25,
  }),

  // Shot put: power position (coiled on bent rear knee, shot tucked at neck) -> explosive 40° release
  shotPutPower: pose({
    bodyYaw: 0.85,
    torsoPitch: 0.24,
    torsoYaw: 0.45,
    rShoulder: [-1.08, -0.25, -1.18],
    rElbow: -2.18,
    lShoulder: [-1.25, 0.25, 0.72],
    lElbow: -0.65,
    lHip: [-0.35, 0, 0.24],
    lKnee: 0.25,
    rHip: [-0.95, 0, -0.24],
    rKnee: 1.48,
  }),
  shotPutThrow: pose({
    bodyYaw: 0.32,
    torsoPitch: 0.14,
    torsoYaw: -0.54,
    rShoulder: [-2.22, -0.3, -0.35],
    rElbow: -0.22,
    lShoulder: [-0.85, 0.32, 0.62],
    lElbow: -1.15,
    lHip: [-0.72, 0, 0.16],
    lKnee: 0.55,
    rHip: [0.58, 0, -0.16],
    rKnee: 0.35,
  }),

  swimStroke: pose({
    autoGround: false,
    hipY: 0.56,
    bodyPitch: 1.54,
    torsoYaw: 0.28,
    headYaw: -0.4,
    rShoulder: [-2.96, 0, -0.18],
    rElbow: -0.12,
    lShoulder: [-0.65, 0, 0.25],
    lElbow: -1.15,
    lHip: [0.16, 0, 0.07],
    rHip: [-0.16, 0, -0.07],
    lKnee: 0.18,
    rKnee: 0.18,
  }),
  swimStrokeAlt: pose({
    autoGround: false,
    hipY: 0.56,
    bodyPitch: 1.54,
    torsoYaw: -0.28,
    headYaw: 0.4,
    lShoulder: [-2.96, 0, 0.18],
    lElbow: -0.12,
    rShoulder: [-0.65, 0, -0.25],
    rElbow: -1.15,
    lHip: [-0.16, 0, 0.07],
    rHip: [0.16, 0, -0.07],
    lKnee: 0.18,
    rKnee: 0.18,
  }),

  // ── Yoga Asanas (clean, grounded & anatomically accurate!) ──
  tree: pose({
    lShoulder: [-2.92, 0, 0.2],
    rShoulder: [-2.92, 0, -0.2],
    lElbow: -0.34,
    rElbow: -0.34,
    lHip: [0, 0, 0.02],
    lKnee: 0.02,
    rHip: [-0.65, -0.45, -0.78],
    rKnee: 1.85,
  }),

  warriorOne: pose({
    torsoPitch: -0.06,
    lShoulder: [-2.98, 0, 0.14],
    rShoulder: [-2.98, 0, -0.14],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [-0.95, 0, 0.08],
    lKnee: 0.98,
    rHip: [0.58, 0, -0.08],
    rKnee: 0.08,
  }),

  // Warrior II: front knee stacked 90° over ankle, back leg straight, arms level 180°
  warriorTwo: pose({
    bodyYaw: 1.48,
    headYaw: -1.35,
    lShoulder: [0, 0, 1.56],
    rShoulder: [0, 0, -1.56],
    lElbow: -0.04,
    rElbow: -0.04,
    lHip: [-0.76, 0, 0.62],
    lKnee: 0.86,
    rHip: [0.18, 0, -0.68],
    rKnee: 0.04,
  }),

  triangle: pose({
    bodyYaw: 0.05,
    torsoRoll: -1.22, // lean cleanly sideways over LEFT leg (+X)!
    headYaw: 0.25,
    lShoulder: [0, 0, 0.3], // bottom arm drops straight down toward shin/floor
    rShoulder: [0, 0, -2.95], // top arm reaches straight skyward!
    lElbow: -0.04,
    rElbow: -0.04,
    lHip: [0, 0, 0.56],
    rHip: [0, 0, -0.56],
    lKnee: 0.02,
    rKnee: 0.02,
  }),

  warriorThree: pose({
    bodyPitch: 1.52,
    lShoulder: [-3.06, 0, 0.09],
    rShoulder: [-3.06, 0, -0.09],
    lElbow: -0.04,
    rElbow: -0.04,
    lHip: [-1.52, 0, 0.04], // standing leg straight vertical
    lKnee: 0.04,
    rHip: [0.06, 0, -0.04], // back leg straight horizontal
    rKnee: 0.04,
  }),

  chair: pose({
    torsoPitch: 0.34,
    lShoulder: [-2.72, 0, 0.14],
    rShoulder: [-2.72, 0, -0.14],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [-1.18, 0, 0.08],
    rHip: [-1.18, 0, -0.08],
    lKnee: 1.38,
    rKnee: 1.38,
    lAnkle: -0.22,
    rAnkle: -0.22,
  }),

  downDog: pose({
    // Inverted V grounded on both hands AND both feet!
    // Pelvis at apex, bodyPitch = 2.30 (torso angles down forward from apex +Z)
    bodyPitch: 2.3,
    torsoPitch: 0,
    headPitch: 0.15,
    lShoulder: [-3.06, 0, 0.12], // arms continue straight line of torso down to mat
    rShoulder: [-3.06, 0, -0.12],
    lElbow: -0.04,
    rElbow: -0.04,
    lHip: [-1.56, 0, 0.1], // legs angle straight down backward (-Z) to heels
    rHip: [-1.56, 0, -0.1],
    lKnee: 0.04,
    rKnee: 0.04,
  }),

  eightLimb: pose({
    // Ashtanga Namaskara: hips high, chest/chin low, hands & knees & toes on mat
    bodyPitch: 1.82,
    torsoPitch: -0.18,
    headPitch: -0.45,
    lShoulder: [-1.62, 0, 0.25],
    rShoulder: [-1.62, 0, -0.25],
    lElbow: -1.42,
    rElbow: -1.42,
    lHip: [-1.5, 0, 0.12],
    rHip: [-1.5, 0, -0.12],
    lKnee: 1.48,
    rKnee: 1.48,
  }),

  childPose: pose({
    autoGround: false,
    hipY: 0.38,
    bodyPitch: 1.42,
    torsoPitch: 0.22,
    headPitch: 0.28,
    lShoulder: [-2.85, 0, 0.16],
    rShoulder: [-2.85, 0, -0.16],
    lElbow: -0.06,
    rElbow: -0.06,
    lHip: [-2.18, 0, 0.2],
    rHip: [-2.18, 0, -0.2],
    lKnee: 2.38,
    rKnee: 2.38,
  }),

  // Cobra: palms under shoulders, elbows hugged ~90° close to ribs, sternum forward-up, tops of feet flat
  cobra: pose({
    bodyPitch: 1.56,
    torsoPitch: -0.76,
    headPitch: -0.24,
    lShoulder: [-0.42, 0, 0.14],
    rShoulder: [-0.42, 0, -0.14],
    lElbow: -1.12,
    rElbow: -1.12,
    lHip: [0, 0, 0.08],
    rHip: [0, 0, -0.08],
    lAnkle: 0.55,
    rAnkle: 0.55,
  }),

  bowPose: pose({
    bodyPitch: 1.57,
    torsoPitch: -0.68,
    headPitch: -0.2,
    lShoulder: [0.68, 0, 0.16],
    rShoulder: [0.68, 0, -0.16],
    lElbow: -0.14,
    rElbow: -0.14,
    lHip: [0.36, 0, 0.12],
    rHip: [0.36, 0, -0.12],
    lKnee: 1.56,
    rKnee: 1.56,
  }),

  camel: pose({
    autoGround: false,
    hipY: 0.56,
    torsoPitch: -0.68,
    headPitch: -0.28,
    lShoulder: [1.18, 0, 0.18],
    rShoulder: [1.18, 0, -0.18],
    lElbow: -0.04,
    rElbow: -0.04,
    lHip: [-0.04, 0, 0.14],
    rHip: [-0.04, 0, -0.14],
    lKnee: 1.62,
    rKnee: 1.62,
  }),

  boat: pose({
    bodyPitch: -0.76,
    torsoPitch: 0.08,
    lShoulder: [-1.18, 0, 0.16],
    rShoulder: [-1.18, 0, -0.16],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [-1.46, 0, 0.08],
    rHip: [-1.46, 0, -0.08],
    lKnee: 0.06,
    rKnee: 0.06,
  }),

  // Crow: elbows ~90° over wrists, knees tucked onto upper triceps, gaze forward
  crow: pose({
    autoGround: false,
    hipY: 0.5,
    bodyPitch: 1.38,
    torsoPitch: 0.1,
    headPitch: -0.38,
    lShoulder: [-0.92, 0, 0.18],
    rShoulder: [-0.92, 0, -0.18],
    lElbow: -1.18,
    rElbow: -1.18,
    lHip: [-2.22, 0, 0.26],
    rHip: [-2.22, 0, -0.26],
    lKnee: 2.38,
    rKnee: 2.38,
  }),

  shoulderStand: pose({
    autoGround: false,
    hipY: 0.75,
    bodyPitch: 3.1,
    headPitch: 0.72,
    lShoulder: [-0.95, 0, 0.2],
    rShoulder: [-0.95, 0, -0.2],
    lElbow: -1.45,
    rElbow: -1.45,
    lHip: [0.02, 0, 0.04],
    rHip: [0.02, 0, -0.04],
    lKnee: 0.02,
    rKnee: 0.02,
  }),

  plough: pose({
    autoGround: false,
    hipY: 0.76,
    bodyPitch: 2.68,
    headPitch: 0.42,
    lShoulder: [-1.15, 0, 0.2],
    rShoulder: [-1.15, 0, -0.2],
    lElbow: -0.25,
    rElbow: -0.25,
    lHip: [-2.18, 0, 0.08],
    rHip: [-2.18, 0, -0.08],
    lKnee: 0.06,
    rKnee: 0.06,
  }),

  headstand: pose({
    bodyPitch: 3.14,
    lShoulder: [-2.42, 0, 0.22],
    rShoulder: [-2.42, 0, -0.22],
    lElbow: -1.42,
    rElbow: -1.42,
    lKnee: 0.02,
    rKnee: 0.02,
  }),

  forearmStand: pose({
    bodyPitch: 3.04,
    torsoPitch: -0.12,
    headPitch: -0.35,
    lShoulder: [-2.68, 0, 0.16],
    rShoulder: [-2.68, 0, -0.16],
    lElbow: -1.52,
    rElbow: -1.52,
    lHip: [0.08, 0, 0.05],
    rHip: [0.08, 0, -0.05],
    lKnee: 0.12,
    rKnee: 0.12,
  }),

  wheel: pose({
    autoGround: false,
    hipY: 0.85,
    bodyPitch: -1.78,
    torsoPitch: -0.58,
    headPitch: -0.25,
    lShoulder: [2.25, 0, 0.16],
    rShoulder: [2.25, 0, -0.16],
    lElbow: -0.1,
    rElbow: -0.1,
    lHip: [1.18, 0, 0.16],
    rHip: [1.18, 0, -0.16],
    lKnee: 0.6,
    rKnee: 0.6,
  }),

  splits: pose({
    autoGround: false,
    hipY: 0.1,
    lHip: [-1.57, 0, 0.03],
    rHip: [1.57, 0, -0.03],
    lKnee: 0.02,
    rKnee: 0.02,
    lAnkle: 0.45,
    rAnkle: 0.45,
    lShoulder: [-2.82, 0, 0.18],
    rShoulder: [-2.82, 0, -0.18],
    lElbow: -0.08,
    rElbow: -0.08,
  }),

  pigeon: pose({
    autoGround: false,
    hipY: 0.14,
    torsoPitch: -0.12,
    lShoulder: [-0.25, 0, 0.24],
    rShoulder: [-0.25, 0, -0.24],
    lElbow: -0.32,
    rElbow: -0.32,
    lHip: [0, -0.95, 1.48],
    lKnee: -1.98, // fold shin INWARD horizontally across mat!
    rHip: [1.52, 0, -0.05],
    rKnee: 0.08,
    rAnkle: 0.45,
  }),

  hipSwitch: pose({
    autoGround: false,
    hipY: 0.13,
    torsoYaw: 0.25,
    lShoulder: [-0.85, 0, 0.28],
    rShoulder: [-0.85, 0, -0.28],
    lElbow: -0.45,
    rElbow: -0.45,
    lHip: [0, -0.95, 1.48],
    lKnee: -1.62,
    rHip: [0, -0.45, -1.48],
    rKnee: 1.62,
  }),

  seatedBend: pose({
    autoGround: false,
    hipY: 0.13,
    torsoPitch: 1.08,
    headPitch: -0.2,
    lShoulder: [-2.42, 0, 0.14],
    rShoulder: [-2.42, 0, -0.14],
    lElbow: -0.1,
    rElbow: -0.1,
    lHip: [-1.57, 0, 0.08],
    rHip: [-1.57, 0, -0.08],
    lKnee: 0.04,
    rKnee: 0.04,
  }),

  staffPose: pose({
    autoGround: false,
    hipY: 0.13,
    torsoPitch: 0,
    lShoulder: [-0.04, 0, 0.28],
    rShoulder: [-0.04, 0, -0.28],
    lElbow: -0.08,
    rElbow: -0.08,
    lHip: [-1.57, 0, 0.07],
    rHip: [-1.57, 0, -0.07],
    lKnee: 0.03,
    rKnee: 0.03,
  }),

  vajrasana: pose({
    autoGround: false,
    hipY: 0.3,
    torsoPitch: 0,
    lShoulder: [-0.28, 0, 0.22],
    rShoulder: [-0.28, 0, -0.22],
    lElbow: -0.52,
    rElbow: -0.52,
    lHip: [-1.62, 0, 0.12], // thighs forward-down, shins tucked cleanly under!
    rHip: [-1.62, 0, -0.12],
    lKnee: 2.84,
    rKnee: 2.84,
    lAnkle: 0.55,
    rAnkle: 0.55,
  }),

  boundAngle: pose({
    autoGround: false,
    hipY: 0.13,
    torsoPitch: 0.12,
    lShoulder: [-0.52, 0, 0.2],
    rShoulder: [-0.52, 0, -0.2],
    lElbow: -0.48,
    rElbow: -0.48,
    lHip: [0, -0.72, 1.48],
    rHip: [0, 0.72, -1.48],
    lKnee: -2.02, // soles meet in front at x=0!
    rKnee: -2.02,
  }),

  twist: pose({
    autoGround: false,
    hipY: 0.13,
    torsoYaw: 0.72,
    headYaw: 0.45,
    lShoulder: [-0.45, 0, 0.26],
    rShoulder: [0.35, 0, -0.26],
    lElbow: -1.1,
    rElbow: -0.78,
    lHip: [0, -0.88, 1.48],
    rHip: [0, 0.88, -1.48],
    lKnee: -1.98,
    rKnee: -1.98,
  }),

  easyPose: pose({
    autoGround: false,
    hipY: 0.13,
    torsoPitch: 0,
    lShoulder: [-0.28, 0, 0.3],
    rShoulder: [-0.28, 0, -0.3],
    lElbow: -0.72,
    rElbow: -0.72,
    lHip: [0, -0.86, 1.48],
    rHip: [0, 0.86, -1.48],
    lKnee: -2.08, // ankles cross neatly in front at x=0, z=+0.39!
    rKnee: -2.08,
  }),

  crocodile: pose({
    autoGround: false,
    hipY: 0.1,
    bodyPitch: 1.57,
    lShoulder: [-2.42, 0, 0.36],
    rShoulder: [-2.42, 0, -0.36],
    lElbow: -1.45,
    rElbow: -1.45,
  }),

  savasana: pose({
    autoGround: false,
    hipY: 0.1,
    bodyPitch: -1.57,
    lShoulder: [-0.04, 0, 0.42],
    rShoulder: [-0.04, 0, -0.42],
    lElbow: -0.06,
    rElbow: -0.06,
    lHip: [0, 0, 0.14],
    rHip: [0, 0, -0.14],
  }),
};

export const POSE_SEQUENCES_3D = {
  standing: [POSES_3D.standing, POSES_3D.mountainPose, POSES_3D.standing],
  mountainPose: [POSES_3D.mountainPose, { ...POSES_3D.mountainPose, lShoulder: [-2.85, 0, 0.22], rShoulder: [-2.85, 0, -0.22] }, POSES_3D.mountainPose],
  squat: [POSES_3D.standing, POSES_3D.squatBottom, POSES_3D.standing],
  barbellSquat: [POSES_3D.barbellSquatStart, POSES_3D.barbellSquatBottom, POSES_3D.barbellSquatStart],
  gobletSquat: [POSES_3D.standing, POSES_3D.gobletSquat, POSES_3D.standing],
  frontSquat: [POSES_3D.barbellSquatStart, POSES_3D.frontSquat, POSES_3D.barbellSquatStart],
  legPress: [POSES_3D.legPressStart, POSES_3D.legPressBottom, POSES_3D.legPressStart],
  pistolSquat: [POSES_3D.standing, POSES_3D.pistolSquat, POSES_3D.standing],
  bulgarianSplitSquat: [POSES_3D.standing, POSES_3D.bulgarianSplitSquat, POSES_3D.standing],
  wallSit: [POSES_3D.standing, POSES_3D.wallSit, POSES_3D.wallSit],
  calfRaise: [POSES_3D.standing, POSES_3D.calfRaise, POSES_3D.standing],
  lunge: [POSES_3D.standing, POSES_3D.lunge, POSES_3D.standing],
  lateralLunge: [POSES_3D.standing, POSES_3D.lateralLunge, POSES_3D.standing],
  hinge: [POSES_3D.standing, POSES_3D.hinge, POSES_3D.standing],
  deadlift: [POSES_3D.deadlift, POSES_3D.standing, POSES_3D.deadlift],
  hipThrust: [POSES_3D.hipThrustLow, POSES_3D.hipThrust, POSES_3D.hipThrustLow],
  bridge: [POSES_3D.bridgeLow, POSES_3D.bridge, POSES_3D.bridgeLow],
  pushup: [POSES_3D.pushup, POSES_3D.pushupLow, POSES_3D.pushup],
  pikePushup: [POSES_3D.pikePushup, POSES_3D.pikePushupLow, POSES_3D.pikePushup],
  inclinePushup: [POSES_3D.inclinePushup, POSES_3D.inclinePushupLow, POSES_3D.inclinePushup],
  wallPushup: [POSES_3D.wallPushup, POSES_3D.wallPushupLow, POSES_3D.wallPushup],
  benchPress: [POSES_3D.benchPress, POSES_3D.benchPressLow, POSES_3D.benchPress],
  floorPress: [POSES_3D.floorPress, POSES_3D.floorPressLow, POSES_3D.floorPress],
  dip: [POSES_3D.dip, POSES_3D.dipLow, POSES_3D.dip],
  shoulderPress: [POSES_3D.shoulderPressStart, POSES_3D.shoulderPress, POSES_3D.shoulderPressStart],
  turkishGetup: [POSES_3D.turkishGetup, { ...POSES_3D.turkishGetup, lHip: [-0.85, 0, 0.1], lKnee: 0.95, rHip: [0.05, 0, -0.1], rKnee: 0.25 }, POSES_3D.turkishGetup],
  pallofPress: [{ ...POSES_3D.pallofPress, lElbow: -1.45, rElbow: -1.45, lShoulder: [-0.75, -0.25, 0.22], rShoulder: [-0.75, 0.25, -0.22] }, POSES_3D.pallofPress, { ...POSES_3D.pallofPress, lElbow: -1.45, rElbow: -1.45, lShoulder: [-0.75, -0.25, 0.22], rShoulder: [-0.75, 0.25, -0.22] }],
  lateralRaise: [POSES_3D.standing, POSES_3D.lateralRaise, POSES_3D.standing],
  bicepCurl: [POSES_3D.standing, POSES_3D.bicepCurl, POSES_3D.standing],
  tricepsExt: [POSES_3D.tricepsExtStart, POSES_3D.tricepsExt, POSES_3D.tricepsExtStart],
  row: [POSES_3D.hinge, POSES_3D.row, POSES_3D.hinge],
  seatedRow: [POSES_3D.seatedRowStart, POSES_3D.seatedRow, POSES_3D.seatedRowStart],
  pullup: [POSES_3D.pullup, POSES_3D.pullupTop, POSES_3D.pullup],
  latPulldown: [POSES_3D.latPulldownStart, POSES_3D.latPulldown, POSES_3D.latPulldownStart],
  carry: [POSES_3D.standing, POSES_3D.carry, POSES_3D.standing],
  plank: [POSES_3D.quadruped, POSES_3D.plank, POSES_3D.plank],
  sidePlank: [POSES_3D.sidePlank, { ...POSES_3D.sidePlank, bodyRoll: 1.24 }, POSES_3D.sidePlank],
  deadBug: [POSES_3D.deadBug, POSES_3D.deadBugReach, POSES_3D.deadBug],
  birdDog: [POSES_3D.quadruped, POSES_3D.birdDog, POSES_3D.quadruped],
  quadruped: [POSES_3D.quadruped, POSES_3D.birdDog, POSES_3D.quadruped],
  hollowHold: [POSES_3D.savasana, POSES_3D.hollowHold, POSES_3D.hollowHold],
  crunch: [POSES_3D.bridgeLow, POSES_3D.crunch, POSES_3D.bridgeLow],
  mountainClimber: [POSES_3D.pushup, POSES_3D.mountainClimber, POSES_3D.pushup],
  burpee: [POSES_3D.standing, POSES_3D.pushupLow, POSES_3D.burpeeJump],
  burpeeJump: [POSES_3D.squatBottom, POSES_3D.burpeeJump, POSES_3D.squatBottom],
  jumpRope: [POSES_3D.jumpRopeLow, POSES_3D.jumpRopeHigh, POSES_3D.jumpRopeLow],
  kettlebellSwing: [POSES_3D.hinge, POSES_3D.kettlebellSwing, POSES_3D.hinge],
  battleRope: [POSES_3D.battleRope, { ...POSES_3D.battleRope, lShoulder: [-0.62, 0, 0.18], rShoulder: [-1.18, 0, -0.18] }, POSES_3D.battleRope],
  cycling: [POSES_3D.cycling, { ...POSES_3D.cycling, lHip: [-0.42, 0, 0.09], lKnee: 0.62, rHip: [-1.25, 0, -0.09], rKnee: 1.52 }, POSES_3D.cycling],
  rowing: [
    { ...POSES_3D.rowing, torsoPitch: 0.36, lShoulder: [-1.42, 0, 0.14], rShoulder: [-1.42, 0, -0.14], lElbow: -0.12, rElbow: -0.12, lHip: [-1.52, 0, 0.12], rHip: [-1.52, 0, -0.12], lKnee: 1.24, rKnee: 1.24 },
    POSES_3D.rowing,
    { ...POSES_3D.rowing, torsoPitch: 0.36, lShoulder: [-1.42, 0, 0.14], rShoulder: [-1.42, 0, -0.14], lElbow: -0.12, rElbow: -0.12, lHip: [-1.52, 0, 0.12], rHip: [-1.52, 0, -0.12], lKnee: 1.24, rKnee: 1.24 },
  ],
  jog: [POSES_3D.jog, POSES_3D.jogOpposite, POSES_3D.jog],
  sprint: [POSES_3D.sprint, POSES_3D.sprintOpposite, POSES_3D.sprint],
  cricketBat: [POSES_3D.cricketBatStance, POSES_3D.cricketBatDrive, POSES_3D.cricketBatStance],
  cricketBowl: [POSES_3D.cricketBowlLoad, POSES_3D.cricketBowlRelease, POSES_3D.lunge],
  cricketKeep: [POSES_3D.cricketKeep, { ...POSES_3D.cricketKeep, torsoRoll: 0.22, lShoulder: [-1.22, 0, 0.62] }, POSES_3D.cricketKeep],
  badmintonSmash: [POSES_3D.lunge, POSES_3D.badmintonSmash, POSES_3D.standing],
  tennisServe: [POSES_3D.tennisServeTrophy, POSES_3D.tennisServeContact, POSES_3D.lunge],
  shotPutThrow: [POSES_3D.shotPutPower, POSES_3D.shotPutThrow, POSES_3D.lunge],
  swimStroke: [POSES_3D.swimStroke, POSES_3D.swimStrokeAlt, POSES_3D.swimStroke],
  tree: [
    { ...POSES_3D.tree, lShoulder: [-2.82, 0, 0.24], rShoulder: [-2.82, 0, -0.24] },
    POSES_3D.tree,
    { ...POSES_3D.tree, lShoulder: [-2.82, 0, 0.24], rShoulder: [-2.82, 0, -0.24] },
  ],
  warriorOne: [
    { ...POSES_3D.warriorOne, lKnee: 1.02 },
    POSES_3D.warriorOne,
    { ...POSES_3D.warriorOne, lKnee: 1.02 },
  ],
  warriorTwo: [
    { ...POSES_3D.warriorTwo, lKnee: 0.52 },
    POSES_3D.warriorTwo,
    { ...POSES_3D.warriorTwo, lKnee: 0.52 },
  ],
  triangle: [POSES_3D.warriorTwo, POSES_3D.triangle, POSES_3D.triangle],
  warriorThree: [
    { ...POSES_3D.warriorThree, bodyPitch: 1.32, lHip: [-1.32, 0, 0.04] },
    POSES_3D.warriorThree,
    { ...POSES_3D.warriorThree, bodyPitch: 1.32, lHip: [-1.32, 0, 0.04] },
  ],
  chair: [
    { ...POSES_3D.chair, lHip: [-0.92, 0, 0.08], rHip: [-0.92, 0, -0.08], lKnee: 1.08, rKnee: 1.08 },
    POSES_3D.chair,
    { ...POSES_3D.chair, lHip: [-0.92, 0, 0.08], rHip: [-0.92, 0, -0.08], lKnee: 1.08, rKnee: 1.08 },
  ],
  downDog: [POSES_3D.quadruped, POSES_3D.downDog, POSES_3D.downDog],
  eightLimb: [POSES_3D.pushup, POSES_3D.eightLimb, POSES_3D.cobra],
  sunSalutation: [POSES_3D.mountainPose, POSES_3D.downDog, POSES_3D.cobra],
  childPose: [POSES_3D.quadruped, POSES_3D.childPose, POSES_3D.childPose],
  cobra: [POSES_3D.crocodile, POSES_3D.cobra, POSES_3D.crocodile],
  catCow: [POSES_3D.quadruped, { ...POSES_3D.quadruped, torsoPitch: -0.26, headPitch: -0.65 }, { ...POSES_3D.quadruped, torsoPitch: 0.28, headPitch: 0.24 }],
  bowPose: [POSES_3D.crocodile, POSES_3D.bowPose, POSES_3D.crocodile],
  camel: [POSES_3D.easyPose, POSES_3D.camel, POSES_3D.easyPose],
  boat: [POSES_3D.easyPose, POSES_3D.boat, POSES_3D.easyPose],
  crow: [POSES_3D.squatBottom, POSES_3D.crow, POSES_3D.squatBottom],
  shoulderStand: [POSES_3D.savasana, POSES_3D.shoulderStand, POSES_3D.savasana],
  plough: [POSES_3D.shoulderStand, POSES_3D.plough, POSES_3D.savasana],
  headstand: [POSES_3D.childPose, POSES_3D.headstand, POSES_3D.childPose],
  forearmStand: [POSES_3D.downDog, POSES_3D.forearmStand, POSES_3D.downDog],
  wheel: [POSES_3D.bridge, POSES_3D.wheel, POSES_3D.bridge],
  splits: [POSES_3D.lunge, POSES_3D.splits, POSES_3D.lunge],
  pigeon: [POSES_3D.downDog, POSES_3D.pigeon, POSES_3D.pigeon],
  hipSwitch: [POSES_3D.hipSwitch, { ...POSES_3D.hipSwitch, torsoYaw: -0.25, lHip: [0, -0.45, 1.48], rHip: [0, 0.95, -1.48] }, POSES_3D.hipSwitch],
  seatedBend: [POSES_3D.staffPose, POSES_3D.seatedBend, POSES_3D.staffPose],
  staffPose: [POSES_3D.staffPose, { ...POSES_3D.staffPose, torsoPitch: -0.03 }, POSES_3D.staffPose],
  vajrasana: [POSES_3D.vajrasana, { ...POSES_3D.vajrasana, torsoPitch: -0.03 }, POSES_3D.vajrasana],
  boundAngle: [POSES_3D.easyPose, POSES_3D.boundAngle, POSES_3D.easyPose],
  twist: [POSES_3D.easyPose, POSES_3D.twist, POSES_3D.easyPose],
  easyPose: [POSES_3D.easyPose, { ...POSES_3D.easyPose, torsoPitch: -0.04 }, POSES_3D.easyPose],
  crocodile: [POSES_3D.crocodile, { ...POSES_3D.crocodile, torsoPitch: -0.06 }, POSES_3D.crocodile],
  savasana: [POSES_3D.savasana, { ...POSES_3D.savasana, lShoulder: [-0.04, 0, 0.52], rShoulder: [-0.04, 0, -0.52] }, POSES_3D.savasana],
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpVec3(v1 = [0, 0, 0], v2 = [0, 0, 0], t) {
  return [lerp(v1[0], v2[0], t), lerp(v1[1], v2[1], t), lerp(v1[2], v2[2], t)];
}

export function interpolatePose3D(poseKey, phaseProgress = 0.5, prop = 'none') {
  let effectiveKey = poseKey;
  if (poseKey === 'squat' && prop === 'barbell') effectiveKey = 'barbellSquat';

  const seq = POSE_SEQUENCES_3D[effectiveKey] || [POSES_3D.standing, POSES_3D.standing, POSES_3D.standing];
  const clamped = Math.max(0, Math.min(1, phaseProgress));
  const scaled = clamped * (seq.length - 1);
  const idx = Math.floor(scaled);
  const nextIdx = Math.min(idx + 1, seq.length - 1);
  const rawT = scaled - idx;
  const t = rawT * rawT * (3 - 2 * rawT);

  const a = seq[idx];
  const b = seq[nextIdx];
  const bothAuto = a.autoGround && b.autoGround;
  const hipYa = a.autoGround ? computeGroundedHipY(a) : a.hipY;
  const hipYb = b.autoGround ? computeGroundedHipY(b) : b.hipY;

  return {
    bodyPitch: lerp(a.bodyPitch, b.bodyPitch, t),
    bodyRoll: lerp(a.bodyRoll, b.bodyRoll, t),
    bodyYaw: lerp(a.bodyYaw, b.bodyYaw, t),
    hipY: lerp(hipYa, hipYb, t),
    autoGround: bothAuto,
    groundOffset: lerp(a.groundOffset || 0, b.groundOffset || 0, t),
    torsoPitch: lerp(a.torsoPitch, b.torsoPitch, t),
    torsoRoll: lerp(a.torsoRoll, b.torsoRoll, t),
    torsoYaw: lerp(a.torsoYaw, b.torsoYaw, t),
    headPitch: lerp(a.headPitch, b.headPitch, t),
    headYaw: lerp(a.headYaw, b.headYaw, t),
    lShoulder: lerpVec3(a.lShoulder, b.lShoulder, t),
    rShoulder: lerpVec3(a.rShoulder, b.rShoulder, t),
    lElbow: lerp(a.lElbow, b.lElbow, t),
    rElbow: lerp(a.rElbow, b.rElbow, t),
    lHip: lerpVec3(a.lHip, b.lHip, t),
    rHip: lerpVec3(a.rHip, b.rHip, t),
    lKnee: lerp(a.lKnee, b.lKnee, t),
    rKnee: lerp(a.rKnee, b.rKnee, t),
    lAnkle: lerp(a.lAnkle, b.lAnkle, t),
    rAnkle: lerp(a.rAnkle, b.rAnkle, t),
  };
}

export function resolveMuscleHighlights(muscleLabel = '', poseKey = '') {
  const txt = `${muscleLabel} ${poseKey}`.toLowerCase();
  return {
    chest: txt.includes('chest') || txt.includes('bench') || txt.includes('push') || txt.includes('dip') || txt.includes('floorpress') || txt.includes('eightlimb'),
    shoulders: txt.includes('shoulder') || txt.includes('delt') || txt.includes('overhead') || txt.includes('lateral') || txt.includes('smash') || txt.includes('serve') || txt.includes('bowl') || txt.includes('swim') || txt.includes('headstand') || txt.includes('forearmstand') || txt.includes('pike') || txt.includes('turkish'),
    back: txt.includes('back') || txt.includes('lat') || txt.includes('row') || txt.includes('pull') || txt.includes('cobra') || txt.includes('spine') || txt.includes('posterior') || txt.includes('bow'),
    arms: txt.includes('arm') || txt.includes('bicep') || txt.includes('tricep') || txt.includes('forearm') || txt.includes('grip') || txt.includes('wrist') || txt.includes('crow') || txt.includes('bat') || txt.includes('rope'),
    core: txt.includes('core') || txt.includes('ab') || txt.includes('oblique') || txt.includes('plank') || txt.includes('hollow') || txt.includes('crunch') || txt.includes('deadbug') || txt.includes('birddog') || txt.includes('boat') || txt.includes('twist') || txt.includes('pallof') || txt.includes('triangle') || txt.includes('full'),
    quads: txt.includes('quad') || txt.includes('leg') || txt.includes('squat') || txt.includes('lunge') || txt.includes('sprint') || txt.includes('jog') || txt.includes('cycle') || txt.includes('cycling') || txt.includes('jump') || txt.includes('warrior') || txt.includes('chair') || txt.includes('calf') || txt.includes('full'),
    glutes: txt.includes('glute') || txt.includes('hamstring') || txt.includes('hip') || txt.includes('deadlift') || txt.includes('thrust') || txt.includes('bridge') || txt.includes('hinge') || txt.includes('swing') || txt.includes('split') || txt.includes('pigeon'),
  };
}

// ── Pure-JS Forward Kinematics (exact 'YXZ' match with PostureVisualizer3D rig) ──
function eulerToMat(rx, ry, rz) {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  // M = Ry * Rx * Rz (matches Three.js Euler order 'YXZ')
  return [
    cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx,
    cx * sz, cx * cz, -sx,
    -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx,
  ];
}

function mulMat(a, b) {
  return [
    a[0] * b[0] + a[1] * b[3] + a[2] * b[6], a[0] * b[1] + a[1] * b[4] + a[2] * b[7], a[0] * b[2] + a[1] * b[5] + a[2] * b[8],
    a[3] * b[0] + a[4] * b[3] + a[5] * b[6], a[3] * b[1] + a[4] * b[4] + a[5] * b[7], a[3] * b[2] + a[4] * b[5] + a[5] * b[8],
    a[6] * b[0] + a[7] * b[3] + a[8] * b[6], a[6] * b[1] + a[7] * b[4] + a[8] * b[7], a[6] * b[2] + a[7] * b[5] + a[8] * b[8],
  ];
}

function xform(origin, m, v) {
  return [
    origin[0] + m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    origin[1] + m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    origin[2] + m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

function computeGroundedHipY(pose) {
  const pts = computeRigPoints3D({ ...pose, autoGround: true });
  return pts.pelvis[1];
}

export function computeRigPoints3D(pose) {
  const rootM = eulerToMat(pose.bodyPitch, pose.bodyYaw, pose.bodyRoll);
  const pelvis = [0, 0, 0];

  const spineBase = xform(pelvis, rootM, [0, 0.06, 0]);
  const spineM = mulMat(rootM, eulerToMat(pose.torsoPitch, pose.torsoYaw, pose.torsoRoll));
  const chestTop = xform(spineBase, spineM, [0, 0.41, 0]);
  const neckBase = xform(spineBase, spineM, [0, 0.46, 0]);
  const headM = mulMat(spineM, eulerToMat(pose.headPitch, pose.headYaw, 0));
  const head = xform(neckBase, headM, [0, 0.14, 0]);
  const nose = xform(head, headM, [0, -0.01, 0.12]);

  const buildArm = (sideSign, shEuler, elbX) => {
    const sh = xform(spineBase, spineM, [sideSign * 0.225, 0.41, 0]);
    const shM = mulMat(spineM, eulerToMat(shEuler[0], shEuler[1], shEuler[2]));
    const el = xform(sh, shM, [0, -0.28, 0]);
    const elM = mulMat(shM, eulerToMat(elbX, 0, 0));
    const hand = xform(el, elM, [0, -0.26, 0]);
    return { shoulder: sh, elbow: el, hand, handDir: xform([0, 0, 0], elM, [0, -1, 0]) };
  };

  const buildLeg = (sideSign, hipEuler, kneeX, ankleX) => {
    const hip = xform(pelvis, rootM, [sideSign * 0.105, -0.05, 0]);
    const hipM = mulMat(rootM, eulerToMat(hipEuler[0], hipEuler[1], hipEuler[2]));
    const knee = xform(hip, hipM, [0, -0.41, 0]);
    const kneeM = mulMat(hipM, eulerToMat(kneeX, 0, 0));
    const ankle = xform(knee, kneeM, [0, -0.39, 0]);
    const ankM = mulMat(kneeM, eulerToMat(ankleX, 0, 0));
    const toe = xform(ankle, ankM, [0, -0.06, 0.13]);
    const heel = xform(ankle, ankM, [0, -0.06, -0.04]);
    return { hip, knee, ankle, toe, heel };
  };

  const leftArm = buildArm(1, pose.lShoulder, pose.lElbow);
  const rightArm = buildArm(-1, pose.rShoulder, pose.rElbow);
  const leftLeg = buildLeg(1, pose.lHip, pose.lKnee, pose.lAnkle);
  const rightLeg = buildLeg(-1, pose.rHip, pose.rKnee, pose.rAnkle);

  let yShift = pose.hipY;
  if (pose.autoGround) {
    const probes = [
      leftLeg.toe[1], leftLeg.heel[1],
      rightLeg.toe[1], rightLeg.heel[1],
      leftLeg.knee[1] - 0.05, rightLeg.knee[1] - 0.05,
      leftArm.hand[1] - 0.04, rightArm.hand[1] - 0.04,
      head[1] - 0.11,
      pelvis[1] - 0.1,
    ];
    const minY = Math.min(...probes);
    yShift = (pose.groundOffset || 0) - minY;
  }

  const shift = (pt) => [pt[0], pt[1] + yShift, pt[2]];
  return {
    pelvis: shift(pelvis),
    spineBase: shift(spineBase),
    chestTop: shift(chestTop),
    neckBase: shift(neckBase),
    head: shift(head),
    nose: shift(nose),
    leftArm: { shoulder: shift(leftArm.shoulder), elbow: shift(leftArm.elbow), hand: shift(leftArm.hand), handDir: leftArm.handDir },
    rightArm: { shoulder: shift(rightArm.shoulder), elbow: shift(rightArm.elbow), hand: shift(rightArm.hand), handDir: rightArm.handDir },
    leftLeg: { hip: shift(leftLeg.hip), knee: shift(leftLeg.knee), ankle: shift(leftLeg.ankle), toe: shift(leftLeg.toe), heel: shift(leftLeg.heel) },
    rightLeg: { hip: shift(rightLeg.hip), knee: shift(rightLeg.knee), ankle: shift(rightLeg.ankle), toe: shift(rightLeg.toe), heel: shift(rightLeg.heel) },
  };
}
