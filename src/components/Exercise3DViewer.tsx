import { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, Rotate3d } from 'lucide-react';
import type { AnimationType, BiologicalSex } from '../types';

interface Exercise3DViewerProps {
  type?: AnimationType;
  sex?: BiologicalSex;
  label?: string;
  cue?: string;
  size?: 'card' | 'large' | 'backdrop';
  onExpand?: () => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Pose {
  head: Vec3;
  neck: Vec3;
  chest: Vec3;
  pelvis: Vec3;
  lShoulder: Vec3;
  rShoulder: Vec3;
  lElbow: Vec3;
  rElbow: Vec3;
  lWrist: Vec3;
  rWrist: Vec3;
  lHip: Vec3;
  rHip: Vec3;
  lKnee: Vec3;
  rKnee: Vec3;
  lAnkle: Vec3;
  rAnkle: Vec3;
  activeSegments: Set<string>;
  phaseLabel: string;
  prop?: 'barbell' | 'pullup-bar' | 'dip-bars' | 'dumbbells' | 'mat' | 'step';
  barbellPos?: { left: Vec3; right: Vec3 };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getPose(type: AnimationType, phase01: number, sex: BiologicalSex): Pose {
  // Smooth sinusoidal rep cycle: 0 -> 1 -> 0
  const wave = 0.5 - 0.5 * Math.cos(phase01 * Math.PI * 2);
  const shW = sex === 'male' ? 0.24 : 0.19;
  const hipW = sex === 'male' ? 0.13 : 0.16;

  const phaseLabel =
    type === 'plank'
      ? 'ISOMETRIC BRACE'
      : phase01 < 0.42
      ? 'ECCENTRIC · LOWER'
      : phase01 < 0.58
      ? 'PEAK TENSION'
      : 'CONCENTRIC · DRIVE';

  // Default standing neutral skeleton (y=0 is floor, +y is up, +z is forward)
  const base: Pose = {
    head: { x: 0, y: 1.66, z: 0 },
    neck: { x: 0, y: 1.48, z: 0 },
    chest: { x: 0, y: 1.32, z: 0.02 },
    pelvis: { x: 0, y: 0.94, z: 0 },
    lShoulder: { x: -shW, y: 1.44, z: 0 },
    rShoulder: { x: shW, y: 1.44, z: 0 },
    lElbow: { x: -shW - 0.06, y: 1.15, z: 0.04 },
    rElbow: { x: shW + 0.06, y: 1.15, z: 0.04 },
    lWrist: { x: -shW - 0.06, y: 0.88, z: 0.06 },
    rWrist: { x: shW + 0.06, y: 0.88, z: 0.06 },
    lHip: { x: -hipW, y: 0.92, z: 0 },
    rHip: { x: hipW, y: 0.92, z: 0 },
    lKnee: { x: -hipW - 0.02, y: 0.48, z: 0.03 },
    rKnee: { x: hipW + 0.02, y: 0.48, z: 0.03 },
    lAnkle: { x: -hipW - 0.02, y: 0.06, z: 0 },
    rAnkle: { x: hipW + 0.02, y: 0.06, z: 0 },
    activeSegments: new Set<string>(),
    phaseLabel,
  };

  switch (type) {
    case 'squat': {
      const drop = wave * 0.44;
      const kneeFwd = wave * 0.28;
      const hipBack = -wave * 0.24;
      const torsoLean = wave * 0.16;
      base.lAnkle.x = -hipW - 0.06;
      base.rAnkle.x = hipW + 0.06;
      base.lKnee = { x: -hipW - 0.08, y: 0.48 - drop * 0.15, z: kneeFwd };
      base.rKnee = { x: hipW + 0.08, y: 0.48 - drop * 0.15, z: kneeFwd };
      base.pelvis = { x: 0, y: 0.94 - drop, z: hipBack };
      base.lHip = { x: -hipW, y: 0.92 - drop, z: hipBack };
      base.rHip = { x: hipW, y: 0.92 - drop, z: hipBack };
      base.chest = { x: 0, y: 1.32 - drop, z: hipBack + torsoLean };
      base.neck = { x: 0, y: 1.48 - drop, z: hipBack + torsoLean * 1.25 };
      base.head = { x: 0, y: 1.66 - drop, z: hipBack + torsoLean * 1.35 };
      base.lShoulder = { x: -shW, y: 1.44 - drop, z: hipBack + torsoLean * 1.2 };
      base.rShoulder = { x: shW, y: 1.44 - drop, z: hipBack + torsoLean * 1.2 };
      base.lElbow = { x: -shW - 0.14, y: 1.24 - drop, z: hipBack + torsoLean - 0.05 };
      base.rElbow = { x: shW + 0.14, y: 1.24 - drop, z: hipBack + torsoLean - 0.05 };
      base.lWrist = { x: -shW - 0.18, y: 1.46 - drop, z: hipBack + torsoLean * 1.1 - 0.04 };
      base.rWrist = { x: shW + 0.18, y: 1.46 - drop, z: hipBack + torsoLean * 1.1 - 0.04 };
      base.prop = 'barbell';
      base.barbellPos = {
        left: { x: -0.68, y: base.lShoulder.y + 0.04, z: base.lShoulder.z - 0.05 },
        right: { x: 0.68, y: base.rShoulder.y + 0.04, z: base.rShoulder.z - 0.05 },
      };
      base.activeSegments = new Set(['lThigh', 'rThigh', 'pelvis']);
      return base;
    }

    case 'pushup': {
      const drop = wave * 0.3;
      const shY = 0.56 - drop;
      const pelY = 0.42 - drop * 0.55;
      base.lAnkle = { x: -hipW * 0.7, y: 0.06, z: -0.78 };
      base.rAnkle = { x: hipW * 0.7, y: 0.06, z: -0.78 };
      base.lKnee = { x: -hipW * 0.8, y: 0.24 - drop * 0.22, z: -0.4 };
      base.rKnee = { x: hipW * 0.8, y: 0.24 - drop * 0.22, z: -0.4 };
      base.pelvis = { x: 0, y: pelY, z: -0.05 };
      base.lHip = { x: -hipW, y: pelY, z: -0.05 };
      base.rHip = { x: hipW, y: pelY, z: -0.05 };
      base.chest = { x: 0, y: shY - 0.02, z: 0.34 };
      base.neck = { x: 0, y: shY + 0.04, z: 0.48 };
      base.head = { x: 0, y: shY + 0.08, z: 0.64 };
      base.lShoulder = { x: -shW, y: shY, z: 0.4 };
      base.rShoulder = { x: shW, y: shY, z: 0.4 };
      base.lElbow = { x: -shW - 0.14 - wave * 0.12, y: (shY + 0.06) * 0.52, z: 0.34 - wave * 0.08 };
      base.rElbow = { x: shW + 0.14 + wave * 0.12, y: (shY + 0.06) * 0.52, z: 0.34 - wave * 0.08 };
      base.lWrist = { x: -shW - 0.1, y: 0.05, z: 0.4 };
      base.rWrist = { x: shW + 0.1, y: 0.05, z: 0.4 };
      base.prop = 'mat';
      base.activeSegments = new Set(['torso', 'lUpperArm', 'rUpperArm']);
      return base;
    }

    case 'pullup': {
      const lift = wave * 0.44;
      const barY = 1.92;
      base.lWrist = { x: -shW - 0.12, y: barY, z: 0 };
      base.rWrist = { x: shW + 0.12, y: barY, z: 0 };
      const shY = 1.32 + lift;
      base.lShoulder = { x: -shW, y: shY, z: 0 };
      base.rShoulder = { x: shW, y: shY, z: 0 };
      base.lElbow = { x: -shW - 0.14 - wave * 0.1, y: lerp(1.62, 1.44, wave), z: 0.06 };
      base.rElbow = { x: shW + 0.14 + wave * 0.1, y: lerp(1.62, 1.44, wave), z: 0.06 };
      base.neck = { x: 0, y: shY + 0.04, z: 0 };
      base.head = { x: 0, y: shY + 0.2, z: 0.02 };
      base.chest = { x: 0, y: shY - 0.12, z: 0 };
      base.pelvis = { x: 0, y: shY - 0.48, z: -0.02 };
      base.lHip = { x: -hipW, y: shY - 0.5, z: -0.02 };
      base.rHip = { x: hipW, y: shY - 0.5, z: -0.02 };
      base.lKnee = { x: -hipW, y: shY - 0.88, z: 0.05 };
      base.rKnee = { x: hipW, y: shY - 0.88, z: 0.05 };
      base.lAnkle = { x: -hipW, y: shY - 1.18, z: -0.14 };
      base.rAnkle = { x: hipW, y: shY - 1.18, z: -0.14 };
      base.prop = 'pullup-bar';
      base.activeSegments = new Set(['torso', 'lUpperArm', 'rUpperArm']);
      return base;
    }

    case 'press': {
      const pressUp = wave * 0.44;
      const wristY = 1.44 + pressUp;
      base.lWrist = { x: -shW - 0.12, y: wristY, z: 0.08 - wave * 0.08 };
      base.rWrist = { x: shW + 0.12, y: wristY, z: 0.08 - wave * 0.08 };
      base.lElbow = { x: -shW - 0.14, y: lerp(1.22, 1.66, wave), z: 0.12 - wave * 0.1 };
      base.rElbow = { x: shW + 0.14, y: lerp(1.22, 1.66, wave), z: 0.12 - wave * 0.1 };
      base.prop = 'barbell';
      base.barbellPos = {
        left: { x: -0.66, y: wristY, z: base.lWrist.z },
        right: { x: 0.66, y: wristY, z: base.rWrist.z },
      };
      base.activeSegments = new Set(['lUpperArm', 'rUpperArm', 'shoulders']);
      return base;
    }

    case 'hinge': {
      const bend = wave * 0.95; // radians ~55 deg
      const hipBack = -wave * 0.28;
      base.pelvis = { x: 0, y: 0.92 - wave * 0.06, z: hipBack };
      base.lHip = { x: -hipW, y: base.pelvis.y, z: hipBack };
      base.rHip = { x: hipW, y: base.pelvis.y, z: hipBack };
      base.lKnee = { x: -hipW, y: 0.48, z: 0.05 };
      base.rKnee = { x: hipW, y: 0.48, z: 0.05 };
      const torsoLen = 0.54;
      const shZ = hipBack + Math.sin(bend) * torsoLen;
      const shY = base.pelvis.y + Math.cos(bend) * torsoLen;
      base.chest = { x: 0, y: lerp(base.pelvis.y, shY, 0.7), z: lerp(hipBack, shZ, 0.7) };
      base.neck = { x: 0, y: shY + 0.04, z: shZ + 0.03 };
      base.head = { x: 0, y: shY + 0.16 * Math.cos(bend), z: shZ + 0.18 * Math.sin(bend) + 0.05 };
      base.lShoulder = { x: -shW, y: shY, z: shZ };
      base.rShoulder = { x: shW, y: shY, z: shZ };
      const barY = Math.max(0.36, shY - 0.54);
      const barZ = shZ + 0.06;
      base.lElbow = { x: -shW, y: (shY + barY) / 2, z: barZ };
      base.rElbow = { x: shW, y: (shY + barY) / 2, z: barZ };
      base.lWrist = { x: -shW, y: barY, z: barZ };
      base.rWrist = { x: shW, y: barY, z: barZ };
      base.prop = 'barbell';
      base.barbellPos = {
        left: { x: -0.66, y: barY, z: barZ },
        right: { x: 0.66, y: barY, z: barZ },
      };
      base.activeSegments = new Set(['lThigh', 'rThigh', 'pelvis', 'torso']);
      return base;
    }

    case 'row': {
      const bend = 0.78;
      const hipBack = -0.22;
      base.pelvis = { x: 0, y: 0.88, z: hipBack };
      base.lHip = { x: -hipW, y: 0.88, z: hipBack };
      base.rHip = { x: hipW, y: 0.88, z: hipBack };
      base.lKnee = { x: -hipW, y: 0.48, z: 0.08 };
      base.rKnee = { x: hipW, y: 0.48, z: 0.08 };
      const shZ = hipBack + Math.sin(bend) * 0.54;
      const shY = 0.88 + Math.cos(bend) * 0.54;
      base.chest = { x: 0, y: lerp(0.88, shY, 0.72), z: lerp(hipBack, shZ, 0.72) };
      base.neck = { x: 0, y: shY + 0.04, z: shZ + 0.04 };
      base.head = { x: 0, y: shY + 0.14, z: shZ + 0.16 };
      base.lShoulder = { x: -shW, y: shY, z: shZ };
      base.rShoulder = { x: shW, y: shY, z: shZ };
      const pullUp = wave * 0.34;
      base.lElbow = { x: -shW - 0.06, y: lerp(shY - 0.25, shY + 0.06, wave), z: lerp(shZ, shZ - 0.16, wave) };
      base.rElbow = { x: shW + 0.06, y: lerp(shY - 0.25, shY + 0.06, wave), z: lerp(shZ, shZ - 0.16, wave) };
      base.lWrist = { x: -shW - 0.04, y: 0.62 + pullUp, z: shZ - wave * 0.14 };
      base.rWrist = { x: shW + 0.04, y: 0.62 + pullUp, z: shZ - wave * 0.14 };
      base.prop = 'dumbbells';
      base.activeSegments = new Set(['torso', 'shoulders', 'lUpperArm', 'rUpperArm']);
      return base;
    }

    case 'lunge': {
      const drop = wave * 0.34;
      base.pelvis = { x: 0, y: 0.92 - drop, z: 0 };
      base.lHip = { x: -hipW, y: 0.9 - drop, z: 0 };
      base.rHip = { x: hipW, y: 0.9 - drop, z: 0 };
      base.chest = { x: 0, y: 1.3 - drop, z: 0.04 };
      base.neck = { x: 0, y: 1.46 - drop, z: 0.04 };
      base.head = { x: 0, y: 1.64 - drop, z: 0.04 };
      base.lShoulder = { x: -shW, y: 1.42 - drop, z: 0.04 };
      base.rShoulder = { x: shW, y: 1.42 - drop, z: 0.04 };
      base.lElbow = { x: -shW - 0.06, y: 1.14 - drop, z: 0.04 };
      base.rElbow = { x: shW + 0.06, y: 1.14 - drop, z: 0.04 };
      base.lWrist = { x: -shW - 0.06, y: 0.88 - drop, z: 0.04 };
      base.rWrist = { x: shW + 0.06, y: 0.88 - drop, z: 0.04 };
      // Right leg forward, left leg back
      base.rAnkle = { x: hipW, y: 0.06, z: 0.44 };
      base.rKnee = { x: hipW, y: lerp(0.5, 0.44, wave), z: lerp(0.28, 0.44, wave) };
      base.lAnkle = { x: -hipW, y: 0.08, z: -0.46 };
      base.lKnee = { x: -hipW, y: lerp(0.46, 0.14, wave), z: lerp(-0.2, -0.14, wave) };
      base.activeSegments = new Set(['lThigh', 'rThigh', 'pelvis']);
      return base;
    }

    case 'curl': {
      const ang = lerp(-1.25, 1.15, wave);
      base.lElbow = { x: -shW - 0.04, y: 1.12, z: 0.04 };
      base.rElbow = { x: shW + 0.04, y: 1.12, z: 0.04 };
      base.lWrist = { x: -shW - 0.04, y: 1.12 + Math.sin(ang) * 0.28, z: 0.04 + Math.cos(ang) * 0.28 };
      base.rWrist = { x: shW + 0.04, y: 1.12 + Math.sin(ang) * 0.28, z: 0.04 + Math.cos(ang) * 0.28 };
      base.prop = 'dumbbells';
      base.activeSegments = new Set(['lUpperArm', 'rUpperArm', 'lForearm', 'rForearm']);
      return base;
    }

    case 'raise': {
      const liftAng = lerp(-1.35, 0.05, wave);
      const armL = 0.52;
      base.lElbow = {
        x: -shW - Math.cos(liftAng) * (armL * 0.52),
        y: 1.44 + Math.sin(liftAng) * (armL * 0.52),
        z: 0.06,
      };
      base.rElbow = {
        x: shW + Math.cos(liftAng) * (armL * 0.52),
        y: 1.44 + Math.sin(liftAng) * (armL * 0.52),
        z: 0.06,
      };
      base.lWrist = {
        x: -shW - Math.cos(liftAng) * armL,
        y: 1.44 + Math.sin(liftAng) * armL,
        z: 0.1,
      };
      base.rWrist = {
        x: shW + Math.cos(liftAng) * armL,
        y: 1.44 + Math.sin(liftAng) * armL,
        z: 0.1,
      };
      base.prop = 'dumbbells';
      base.activeSegments = new Set(['shoulders', 'lUpperArm', 'rUpperArm']);
      return base;
    }

    case 'dip': {
      const drop = wave * 0.28;
      const barY = 1.04;
      base.lWrist = { x: -shW - 0.08, y: barY, z: 0 };
      base.rWrist = { x: shW + 0.08, y: barY, z: 0 };
      const shY = 1.48 - drop;
      base.lShoulder = { x: -shW, y: shY, z: 0.06 };
      base.rShoulder = { x: shW, y: shY, z: 0.06 };
      base.lElbow = { x: -shW - 0.1, y: lerp(1.24, 1.32, wave), z: -0.14 * wave - 0.05 };
      base.rElbow = { x: shW + 0.1, y: lerp(1.24, 1.32, wave), z: -0.14 * wave - 0.05 };
      base.neck = { x: 0, y: shY + 0.04, z: 0.08 };
      base.head = { x: 0, y: shY + 0.2, z: 0.1 };
      base.chest = { x: 0, y: shY - 0.14, z: 0.04 };
      base.pelvis = { x: 0, y: shY - 0.5, z: -0.02 };
      base.lHip = { x: -hipW, y: shY - 0.52, z: -0.02 };
      base.rHip = { x: hipW, y: shY - 0.52, z: -0.02 };
      base.lKnee = { x: -hipW, y: shY - 0.88, z: 0.06 };
      base.rKnee = { x: hipW, y: shY - 0.88, z: 0.06 };
      base.lAnkle = { x: -hipW, y: shY - 1.12, z: -0.16 };
      base.rAnkle = { x: hipW, y: shY - 1.12, z: -0.16 };
      base.prop = 'dip-bars';
      base.activeSegments = new Set(['lUpperArm', 'rUpperArm', 'torso']);
      return base;
    }

    case 'plank': {
      const breathe = wave * 0.02;
      base.lAnkle = { x: -hipW * 0.7, y: 0.06, z: -0.78 };
      base.rAnkle = { x: hipW * 0.7, y: 0.06, z: -0.78 };
      base.lKnee = { x: -hipW * 0.8, y: 0.2, z: -0.4 };
      base.rKnee = { x: hipW * 0.8, y: 0.2, z: -0.4 };
      base.pelvis = { x: 0, y: 0.34 + breathe, z: -0.02 };
      base.lHip = { x: -hipW, y: 0.34 + breathe, z: -0.02 };
      base.rHip = { x: hipW, y: 0.34 + breathe, z: -0.02 };
      base.chest = { x: 0, y: 0.4 + breathe, z: 0.32 };
      base.neck = { x: 0, y: 0.43 + breathe, z: 0.46 };
      base.head = { x: 0, y: 0.45 + breathe, z: 0.62 };
      base.lShoulder = { x: -shW, y: 0.4 + breathe, z: 0.38 };
      base.rShoulder = { x: shW, y: 0.4 + breathe, z: 0.38 };
      base.lElbow = { x: -shW, y: 0.08, z: 0.38 };
      base.rElbow = { x: shW, y: 0.08, z: 0.38 };
      base.lWrist = { x: -shW * 0.7, y: 0.06, z: 0.62 };
      base.rWrist = { x: shW * 0.7, y: 0.06, z: 0.62 };
      base.prop = 'mat';
      base.activeSegments = new Set(['torso', 'pelvis']);
      return base;
    }

    case 'leg-raise': {
      const barY = 1.92;
      base.lWrist = { x: -shW - 0.08, y: barY, z: 0 };
      base.rWrist = { x: shW + 0.08, y: barY, z: 0 };
      base.lElbow = { x: -shW - 0.04, y: 1.66, z: 0 };
      base.rElbow = { x: shW + 0.04, y: 1.66, z: 0 };
      base.lShoulder = { x: -shW, y: 1.4, z: 0 };
      base.rShoulder = { x: shW, y: 1.4, z: 0 };
      base.neck = { x: 0, y: 1.44, z: 0 };
      base.head = { x: 0, y: 1.6, z: 0.02 };
      base.chest = { x: 0, y: 1.26, z: 0 };
      base.pelvis = { x: 0, y: 0.9, z: 0 };
      base.lHip = { x: -hipW, y: 0.88, z: 0 };
      base.rHip = { x: hipW, y: 0.88, z: 0 };
      const swing = lerp(0.05, 1.5, wave);
      const kneeY = 0.88 - Math.cos(swing) * 0.42;
      const kneeZ = Math.sin(swing) * 0.42;
      const ankleY = kneeY - Math.cos(swing) * 0.38;
      const ankleZ = kneeZ + Math.sin(swing) * 0.38;
      base.lKnee = { x: -hipW, y: kneeY, z: kneeZ };
      base.rKnee = { x: hipW, y: kneeY, z: kneeZ };
      base.lAnkle = { x: -hipW, y: ankleY, z: ankleZ };
      base.rAnkle = { x: hipW, y: ankleY, z: ankleZ };
      base.prop = 'pullup-bar';
      base.activeSegments = new Set(['torso', 'pelvis', 'lThigh', 'rThigh']);
      return base;
    }

    case 'calf-raise': {
      const lift = wave * 0.14;
      const yOff = 0.12 + lift;
      base.head.y += yOff;
      base.neck.y += yOff;
      base.chest.y += yOff;
      base.pelvis.y += yOff;
      base.lShoulder.y += yOff;
      base.rShoulder.y += yOff;
      base.lElbow.y += yOff;
      base.rElbow.y += yOff;
      base.lWrist.y += yOff;
      base.rWrist.y += yOff;
      base.lHip.y += yOff;
      base.rHip.y += yOff;
      base.lKnee.y += yOff;
      base.rKnee.y += yOff;
      base.lAnkle.y = 0.14 + lift;
      base.rAnkle.y = 0.14 + lift;
      base.prop = 'step';
      base.activeSegments = new Set(['lShin', 'rShin']);
      return base;
    }

    case 'sprint':
    default: {
      const s = Math.sin(phase01 * Math.PI * 2);
      const bounce = Math.abs(s) * 0.08;
      base.head = { x: 0, y: 1.62 + bounce, z: 0.14 };
      base.neck = { x: 0, y: 1.44 + bounce, z: 0.1 };
      base.chest = { x: 0, y: 1.28 + bounce, z: 0.08 };
      base.pelvis = { x: 0, y: 0.92 + bounce, z: 0 };
      base.lHip = { x: -hipW, y: 0.9 + bounce, z: 0 };
      base.rHip = { x: hipW, y: 0.9 + bounce, z: 0 };
      base.lShoulder = { x: -shW, y: 1.4 + bounce, z: 0.1 };
      base.rShoulder = { x: shW, y: 1.4 + bounce, z: 0.1 };
      // Striding legs
      base.lKnee = { x: -hipW, y: 0.56 + bounce + s * 0.16, z: s * 0.34 };
      base.rKnee = { x: hipW, y: 0.56 + bounce - s * 0.16, z: -s * 0.34 };
      base.lAnkle = { x: -hipW, y: 0.18 + bounce + Math.max(0, s) * 0.18, z: s * 0.42 - 0.1 };
      base.rAnkle = { x: hipW, y: 0.18 + bounce + Math.max(0, -s) * 0.18, z: -s * 0.42 - 0.1 };
      // Opposite arm pump
      base.lElbow = { x: -shW - 0.05, y: 1.15 + bounce, z: -s * 0.24 };
      base.rElbow = { x: shW + 0.05, y: 1.15 + bounce, z: s * 0.24 };
      base.lWrist = { x: -shW - 0.04, y: 1.24 + bounce - s * 0.12, z: -s * 0.36 + 0.14 };
      base.rWrist = { x: shW + 0.04, y: 1.24 + bounce + s * 0.12, z: s * 0.36 + 0.14 };
      base.activeSegments = new Set(['lThigh', 'rThigh', 'lShin', 'rShin']);
      return base;
    }
  }
}

export function Exercise3DViewer({
  type = 'squat',
  sex = 'male',
  label,
  cue,
  size = 'card',
  onExpand,
}: Exercise3DViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [slowMo, setSlowMo] = useState(false);
  const [yaw, setYaw] = useState(type === 'press' || type === 'raise' || type === 'pullup' ? 0.35 : 0.78);
  const [pitch, setPitch] = useState(0.22);
  const [phaseText, setPhaseText] = useState('ECCENTRIC · LOWER');

  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });
  const phaseRef = useRef(0);
  const stateRef = useRef({ paused, slowMo, yaw, pitch, type, sex });
  stateRef.current = { paused, slowMo, yaw, pitch, type, sex };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let frameCounter = 0;

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const cur = stateRef.current;
      const cycleSpeed = cur.type === 'sprint' ? 1.15 : 0.42;
      if (!cur.paused) {
        phaseRef.current = (phaseRef.current + dt * cycleSpeed * (cur.slowMo ? 0.45 : 1)) % 1;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(120, Math.round(rect.width));
      const h = Math.max(100, Math.round(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background radial lab glow
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.38, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
      bg.addColorStop(0, '#132238');
      bg.addColorStop(1, '#070c14');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const pose = getPose(cur.type, phaseRef.current, cur.sex);
      frameCounter++;
      if (frameCounter % 8 === 0) {
        setPhaseText(pose.phaseLabel);
      }

      // 3D Camera projection helper
      const cosY = Math.cos(cur.yaw);
      const sinY = Math.sin(cur.yaw);
      const cosP = Math.cos(cur.pitch);
      const sinP = Math.sin(cur.pitch);
      const camDist = 3.55;
      const fov = Math.min(w, h) * 1.48;
      const centerY = 0.88;

      const project = (v: Vec3) => {
        const x0 = v.x;
        const y0 = v.y - centerY;
        const z0 = v.z;

        const x1 = x0 * cosY - z0 * sinY;
        const z1 = x0 * sinY + z0 * cosY;

        const y2 = y0 * cosP - z1 * sinP;
        const z2 = y0 * sinP + z1 * cosP + camDist;

        const scale = fov / Math.max(0.4, z2);
        return {
          x: w * 0.5 + x1 * scale,
          y: h * 0.54 - y2 * scale,
          z: z2,
          scale,
        };
      };

      // Draw 3D perspective floor grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.13)';
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        const g = i * 0.35;
        const p1 = project({ x: -1.05, y: 0, z: g });
        const p2 = project({ x: 1.05, y: 0, z: g });
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        const p3 = project({ x: g, y: 0, z: -1.05 });
        const p4 = project({ x: g, y: 0, z: 1.05 });
        ctx.beginPath();
        ctx.moveTo(p3.x, p3.y);
        ctx.lineTo(p4.x, p4.y);
        ctx.stroke();
      }

      // Draw floor mat or step prop
      if (pose.prop === 'mat') {
        const corners = [
          project({ x: -0.45, y: 0.01, z: -0.95 }),
          project({ x: 0.45, y: 0.01, z: -0.95 }),
          project({ x: 0.45, y: 0.01, z: 0.78 }),
          project({ x: -0.45, y: 0.01, z: 0.78 }),
        ];
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
        ctx.beginPath();
        corners.forEach((c, idx) => (idx === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (pose.prop === 'step') {
        const top = [
          project({ x: -0.4, y: 0.12, z: -0.22 }),
          project({ x: 0.4, y: 0.12, z: -0.22 }),
          project({ x: 0.4, y: 0.12, z: 0.22 }),
          project({ x: -0.4, y: 0.12, z: 0.22 }),
        ];
        ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.beginPath();
        top.forEach((c, idx) => (idx === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Ground contact shadow ellipse
      const shadowCenter = project({ x: pose.pelvis.x, y: 0.01, z: pose.pelvis.z });
      ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
      ctx.beginPath();
      ctx.ellipse(shadowCenter.x, shadowCenter.y, 0.34 * shadowCenter.scale, 0.11 * shadowCenter.scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Collect depth-sorted 3D drawables (limbs, torso, props, head)
      type DrawItem = { z: number; draw: () => void };
      const items: DrawItem[] = [];

      const addCapsule = (
        a: Vec3,
        b: Vec3,
        radius: number,
        key: string,
        overrideColor?: string
      ) => {
        const pa = project(a);
        const pb = project(b);
        const zAvg = (pa.z + pb.z) / 2;
        const isActive = pose.activeSegments.has(key);
        items.push({
          z: zAvg,
          draw: () => {
            const widthPx = Math.max(3, radius * ((pa.scale + pb.scale) * 0.5));
            ctx.lineCap = 'round';
            if (isActive) {
              ctx.shadowColor = 'rgba(16, 185, 129, 0.75)';
              ctx.shadowBlur = 12;
            }
            // Outer shaded cylinder
            const grad = ctx.createLinearGradient(pa.x, pa.y, pb.x, pb.y);
            if (overrideColor) {
              grad.addColorStop(0, overrideColor);
              grad.addColorStop(1, overrideColor);
            } else if (isActive) {
              grad.addColorStop(0, '#34d399');
              grad.addColorStop(1, '#06b6d4');
            } else {
              grad.addColorStop(0, '#cbd5e1');
              grad.addColorStop(1, '#64748b');
            }
            ctx.strokeStyle = grad;
            ctx.lineWidth = widthPx;
            ctx.beginPath();
            ctx.moveTo(pa.x, pa.y);
            ctx.lineTo(pb.x, pb.y);
            ctx.stroke();

            // Specular 3D rim highlight
            ctx.shadowBlur = 0;
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.lineWidth = Math.max(1.2, widthPx * 0.24);
            ctx.beginPath();
            ctx.moveTo(pa.x - 1, pa.y - 1);
            ctx.lineTo(pb.x - 1, pb.y - 1);
            ctx.stroke();
          },
        });
      };

      const addJoint = (p: Vec3, radius: number, color: string) => {
        const pp = project(p);
        items.push({
          z: pp.z - 0.01,
          draw: () => {
            const r = Math.max(2.5, radius * pp.scale);
            const grad = ctx.createRadialGradient(pp.x - r * 0.3, pp.y - r * 0.3, r * 0.1, pp.x, pp.y, r);
            grad.addColorStop(0, '#ffffff');
            grad.addColorStop(0.4, color);
            grad.addColorStop(1, '#0f172a');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(pp.x, pp.y, r, 0, Math.PI * 2);
            ctx.fill();
          },
        });
      };

      // Equipment 3D Props
      if (pose.prop === 'pullup-bar') {
        addCapsule({ x: -0.7, y: 1.92, z: 0 }, { x: 0.7, y: 1.92, z: 0 }, 0.035, 'prop', '#f59e0b');
        addCapsule({ x: -0.7, y: 0, z: 0 }, { x: -0.7, y: 1.92, z: 0 }, 0.025, 'prop', '#475569');
        addCapsule({ x: 0.7, y: 0, z: 0 }, { x: 0.7, y: 1.92, z: 0 }, 0.025, 'prop', '#475569');
      } else if (pose.prop === 'dip-bars') {
        const bx = (cur.sex === 'male' ? 0.24 : 0.19) + 0.08;
        addCapsule({ x: -bx, y: 1.04, z: -0.45 }, { x: -bx, y: 1.04, z: 0.45 }, 0.03, 'prop', '#f59e0b');
        addCapsule({ x: bx, y: 1.04, z: -0.45 }, { x: bx, y: 1.04, z: 0.45 }, 0.03, 'prop', '#f59e0b');
        addCapsule({ x: -bx, y: 0, z: -0.42 }, { x: -bx, y: 1.04, z: -0.42 }, 0.025, 'prop', '#475569');
        addCapsule({ x: bx, y: 0, z: -0.42 }, { x: bx, y: 1.04, z: -0.42 }, 0.025, 'prop', '#475569');
      } else if (pose.prop === 'barbell' && pose.barbellPos) {
        addCapsule(pose.barbellPos.left, pose.barbellPos.right, 0.024, 'prop', '#e2e8f0');
        addJoint(pose.barbellPos.left, 0.1, '#f59e0b');
        addJoint(pose.barbellPos.right, 0.1, '#f59e0b');
      } else if (pose.prop === 'dumbbells') {
        addJoint(pose.lWrist, 0.065, '#f59e0b');
        addJoint(pose.rWrist, 0.065, '#f59e0b');
      }

      // 3D Anatomical Torso Quad (male V-taper vs female hourglass)
      const torsoPts = [
        project(pose.lShoulder),
        project(pose.rShoulder),
        project(pose.rHip),
        project(pose.lHip),
      ];
      const torsoZ = (torsoPts[0].z + torsoPts[1].z + torsoPts[2].z + torsoPts[3].z) / 4;
      const torsoActive = pose.activeSegments.has('torso');
      items.push({
        z: torsoZ + 0.01,
        draw: () => {
          const grad = ctx.createLinearGradient(torsoPts[0].x, torsoPts[0].y, torsoPts[2].x, torsoPts[2].y);
          if (torsoActive) {
            grad.addColorStop(0, 'rgba(16, 185, 129, 0.88)');
            grad.addColorStop(1, 'rgba(6, 182, 212, 0.72)');
          } else {
            grad.addColorStop(0, 'rgba(148, 163, 184, 0.78)');
            grad.addColorStop(1, 'rgba(51, 65, 85, 0.82)');
          }
          ctx.fillStyle = grad;
          ctx.strokeStyle = torsoActive ? '#6ee7b7' : 'rgba(226,232,240,0.4)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          torsoPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        },
      });

      // Skeletal Limb Capsules
      addCapsule(pose.lShoulder, pose.rShoulder, 0.065, 'shoulders');
      addCapsule(pose.lHip, pose.rHip, 0.07, 'pelvis');
      addCapsule(pose.lShoulder, pose.lElbow, 0.056, 'lUpperArm');
      addCapsule(pose.rShoulder, pose.rElbow, 0.056, 'rUpperArm');
      addCapsule(pose.lElbow, pose.lWrist, 0.044, 'lForearm');
      addCapsule(pose.rElbow, pose.rWrist, 0.044, 'rForearm');
      addCapsule(pose.lHip, pose.lKnee, 0.072, 'lThigh');
      addCapsule(pose.rHip, pose.rKnee, 0.072, 'rThigh');
      addCapsule(pose.lKnee, pose.lAnkle, 0.052, 'lShin');
      addCapsule(pose.rKnee, pose.rAnkle, 0.052, 'rShin');

      // Head & Key Glowing Joints
      addJoint(pose.head, 0.115, '#38bdf8');
      addJoint(pose.lShoulder, 0.05, pose.activeSegments.has('shoulders') ? '#10b981' : '#38bdf8');
      addJoint(pose.rShoulder, 0.05, pose.activeSegments.has('shoulders') ? '#10b981' : '#38bdf8');
      addJoint(pose.lElbow, 0.038, '#22d3ee');
      addJoint(pose.rElbow, 0.038, '#22d3ee');
      addJoint(pose.lKnee, 0.046, '#22d3ee');
      addJoint(pose.rKnee, 0.046, '#22d3ee');

      // Painter's algorithm: draw farthest Z first
      items.sort((a, b) => b.z - a.z);
      for (const item of items) {
        item.draw();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setYaw((prev) => prev + dx * 0.012);
    setPitch((prev) => Math.max(-0.25, Math.min(0.65, prev + dy * 0.008)));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }
  };

  const isLarge = size === 'large';
  const isBackdrop = size === 'backdrop';

  if (isBackdrop) {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            inlineSize: '100%',
            blockSize: '100%',
            display: 'block',
          }}
        />
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'relative',
        inlineSize: isLarge ? '100%' : 176,
        blockSize: isLarge ? 360 : 148,
        flexShrink: 0,
        borderRadius: 14,
        border: '1px solid rgba(34,211,238,0.28)',
        overflow: 'hidden',
        background: '#070c14',
        userSelect: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        aria-label={label ? `${label} interactive 3D biomechanics guide` : 'Interactive 3D exercise guide'}
        style={{
          inlineSize: '100%',
          blockSize: '100%',
          display: 'block',
          cursor: 'grab',
          touchAction: 'none',
        }}
      />

      {/* Top Left Phase & 3D Badge */}
      <div
        style={{
          position: 'absolute',
          insetBlockStart: 7,
          insetInlineStart: 7,
          display: 'flex',
          gap: 4,
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          className="mono"
          style={{
            fontSize: isLarge ? '0.72rem' : '0.6rem',
            fontWeight: 700,
            padding: '2px 6px',
            borderRadius: 6,
            background: 'rgba(6, 182, 212, 0.22)',
            border: '1px solid rgba(34, 211, 238, 0.45)',
            color: '#67e8f9',
          }}
        >
          3D
        </span>
        {isLarge && (
          <span
            className="mono"
            style={{
              fontSize: '0.7rem',
              padding: '2px 7px',
              borderRadius: 6,
              background: 'rgba(16, 185, 129, 0.18)',
              border: '1px solid rgba(16, 185, 129, 0.4)',
              color: '#6ee7b7',
            }}
          >
            {phaseText}
          </span>
        )}
      </div>

      {/* Top Right Controls */}
      <div
        style={{
          position: 'absolute',
          insetBlockStart: 6,
          insetInlineEnd: 6,
          display: 'flex',
          gap: 4,
        }}
      >
        <button
          type="button"
          onClick={() => setSlowMo((s) => !s)}
          title="Toggle 0.5x Slow-Motion Teaching Mode"
          className="mono"
          style={{
            height: 22,
            paddingInline: 5,
            borderRadius: 6,
            border: `1px solid ${slowMo ? 'rgba(16,185,129,0.6)' : 'rgba(148,163,184,0.28)'}`,
            background: slowMo ? 'rgba(16,185,129,0.22)' : 'rgba(9,14,23,0.78)',
            color: slowMo ? '#6ee7b7' : '#cbd5e1',
            fontSize: '0.62rem',
            fontWeight: 700,
          }}
        >
          {slowMo ? '0.5×' : '1×'}
        </button>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          title={paused ? 'Play 3D animation' : 'Pause 3D animation'}
          style={{
            inlineSize: 22,
            blockSize: 22,
            borderRadius: 6,
            border: '1px solid rgba(148,163,184,0.28)',
            background: 'rgba(9,14,23,0.78)',
            color: '#cbd5e1',
            display: 'grid',
            placeItems: 'center',
            padding: 0,
          }}
        >
          {paused ? <Play size={10} /> : <Pause size={10} />}
        </button>
        {!isLarge && onExpand && (
          <button
            type="button"
            onClick={onExpand}
            title="Expand Interactive 3D Coach"
            style={{
              inlineSize: 22,
              blockSize: 22,
              borderRadius: 6,
              border: '1px solid rgba(34,211,238,0.4)',
              background: 'rgba(9,14,23,0.85)',
              color: '#67e8f9',
              display: 'grid',
              placeItems: 'center',
              padding: 0,
            }}
          >
            <Maximize2 size={10} />
          </button>
        )}
      </div>

      {/* Bottom Camera Controls */}
      {isLarge ? (
        <div
          style={{
            position: 'absolute',
            insetBlockEnd: 10,
            insetInline: 10,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 5 }}>
            {[
              { name: 'Front', y: 0.05 },
              { name: '3/4 View', y: 0.72 },
              { name: 'Side Profile', y: 1.48 },
            ].map((cam) => (
              <button
                key={cam.name}
                type="button"
                className="btn btn-sm"
                style={{
                  background: 'rgba(9,14,23,0.82)',
                  padding: '0.28rem 0.6rem',
                  fontSize: '0.74rem',
                }}
                onClick={() => {
                  setYaw(cam.y);
                  setPitch(0.2);
                }}
              >
                {cam.name}
              </button>
            ))}
          </div>
          <span style={{ fontSize: '0.74rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Rotate3d size={13} color="#22d3ee" /> Drag anywhere to rotate 360°
          </span>
        </div>
      ) : (
        <div
          style={{
            position: 'absolute',
            insetBlockEnd: 5,
            insetInline: 7,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          <span className="mono" style={{ fontSize: '0.58rem', color: '#6ee7b7', fontWeight: 600 }}>
            {phaseText.split(' · ')[0]}
          </span>
          <span style={{ fontSize: '0.58rem', color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
            <Rotate3d size={9} /> Drag
          </span>
        </div>
      )}

      {isLarge && cue && (
        <div
          style={{
            position: 'absolute',
            insetBlockStart: 38,
            insetInlineStart: 10,
            maxInlineSize: 280,
            padding: '0.45rem 0.65rem',
            borderRadius: 8,
            background: 'rgba(9,14,23,0.72)',
            border: '1px solid rgba(148,163,184,0.18)',
            fontSize: '0.75rem',
            color: '#cbd5e1',
            lineHeight: 1.4,
            pointerEvents: 'none',
          }}
        >
          {cue}
        </div>
      )}
    </div>
  );
}
