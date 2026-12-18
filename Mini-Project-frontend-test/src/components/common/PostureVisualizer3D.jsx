import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { buildDefaultStages, resolveActivityVisual } from '../../utils/postureCatalog';
import {
  computeRigPoints3D,
  interpolatePose3D,
  resolveMuscleHighlights,
} from '../../utils/posture3DCatalog';

const CAMERA_PRESETS = {
  hero: { label: '3/4 Studio', pos: [2.25, 1.5, 2.55], target: [0, 0.85, 0] },
  front: { label: 'Front', pos: [0, 1.18, 3.1], target: [0, 0.85, 0] },
  side: { label: 'Side', pos: [3.15, 1.12, 0.05], target: [0, 0.82, 0] },
  top: { label: 'Top', pos: [0.05, 3.45, 0.72], target: [0, 0.55, 0] },
};

function degBetween(a, b, c) {
  const v1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const v2 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
  const m1 = Math.hypot(...v1) || 1;
  const m2 = Math.hypot(...v2) || 1;
  const cos = Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (m1 * m2)));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

function createAthleteRig(highlights) {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe6ad88,
    roughness: 0.42,
    metalness: 0.04,
  });
  const skinShadeMat = new THREE.MeshStandardMaterial({
    color: 0xd6966f,
    roughness: 0.46,
    metalness: 0.04,
  });

  const cyanGlow = new THREE.Color(0x22d3ee);
  const orangeGlow = new THREE.Color(0xf97316);
  const emeraldGlow = new THREE.Color(0x10b981);
  const indigoGlow = new THREE.Color(0x818cf8);

  const jerseyBase = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.4,
    metalness: 0.16,
  });

  const makeGlowZone = (active, baseColor, glowColor = cyanGlow, intensity = 0.5) =>
    new THREE.MeshStandardMaterial({
      color: active ? glowColor : baseColor,
      emissive: active ? glowColor : new THREE.Color(0x000000),
      emissiveIntensity: active ? intensity : 0,
      roughness: active ? 0.28 : 0.44,
      metalness: active ? 0.22 : 0.08,
    });

  const shortsMat = new THREE.MeshStandardMaterial({
    color: highlights.glutes ? 0x4338ca : 0x0f172a,
    emissive: highlights.glutes ? indigoGlow : new THREE.Color(0x000000),
    emissiveIntensity: highlights.glutes ? 0.34 : 0,
    roughness: 0.5,
    metalness: 0.12,
  });

  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.08 });
  const soleMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: new THREE.Color(0xea580c),
    emissiveIntensity: 0.28,
    roughness: 0.36,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.7 });
  const bandMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: orangeGlow,
    emissiveIntensity: 0.38,
    roughness: 0.3,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: cyanGlow,
    emissiveIntensity: 0.3,
    roughness: 0.32,
  });

  const pulseMaterials = [];
  const registerGlow = (mat) => {
    if (mat.emissiveIntensity > 0) pulseMaterials.push(mat);
    return mat;
  };

  // Pelvis & Glutes
  const pelvis = new THREE.Group();
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.128, 0.09, 10, 20), shortsMat);
  pelvisMesh.rotation.z = Math.PI / 2;
  pelvisMesh.scale.set(0.86, 1.0, 0.8);
  pelvisMesh.castShadow = true;
  pelvis.add(pelvisMesh);

  const gluteMat = registerGlow(makeGlowZone(highlights.glutes, 0x111827, indigoGlow, 0.48));
  [-0.068, 0.068].forEach((x) => {
    const glute = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 14), gluteMat);
    glute.scale.set(0.95, 1.02, 0.85);
    glute.position.set(x, -0.02, -0.065);
    glute.castShadow = true;
    pelvis.add(glute);
  });

  const waistband = new THREE.Mesh(new THREE.TorusGeometry(0.132, 0.014, 8, 28), bandMat);
  waistband.rotation.x = Math.PI / 2;
  waistband.position.y = 0.075;
  waistband.scale.set(1.14, 0.78, 1);
  pelvis.add(waistband);

  // Spine / Torso (ribcage, abs, traps, pecs, lats)
  const spine = new THREE.Group();
  spine.position.set(0, 0.06, 0);
  pelvis.add(spine);

  const absMat = registerGlow(makeGlowZone(highlights.core, 0x1e293b, emeraldGlow, 0.46));
  const absMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.146, 0.124, 0.22, 22), absMat);
  absMesh.position.y = 0.11;
  absMesh.scale.set(1.08, 1, 0.76);
  absMesh.castShadow = true;
  spine.add(absMesh);

  // Sculpted abdominal / oblique segments
  [-0.055, 0.055].forEach((x) => {
    [0.065, 0.135, 0.20].forEach((y) => {
      const abSeg = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), absMat);
      abSeg.scale.set(1.1, 0.65, 0.48);
      abSeg.position.set(x, y, 0.095);
      spine.add(abSeg);
    });
  });

  const chestMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.148, 0.26, 24), jerseyBase);
  chestMesh.position.y = 0.32;
  chestMesh.scale.set(1.18, 1, 0.78);
  chestMesh.castShadow = true;
  spine.add(chestMesh);

  // Trapezius slope into neck
  const trapsMat = highlights.back
    ? registerGlow(makeGlowZone(true, 0x1d4ed8, cyanGlow, 0.46))
    : jerseyBase;
  const traps = new THREE.Mesh(new THREE.ConeGeometry(0.175, 0.14, 18), trapsMat);
  traps.scale.set(1.18, 0.85, 0.65);
  traps.position.set(0, 0.46, -0.01);
  spine.add(traps);

  // Sculpted pectoral plates
  const chestMat = registerGlow(makeGlowZone(highlights.chest, 0x1e40af, orangeGlow, 0.52));
  [-0.082, 0.082].forEach((x) => {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), chestMat);
    pec.scale.set(1.12, 0.74, 0.56);
    pec.position.set(x, 0.335, 0.112);
    spine.add(pec);
  });

  // Sculpted latissimus / upper-back plates
  const backMat = registerGlow(makeGlowZone(highlights.back, 0x1e3a8a, cyanGlow, 0.5));
  [-0.075, 0.075].forEach((x) => {
    const lat = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.14, 10, 14), backMat);
    lat.scale.set(1.15, 1.0, 0.46);
    lat.rotation.z = x > 0 ? -0.18 : 0.18;
    lat.position.set(x, 0.315, -0.105);
    spine.add(lat);
  });

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.013, 8, 24), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.452, 0);
  collar.scale.set(1.15, 0.85, 1);
  spine.add(collar);

  const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.01, 8, 28), bandMat);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.y = 0.39;
  stripe.scale.set(1.16, 0.76, 1);
  spine.add(stripe);

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.46, 0);
  spine.add(neck);

  const neckMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.055, 8, 14), skinMat);
  neckMesh.position.y = 0.045;
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.145, 0);
  neck.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 22), skinMat);
  headMesh.scale.set(0.9, 1.1, 0.98);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Sculpted jaw/chin contour
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), skinShadeMat);
  jaw.scale.set(0.92, 0.75, 0.95);
  jaw.position.set(0, -0.055, 0.035);
  head.add(jaw);

  [-0.104, 0.104].forEach((x) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 10), skinShadeMat);
    ear.scale.set(0.5, 1, 0.8);
    ear.position.set(x, -0.004, -0.005);
    head.add(ear);
  });

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.116, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.y = 0.018;
  hairCap.scale.set(0.92, 1.06, 1.0);
  head.add(hairCap);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.107, 0.014, 8, 26), bandMat);
  headband.rotation.x = Math.PI / 2;
  headband.position.y = 0.036;
  headband.scale.set(0.93, 1.02, 1);
  head.add(headband);

  [-0.035, 0.035].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), hairMat);
    eye.position.set(x, 0.006, 0.102);
    head.add(eye);
  });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.034, 10), skinShadeMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.012, 0.116);
  head.add(nose);

  // Arms builder (Deltoid + Bicep/Tricep bellies + Forearm + Articulated Hand)
  const shoulderMat = registerGlow(makeGlowZone(highlights.shoulders, 0xe6ad88, cyanGlow, 0.52));
  const armMat = registerGlow(makeGlowZone(highlights.arms, 0xe6ad88, cyanGlow, 0.48));

  function buildArm(sideSign) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sideSign * 0.228, 0.41, 0);
    spine.add(shoulder);

    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 16), shoulderMat);
    delt.scale.set(1.06, 1.15, 0.98);
    delt.castShadow = true;
    shoulder.add(delt);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.19, 8, 16), armMat);
    upperArm.position.y = -0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    // Bicep & tricep sculpted bellies
    const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.046, 14, 12), armMat);
    bicep.scale.set(0.95, 1.55, 1.05);
    bicep.position.set(0, -0.14, 0.018);
    shoulder.add(bicep);

    const elbow = new THREE.Group();
    elbow.position.set(0, -0.28, 0);
    shoulder.add(elbow);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.041, 14, 12), skinShadeMat);
    elbow.add(elbowCap);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.19, 8, 14), armMat);
    forearm.position.y = -0.13;
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Group();
    hand.position.set(0, -0.26, 0);
    elbow.add(hand);

    const wristBand = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 16), trimMat);
    wristBand.rotation.x = Math.PI / 2;
    wristBand.position.y = 0.025;
    hand.add(wristBand);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.064, 0.056), skinMat);
    palm.position.y = -0.022;
    palm.castShadow = true;
    hand.add(palm);

    const fingers = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.052, 0.05), skinShadeMat);
    fingers.position.set(0, -0.072, 0.004);
    hand.add(fingers);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.026, 6, 8), skinMat);
    thumb.position.set(0, -0.032, 0.036);
    thumb.rotation.x = 0.45;
    hand.add(thumb);

    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // Legs builder (Quads sweep + Hamstring + Knee + Gastrocnemius calf + Detailed Sneaker)
  const quadMat = registerGlow(makeGlowZone(highlights.quads, 0xe6ad88, cyanGlow, 0.48));
  const calfMat = skinMat;

  function buildLeg(sideSign) {
    const hip = new THREE.Group();
    hip.position.set(sideSign * 0.105, -0.05, 0);
    pelvis.add(hip);

    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 14), shortsMat);
    hip.add(hipCap);

    const shortLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.072, 0.175, 16), shortsMat);
    shortLeg.position.y = -0.085;
    shortLeg.castShadow = true;
    hip.add(shortLeg);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.28, 10, 18), quadMat);
    thigh.position.y = -0.205;
    thigh.castShadow = true;
    hip.add(thigh);

    // Quad sweep belly
    const quadBelly = new THREE.Mesh(new THREE.SphereGeometry(0.064, 14, 12), quadMat);
    quadBelly.scale.set(0.95, 1.9, 0.95);
    quadBelly.position.set(0, -0.21, 0.02);
    hip.add(quadBelly);

    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), skinShadeMat);
    knee.add(kneeCap);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.043, 0.29, 10, 16), calfMat);
    shin.position.y = -0.195;
    shin.castShadow = true;
    knee.add(shin);

    // Calf gastrocnemius belly
    const calfBelly = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), calfMat);
    calfBelly.scale.set(0.95, 1.65, 1.02);
    calfBelly.position.set(0, -0.145, -0.022);
    knee.add(calfBelly);

    const ankle = new THREE.Group();
    ankle.position.set(0, -0.39, 0);
    knee.add(ankle);

    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.04, 0.048, 14), shoeMat);
    sock.position.y = 0.008;
    ankle.add(sock);

    const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.115, 8, 14), shoeMat);
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.position.set(0, -0.025, 0.046);
    shoeUpper.scale.set(1.02, 0.72, 1);
    shoeUpper.castShadow = true;
    ankle.add(shoeUpper);

    const heelCounter = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.046, 0.05), trimMat);
    heelCounter.position.set(0, -0.025, -0.028);
    ankle.add(heelCounter);

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.024, 0.205), soleMat);
    shoeSole.position.set(0, -0.058, 0.044);
    shoeSole.castShadow = true;
    ankle.add(shoeSole);

    return { hip, knee, ankle, shoeSole };
  }

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  const contactProbes = [
    leftLeg.shoeSole,
    rightLeg.shoeSole,
    leftLeg.knee,
    rightLeg.knee,
    leftArm.hand,
    rightArm.hand,
    pelvisMesh,
    headMesh,
  ];

  // Live 3D Biomechanical Alignment Guides (spine vector + joint tracking rings)
  const guideGroup = new THREE.Group();
  const spineGuideLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]),
    new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.75 })
  );
  guideGroup.add(spineGuideLine);

  const jointRings = [];
  for (let i = 0; i < 4; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.006, 8, 24),
      new THREE.MeshBasicMaterial({ color: i < 2 ? 0xf97316 : 0x22d3ee, transparent: true, opacity: 0.85 })
    );
    ring.rotation.y = Math.PI / 2;
    guideGroup.add(ring);
    jointRings.push(ring);
  }

  return {
    root,
    pelvis,
    spine,
    neck,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    contactProbes,
    pulseMaterials,
    guideGroup,
    spineGuideLine,
    jointRings,
  };
}

function createPropMesh(prop, poseKey) {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.22 });
  const plateIndigo = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.32, metalness: 0.22 });
  const plateOrange = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.22 });
  const darkPad = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 });
  const stumpMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });

  const makeDumbbell = () => {
    const db = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 12), steel);
    bar.rotation.z = Math.PI / 2;
    db.add(bar);
    [-0.1, 0.1].forEach((x) => {
      const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.054, 6), plateIndigo);
      hex.rotation.z = Math.PI / 2;
      hex.position.x = x;
      hex.castShadow = true;
      db.add(hex);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.058, 12), plateOrange);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = x;
      db.add(cap);
    });
    return db;
  };

  const makeBarbell = (width = 1.28) => {
    const bb = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, width, 14), steel);
    shaft.rotation.z = Math.PI / 2;
    shaft.castShadow = true;
    bb.add(shaft);
    [-1, 1].forEach((dir) => {
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.044, 24), plateIndigo);
      p1.rotation.z = Math.PI / 2;
      p1.position.x = dir * (width / 2 - 0.1);
      p1.castShadow = true;
      bb.add(p1);
      const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.036, 24), plateOrange);
      p2.rotation.z = Math.PI / 2;
      p2.position.x = dir * (width / 2 - 0.04);
      p2.castShadow = true;
      bb.add(p2);
    });
    return bb;
  };

  switch (prop) {
    case 'mat': {
      const mat = new THREE.Mesh(
        new THREE.BoxGeometry(0.96, 0.022, 1.92),
        new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.78 })
      );
      mat.position.y = 0.011;
      mat.receiveShadow = true;
      group.add(mat);
      const alignLine = new THREE.Mesh(
        new THREE.BoxGeometry(0.02, 0.024, 1.6),
        new THREE.MeshStandardMaterial({ color: 0x2dd4bf, emissive: new THREE.Color(0x0d9488), emissiveIntensity: 0.4 })
      );
      alignLine.position.y = 0.012;
      group.add(alignLine);
      break;
    }
    case 'bench': {
      const benchZ =
        poseKey === 'hipThrust'
          ? -0.62
          : poseKey === 'bulgarianSplitSquat' || poseKey === 'pistolSquat'
            ? -0.58
            : poseKey === 'inclinePushup'
              ? 0.56
              : -0.18;
      const benchLen = poseKey === 'benchPress' ? 1.32 : 0.72;
      const benchW = poseKey === 'hipThrust' ? 0.92 : 0.36;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(benchW, 0.08, benchLen), darkPad);
      pad.position.set(0, 0.42, benchZ);
      pad.castShadow = true;
      group.add(pad);
      [-0.36, 0.36].forEach((offset) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(Math.min(benchW - 0.06, 0.3), 0.38, 0.06), steel);
        leg.position.set(0, 0.19, benchZ + offset * (benchLen / 1.2));
        leg.castShadow = true;
        group.add(leg);
      });
      if (poseKey === 'benchPress') {
        group.userData.handBarbell = makeBarbell(1.24);
        [-0.48, 0.48].forEach((x) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.05, 10), steel);
          post.position.set(x, 0.525, -0.78);
          post.castShadow = true;
          group.add(post);
          const jCup = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.08), plateOrange);
          jCup.position.set(x, 0.96, -0.76);
          group.add(jCup);
        });
      }
      break;
    }
    case 'barbell': {
      group.userData.handBarbell = makeBarbell(1.3);
      group.userData.attachToBack = poseKey === 'squat';
      break;
    }
    case 'dumbbell': {
      group.userData.leftDumbbell = makeDumbbell();
      group.userData.rightDumbbell = makeDumbbell();
      break;
    }
    case 'kettlebell': {
      const kb = new THREE.Group();
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 16), plateIndigo);
      bell.position.y = -0.075;
      bell.castShadow = true;
      kb.add(bell);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.015, 10, 20, Math.PI), steel);
      handle.position.y = 0.01;
      kb.add(handle);
      group.userData.rightAttachment = kb;
      break;
    }
    case 'cable': {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.14), darkPad);
      const towerZ = poseKey === 'pallofPress' ? -0.95 : poseKey === 'seatedRow' ? 1.15 : 0.95;
      const pulleyY = poseKey === 'pallofPress' ? 0.95 : poseKey === 'seatedRow' ? 0.68 : 2.15;
      tower.position.set(0, 1.125, towerZ);
      tower.castShadow = true;
      group.add(tower);
      const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16), plateOrange);
      pulley.rotation.z = Math.PI / 2;
      const pulleyPos = new THREE.Vector3(0, pulleyY, towerZ > 0 ? towerZ - 0.07 : towerZ + 0.07);
      pulley.position.copy(pulleyPos);
      group.add(pulley);
      const cableLineGeo = new THREE.BufferGeometry().setFromPoints([pulleyPos, new THREE.Vector3(0, 1.2, 0)]);
      const cableLine = new THREE.Line(
        cableLineGeo,
        new THREE.LineBasicMaterial({ color: 0x22d3ee, linewidth: 2 })
      );
      group.add(cableLine);
      group.userData.cableLine = cableLine;
      group.userData.pulleyPos = pulleyPos;
      break;
    }
    case 'bar': {
      const barY = poseKey === 'dip' ? 1.16 : 2.22;
      if (poseKey === 'dip') {
        [-0.3, 0.3].forEach((x) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, barY, 12), steel);
          post.position.set(x, barY / 2, -0.2);
          group.add(post);
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.65, 12), plateOrange);
          rail.rotation.x = Math.PI / 2;
          rail.position.set(x, barY, 0.05);
          group.add(rail);
        });
      } else {
        [-0.64, 0.64].forEach((x) => {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, barY + 0.05, 12), steel);
          post.position.set(x, (barY + 0.05) / 2, 0);
          group.add(post);
        });
        const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.38, 14), plateOrange);
        cross.rotation.z = Math.PI / 2;
        cross.position.set(0, barY, 0);
        cross.castShadow = true;
        group.add(cross);
      }
      break;
    }
    case 'sled': {
      const footPlate = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.48, 0.06), plateIndigo);
      footPlate.position.set(0, 0.48, 0.85);
      footPlate.rotation.x = -0.35;
      footPlate.castShadow = true;
      group.add(footPlate);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.95), darkPad);
      seat.position.set(0, 0.62, -0.25);
      seat.rotation.x = -0.82;
      group.add(seat);
      break;
    }
    case 'wall': {
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 2.05, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x334155, transparent: true, opacity: 0.48, roughness: 0.25 })
      );
      wall.position.set(0, 1.02, poseKey === 'wallPushup' ? 0.66 : -0.26);
      group.add(wall);
      break;
    }
    case 'bat': {
      const bat = new THREE.Group();
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.26, 10), darkPad);
      grip.position.y = 0.08;
      bat.add(grip);
      const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.08, 0.036), woodMat);
      shoulder.position.y = -0.09;
      bat.add(shoulder);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.56, 0.032), woodMat);
      blade.position.y = -0.41;
      blade.castShadow = true;
      bat.add(blade);
      const spineRidge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.52, 0.044), stumpMat);
      spineRidge.position.y = -0.41;
      bat.add(spineRidge);
      group.add(bat);
      group.userData.cricketBatMesh = bat;

      [-0.12, 0, 0.12].forEach((x) => {
        const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.72, 10), stumpMat);
        stump.position.set(x, 0.36, -0.68);
        stump.castShadow = true;
        group.add(stump);
      });
      const bails = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 8), woodMat);
      bails.rotation.z = Math.PI / 2;
      bails.position.set(0, 0.73, -0.68);
      group.add(bails);

      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 16, 14),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.32 })
      );
      ball.position.set(0.35, 0.42, 0.75);
      ball.castShadow = true;
      group.add(ball);
      break;
    }
    case 'racket': {
      const racket = new THREE.Group();
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.015, 0.14, 10), darkPad);
      grip.position.y = -0.04;
      racket.add(grip);
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.24, 10), plateIndigo);
      shaft.position.y = -0.22;
      racket.add(shaft);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 10, 28), plateOrange);
      hoop.scale.set(0.84, 1.18, 1);
      hoop.position.y = -0.46;
      hoop.castShadow = true;
      racket.add(hoop);
      const meshStrings = new THREE.Mesh(
        new THREE.CircleGeometry(0.105, 18),
        new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          transparent: true,
          opacity: 0.35,
          wireframe: true,
          side: THREE.DoubleSide,
        })
      );
      meshStrings.scale.set(0.84, 1.18, 1);
      meshStrings.position.y = -0.46;
      racket.add(meshStrings);
      racket.rotation.x = -0.22;
      group.userData.rightAttachment = racket;

      const shuttle = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 14, 12),
        new THREE.MeshStandardMaterial({
          color: 0xa3e635,
          emissive: new THREE.Color(0x65a30d),
          emissiveIntensity: 0.45,
        })
      );
      shuttle.position.set(-0.24, 2.02, 0.35);
      group.add(shuttle);
      break;
    }
    case 'ball': {
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.046, 16, 14),
        new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.28 })
      );
      group.userData.rightAttachment = ball;
      break;
    }
    case 'shotput': {
      const shot = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 18, 16),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.2 })
      );
      group.userData.rightAttachment = shot;
      break;
    }
    case 'pool': {
      const water = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, 0.36, 2.35),
        new THREE.MeshStandardMaterial({
          color: 0x06b6d4,
          transparent: true,
          opacity: 0.34,
          roughness: 0.1,
          metalness: 0.18,
        })
      );
      water.position.set(0, 0.34, 0);
      group.add(water);
      [-0.65, 0.65].forEach((x) => {
        const lane = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.25, 8), plateOrange);
        lane.rotation.x = Math.PI / 2;
        lane.position.set(x, 0.52, 0);
        group.add(lane);
      });
      break;
    }
    case 'bike': {
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
      const wheels = [];
      [-0.52, 0.52].forEach((z) => {
        const wg = new THREE.Group();
        wg.position.set(0, 0.34, z);
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 12, 28), wheelMat);
        tire.rotation.y = Math.PI / 2;
        tire.castShadow = true;
        wg.add(tire);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.012, 8, 24), plateOrange);
        rim.rotation.y = Math.PI / 2;
        wg.add(rim);
        for (let i = 0; i < 4; i++) {
          const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.56, 6), steel);
          spoke.rotation.x = (i * Math.PI) / 4;
          wg.add(spoke);
        }
        group.add(wg);
        wheels.push(wg);
      });
      group.userData.bikeWheels = wheels;

      const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.62, 10), plateIndigo);
      topTube.rotation.x = Math.PI / 2;
      topTube.position.set(0, 0.72, 0.1);
      group.add(topTube);
      const downTube = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 10), plateIndigo);
      downTube.position.set(0, 0.52, 0.18);
      downTube.rotation.x = -0.68;
      group.add(downTube);
      const seatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.55, 10), steel);
      seatPost.position.set(0, 0.62, -0.18);
      group.add(seatPost);
      const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.24), darkPad);
      saddle.position.set(0, 0.88, -0.18);
      group.add(saddle);
      const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 10), steel);
      handlebar.rotation.z = Math.PI / 2;
      handlebar.position.set(0, 0.92, 0.42);
      group.add(handlebar);

      const crankGroup = new THREE.Group();
      crankGroup.position.set(0, 0.34, 0.02);
      const bbRing = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 18), plateOrange);
      bbRing.rotation.z = Math.PI / 2;
      crankGroup.add(bbRing);
      [-1, 1].forEach((side) => {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.025), steel);
        arm.position.set(side * 0.11, side * 0.07, 0);
        crankGroup.add(arm);
        const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.09), darkPad);
        pedal.position.set(side * 0.14, side * 0.14, 0);
        crankGroup.add(pedal);
      });
      group.add(crankGroup);
      group.userData.bikeCrank = crankGroup;
      break;
    }
    case 'rower': {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 1.55), steel);
      rail.position.set(0, 0.26, 0.15);
      group.add(rail);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.26), darkPad);
      seat.position.set(0, 0.33, -0.1);
      group.add(seat);
      group.userData.rowerSeat = seat;
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20), plateIndigo);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.48, 0.95);
      group.add(wheel);
      const rowerLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.56, 0.85), new THREE.Vector3(0, 0.72, 0.2)]),
        new THREE.LineBasicMaterial({ color: 0xf97316, linewidth: 2 })
      );
      group.add(rowerLine);
      group.userData.rowerLine = rowerLine;
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 10), plateOrange);
      handle.rotation.z = Math.PI / 2;
      group.add(handle);
      group.userData.rowerHandle = handle;
      break;
    }
    case 'rope': {
      const makeRope = (xOffset) => {
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(xOffset, 0.9, 0.25),
          new THREE.Vector3(xOffset, 0.55, 0.7),
          new THREE.Vector3(xOffset, 0.1, 1.15),
        ]);
        return new THREE.Mesh(
          new THREE.TubeGeometry(curve, 16, 0.024, 8, false),
          new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.7 })
        );
      };
      group.add(makeRope(0.25));
      group.add(makeRope(-0.25));
      break;
    }
    case 'jumpRope': {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.01, 8, 40, Math.PI * 1.18),
        new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: new THREE.Color(0x06b6d4), emissiveIntensity: 0.4 })
      );
      arc.position.set(0, 0.88, 0);
      group.add(arc);
      group.userData.jumpRopeArc = arc;
      break;
    }
    case 'cone': {
      [-0.56, 0.56].forEach((x) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 16), plateOrange);
        cone.position.set(x, 0.14, 0.45);
        cone.castShadow = true;
        group.add(cone);
      });
      break;
    }
    default:
      break;
  }

  return group;
}

function applyPoseToRig(rig, pose, propGroup, phase, showGuides) {
  rig.root.rotation.set(pose.bodyPitch, pose.bodyYaw, pose.bodyRoll, 'YXZ');
  rig.spine.rotation.set(pose.torsoPitch, pose.torsoYaw, pose.torsoRoll, 'YXZ');
  rig.head.rotation.set(pose.headPitch, pose.headYaw, 0, 'YXZ');

  rig.leftArm.shoulder.rotation.set(pose.lShoulder[0], pose.lShoulder[1], pose.lShoulder[2], 'YXZ');
  rig.rightArm.shoulder.rotation.set(pose.rShoulder[0], pose.rShoulder[1], pose.rShoulder[2], 'YXZ');
  rig.leftArm.elbow.rotation.set(pose.lElbow, 0, 0);
  rig.rightArm.elbow.rotation.set(pose.rElbow, 0, 0);

  rig.leftLeg.hip.rotation.set(pose.lHip[0], pose.lHip[1], pose.lHip[2], 'YXZ');
  rig.rightLeg.hip.rotation.set(pose.rHip[0], pose.rHip[1], pose.rHip[2], 'YXZ');
  rig.leftLeg.knee.rotation.set(pose.lKnee, 0, 0);
  rig.rightLeg.knee.rotation.set(pose.rKnee, 0, 0);
  rig.leftLeg.ankle.rotation.set(pose.lAnkle, 0, 0);
  rig.rightLeg.ankle.rotation.set(pose.rAnkle, 0, 0);

  if (pose.autoGround) {
    rig.root.position.y = 1.2;
    rig.root.updateMatrixWorld(true);
    let minY = Infinity;
    const tempVec = new THREE.Vector3();
    const box = new THREE.Box3();
    for (const obj of rig.contactProbes) {
      box.setFromObject(obj);
      if (Number.isFinite(box.min.y)) {
        minY = Math.min(minY, box.min.y);
      } else {
        obj.getWorldPosition(tempVec);
        minY = Math.min(minY, tempVec.y);
      }
    }
    if (Number.isFinite(minY)) {
      rig.root.position.y += (pose.groundOffset || 0) - minY;
    }
  } else {
    rig.root.position.y = pose.hipY;
  }

  rig.root.updateMatrixWorld(true);

  if (propGroup?.userData?.handBarbell) {
    const bb = propGroup.userData.handBarbell;
    if (propGroup.userData.attachToBack) {
      const shoulderPos = new THREE.Vector3();
      rig.spine.getWorldPosition(shoulderPos);
      bb.position.set(shoulderPos.x, shoulderPos.y + 0.38, shoulderPos.z - 0.14);
      bb.rotation.set(0, pose.bodyYaw + pose.torsoYaw, 0);
    } else {
      const lPos = new THREE.Vector3();
      const rPos = new THREE.Vector3();
      rig.leftArm.hand.getWorldPosition(lPos);
      rig.rightArm.hand.getWorldPosition(rPos);
      bb.position.copy(lPos).add(rPos).multiplyScalar(0.5);
      bb.rotation.set(0, pose.bodyYaw + pose.torsoYaw, 0);
    }
  }

  if (propGroup?.userData?.cableLine && propGroup?.userData?.pulleyPos) {
    const lPos = new THREE.Vector3();
    const rPos = new THREE.Vector3();
    rig.leftArm.hand.getWorldPosition(lPos);
    rig.rightArm.hand.getWorldPosition(rPos);
    const mid = lPos.add(rPos).multiplyScalar(0.5);
    propGroup.userData.cableLine.geometry.setFromPoints([propGroup.userData.pulleyPos, mid]);
  }

  if (propGroup?.userData?.cricketBatMesh) {
    const lPos = new THREE.Vector3();
    const rPos = new THREE.Vector3();
    rig.leftArm.hand.getWorldPosition(lPos);
    rig.rightArm.hand.getWorldPosition(rPos);
    const bat = propGroup.userData.cricketBatMesh;
    bat.position.copy(lPos.clone().add(rPos).multiplyScalar(0.5));
    const driveAngle = 0.25 + phase * 0.65;
    bat.rotation.set(-driveAngle, pose.bodyYaw * 0.6, 0.25);
  }

  if (propGroup?.userData?.rowerLine && propGroup?.userData?.rowerHandle) {
    const lPos = new THREE.Vector3();
    const rPos = new THREE.Vector3();
    rig.leftArm.hand.getWorldPosition(lPos);
    rig.rightArm.hand.getWorldPosition(rPos);
    const mid = lPos.add(rPos).multiplyScalar(0.5);
    propGroup.userData.rowerHandle.position.copy(mid);
    propGroup.userData.rowerLine.geometry.setFromPoints([new THREE.Vector3(0, 0.56, 0.85), mid]);
    if (propGroup.userData.rowerSeat) {
      const pelv = new THREE.Vector3();
      rig.pelvis.getWorldPosition(pelv);
      propGroup.userData.rowerSeat.position.z = pelv.z;
    }
  }

  if (propGroup?.userData?.bikeWheels) {
    propGroup.userData.bikeWheels.forEach((w) => {
      w.rotation.x += 0.08;
    });
  }

  if (propGroup?.userData?.bikeCrank) {
    propGroup.userData.bikeCrank.rotation.x = phase * Math.PI * 2;
  }

  if (propGroup?.userData?.jumpRopeArc) {
    propGroup.userData.jumpRopeArc.rotation.x = phase * Math.PI * 2;
  }

  if (rig.pulseMaterials?.length) {
    const pulse = 0.38 + 0.18 * Math.sin(phase * Math.PI * 2);
    for (const mat of rig.pulseMaterials) {
      mat.emissiveIntensity = pulse;
    }
  }

  if (rig.guideGroup) {
    rig.guideGroup.visible = Boolean(showGuides);
    if (showGuides) {
      const pelvP = new THREE.Vector3();
      const headP = new THREE.Vector3();
      rig.pelvis.getWorldPosition(pelvP);
      rig.head.getWorldPosition(headP);
      rig.spineGuideLine.geometry.setFromPoints([pelvP, headP]);
      const targets = [rig.leftLeg.knee, rig.rightLeg.knee, rig.leftArm.elbow, rig.rightArm.elbow];
      targets.forEach((obj, i) => {
        obj.getWorldPosition(rig.jointRings[i].position);
      });
    }
  }
}

export const PostureVisualizer3D = ({
  activity = {},
  title,
  stages,
  startingPosition,
  commonMistakes = [],
  compact = false,
  externalPlaying,
}) => {
  const item = useMemo(
    () => ({
      ...activity,
      name: title || activity?.name || 'Exercise',
      visualStages: stages || activity?.visualStages,
    }),
    [activity, title, stages]
  );

  const guideStages = useMemo(() => {
    const base = buildDefaultStages(item);
    if (startingPosition) {
      return [{ label: 'Starting Position', instruction: startingPosition }, ...base];
    }
    return base;
  }, [item, startingPosition]);

  const visual = useMemo(() => resolveActivityVisual(item), [item]);
  const highlights = useMemo(
    () => resolveMuscleHighlights(visual.muscleLabel, visual.poseKey),
    [visual.muscleLabel, visual.poseKey]
  );

  const [currentStage, setCurrentStage] = useState(1);
  const [autoPlay, setAutoPlay] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showGuides, setShowGuides] = useState(true);
  const [cameraPreset, setCameraPreset] = useState('hero');
  const [webglError, setWebglError] = useState(false);

  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const phaseRef = useRef(0.5);
  const autoPlayRef = useRef(true);
  const speedRef = useRef(1);
  const showGuidesRef = useRef(true);
  const telemetryRef = useRef(null);
  const stageCount = guideStages.length;

  const isPlaying = externalPlaying !== undefined ? externalPlaying : autoPlay;

  useEffect(() => {
    autoPlayRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    showGuidesRef.current = showGuides;
  }, [showGuides]);

  useEffect(() => {
    setCurrentStage(1);
    phaseRef.current = 0.5;
  }, [item.name]);

  const handleStageSelect = (idx) => {
    setAutoPlay(false);
    setCurrentStage(idx);
    phaseRef.current = stageCount > 1 ? idx / (stageCount - 1) : 0.5;
  };

  const applyCameraPreset = (presetKey) => {
    const preset = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.hero;
    setCameraPreset(presetKey);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...preset.pos);
      controlsRef.current.target.set(...preset.target);
      controlsRef.current.update();
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    setWebglError(false);
    const width = container.clientWidth || 520;
    const height = container.clientHeight || (compact ? 260 : 340);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090f1e);
    scene.fog = new THREE.FogExp2(0x090f1e, 0.08);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 30);
    const preset = CAMERA_PRESETS.hero;
    camera.position.set(...preset.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 1.4;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(...preset.target);
    controls.update();
    controlsRef.current = controls;

    // 3-Point Athletic Studio Lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.94);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.35);
    keyLight.position.set(2.8, 4.4, 3.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 12;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.5;
    keyLight.shadow.camera.bottom = -1;
    scene.add(keyLight);

    const rimCyan = new THREE.PointLight(0x06b6d4, 3.6, 9);
    rimCyan.position.set(-2.2, 2.2, -1.8);
    scene.add(rimCyan);

    const rimAmber = new THREE.PointLight(0xf97316, 2.9, 9);
    rimAmber.position.set(2.2, 1.8, -2.0);
    scene.add(rimAmber);

    const stageDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(1.48, 1.56, 0.04, 48),
      new THREE.MeshStandardMaterial({ color: 0x111a2e, roughness: 0.68, metalness: 0.28 })
    );
    stageDisc.position.y = -0.02;
    stageDisc.receiveShadow = true;
    scene.add(stageDisc);

    const neonRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.49, 0.012, 10, 64),
      new THREE.MeshStandardMaterial({
        color: 0x22d3ee,
        emissive: new THREE.Color(0x0891b2),
        emissiveIntensity: 0.85,
      })
    );
    neonRing.rotation.x = Math.PI / 2;
    neonRing.position.y = 0.002;
    scene.add(neonRing);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.006, 8, 56),
      new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: new THREE.Color(0xea580c),
        emissiveIntensity: 0.5,
      })
    );
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = 0.002;
    scene.add(innerRing);

    const gridHelper = new THREE.GridHelper(6, 18, 0x1e293b, 0x131c31);
    gridHelper.position.y = -0.038;
    scene.add(gridHelper);

    const rig = createAthleteRig(highlights);
    scene.add(rig.root);
    scene.add(rig.guideGroup);

    const propGroup = createPropMesh(visual.prop, visual.poseKey);
    scene.add(propGroup);
    if (propGroup.userData.handBarbell) scene.add(propGroup.userData.handBarbell);
    if (propGroup.userData.leftDumbbell) rig.leftArm.hand.add(propGroup.userData.leftDumbbell);
    if (propGroup.userData.rightDumbbell) rig.rightArm.hand.add(propGroup.userData.rightDumbbell);
    if (propGroup.userData.rightAttachment) rig.rightArm.hand.add(propGroup.userData.rightAttachment);

    let animId = 0;
    let lastTime = performance.now();
    let cycleClock = phaseRef.current * Math.PI * 2;
    let frameIdx = 0;

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (autoPlayRef.current) {
        cycleClock += dt * 1.45 * speedRef.current;
        phaseRef.current = 0.5 - 0.5 * Math.cos(cycleClock);
      }

      const pose3D = interpolatePose3D(visual.poseKey, phaseRef.current, visual.prop);
      applyPoseToRig(rig, pose3D, propGroup, phaseRef.current, showGuidesRef.current);

      if (telemetryRef.current && frameIdx % 4 === 0) {
        const pts = computeRigPoints3D(pose3D);
        const kneeDeg = degBetween(pts.leftLeg.hip, pts.leftLeg.knee, pts.leftLeg.ankle);
        const hipDeg = degBetween(pts.chestTop, pts.pelvis, pts.leftLeg.knee);
        const elbowDeg = degBetween(pts.rightArm.shoulder, pts.rightArm.elbow, pts.rightArm.hand);
        telemetryRef.current.textContent = `Knee ${kneeDeg}° · Hip ${hipDeg}° · Elbow ${elbowDeg}°`;
      }
      frameIdx += 1;

      controls.update();
      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || (compact ? 260 : 340);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    };
  }, [visual.poseKey, visual.prop, highlights, compact]);

  const stage = guideStages[Math.min(currentStage, guideStages.length - 1)];

  if (compact) {
    return (
      <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#090f1e] relative">
        <div
          ref={mountRef}
          className="w-full h-64 cursor-grab active:cursor-grabbing"
          aria-label={`Interactive 3D posture preview for ${item.name}`}
        />
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
          <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-400/30 text-[10px] font-bold text-cyan-300 flex items-center gap-1">
            <Sparkles size={11} /> 3D Live Posture
          </span>
        </div>
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white hover:border-orange-400/60 transition flex items-center gap-1"
          >
            {isPlaying ? <Pause size={10} /> : <Play size={10} />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
        </div>
        <div className="px-3 py-2 bg-slate-950/75 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-300">
          <span>Target: <strong className="text-orange-300">{visual.muscleLabel}</strong></span>
          <span className="text-slate-400">Drag to rotate 360°</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#0d1426] border border-white/10 rounded-2xl p-4 sm:p-5 space-y-4 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <CheckCircle2 size={14} /> Interactive 3D Biomechanics Studio
          </span>
          <h4 className="text-lg font-extrabold text-white mt-0.5">{item.name}</h4>
          <p className="text-xs text-slate-400">
            Target area: <span className="text-orange-300 font-semibold">{visual.muscleLabel}</span>
            {item.equipment ? ` · Equipment: ${item.equipment}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGuides((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
              showGuides
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-slate-900 border-white/15 text-slate-300'
            }`}
          >
            <Compass size={13} /> Guides
          </button>

          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110 text-white text-xs font-bold shadow-sm transition"
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} />}
            {isPlaying ? 'Pause 3D' : 'Animate 3D'}
          </button>

          <select
            aria-label="Animation speed"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="bg-slate-900 border border-white/15 text-slate-200 text-xs font-bold px-2.5 py-1.5 rounded-xl"
          >
            <option value={0.6}>0.6x Slow</option>
            <option value={1}>1x Normal</option>
            <option value={1.5}>1.5x Fast</option>
          </select>
        </div>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#090f1e] shadow-inner">
        {webglError ? (
          <div className="h-72 flex flex-col items-center justify-center p-6 text-center text-slate-400 text-xs">
            <p className="font-bold text-slate-200">3D WebGL Renderer Unavailable</p>
            <p className="mt-1">Follow the stage-by-stage coaching alignment notes below.</p>
          </div>
        ) : (
          <div
            ref={mountRef}
            className="w-full h-80 sm:h-96 cursor-grab active:cursor-grabbing"
            aria-label={`Interactive 3D posture model for ${item.name}`}
          />
        )}

        <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-cyan-400/30 text-[11px] font-bold text-cyan-300 flex items-center gap-1">
            <Sparkles size={12} /> Active: {visual.muscleLabel}
          </span>
          <span
            ref={telemetryRef}
            className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-orange-400/30 text-[11px] font-mono font-bold text-orange-200"
          >
            Knee —° · Hip —° · Elbow —°
          </span>
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="flex flex-wrap gap-1.5 pointer-events-auto">
            {Object.entries(CAMERA_PRESETS).map(([key, cfg]) => (
              <button
                key={key}
                type="button"
                onClick={() => applyCameraPreset(key)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold backdrop-blur-md border transition ${
                  cameraPreset === key
                    ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                    : 'bg-slate-950/75 border-white/15 text-slate-300 hover:text-white'
                }`}
              >
                <Camera size={11} /> {cfg.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => applyCameraPreset('hero')}
            className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/75 border border-white/15 text-[11px] font-bold text-slate-300 hover:text-white backdrop-blur-md"
          >
            <RotateCcw size={11} /> Reset View
          </button>
        </div>
      </div>

      {/* Phase / Instruction Card */}
      <div className="bg-slate-900/75 border border-white/10 rounded-xl p-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-bold px-2.5 py-0.5 rounded-md uppercase">
            {stage.label}
          </span>
          <span className="text-xs font-mono text-slate-400">
            Stage {currentStage + 1} of {guideStages.length}
          </span>
        </div>
        <p className="text-sm text-slate-200 leading-relaxed" aria-live="polite">
          {stage.instruction}
        </p>
      </div>

      {/* Stage Stepper */}
      <div className="flex justify-between items-center gap-2 pt-2 border-t border-white/10">
        <button
          type="button"
          onClick={() => handleStageSelect(Math.max(0, currentStage - 1))}
          disabled={currentStage === 0}
          className="px-3 py-2 bg-slate-900 border border-white/15 hover:bg-slate-800 disabled:opacity-40 rounded-xl text-xs font-bold flex items-center gap-1 text-slate-200 transition"
        >
          <ChevronLeft size={15} /> Previous
        </button>

        <div className="flex gap-1.5">
          {guideStages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Jump to stage ${i + 1}`}
              onClick={() => handleStageSelect(i)}
              className={`h-2 rounded-full transition-all ${
                i === currentStage
                  ? 'bg-gradient-to-r from-orange-500 to-amber-400 w-7'
                  : 'bg-slate-700 w-2 hover:bg-slate-500'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => handleStageSelect(Math.min(guideStages.length - 1, currentStage + 1))}
          disabled={currentStage === guideStages.length - 1}
          className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 rounded-xl text-xs font-bold flex items-center gap-1 text-white transition"
        >
          Next <ChevronRight size={15} />
        </button>
      </div>

      {commonMistakes.length > 0 && (
        <div className="pt-3 border-t border-white/10 space-y-2">
          <span className="text-xs font-bold text-rose-400 flex items-center gap-1.5 uppercase tracking-wide">
            <AlertCircle size={14} /> Common Form Reminders
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {commonMistakes.map((mistake, i) => (
              <div
                key={i}
                className="flex items-start gap-2 bg-rose-500/10 p-2.5 rounded-xl text-xs text-rose-200 border border-rose-400/25"
              >
                <span className="text-rose-400 font-black">•</span>
                <span>{mistake}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-slate-900/60 rounded-xl p-3 border border-white/10">
        <Info size={14} className="shrink-0 mt-0.5 text-cyan-400" />
        <span>
          Drag to orbit 360° or scroll to zoom. Glowing muscle zones and live joint angles highlight exact form during {item.name}.
        </span>
      </div>
    </div>
  );
};

export default PostureVisualizer3D;
