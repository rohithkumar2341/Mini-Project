import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { resolveActivityVisual } from '../../utils/postureCatalog';
import {
  computeRigPoints3D,
  interpolatePose3D,
  resolveMuscleHighlights,
} from '../../utils/posture3DCatalog';
import { PostureVisualizer3D } from './PostureVisualizer3D';

const SIDE_POSES = new Set([
  'pushup', 'plank', 'cobra', 'downDog', 'childPose', 'wheel', 'bridge', 'hipThrust',
  'benchPress', 'floorPress', 'deadlift', 'hinge', 'rowing', 'cycling', 'swimStroke',
  'seatedRow', 'splits', 'pigeon', 'bowPose', 'camel', 'boat', 'crow', 'shoulderStand',
  'plough', 'headstand', 'forearmStand', 'crocodile', 'savasana', 'mountainClimber',
  'birdDog', 'deadBug', 'hollowHold', 'crunch', 'pikePushup', 'inclinePushup',
  'wallPushup', 'wallSit', 'legPress', 'staffPose', 'vajrasana', 'seatedBend', 'eightLimb',
]);

const FRONT_POSES = new Set([
  'warriorTwo', 'triangle', 'tree', 'lateralRaise', 'lateralLunge', 'pullup',
  'latPulldown', 'dip', 'shoulderPress', 'bicepCurl', 'tricepsExt', 'boundAngle',
  'easyPose', 'twist', 'jumpRope', 'mountainPose', 'standing',
]);

function deg3D(a, b, c) {
  const v1 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const v2 = [c[0] - b[0], c[1] - b[1], c[2] - b[2]];
  const m1 = Math.hypot(...v1) || 1;
  const m2 = Math.hypot(...v2) || 1;
  const cos = Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / (m1 * m2)));
  return Math.round((Math.acos(cos) * 180) / Math.PI);
}

// Optimal per-pose camera projection so every card shows the clearest silhouette!
function createProjector(pts, poseKey) {
  const yaw = SIDE_POSES.has(poseKey) ? 1.48 : FRONT_POSES.has(poseKey) ? 0.36 : 0.96;
  const pitch = 0.14;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);

  const rotatePt = (p) => {
    const x1 = p[0] * cy + p[2] * sy;
    const z1 = -p[0] * sy + p[2] * cy;
    const y2 = p[1] * cp - z1 * sp;
    const z2 = p[1] * sp + z1 * cp;
    return [x1, y2, z2];
  };

  const samples = [
    pts.head, pts.pelvis, pts.chestTop,
    pts.leftArm.shoulder, pts.leftArm.elbow, pts.leftArm.hand,
    pts.rightArm.shoulder, pts.rightArm.elbow, pts.rightArm.hand,
    pts.leftLeg.hip, pts.leftLeg.knee, pts.leftLeg.ankle, pts.leftLeg.toe,
    pts.rightLeg.hip, pts.rightLeg.knee, pts.rightLeg.ankle, pts.rightLeg.toe,
  ].map(rotatePt);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [rx, ry] of samples) {
    if (rx < minX) minX = rx;
    if (rx > maxX) maxX = rx;
    if (ry < minY) minY = ry;
    if (ry > maxY) maxY = ry;
  }
  const spanX = Math.max(0.75, maxX - minX + 0.35);
  const spanY = Math.max(0.95, Math.max(maxY, 1.25) - Math.min(minY, 0) + 0.25);
  const scale = Math.min(285 / spanX, 178 / spanY, 118);

  const midX = (minX + maxX) * 0.5;
  const baseWorldY = Math.min(minY, 0);

  return (worldPt) => {
    const [rx, ry, rz] = rotatePt(worldPt);
    const sx = 210 + (rx - midX) * scale;
    const syScreen = 224 - (ry - baseWorldY) * scale;
    return { x: sx, y: syScreen, z: rz, scale };
  };
}

// Curved anatomical muscle belly path (swells gracefully at 38%–45% along limb)
function AnatomicalSegment({ a, b, rA, rB, bulge = 1.22, fill, glow, opacity = 1 }) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const mx = a.x + dx * 0.42;
  const my = a.y + dy * 0.42;
  const rMid = Math.max(rA, rB) * bulge;

  const d = [
    `M ${(a.x + nx * rA).toFixed(1)} ${(a.y + ny * rA).toFixed(1)}`,
    `Q ${(mx + nx * rMid).toFixed(1)} ${(my + ny * rMid).toFixed(1)} ${(b.x + nx * rB).toFixed(1)} ${(b.y + ny * rB).toFixed(1)}`,
    `A ${rB.toFixed(1)} ${rB.toFixed(1)} 0 0 1 ${(b.x - nx * rB).toFixed(1)} ${(b.y - ny * rB).toFixed(1)}`,
    `Q ${(mx - nx * rMid).toFixed(1)} ${(my - ny * rMid).toFixed(1)} ${(a.x - nx * rA).toFixed(1)} ${(a.y - ny * rA).toFixed(1)}`,
    `A ${rA.toFixed(1)} ${rA.toFixed(1)} 0 0 1 ${(a.x + nx * rA).toFixed(1)} ${(a.y + ny * rA).toFixed(1)}`,
    'Z',
  ].join(' ');

  return (
    <g opacity={opacity}>
      {glow && <path d={d} fill={glow} opacity="0.28" stroke={glow} strokeWidth="3.2" />}
      <path d={d} fill={fill} />
      <path
        d={`M ${(a.x + nx * rA * 0.45).toFixed(1)} ${(a.y + ny * rA * 0.45).toFixed(1)} Q ${(mx + nx * rMid * 0.52).toFixed(1)} ${(my + ny * rMid * 0.52).toFixed(1)} ${(b.x + nx * rB * 0.45).toFixed(1)} ${(b.y + ny * rB * 0.45).toFixed(1)}`}
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </g>
  );
}

function JointAngleBadge({ pA, pB, pC, deg, label }) {
  const a1 = Math.atan2(pA.y - pB.y, pA.x - pB.x);
  const a2 = Math.atan2(pC.y - pB.y, pC.x - pB.x);
  const r = 16;
  const x1 = pB.x + Math.cos(a1) * r;
  const y1 = pB.y + Math.sin(a1) * r;
  const x2 = pB.x + Math.cos(a2) * r;
  const y2 = pB.y + Math.sin(a2) * r;

  let diff = a2 - a1;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const sweep = diff >= 0 ? 1 : 0;

  return (
    <g className="pointer-events-none">
      <path
        d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 ${sweep} ${x2.toFixed(1)} ${y2.toFixed(1)}`}
        fill="none"
        stroke="#FACC15"
        strokeWidth="1.8"
        strokeDasharray="3 2"
        opacity="0.85"
      />
      <circle cx={pB.x} cy={pB.y} r="3.2" fill="#FACC15" />
      <rect
        x={Math.min(342, Math.max(10, pB.x + 12))}
        y={Math.min(208, Math.max(38, pB.y - 20))}
        width="64"
        height="17"
        rx="8.5"
        fill="#0F172A"
        fillOpacity="0.92"
        stroke="#FACC15"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <text
        x={Math.min(342, Math.max(10, pB.x + 12)) + 32}
        y={Math.min(208, Math.max(38, pB.y - 20)) + 11.5}
        textAnchor="middle"
        fill="#FDE047"
        fontSize="8.5"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        {label} {deg}°
      </text>
    </g>
  );
}

function ProjectedEquipment({ prop, poseKey, proj, rig2D }) {
  const s = rig2D.pelvis.scale;
  const floorY = proj([0, 0, 0]).y;
  const rHand = rig2D.rightArm.hand;
  const lHand = rig2D.leftArm.hand;
  const midHand = { x: (lHand.x + rHand.x) / 2, y: (lHand.y + rHand.y) / 2 };

  switch (prop) {
    case 'mat': {
      const p1 = proj([0, 0.01, -0.95]);
      const p2 = proj([0, 0.01, 0.95]);
      return (
        <g>
          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#0F766E" strokeWidth="10" strokeLinecap="round" opacity="0.85" />
          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#2DD4BF" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        </g>
      );
    }
    case 'bench': {
      const bz = poseKey === 'hipThrust' ? -0.62 : poseKey === 'bulgarianSplitSquat' || poseKey === 'pistolSquat' ? -0.58 : poseKey === 'inclinePushup' ? 0.56 : -0.18;
      const len = poseKey === 'benchPress' ? 1.32 : 0.72;
      const a = proj([0, 0.42, bz - len / 2]);
      const b = proj([0, 0.42, bz + len / 2]);
      const fA = proj([0, 0, bz - len * 0.3]);
      const fB = proj([0, 0, bz + len * 0.3]);
      return (
        <g>
          <line x1={a.x} y1={a.y + 4} x2={fA.x} y2={fA.y} stroke="#64748B" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={b.x} y1={b.y + 4} x2={fB.x} y2={fB.y} stroke="#64748B" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    }
    case 'barbell': {
      const c = poseKey === 'squat' ? { x: rig2D.chestTop.x, y: rig2D.chestTop.y - 4 } : midHand;
      return (
        <g>
          <line x1={c.x - 28} y1={c.y} x2={c.x + 28} y2={c.y} stroke="#94A3B8" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={c.x - 24} cy={c.y} r="10.5" fill="#4F46E5" stroke="#A5B4FC" strokeWidth="1.2" />
          <circle cx={c.x + 24} cy={c.y} r="10.5" fill="#4F46E5" stroke="#A5B4FC" strokeWidth="1.2" />
          <circle cx={c.x - 24} cy={c.y} r="4.5" fill="#F97316" />
          <circle cx={c.x + 24} cy={c.y} r="4.5" fill="#F97316" />
        </g>
      );
    }
    case 'dumbbell':
      return (
        <g>
          {[lHand, rHand].map((h, i) => (
            <g key={i}>
              <line x1={h.x - 9} y1={h.y} x2={h.x + 9} y2={h.y} stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
              <rect x={h.x - 13} y={h.y - 5.5} width="5.5" height="11" rx="2" fill="#22D3EE" />
              <rect x={h.x + 7.5} y={h.y - 5.5} width="5.5" height="11" rx="2" fill="#22D3EE" />
            </g>
          ))}
        </g>
      );
    case 'kettlebell':
      return (
        <g>
          <path d={`M ${rHand.x - 5} ${rHand.y} A 5 5 0 1 1 ${rHand.x + 5} ${rHand.y}`} fill="none" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx={rHand.x} cy={rHand.y + 8} r="8.5" fill="#4F46E5" stroke="#22D3EE" strokeWidth="1.4" />
        </g>
      );
    case 'cable': {
      const tz = poseKey === 'pallofPress' ? -0.95 : poseKey === 'seatedRow' ? 1.15 : 0.95;
      const py = poseKey === 'pallofPress' ? 0.95 : poseKey === 'seatedRow' ? 0.68 : 2.15;
      const bot = proj([0, 0, tz]);
      const top = proj([0, 2.2, tz]);
      const pul = proj([0, py, tz]);
      return (
        <g>
          <line x1={bot.x} y1={bot.y} x2={top.x} y2={top.y} stroke="#334155" strokeWidth="10" strokeLinecap="round" />
          <circle cx={pul.x} cy={pul.y} r="5" fill="#F97316" />
          <line x1={pul.x} y1={pul.y} x2={midHand.x} y2={midHand.y} stroke="#22D3EE" strokeWidth="2" strokeDasharray="4 3" />
        </g>
      );
    }
    case 'bar': {
      const barY = poseKey === 'dip' ? 1.16 : 2.22;
      const b1 = proj([-0.55, barY, 0]);
      const b2 = proj([0.55, barY, 0]);
      const p1 = proj([-0.55, 0, 0]);
      const p2 = proj([0.55, 0, 0]);
      return (
        <g>
          <line x1={p1.x} y1={p1.y} x2={b1.x} y2={b1.y} stroke="#475569" strokeWidth="3.5" />
          <line x1={p2.x} y1={p2.y} x2={b2.x} y2={b2.y} stroke="#475569" strokeWidth="3.5" />
          <line x1={b1.x} y1={b1.y} x2={b2.x} y2={b2.y} stroke="#F97316" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      );
    }
    case 'wall': {
      const wz = poseKey === 'wallPushup' ? 0.66 : -0.26;
      const bot = proj([0, 0, wz]);
      const top = proj([0, 1.95, wz]);
      return (
        <g>
          <line x1={bot.x} y1={bot.y} x2={top.x} y2={top.y} stroke="#1E293B" strokeWidth="11" strokeLinecap="round" />
          <line x1={bot.x} y1={bot.y} x2={top.x} y2={top.y} stroke="#38BDF8" strokeWidth="2" opacity="0.65" />
        </g>
      );
    }
    case 'bike': {
      const w1 = proj([0, 0.34, -0.52]);
      const w2 = proj([0, 0.34, 0.52]);
      const seat = proj([0, 0.88, -0.18]);
      const bar = proj([0, 0.92, 0.42]);
      const crk = proj([0, 0.34, 0]);
      const wr = Math.max(18, 0.31 * s);
      return (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx={w1.x} cy={w1.y} r={wr} stroke="#22D3EE" strokeWidth="3" />
          <circle cx={w2.x} cy={w2.y} r={wr} stroke="#F97316" strokeWidth="3" />
          <path d={`M ${w1.x} ${w1.y} L ${crk.x} ${crk.y} L ${bar.x} ${bar.y} L ${seat.x} ${seat.y} Z`} stroke="#818CF8" strokeWidth="2.8" />
          <line x1={crk.x} y1={crk.y} x2={seat.x} y2={seat.y} stroke="#94A3B8" strokeWidth="2.5" />
          <line x1={bar.x - 5} y1={bar.y} x2={bar.x + 8} y2={bar.y} stroke="#E2E8F0" strokeWidth="3.5" />
        </g>
      );
    }
    case 'rower': {
      const a = proj([0, 0.28, -0.55]);
      const b = proj([0, 0.28, 0.92]);
      const w = proj([0, 0.48, 0.92]);
      return (
        <g>
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#475569" strokeWidth="6" strokeLinecap="round" />
          <circle cx={w.x} cy={w.y} r="18" fill="#1E293B" stroke="#22D3EE" strokeWidth="2.5" />
          <line x1={w.x - 8} y1={w.y} x2={midHand.x} y2={midHand.y} stroke="#F97316" strokeWidth="2.2" />
        </g>
      );
    }
    case 'rope': {
      const end = proj([0, 0.08, 1.15]);
      return (
        <g fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round">
          <path d={`M ${lHand.x} ${lHand.y} Q ${(lHand.x + end.x) / 2} ${lHand.y - 24} ${end.x} ${end.y}`} />
          <path d={`M ${rHand.x} ${rHand.y} Q ${(rHand.x + end.x) / 2} ${rHand.y + 18} ${end.x} ${end.y}`} opacity="0.8" />
        </g>
      );
    }
    case 'jumpRope': {
      const topY = Math.min(rig2D.head.y - 22, 22);
      return (
        <path
          d={`M ${lHand.x} ${lHand.y} Q ${210} ${topY} ${rHand.x} ${rHand.y}`}
          fill="none"
          stroke="#22D3EE"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
      );
    }
    case 'sled': {
      const p1 = proj([0, 0.25, 0.85]);
      const p2 = proj([0, 0.72, 0.68]);
      const s1 = proj([0, 0.42, -0.5]);
      const s2 = proj([0, 0.82, -0.05]);
      return (
        <g>
          <line x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} stroke="#334155" strokeWidth="9" strokeLinecap="round" />
          <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#6366F1" strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    }
    case 'bat': {
      const tipWorld = [
        rig2D.rawRightHand[0] + rig2D.rawRightDir[0] * 0.68,
        rig2D.rawRightHand[1] + rig2D.rawRightDir[1] * 0.68,
        rig2D.rawRightHand[2] + rig2D.rawRightDir[2] * 0.68,
      ];
      const handleWorld = [
        rig2D.rawRightHand[0] + rig2D.rawRightDir[0] * 0.22,
        rig2D.rawRightHand[1] + rig2D.rawRightDir[1] * 0.22,
        rig2D.rawRightHand[2] + rig2D.rawRightDir[2] * 0.22,
      ];
      const h2 = proj(handleWorld);
      const t2 = proj(tipWorld);
      const stB = proj([0, 0, -0.68]);
      const stT = proj([0, 0.72, -0.68]);
      const ball = proj([0.25, 0.42, 0.72]);
      return (
        <g>
          <line x1={stB.x - 4} y1={stB.y} x2={stT.x - 4} y2={stT.y} stroke="#D97706" strokeWidth="2.8" />
          <line x1={stB.x} y1={stB.y} x2={stT.x} y2={stT.y} stroke="#F59E0B" strokeWidth="2.8" />
          <line x1={stB.x + 4} y1={stB.y} x2={stT.x + 4} y2={stT.y} stroke="#D97706" strokeWidth="2.8" />
          <line x1={midHand.x} y1={midHand.y} x2={h2.x} y2={h2.y} stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
          <line x1={h2.x} y1={h2.y} x2={t2.x} y2={t2.y} stroke="#FDE68A" strokeWidth="9" strokeLinecap="round" />
          <line x1={h2.x} y1={h2.y} x2={t2.x} y2={t2.y} stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx={ball.x} cy={ball.y} r="5.5" fill="#E11D48" stroke="#FDA4AF" strokeWidth="1.2" />
        </g>
      );
    }
    case 'racket': {
      const tipWorld = [
        rig2D.rawRightHand[0] + rig2D.rawRightDir[0] * 0.44,
        rig2D.rawRightHand[1] + rig2D.rawRightDir[1] * 0.44,
        rig2D.rawRightHand[2] + rig2D.rawRightDir[2] * 0.44,
      ];
      const hoopWorld = [
        rig2D.rawRightHand[0] + rig2D.rawRightDir[0] * 0.28,
        rig2D.rawRightHand[1] + rig2D.rawRightDir[1] * 0.28,
        rig2D.rawRightHand[2] + rig2D.rawRightDir[2] * 0.28,
      ];
      const h2 = proj(hoopWorld);
      const t2 = proj(tipWorld);
      const shuttle = proj([-0.24, 1.96, 0.35]);
      return (
        <g>
          <line x1={rHand.x} y1={rHand.y} x2={h2.x} y2={h2.y} stroke="#CBD5E1" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx={t2.x} cy={t2.y} rx="11" ry="15" fill="rgba(34,211,238,0.18)" stroke="#F97316" strokeWidth="2.4" />
          <circle cx={shuttle.x} cy={shuttle.y} r="5" fill="#A3E635" />
        </g>
      );
    }
    case 'ball':
      return <circle cx={rHand.x} cy={rHand.y} r="6.5" fill="#E11D48" stroke="#FDA4AF" strokeWidth="1.4" />;
    case 'shotput':
      return <circle cx={rHand.x} cy={rHand.y} r="8" fill="#64748B" stroke="#E2E8F0" strokeWidth="1.5" />;
    case 'pool':
      return (
        <g>
          <rect x="20" y={floorY - 48} width="380" height="60" rx="10" fill="#0891B2" opacity="0.34" />
          <path d={`M 24 ${floorY - 42} Q 72 ${floorY - 50} 120 ${floorY - 42} T 216 ${floorY - 42} T 312 ${floorY - 42} T 396 ${floorY - 42}`} fill="none" stroke="#22D3EE" strokeWidth="2.2" />
          <path d={`M 24 ${floorY - 22} Q 72 ${floorY - 30} 120 ${floorY - 22} T 216 ${floorY - 22} T 312 ${floorY - 22} T 396 ${floorY - 22}`} fill="none" stroke="#38BDF8" strokeWidth="1.8" opacity="0.6" />
        </g>
      );
    case 'cone': {
      const c1 = proj([-0.55, 0, 0.45]);
      const c2 = proj([0.55, 0, 0.45]);
      return (
        <g>
          {[c1, c2].map((c, i) => (
            <polygon key={i} points={`${c.x - 9},${c.y} ${c.x},${c.y - 22} ${c.x + 9},${c.y}`} fill="#F97316" />
          ))}
        </g>
      );
    }
    case 'journal':
      return (
        <g>
          <rect x="306" y="172" width="40" height="48" rx="5" fill="#1E293B" stroke="#818CF8" strokeWidth="2" />
          <line x1="315" y1="185" x2="337" y2="185" stroke="#818CF8" strokeWidth="2" />
          <line x1="315" y1="195" x2="337" y2="195" stroke="#818CF8" strokeWidth="2" />
          <line x1="315" y1="205" x2="329" y2="205" stroke="#818CF8" strokeWidth="2" />
        </g>
      );
    default:
      return null;
  }
}

export const ActivityIllustration = ({ activity, stageIndex = 1, className = '' }) => {
  const visual = useMemo(() => resolveActivityVisual(activity), [activity]);
  const highlights = useMemo(
    () => resolveMuscleHighlights(visual.muscleLabel, visual.poseKey),
    [visual.muscleLabel, visual.poseKey]
  );

  const rendered = useMemo(() => {
    const phase = stageIndex === 0 ? 0.15 : stageIndex === 2 ? 0.85 : 0.5;
    const pose3D = interpolatePose3D(visual.poseKey, phase, visual.prop);
    const pts = computeRigPoints3D(pose3D);
    const proj = createProjector(pts, visual.poseKey);
    const s = proj([0, 0, 0]).scale;

    const rig2D = {
      pelvis: proj(pts.pelvis),
      spineBase: proj(pts.spineBase),
      chestTop: proj(pts.chestTop),
      neckBase: proj(pts.neckBase),
      head: proj(pts.head),
      nose: proj(pts.nose),
      leftArm: {
        shoulder: proj(pts.leftArm.shoulder),
        elbow: proj(pts.leftArm.elbow),
        hand: proj(pts.leftArm.hand),
      },
      rightArm: {
        shoulder: proj(pts.rightArm.shoulder),
        elbow: proj(pts.rightArm.elbow),
        hand: proj(pts.rightArm.hand),
      },
      leftLeg: {
        hip: proj(pts.leftLeg.hip),
        knee: proj(pts.leftLeg.knee),
        ankle: proj(pts.leftLeg.ankle),
        toe: proj(pts.leftLeg.toe),
        heel: proj(pts.leftLeg.heel),
      },
      rightLeg: {
        hip: proj(pts.rightLeg.hip),
        knee: proj(pts.rightLeg.knee),
        ankle: proj(pts.rightLeg.ankle),
        toe: proj(pts.rightLeg.toe),
        heel: proj(pts.rightLeg.heel),
      },
      rawRightHand: pts.rightArm.hand,
      rawRightDir: pts.rightArm.handDir,
    };

    // Choose primary joint angle badge for biomechanical clarity
    let angleBadge;
    if (highlights.arms || highlights.chest || ['benchPress', 'pushup', 'inclinePushup', 'wallPushup', 'floorPress', 'bicepCurl', 'tricepsExt', 'dip', 'crow', 'seatedRow', 'row', 'latPulldown', 'pullup'].includes(visual.poseKey)) {
      angleBadge = {
        pA: rig2D.rightArm.shoulder,
        pB: rig2D.rightArm.elbow,
        pC: rig2D.rightArm.hand,
        deg: deg3D(pts.rightArm.shoulder, pts.rightArm.elbow, pts.rightArm.hand),
        label: 'Elbow',
      };
    } else if (['deadlift', 'hinge', 'downDog', 'seatedBend', 'boat', 'kettlebellSwing', 'bowPose', 'cobra'].includes(visual.poseKey)) {
      angleBadge = {
        pA: rig2D.chestTop,
        pB: rig2D.pelvis,
        pC: rig2D.leftLeg.knee,
        deg: deg3D(pts.chestTop, pts.pelvis, pts.leftLeg.knee),
        label: 'Hip',
      };
    } else {
      angleBadge = {
        pA: rig2D.leftLeg.hip,
        pB: rig2D.leftLeg.knee,
        pC: rig2D.leftLeg.ankle,
        deg: deg3D(pts.leftLeg.hip, pts.leftLeg.knee, pts.leftLeg.ankle),
        label: 'Knee',
      };
    }

    const drawShoe = (leg, shade) => (
      <g>
        <line
          x1={leg.heel.x}
          y1={leg.heel.y}
          x2={leg.toe.x}
          y2={leg.toe.y}
          stroke={shade ? '#CBD5E1' : '#F8FAFC'}
          strokeWidth={Math.max(6, s * 0.068)}
          strokeLinecap="round"
        />
        <line
          x1={leg.heel.x}
          y1={leg.heel.y + 2.5}
          x2={leg.toe.x}
          y2={leg.toe.y + 2.5}
          stroke="#F97316"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </g>
    );

    const drawArm = (arm, isFar) => {
      const skin = isFar ? '#BC8465' : 'url(#skinGrad2)';
      const glowArm = !isFar && highlights.arms ? '#22D3EE' : null;
      const glowSh = !isFar && highlights.shoulders ? '#22D3EE' : null;
      return (
        <g>
          <AnatomicalSegment a={arm.shoulder} b={arm.elbow} rA={s * 0.054} rB={s * 0.04} bulge={1.24} fill={skin} glow={glowArm} opacity={isFar ? 0.85 : 1} />
          <AnatomicalSegment a={arm.elbow} b={arm.hand} rA={s * 0.042} rB={s * 0.026} bulge={1.22} fill={skin} glow={glowArm} opacity={isFar ? 0.85 : 1} />
          <circle cx={arm.shoulder.x} cy={arm.shoulder.y} r={s * 0.066} fill={skin} stroke={glowSh || 'none'} strokeWidth={glowSh ? 2.5 : 0} opacity={isFar ? 0.88 : 1} />
          <circle cx={arm.hand.x} cy={arm.hand.y} r={s * 0.036} fill={isFar ? '#C48A6A' : '#F2BA96'} />
        </g>
      );
    };

    const drawLeg = (leg, isFar) => {
      const skin = isFar ? '#B57F61' : 'url(#skinGrad2)';
      const shortFill = isFar ? '#0B1220' : (highlights.glutes ? '#4338CA' : '#0F172A');
      const quadGlow = !isFar && highlights.quads ? '#22D3EE' : null;
      return (
        <g>
          <AnatomicalSegment a={leg.hip} b={leg.knee} rA={s * 0.074} rB={s * 0.05} bulge={1.22} fill={skin} glow={quadGlow} opacity={isFar ? 0.86 : 1} />
          <AnatomicalSegment
            a={leg.hip}
            b={{ x: leg.hip.x + (leg.knee.x - leg.hip.x) * 0.42, y: leg.hip.y + (leg.knee.y - leg.hip.y) * 0.42 }}
            rA={s * 0.08}
            rB={s * 0.068}
            bulge={1.1}
            fill={shortFill}
          />
          <AnatomicalSegment a={leg.knee} b={leg.ankle} rA={s * 0.052} rB={s * 0.032} bulge={1.28} fill={skin} opacity={isFar ? 0.86 : 1} />
          <circle cx={leg.knee.x} cy={leg.knee.y} r={s * 0.048} fill={skin} opacity={isFar ? 0.85 : 1} />
          {drawShoe(leg, isFar)}
        </g>
      );
    };

    const drawTorso = () => {
      const torsoGlow = highlights.chest ? '#F97316' : highlights.core ? '#10B981' : highlights.back ? '#22D3EE' : null;
      return (
        <g>
          <AnatomicalSegment
            a={rig2D.pelvis}
            b={rig2D.chestTop}
            rA={s * 0.122}
            rB={s * 0.158}
            bulge={1.06}
            fill="url(#jerseyGrad2)"
            glow={torsoGlow}
          />
          <AnatomicalSegment
            a={rig2D.pelvis}
            b={rig2D.spineBase}
            rA={s * 0.134}
            rB={s * 0.126}
            bulge={1.05}
            fill={highlights.glutes ? '#4338CA' : '#0F172A'}
          />
        </g>
      );
    };

    const drawHead = () => {
      const r = Math.max(9.5, s * 0.115);
      const dx = rig2D.nose.x - rig2D.head.x;
      const dy = rig2D.nose.y - rig2D.head.y;
      return (
        <g>
          <AnatomicalSegment a={rig2D.neckBase} b={rig2D.head} rA={s * 0.046} rB={s * 0.042} bulge={1.05} fill="url(#skinGrad2)" />
          <circle cx={rig2D.head.x} cy={rig2D.head.y} r={r} fill="url(#skinGrad2)" stroke="#B77855" strokeWidth="1" />
          <path
            d={`M ${rig2D.head.x - r * 0.92} ${rig2D.head.y - r * 0.25} A ${r} ${r} 0 0 1 ${rig2D.head.x + r * 0.92} ${rig2D.head.y - r * 0.25} Q ${rig2D.head.x} ${rig2D.head.y - r * 0.65} ${rig2D.head.x - r * 0.92} ${rig2D.head.y - r * 0.25} Z`}
            fill="#0F172A"
          />
          <line
            x1={rig2D.head.x - r * 0.9}
            y1={rig2D.head.y - r * 0.24}
            x2={rig2D.head.x + r * 0.9}
            y2={rig2D.head.y - r * 0.24}
            stroke="#F97316"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx={rig2D.head.x + dx * 0.8} cy={rig2D.head.y + dy * 0.8} r="2.2" fill="#E3A884" stroke="#9D6B53" strokeWidth="0.6" />
        </g>
      );
    };

    const layers = [
      { key: 'lLeg', z: (rig2D.leftLeg.knee.z + rig2D.leftLeg.ankle.z) / 2, render: (far) => drawLeg(rig2D.leftLeg, far) },
      { key: 'rLeg', z: (rig2D.rightLeg.knee.z + rig2D.rightLeg.ankle.z) / 2, render: (far) => drawLeg(rig2D.rightLeg, far) },
      { key: 'lArm', z: (rig2D.leftArm.elbow.z + rig2D.leftArm.hand.z) / 2, render: (far) => drawArm(rig2D.leftArm, far) },
      { key: 'rArm', z: (rig2D.rightArm.elbow.z + rig2D.rightArm.hand.z) / 2, render: (far) => drawArm(rig2D.rightArm, far) },
      { key: 'torso', z: (rig2D.pelvis.z + rig2D.chestTop.z) / 2, render: () => drawTorso() },
      { key: 'head', z: rig2D.head.z + 0.02, render: () => drawHead() },
    ].sort((a, b) => a.z - b.z);

    const torsoZ = (rig2D.pelvis.z + rig2D.chestTop.z) / 2;

    return { proj, rig2D, layers, torsoZ, angleBadge };
  }, [visual.poseKey, visual.prop, stageIndex, highlights]);

  return (
    <div
      className={`rounded-xl overflow-hidden border border-white/10 bg-[#090f1e] relative ${className}`}
    >
      <svg
        viewBox="0 0 420 256"
        role="img"
        aria-label={`${activity?.name || 'Exercise'} 3D posture preview`}
        className="w-full h-auto block"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="studioGlow2" cx="50%" cy="48%" r="58%">
            <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.32" />
            <stop offset="55%" stopColor="#0F172A" stopOpacity="0.94" />
            <stop offset="100%" stopColor="#060A14" stopOpacity="1" />
          </radialGradient>
          <linearGradient id="jerseyGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
          <linearGradient id="skinGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5C6A5" />
            <stop offset="100%" stopColor="#CE8E67" />
          </linearGradient>
          <pattern id="kinetiqDarkGrid2" width="28" height="28" patternUnits="userSpaceOnUse">
            <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#1E293B" strokeWidth="0.75" />
          </pattern>
        </defs>

        <rect width="420" height="256" fill="url(#studioGlow2)" />
        <rect width="420" height="256" fill="url(#kinetiqDarkGrid2)" opacity="0.45" />

        <ellipse cx="210" cy="225" rx="142" ry="13" fill="rgba(15,23,42,0.75)" stroke="#22D3EE" strokeOpacity="0.42" strokeWidth="1.4" />
        <ellipse cx="210" cy="225" rx="86" ry="7.5" fill="none" stroke="#F97316" strokeOpacity="0.32" strokeWidth="1" />
        <ellipse cx={rendered.rig2D.pelvis.x} cy="225" rx="46" ry="6.5" fill="#020617" opacity="0.62" />

        <ProjectedEquipment prop={visual.prop} poseKey={visual.poseKey} proj={rendered.proj} rig2D={rendered.rig2D} />

        {rendered.layers.map((layer) => (
          <g key={layer.key}>
            {layer.render(layer.z < rendered.torsoZ - 0.01)}
          </g>
        ))}

        {/* Live Biomechanical Joint Angle Overlay */}
        <JointAngleBadge {...rendered.angleBadge} />

        <rect x="12" y="10" width="224" height="22" rx="11" fill="#0F172A" fillOpacity="0.92" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="1" />
        <text x="22" y="25" fill="#67E8F9" fontSize="9.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          Target: {String(visual.muscleLabel).slice(0, 29)}
        </text>

        <rect x="316" y="10" width="92" height="22" rx="11" fill="#1E1B4B" fillOpacity="0.92" stroke="#F97316" strokeOpacity="0.58" strokeWidth="1" />
        <text x="362" y="25" textAnchor="middle" fill="#FDBA74" fontSize="9.5" fontWeight="700" fontFamily="system-ui, sans-serif">
          3D STUDIO
        </text>
      </svg>
      <span className="sr-only">
        <Sparkles size={10} />
      </span>
    </div>
  );
};

export const PostureVisualizer2D = (props) => {
  return <PostureVisualizer3D {...props} />;
};

export default PostureVisualizer2D;
