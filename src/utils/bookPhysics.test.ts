import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURVE_STRIPS,
  clampClosedRotation,
  computeFlipStepDurationMs,
  computeFlipStripKinematics,
  computeHoverPose,
  computeNextFlipStepPage,
  computeSmoothPaperCurve,
  computeWheelTurnDirection,
} from './bookPhysics';

test('clampClosedRotation constrains pitch and yaw within inspectable bounds', () => {
  const clamped = clampClosedRotation(95, -240);
  assert.equal(clamped.rotX, 52);
  assert.equal(clamped.rotY, -175);

  const inRange = clampClosedRotation(-18, 42);
  assert.deepEqual(inRange, {rotX: -18, rotY: 42});
});

test('computeHoverPose returns neutral pose when not hovered and bends cover toward fore-edge on hover', () => {
  const rest = computeHoverPose(0.8, 0.2, false);
  assert.equal(rest.rotX, 0);
  assert.equal(rest.rotY, 0);
  assert.equal(rest.coverFlexDeg, 0);

  const hoveredEdge = computeHoverPose(1, 0, true, false);
  const hoveredSpine = computeHoverPose(-1, 0, true, false);
  assert.ok(hoveredEdge.coverFlexDeg > hoveredSpine.coverFlexDeg);
  assert.ok(hoveredEdge.cornerLiftPx > hoveredSpine.cornerLiftPx);
  assert.ok(hoveredEdge.rotY > 0);
});

test('computeFlipStripKinematics creates 12 strips with zero bend at endpoints and arched S-curve mid-flip', () => {
  const start = computeFlipStripKinematics(0, 'next', 0, false);
  assert.equal(start.deltaAngles.length, CURVE_STRIPS);
  assert.equal(start.bendIntensity, 0);
  assert.equal(start.archLiftZ, 0);

  const mid = computeFlipStripKinematics(0.5, 'next', 0.5, false);
  assert.equal(mid.deltaAngles.length, CURVE_STRIPS);
  assert.ok(mid.bendIntensity > 0.99);
  assert.ok(mid.archLiftZ > 10);
  assert.ok(mid.tiltDeg < 0);
  // First inner strip counter-arches out of spine while outer strips bow negative for 'next'
  assert.ok(mid.deltaAngles[1] > 0);
  assert.ok(mid.deltaAngles[6] < 0);

  const coverMid = computeFlipStripKinematics(0.5, 'next', 0, true);
  assert.ok(Math.abs(coverMid.deltaAngles[6]) < Math.abs(mid.deltaAngles[6]));
});

test('computeFlipStepDurationMs speeds up flips proportionally to pages jumped', () => {
  const singlePaper = computeFlipStepDurationMs(1, false);
  const singleCover = computeFlipStepDurationMs(1, true);
  const mediumJump = computeFlipStepDurationMs(3, false);
  const bigJump = computeFlipStepDurationMs(10, false);

  assert.ok(singleCover > singlePaper);
  assert.ok(singlePaper > mediumJump);
  assert.ok(mediumJump > bigJump);
  assert.ok(bigJump >= 95 && bigJump <= 165);
});

test('computeNextFlipStepPage steps one page at a time for <=12 jumps and strides cleanly for huge jumps', () => {
  assert.equal(computeNextFlipStepPage(0, 9), 1);
  assert.equal(computeNextFlipStepPage(9, 0), 8);
  assert.equal(computeNextFlipStepPage(5, 5), 5);
  const forwardStride = computeNextFlipStepPage(0, 29);
  assert.ok(forwardStride > 1 && forwardStride < 29);
  const backStride = computeNextFlipStepPage(29, 0);
  assert.ok(backStride < 28 && backStride > 0);
});

test('computeSmoothPaperCurve lays perfectly flat at endpoints and curves smoothly across 8 and 5 strips', () => {
  const start = computeSmoothPaperCurve(0, 'next', 0, 8);
  const end = computeSmoothPaperCurve(1, 'next', 0, 8);
  assert.equal(start.deltaAngles.length, 8);
  assert.equal(start.archLiftZ, 0);
  assert.equal(end.archLiftZ, 0);
  assert.ok(Math.abs(start.rootAngle) < 0.001);
  assert.ok(Math.abs(end.rootAngle + 180) < 0.001);
  for (let i = 0; i < 8; i++) {
    assert.ok(Math.abs(start.deltaAngles[i]) < 0.001);
    assert.ok(Math.abs(end.deltaAngles[i]) < 0.001);
  }

  const mid8 = computeSmoothPaperCurve(0.45, 'next', 0.4, 8);
  assert.ok(mid8.archLiftZ > 10);
  assert.ok(mid8.tiltDeg < 0);
  // Check continuity: no sudden angular spike between adjacent outer strips
  for (let i = 2; i < mid8.deltaAngles.length; i++) {
    assert.ok(Math.abs(mid8.deltaAngles[i] - mid8.deltaAngles[i - 1]) < 8);
  }
  assert.ok(mid8.liftingShadowScaleX > mid8.landingShadowScaleX);

  const mid5 = computeSmoothPaperCurve(0.5, 'prev', 0, 5);
  assert.equal(mid5.deltaAngles.length, 5);
  assert.ok(mid5.rootAngle > 0);
});

test('computeWheelTurnDirection handles horizontal swipes, deadzone, and inner scroll boundaries', () => {
  assert.equal(
    computeWheelTurnDirection({deltaX: 40, deltaY: 4, innerScrollable: true, atTop: false, atBottom: false}),
    'next',
  );
  assert.equal(
    computeWheelTurnDirection({deltaX: -40, deltaY: 2, innerScrollable: true, atTop: false, atBottom: false}),
    'prev',
  );
  assert.equal(
    computeWheelTurnDirection({deltaX: 0, deltaY: 50, innerScrollable: true, atTop: false, atBottom: false}),
    null,
  );
  assert.equal(
    computeWheelTurnDirection({deltaX: 0, deltaY: 50, innerScrollable: true, atTop: false, atBottom: true}),
    'next',
  );
  assert.equal(
    computeWheelTurnDirection({deltaX: 0, deltaY: -50, innerScrollable: true, atTop: true, atBottom: false}),
    'prev',
  );
  assert.equal(
    computeWheelTurnDirection({deltaX: 6, deltaY: 12, innerScrollable: false, atTop: true, atBottom: true}),
    null,
  );
});


