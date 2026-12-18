// Comprehensive Biomechanical Posture & Equipment Mapping for KINETIQ exercises, workouts, yoga asanas & sports drills.

export const POSES = {
  standing: { head: [210, 46], shoulder: [210, 80], elbow: [182, 114], hand: [176, 146], hip: [210, 146], knee: [198, 192], foot: [194, 232] },
  squat: { head: [204, 72], shoulder: [206, 104], elbow: [170, 116], hand: [148, 108], hip: [176, 166], knee: [238, 174], foot: [228, 230] },
  lunge: { head: [202, 54], shoulder: [202, 88], elbow: [182, 120], hand: [176, 148], hip: [206, 152], knee: [256, 176], foot: [264, 230] },
  pushup: { head: [102, 108], shoulder: [142, 126], elbow: [152, 174], hand: [154, 222], hip: [246, 158], knee: [298, 178], foot: [348, 220] },
  plank: { head: [104, 134], shoulder: [144, 148], elbow: [146, 194], hand: [178, 210], hip: [242, 162], knee: [298, 182], foot: [346, 212] },
  easyPose: { head: [210, 52], shoulder: [210, 92], elbow: [170, 132], hand: [154, 166], hip: [210, 176], knee: [160, 202], foot: [198, 216] },
};

export function interpolatePose(poseKey) {
  return POSES[poseKey] || POSES.standing;
}

export function resolveActivityVisual(activity = {}) {
  const rawName = String(activity.name || activity.title || '').toLowerCase();
  const rawCat = String(activity.category || activity.trainingCategory || '').toLowerCase();
  const rawSport = String(activity.sportName || '').toLowerCase();
  const rawEq = String(activity.equipment || '').toLowerCase();
  const nameAndCat = `${rawName} ${rawCat}`;
  const fullText = `${rawName} ${rawCat} ${rawSport}`;

  let poseKey = 'standing';
  let prop = 'none';
  let muscleLabel = activity.primaryMuscle || activity.targetMuscle || 'Full Body';
  let environment = 'floor';

  // ── 1. YOGA & MOBILITY ASANAS (match specific pose names first) ──
  if (rawName.includes('headstand') || rawName.includes('śīrṣāsana') || rawName.includes('sirsasana')) {
    poseKey = 'headstand'; prop = 'mat'; muscleLabel = 'Core & Shoulders';
  } else if (rawName.includes('forearm stand') || rawName.includes('pincha') || rawName.includes('piñca') || rawName.includes('scorpion') || rawName.includes('vṛścikāsana')) {
    poseKey = 'forearmStand'; prop = 'mat'; muscleLabel = 'Shoulders & Balance';
  } else if (rawName.includes('shoulderstand') || rawName.includes('sarvāṅgāsana') || rawName.includes('sarvangasana')) {
    poseKey = 'shoulderStand'; prop = 'mat'; muscleLabel = 'Core & Upper Back';
  } else if (rawName.includes('plough') || rawName.includes('halāsana') || rawName.includes('ear-pressing') || rawName.includes('karṇapīḍāsana')) {
    poseKey = 'plough'; prop = 'mat'; muscleLabel = 'Spine & Hamstrings';
  } else if (rawName.includes('inverted staff') || rawName.includes('viparīta daṇḍāsana')) {
    poseKey = 'wheel'; prop = 'mat'; muscleLabel = 'Spine & Shoulders';
  } else if (rawName.includes('wheel') || (rawName.includes('dhanurāsana') && rawName.includes('ūrdhva'))) {
    poseKey = 'wheel'; prop = 'mat'; muscleLabel = 'Spine & Shoulders';
  } else if (
    rawName.includes('crow') ||
    rawName.includes('crane') ||
    rawName.includes('bakāsana') ||
    rawName.includes('firefly') ||
    rawName.includes('ṭiṭṭibhāsana') ||
    rawName.includes('eight-angled') ||
    rawName.includes('aṣṭāvakrāsana') ||
    rawName.includes('peacock') ||
    rawName.includes('mayūrāsana') ||
    rawName.includes('pendant') ||
    rawName.includes('lolāsana') ||
    rawName.includes('rooster') ||
    rawName.includes('kukkuṭāsana') ||
    rawName.includes('scale pose') ||
    rawName.includes('tulāsana') ||
    rawName.includes('shoulder-pressing') ||
    rawName.includes('bhujapīḍāsana') ||
    rawName.includes('kauṇḍinya') ||
    rawName.includes('kaundinya')
  ) {
    poseKey = 'crow'; prop = 'mat'; muscleLabel = 'Arms, Wrists & Core';
  } else if (rawName.includes('boat pose') || rawName.includes('nāvāsana') || rawName.includes('embryo') || rawName.includes('garbha piṇḍāsana')) {
    poseKey = 'boat'; prop = 'mat'; muscleLabel = 'Core & Hip Flexors';
  } else if (rawName.includes('camel') || rawName.includes('uṣṭrāsana')) {
    poseKey = 'camel'; prop = 'mat'; muscleLabel = 'Chest, Quads & Spine';
  } else if (rawName.includes('bow pose') || rawName.includes('dhanurāsana')) {
    poseKey = 'bowPose'; prop = 'mat'; muscleLabel = 'Back & Anterior Chain';
  } else if (rawName.includes('eight-limbed') || rawName.includes('aṣṭāṅga namaskāra')) {
    poseKey = 'eightLimb'; prop = 'mat'; muscleLabel = 'Chest, Spine & Shoulders';
  } else if (rawName.includes('sun salutation') || rawName.includes('sūrya namaskār') || rawName.includes('yoga flow')) {
    poseKey = 'sunSalutation'; prop = 'mat'; muscleLabel = 'Full Body Flow';
  } else if (rawName.includes('locust') || rawName.includes('śalabhāsana')) {
    poseKey = 'cobra'; prop = 'mat'; muscleLabel = 'Posterior Chain & Glutes';
  } else if (rawName.includes('cobra') || rawName.includes('bhujaṅgāsana') || rawName.includes('upward-facing dog') || rawName.includes('ūrdhva mukha')) {
    poseKey = 'cobra'; prop = 'mat'; muscleLabel = 'Spine & Chest';
  } else if (rawName.includes('downward-facing dog') || rawName.includes('downward facing dog') || rawName.includes('śvānāsana')) {
    poseKey = 'downDog'; prop = 'mat'; muscleLabel = 'Shoulders & Hamstrings';
  } else if (rawName.includes("child's pose") || rawName.includes('child’s pose') || rawName.includes('bālāsana') || rawName.includes('frog pose') || rawName.includes('tortoise') || rawName.includes('kūrmāsana')) {
    poseKey = 'childPose'; prop = 'mat'; muscleLabel = 'Hips & Lower Back';
  } else if (rawName.includes('cat-cow') || rawName.includes('cat cow') || rawName.includes('mārjārīāsana') || rawName.includes('biḍālāsana')) {
    poseKey = 'catCow'; prop = 'mat'; muscleLabel = 'Spine Mobility';
  } else if (rawName.includes('splits') || rawName.includes('hanumānāsana') || rawName.includes('samakoṇāsana')) {
    poseKey = 'splits'; prop = 'mat'; muscleLabel = 'Hamstrings & Adductors';
  } else if (rawName.includes('warrior iii') || rawName.includes('vīrabhadrāsana iii') || rawName.includes('half moon') || rawName.includes('candrāsana') || rawName.includes('lord of the dance') || rawName.includes('naṭarājāsana')) {
    poseKey = 'warriorThree'; prop = 'mat'; muscleLabel = 'Single-Leg Balance';
  } else if (rawName.includes('triangle') || rawName.includes('trikoṇāsana') || rawName.includes('side angle') || rawName.includes('gate pose') || rawName.includes('parighāsana')) {
    poseKey = 'triangle'; prop = 'mat'; muscleLabel = 'Obliques, Hips & Hamstrings';
  } else if (rawName.includes('warrior ii') || rawName.includes('vīrabhadrāsana ii') || rawName.includes('reverse warrior')) {
    poseKey = 'warriorTwo'; prop = 'mat'; muscleLabel = 'Quads, Hips & Shoulders';
  } else if (rawName.includes('pigeon') || rawName.includes('kapotāsana') || rawName.includes('figure-4')) {
    poseKey = 'pigeon'; prop = 'mat'; muscleLabel = 'Glutes & Hip Flexors';
  } else if (rawName.includes('warrior i') || rawName.includes('vīrabhadrāsana i') || rawName.includes('low lunge') || rawName.includes('crescent')) {
    poseKey = 'warriorOne'; prop = 'mat'; muscleLabel = 'Hip Flexors & Quads';
  } else if (rawName.includes('tree pose') || rawName.includes('vṛkṣāsana') || rawName.includes('eagle') || rawName.includes('garuḍāsana') || rawName.includes('durvāsāsana') || rawName.includes('standing leg-behind-head') || rawName.includes('standing hand-to-toe') || rawName.includes('pādāṅguṣṭhāsana') || rawName.includes('trivikramāsana') || rawName.includes('standing split')) {
    poseKey = 'tree'; prop = 'mat'; muscleLabel = 'Balance & Ankles';
  } else if (rawName.includes('chair pose') || rawName.includes('utkaṭāsana') || rawName.includes('garland') || rawName.includes('mālāsana') || rawName.includes('deep squat hold')) {
    poseKey = 'chair'; prop = 'mat'; muscleLabel = 'Quads & Glutes';
  } else if (rawName.includes('corpse') || rawName.includes('śavāsana') || rawName.includes('legs-up-the-wall') || rawName.includes('viparīta karaṇī') || rawName.includes('yogic sleep') || rawName.includes('fish pose') || rawName.includes('bhairavāsana') || rawName.includes('supine leg')) {
    poseKey = 'savasana'; prop = 'mat'; muscleLabel = 'Recovery & Spine';
  } else if (rawName.includes('crocodile') || rawName.includes('makarāsana')) {
    poseKey = 'crocodile'; prop = 'mat'; muscleLabel = 'Relaxation & Breathing';
  } else if (rawName.includes('90/90') || rawName.includes('hip switch')) {
    poseKey = 'hipSwitch'; prop = 'mat'; muscleLabel = 'Hip Mobility';
  } else if (rawName.includes('twist') || rawName.includes('matsyendrāsana') || rawName.includes('bharadvājāsana') || rawName.includes('marīcyāsana') || rawName.includes('noose') || rawName.includes('pāśāsana')) {
    poseKey = 'twist'; prop = 'mat'; muscleLabel = 'Spinal Rotation & Core';
  } else if (rawName.includes('staff pose') || rawName.includes('daṇḍāsana')) {
    poseKey = 'staffPose'; prop = 'mat'; muscleLabel = 'Core & Posture';
  } else if (rawName.includes('forward bend') || rawName.includes('uttānāsana') || rawName.includes('paścimottānāsana') || rawName.includes('head-to-knee') || rawName.includes('jānuśīrṣāsana') || rawName.includes('pyramid')) {
    poseKey = 'seatedBend'; prop = 'mat'; muscleLabel = 'Hamstrings & Spine';
  } else if (rawName.includes('bound angle') || rawName.includes('baddha koṇāsana') || rawName.includes('cobbler') || rawName.includes('cow face') || rawName.includes('gomukhāsana')) {
    poseKey = 'boundAngle'; prop = 'mat'; muscleLabel = 'Inner Thighs & Hips';
  } else if (rawName.includes('mountain pose') || rawName.includes('tādāsana')) {
    poseKey = 'mountainPose'; prop = 'mat'; muscleLabel = 'Posture & Alignment';
  } else if (rawName.includes('thunderbolt') || rawName.includes('vajrāsana') || rawName.includes('hero pose') || rawName.includes('vīrāsana')) {
    poseKey = 'vajrasana'; prop = 'mat'; muscleLabel = 'Quads, Ankles & Spine';
  } else if (
    rawName.includes('easy pose') ||
    rawName.includes('lotus') ||
    rawName.includes('sukhāsana') ||
    rawName.includes('padmāsana') ||
    rawName.includes('liberated') ||
    rawName.includes('accomplished') ||
    rawName.includes('auspicious') ||
    rawName.includes('siddhāsana') ||
    rawName.includes('svastikāsana') ||
    rawName.includes('muktāsana') ||
    rawName.includes('lion pose') ||
    rawName.includes('siṁhāsana') ||
    rawName.includes('box breathing') ||
    rawName.includes('deep breathing') ||
    rawName.includes('breathing rhythm') ||
    rawName.includes('visualization') ||
    rawName.includes('self-talk') ||
    rawName.includes('journaling')
  ) {
    poseKey = 'easyPose';
    prop = rawName.includes('journal') || rawName.includes('script') ? 'journal' : 'mat';
    muscleLabel = 'Focus, Breath & Recovery';
  } else if (rawName.includes('reclining hand-to-toe') || rawName.includes('supta pādāṅguṣṭhāsana')) {
    poseKey = 'deadBug'; prop = 'mat'; muscleLabel = 'Hamstrings & Hip Flexors';
  }

  // ── 2. SPECIFIC STRENGTH, GYM & CONDITIONING EXERCISES (takes priority over sport label!) ──
  else if (rawName.includes('hip thrust')) {
    poseKey = 'hipThrust'; prop = 'bench'; muscleLabel = 'Glutes & Hamstrings';
  } else if (rawName.includes('glute bridge') || rawName.includes('bridge')) {
    poseKey = 'bridge'; prop = 'mat'; muscleLabel = 'Glutes & Core';
  } else if (rawName.includes('leg press')) {
    poseKey = 'legPress'; prop = 'sled'; muscleLabel = 'Quads & Glutes';
  } else if (rawName.includes('goblet squat')) {
    poseKey = 'gobletSquat'; prop = 'kettlebell'; muscleLabel = 'Quadriceps & Core';
  } else if (rawName.includes('front squat')) {
    poseKey = 'frontSquat'; prop = 'barbell'; muscleLabel = 'Quadriceps & Upper Back';
  } else if (rawName.includes('bulgarian') || rawName.includes('split squat')) {
    poseKey = 'bulgarianSplitSquat'; prop = rawEq.includes('dumbbell') ? 'dumbbell' : 'bench'; muscleLabel = 'Quads & Glutes';
  } else if (rawName.includes('pistol squat')) {
    poseKey = 'pistolSquat'; prop = 'bench'; muscleLabel = 'Single-Leg Quads & Balance';
  } else if (rawName.includes('wall sit')) {
    poseKey = 'wallSit'; prop = 'wall'; muscleLabel = 'Quadriceps Isometric';
  } else if (rawName.includes('squat') || rawName.includes('knee-bend')) {
    poseKey = 'squat';
    prop = rawName.includes('barbell') || rawName.includes('back squat') ? 'barbell' : rawName.includes('dumbbell') ? 'dumbbell' : 'none';
    muscleLabel = 'Quads, Glutes & Core';
  } else if (rawName.includes('calf raise')) {
    poseKey = 'calfRaise'; prop = 'none'; muscleLabel = 'Calves & Ankles';
  } else if (rawName.includes('lateral lunge')) {
    poseKey = 'lateralLunge'; prop = 'none'; muscleLabel = 'Adductors, Glutes & Quads';
  } else if (rawName.includes('lunge') || rawName.includes('knee drive')) {
    poseKey = 'lunge'; prop = rawEq.includes('dumbbell') ? 'dumbbell' : 'none'; muscleLabel = 'Quads & Glutes';
  } else if (rawName.includes('romanian deadlift') || rawName.includes('rdl') || rawName.includes('deadlift')) {
    poseKey = 'deadlift';
    prop = rawName.includes('db') || rawName.includes('dumbbell') ? 'dumbbell' : 'barbell';
    muscleLabel = 'Hamstrings, Glutes & Back';
  } else if (rawName.includes('kettlebell swing') || rawName.includes('kb swing')) {
    poseKey = 'kettlebellSwing'; prop = 'kettlebell'; muscleLabel = 'Posterior Chain & Power';
  } else if (rawName.includes('turkish get-up') || rawName.includes('turkish get up')) {
    poseKey = 'turkishGetup'; prop = 'kettlebell'; muscleLabel = 'Shoulders, Core & Mobility';
  } else if (rawName.includes('pallof')) {
    poseKey = 'pallofPress'; prop = 'cable'; muscleLabel = 'Obliques & Anti-Rotation Core';
  } else if (rawName.includes('floor press')) {
    poseKey = 'floorPress'; prop = 'dumbbell'; muscleLabel = 'Chest, Shoulders & Triceps';
  } else if (rawName.includes('incline') && (rawName.includes('bench') || rawName.includes('db press') || rawName.includes('press')) && !rawName.includes('push')) {
    poseKey = 'benchPress'; prop = 'bench'; muscleLabel = 'Upper Chest & Shoulders';
  } else if (rawName.includes('bench press') || rawName.includes('chest press') || rawName.includes('barbell bench')) {
    poseKey = 'benchPress'; prop = 'bench'; muscleLabel = 'Chest, Anterior Delts & Triceps';
  } else if (rawName.includes('pike push')) {
    poseKey = 'pikePushup'; prop = 'mat'; muscleLabel = 'Shoulders & Triceps';
  } else if (rawName.includes('wall push-up') || rawName.includes('wall push up')) {
    poseKey = 'wallPushup'; prop = 'wall'; muscleLabel = 'Chest & Arms';
  } else if (rawName.includes('incline push-up') || rawName.includes('incline push up')) {
    poseKey = 'inclinePushup'; prop = 'bench'; muscleLabel = 'Chest & Core';
  } else if (rawName.includes('push-up') || rawName.includes('push up') || rawName.includes('press-up') || rawName.includes('diamond press')) {
    poseKey = 'pushup'; prop = 'mat'; muscleLabel = 'Chest, Triceps & Core';
  } else if (rawName.includes('dip')) {
    poseKey = 'dip'; prop = 'bar'; muscleLabel = 'Chest & Triceps';
  } else if (rawName.includes('lateral raise')) {
    poseKey = 'lateralRaise'; prop = 'dumbbell'; muscleLabel = 'Lateral Deltoids';
  } else if (rawName.includes('shoulder press') || rawName.includes('overhead press') || rawName.includes('push press')) {
    poseKey = 'shoulderPress';
    prop = rawName.includes('db') || rawName.includes('dumbbell') ? 'dumbbell' : 'barbell';
    muscleLabel = 'Shoulders & Triceps';
  } else if (rawName.includes('biceps curl') || rawName.includes('bicep curl')) {
    poseKey = 'bicepCurl'; prop = 'dumbbell'; muscleLabel = 'Biceps & Forearms';
  } else if (rawName.includes('triceps')) {
    poseKey = 'tricepsExt'; prop = 'cable'; muscleLabel = 'Triceps';
  } else if (rawName.includes('lat pulldown')) {
    poseKey = 'latPulldown'; prop = 'cable'; muscleLabel = 'Lats & Upper Back';
  } else if (rawName.includes('pull-up') || rawName.includes('pull up')) {
    poseKey = 'pullup'; prop = 'bar'; muscleLabel = 'Lats, Biceps & Grip';
  } else if (rawName.includes('rowing machine')) {
    poseKey = 'rowing'; prop = 'rower'; muscleLabel = 'Back, Legs & Cardio';
  } else if (rawName.includes('seated cable row') || rawName.includes('seated row')) {
    poseKey = 'seatedRow'; prop = 'cable'; muscleLabel = 'Mid-Back, Lats & Biceps';
  } else if (rawName.includes('cable row') || rawName.includes('barbell row') || rawName.includes('dumbbell row') || rawName.includes('doorframe row') || rawName.includes('y-t-w-l')) {
    poseKey = 'row';
    prop = rawName.includes('barbell') ? 'barbell' : rawName.includes('cable') ? 'cable' : 'dumbbell';
    muscleLabel = 'Upper Back & Rear Delts';
  } else if (rawName.includes('farmer carry')) {
    poseKey = 'carry'; prop = 'dumbbell'; muscleLabel = 'Grip, Traps & Core';
  } else if (rawName.includes('battle rope')) {
    poseKey = 'battleRope'; prop = 'rope'; muscleLabel = 'Shoulders, Arms & Conditioning';
  } else if (rawName.includes('jump rope')) {
    poseKey = 'jumpRope'; prop = 'jumpRope'; muscleLabel = 'Calves & Cardio Power';
  } else if (rawName.includes('dead bug')) {
    poseKey = 'deadBug'; prop = 'mat'; muscleLabel = 'Deep Core Stability';
  } else if (rawName.includes('bird dog')) {
    poseKey = 'birdDog'; prop = 'mat'; muscleLabel = 'Core, Glutes & Lower Back';
  } else if (rawName.includes('side plank')) {
    poseKey = 'sidePlank'; prop = 'mat'; muscleLabel = 'Obliques & Lateral Hip';
  } else if (rawName.includes('hollow body')) {
    poseKey = 'hollowHold'; prop = 'mat'; muscleLabel = 'Anterior Core';
  } else if (rawName.includes('crunch') || rawName.includes('sit-up')) {
    poseKey = 'crunch'; prop = 'mat'; muscleLabel = 'Abdominals';
  } else if (rawName.includes('shoulder tap')) {
    poseKey = 'plank'; prop = 'mat'; muscleLabel = 'Core & Shoulder Stability';
  } else if (rawName.includes('plank')) {
    poseKey = 'plank'; prop = 'mat'; muscleLabel = 'Core, Shoulders & Trunk';
  } else if (rawName.includes('mountain climber')) {
    poseKey = 'mountainClimber'; prop = 'mat'; muscleLabel = 'Core & Conditioning';
  } else if (rawName.includes('burpee') && rawName.includes('smash')) {
    poseKey = 'badmintonSmash'; prop = 'racket'; muscleLabel = 'Power & Conditioning';
  } else if (rawName.includes('burpee')) {
    poseKey = 'burpee'; prop = 'mat'; muscleLabel = 'Full-Body Conditioning';
  } else if (rawName.includes('stationary bike') || rawName.includes('bike interval')) {
    poseKey = 'cycling'; prop = 'bike'; muscleLabel = 'Quads, Glutes & Cardio';
  } else if (rawName.includes('treadmill brisk walk') || rawName.includes('outdoor walk') || rawName.includes('brisk walk') || rawName.includes('walking') || rawName.includes('easy jog') || rawName.includes('treadmill jog')) {
    poseKey = 'jog'; prop = 'none'; muscleLabel = 'Cardio & Endurance';
  }

  // ── 3. SPORT-SPECIFIC SKILL DRILLS ──
  else if (rawName.includes('pogo') || rawName.includes('jump') || rawName.includes('bounds') || rawName.includes('landing') || rawName.includes('takeoff') || rawName.includes('slam')) {
    poseKey = 'burpeeJump'; prop = 'cone'; muscleLabel = 'Explosive Power & Elasticity';
  } else if (rawName.includes('shot put') || rawName.includes('rotational throw') || rawName.includes('wall spin') || rawName.includes('release angle') || rawName.includes('pressure throw') || rawName.includes('fatigue set') || rawName.includes('mirror rep') || rawName.includes('delivery & technique')) {
    poseKey = 'shotPutThrow'; prop = 'shotput'; muscleLabel = 'Hips, Chest & Explosive Press';
  } else if (rawName.includes('bowl') || rawName.includes('spin release')) {
    poseKey = 'cricketBowl'; prop = 'ball'; muscleLabel = 'Shoulders, Core & Stride';
  } else if (rawName.includes('keeper') || rawName.includes('wicketkeep') || rawName.includes('reaction ball') || rawName.includes('deflection') || rawName.includes('catching')) {
    poseKey = 'cricketKeep'; prop = 'ball'; muscleLabel = 'Reflexes, Quads & Hands';
  } else if (rawName.includes('batter') || rawName.includes('batting') || rawName.includes('cricket')) {
    poseKey = 'cricketBat'; prop = 'bat'; muscleLabel = 'Coordination & Rotational Core';
  } else if (rawName.includes('smash') || rawName.includes('shuttle drop') || rawName.includes('drop shot') || rawName.includes('badminton') || rawName.includes('hidden serve')) {
    poseKey = 'badmintonSmash'; prop = 'racket'; muscleLabel = 'Shoulders, Legs & Agility';
  } else if (rawName.includes('serve') || rawName.includes('volley') || rawName.includes('rally') || rawName.includes('crosscourt') || rawName.includes('poaching') || rawName.includes('baseline') || rawName.includes('down-the-line') || rawName.includes('tennis')) {
    poseKey = 'tennisServe'; prop = 'racket'; muscleLabel = 'Forearm, Core & Footwork';
  } else if (rawName.includes('sprint') || rawName.includes('run') || rawName.includes('ladder') || rawName.includes('cone') || rawName.includes('agility') || rawName.includes('zig-zag') || rawName.includes('shuttle') || rawName.includes('flying start') || rawName.includes('stride') || rawName.includes('approach')) {
    poseKey = 'sprint';
    prop = rawName.includes('cone') || rawName.includes('ladder') || rawName.includes('zig-zag') ? 'cone' : 'none';
    muscleLabel = 'Speed, Agility & Cardio';
  } else if (rawName.includes('swim') || rawName.includes('freestyle') || rawName.includes('backstroke') || rawName.includes('breaststroke') || rawName.includes('butterfly') || rawName.includes('medley') || rawName.includes('open water')) {
    poseKey = 'swimStroke'; prop = 'pool'; environment = 'pool'; muscleLabel = 'Lats, Shoulders & Endurance';
  } else if (rawName.includes('cycling') || rawName.includes('mtb') || rawName.includes('cyclocross') || rawName.includes('bmx') || rawName.includes('gravel') || rawName.includes('para-cycling') || rawName.includes('bike')) {
    poseKey = 'cycling'; prop = 'bike'; muscleLabel = 'Quads, Glutes & Cardio';
  } else if (rawName.includes('stretch') || rawName.includes('foam') || rawName.includes('flexibility') || rawName.includes('mobility') || rawName.includes('recovery')) {
    poseKey = 'seatedBend'; prop = 'mat'; muscleLabel = 'Flexibility & Recovery';
  } else if (rawName.includes('hydrotherapy') || rawName.includes('massage')) {
    poseKey = 'savasana'; prop = 'mat'; muscleLabel = 'Recovery & Relaxation';
  } else if (rawName.includes('nutritional') || rawName.includes('rest')) {
    poseKey = 'easyPose'; prop = 'mat'; muscleLabel = 'Recovery & Readiness';
  }
  // Sport category fallback only if drill name itself was generic
  else if (fullText.includes('cricket')) {
    poseKey = nameAndCat.includes('bowl') ? 'cricketBowl' : nameAndCat.includes('keeper') ? 'cricketKeep' : 'cricketBat';
    prop = poseKey === 'cricketBat' ? 'bat' : 'ball';
    muscleLabel = 'Cricket Athletic Control';
  } else if (fullText.includes('badminton')) {
    poseKey = 'badmintonSmash'; prop = 'racket'; muscleLabel = 'Shoulders, Legs & Agility';
  } else if (fullText.includes('tennis')) {
    poseKey = 'tennisServe'; prop = 'racket'; muscleLabel = 'Forearm, Core & Footwork';
  } else if (fullText.includes('swimming')) {
    poseKey = 'swimStroke'; prop = 'pool'; environment = 'pool'; muscleLabel = 'Lats, Shoulders & Endurance';
  } else if (fullText.includes('cycling')) {
    poseKey = 'cycling'; prop = 'bike'; muscleLabel = 'Quads, Glutes & Cardio';
  } else if (fullText.includes('shot put')) {
    poseKey = 'shotPutThrow'; prop = 'shotput'; muscleLabel = 'Hips, Chest & Explosive Press';
  } else if (fullText.includes('long jump')) {
    poseKey = 'burpeeJump'; prop = 'cone'; muscleLabel = 'Explosive Power';
  }

  return { poseKey, prop, muscleLabel, environment };
}

export function buildDefaultStages(activity = {}) {
  const name = activity.name || 'Exercise';
  const instructions = Array.isArray(activity.instructions)
    ? activity.instructions
    : typeof activity.instructions === 'string' && activity.instructions.trim()
      ? activity.instructions.split(/\.\s+/).filter(Boolean).slice(0, 3)
      : [];

  if (Array.isArray(activity.visualStages) && activity.visualStages.length) {
    return activity.visualStages;
  }

  const desc = activity.description || activity.athleteBenefit || activity.racerBenefit || activity.swimmerBenefit || '';
  return [
    {
      label: 'Starting Alignment',
      instruction: `Set up comfortably for ${name}${activity.equipment ? ` using ${activity.equipment}` : ''}. Brace your core and align joints before starting.`,
    },
    {
      label: 'Peak Execution',
      instruction: instructions[0] || desc || `Move smoothly through the main phase of ${name} with controlled breathing and steady balance.`,
    },
    {
      label: 'Controlled Return',
      instruction: instructions[1] || 'Return smoothly to the start position, maintain posture control, and pause before the next repetition or rest.',
    },
  ];
}
