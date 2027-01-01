import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LAMP_LOWER_ARM_LEN,
  LAMP_UPPER_ARM_LEN,
  JOURNAL_DEFAULT_NORM,
  computeJournalLampLighting,
  computeLampParkedPose,
  computeLampProjection,
  computeLampTargetPose,
  getLampMountWorld,
  normToWorld,
  solveLampArmIK,
  stepLampSpring,
} from './lampKinematics';

function dist3(a: {x: number; y: number; z: number}, b: {x: number; y: number; z: number}) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

test('default resting lamp pose aims directly at the journal center', () => {
  const pose = computeLampTargetPose(JOURNAL_DEFAULT_NORM.u, JOURNAL_DEFAULT_NORM.v, true);
  const proj = computeLampProjection(pose.headPos, pose.aimTarget, 1);

  assert.ok(Math.abs(proj.hitNormU - JOURNAL_DEFAULT_NORM.u) < 0.02);
  assert.ok(Math.abs(proj.hitNormV - JOURNAL_DEFAULT_NORM.v) < 0.02);
  assert.ok(proj.intensity > 0.65);
  assert.ok(pose.headPos.z > 2.0, 'lamp head should hover comfortably above desk');
});

test('solveLampArmIK preserves exact segment lengths and lifts elbow above desk', () => {
  const shoulder = getLampMountWorld();
  const cases = [
    computeLampTargetPose(0.5, 0.6, true).headPos,
    computeLampTargetPose(0.15, 0.25, false).headPos,
    computeLampTargetPose(0.95, 0.12, false).headPos,
    computeLampTargetPose(0.92, 0.92, false).headPos,
    computeLampTargetPose(0.05, 0.85, false).headPos,
  ];

  for (const wrist of cases) {
    const ik = solveLampArmIK(shoulder, wrist);
    assert.ok(Number.isFinite(ik.elbowPos.x));
    assert.ok(Number.isFinite(ik.elbowPos.y));
    assert.ok(Number.isFinite(ik.elbowPos.z));
    assert.ok(ik.elbowPos.z > shoulder.z, 'elbow should arch upward above clamp base');
    assert.ok(
      Math.abs(dist3(ik.shoulderPos, ik.elbowPos) - LAMP_LOWER_ARM_LEN) < 0.15,
      'lower arm length must stay consistent',
    );
    assert.ok(
      Math.abs(dist3(ik.elbowPos, ik.wristPos) - LAMP_UPPER_ARM_LEN) < 0.15,
      'upper arm length must stay consistent',
    );
  }
});

test('cursor tracking moves lamp head toward target within realistic left-bench envelope', () => {
  const leftPose = computeLampTargetPose(0.15, 0.72, false);
  const rightPose = computeLampTargetPose(0.9, 0.25, false);

  assert.ok(rightPose.headPos.x > leftPose.headPos.x, 'head should swing right toward right cursor');
  assert.ok(rightPose.headPos.y > leftPose.headPos.y, 'head should swing upward toward upper cursor');
  assert.ok(rightPose.headPos.x < 0, 'lamp stays physically anchored on left half of desk');
});

test('stepLampSpring converges smoothly even after a large dt spike', () => {
  let state = {pos: {x: -4, y: 0, z: 2}, vel: {x: 0, y: 0, z: 0}};
  const target = {x: -1, y: 1.5, z: 2.8};

  state = stepLampSpring(state, target, 5.0); // extreme tab-switch spike gets clamped
  assert.ok(Number.isFinite(state.pos.x));
  assert.ok(dist3(state.pos, target) < dist3({x: -4, y: 0, z: 2}, target));

  for (let i = 0; i < 120; i++) {
    state = stepLampSpring(state, target, 1 / 60);
  }
  assert.ok(dist3(state.pos, target) < 0.02, 'spring should settle accurately on target');
});

test('oblique beam produces more elongated illumination ellipse than steep downward beam', () => {
  const steepHead = normToWorld(0.45, 0.55, 2.5);
  const steepAim = normToWorld(0.48, 0.58, 0);
  const grazingHead = normToWorld(0.18, 0.35, 2.3);
  const grazingAim = normToWorld(0.85, 0.72, 0);

  const steepProj = computeLampProjection(steepHead, steepAim, 1);
  const grazingProj = computeLampProjection(grazingHead, grazingAim, 1);

  const steepRatio = steepProj.ellipseRxWorld / steepProj.ellipseRyWorld;
  const grazingRatio = grazingProj.ellipseRxWorld / grazingProj.ellipseRyWorld;

  assert.ok(grazingRatio > steepRatio * 1.25, 'grazing angle should stretch ellipse longer');
});

test('journal cast shadow always falls opposite the lamp head direction', () => {
  const lowLeftHead = normToWorld(0.16, 0.7, 2.2);
  const highLeftHead = normToWorld(0.16, 0.25, 2.2);
  const bookTarget = normToWorld(JOURNAL_DEFAULT_NORM.u, JOURNAL_DEFAULT_NORM.v, 0);

  const lowLighting = computeJournalLampLighting(lowLeftHead, bookTarget, 0.5, 0.6, 1);
  const highLighting = computeJournalLampLighting(highLeftHead, bookTarget, 0.5, 0.6, 1);

  assert.ok(lowLighting.shadowDx > 0 && highLighting.shadowDx > 0, 'lamp on left casts shadow right');
  assert.ok(lowLighting.shadowDy < highLighting.shadowDy, 'lower lamp casts shadow higher up');
  assert.ok(lowLighting.rimStrength > 0.6, 'rim light strengthens when aimed directly at journal');
});

test('upper-back and close-to-base cursor positions are restricted while lower bottom-left corner stays reachable', () => {
  const mount = getLampMountWorld();
  const behindTopLeft = computeLampTargetPose(0.03, 0.05, false);
  const behindClamp = computeLampTargetPose(0.06, 0.30, false);
  const onBase = computeLampTargetPose(0.10, 0.31, false);
  const bottomLeft = computeLampTargetPose(0.08, 0.88, false);

  for (const pose of [behindTopLeft, behindClamp, onBase]) {
    assert.ok(pose.aimNormU >= 0.24, `expected aimNormU >= 0.24 near back/base, got ${pose.aimNormU}`);
    assert.ok(
      dist3(pose.aimTarget, {x: mount.x, y: mount.y, z: 0}) >= 1.95,
      'beam target must stay clear of the lamp clamp base',
    );
    assert.ok(
      pose.headPos.x >= normToWorld(0.195, 0.35).x - 0.01,
      'head must not retract behind its forward mounting clearance on upper/back side',
    );
  }
  assert.ok(
    behindTopLeft.aimNormV >= 0.12,
    'upper-left cursor behind lamp must not swing back onto rear parts drawer',
  );

  // Lower bottom-left corner is open workbench space and should remain reachable
  assert.ok(
    bottomLeft.aimNormU <= 0.12,
    `expected bottom-left aimNormU <= 0.12, got ${bottomLeft.aimNormU}`,
  );
  assert.ok(
    bottomLeft.aimNormV >= 0.84,
    `expected bottom-left aimNormV >= 0.84, got ${bottomLeft.aimNormV}`,
  );
  assert.ok(bottomLeft.headPos.y < 0, 'lamp head should lower toward the bottom-left corner');
});

test('critically damped lamp spring glides smoothly without sudden jumps or overshoot', () => {
  let state = {pos: normToWorld(0.222, 0.392, 2.38), vel: {x: 0, y: 0, z: 0}};
  const target = normToWorld(0.295, 0.45, 2.75);
  const totalDist = dist3(state.pos, target);

  // After 2 frames (~33ms) it should only begin easing smoothly, never jump abruptly
  state = stepLampSpring(state, target, 1 / 60, 18, 8.8);
  state = stepLampSpring(state, target, 1 / 60, 18, 8.8);
  const earlyProgress = 1 - dist3(state.pos, target) / totalDist;
  assert.ok(earlyProgress < 0.08, `initial motion should feel gradual, got ${earlyProgress}`);

  // No overshoot past target.x over 150 frames
  for (let i = 0; i < 150; i++) {
    state = stepLampSpring(state, target, 1 / 60, 18, 8.8);
    assert.ok(state.pos.x <= target.x + 0.005, 'damped spring should not overshoot aggressively');
  }
  assert.ok(dist3(state.pos, target) < 0.02, 'spring should settle smoothly at target');
});

test('powered-off parked pose lowers the lamp head and nods nearly straight down', () => {
  const resting = computeLampTargetPose(JOURNAL_DEFAULT_NORM.u, JOURNAL_DEFAULT_NORM.v, true);
  const parked = computeLampParkedPose();
  const shoulder = getLampMountWorld();
  const ik = solveLampArmIK(shoulder, parked.headPos);

  assert.ok(parked.headPos.z < resting.headPos.z, 'parked head should lower closer to the desk');
  const horiz = Math.hypot(
    parked.aimTarget.x - parked.headPos.x,
    parked.aimTarget.y - parked.headPos.y,
  );
  const tiltDeg = (Math.atan2(horiz, parked.headPos.z) * 180) / Math.PI;
  assert.ok(tiltDeg < 15, `parked head should face nearly straight down, got ${tiltDeg} deg`);
  assert.ok(ik.elbowPos.z > shoulder.z, 'parked elbow stays elevated above clamp base');
  assert.ok(
    Math.abs(dist3(ik.shoulderPos, ik.elbowPos) - LAMP_LOWER_ARM_LEN) < 0.15,
    'lower arm segment stays valid in parked pose',
  );
  assert.ok(
    Math.abs(dist3(ik.elbowPos, ik.wristPos) - LAMP_UPPER_ARM_LEN) < 0.15,
    'upper arm segment stays valid in parked pose',
  );
});


