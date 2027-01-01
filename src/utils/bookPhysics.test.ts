import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CURVE_STRIPS,
  FLAP_CURVE_STRIPS,
  clampClosedRotation,
  computeFlapCurve,
  computeFlipStepDurationMs,
  computeFlipStripKinematics,
  computeHoverPose,
  computeNextFlipStepPage,
  computePageTurnVelocityBoost,
  computeSmoothPaperCurve,
  computeWheelTurnDirection,
  stepPageTurnSpring,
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

test('computeSmoothPaperCurve lays perfectly flat at endpoints, clamps inside page planes, and curves smoothly across 10 and 6 strips', () => {
  const start = computeSmoothPaperCurve(0, 'next', 0, 10);
  const end = computeSmoothPaperCurve(1, 'next', 0, 10);
  assert.equal(start.deltaAngles.length, 10);
  assert.equal(start.archLiftZ, 0);
  assert.equal(end.archLiftZ, 0);
  assert.ok(Math.abs(start.rootAngle) < 0.001);
  assert.ok(Math.abs(end.rootAngle + 180) < 0.001);
  for (let i = 0; i < 10; i++) {
    assert.ok(Math.abs(start.deltaAngles[i]) < 0.001);
    assert.ok(Math.abs(end.deltaAngles[i]) < 0.001);
    assert.equal(start.stripSpecs[i], 0);
    assert.equal(end.stripSpecs[i], 0);
  }

  const mid10 = computeSmoothPaperCurve(0.45, 'next', 0.4, 10);
  assert.ok(mid10.archLiftZ > 15);
  assert.ok(mid10.tiltDeg < 0);
  // Spine leads ahead toward -180 while outer strips trail gently back (> 0)
  assert.ok(mid10.rootAngle < -0.45 * 180);
  assert.ok(mid10.deltaAngles[4] > 0);
  assert.ok(mid10.stripSpecs.some((s) => s > 0.1));
  // Check continuity: no sudden angular spike between adjacent outer strips
  for (let i = 2; i < mid10.deltaAngles.length; i++) {
    assert.ok(Math.abs(mid10.deltaAngles[i] - mid10.deltaAngles[i - 1]) < 4);
  }
  assert.ok(mid10.liftingShadowScaleX > mid10.landingShadowScaleX);

  const nearEnd = computeSmoothPaperCurve(0.98, 'next', 0, 10);
  assert.ok(nearEnd.archLiftZ < 0.25, `expected gentle landing archLiftZ, got ${nearEnd.archLiftZ}`);
  assert.ok(nearEnd.stripShades.every((s) => s < 0.01));
  assert.ok(nearEnd.stripSpecs.every((s) => s < 0.01));

  // Ensure no strip ever clips behind the resting page planes across the entire sweep
  for (const dir of ['next', 'prev'] as const) {
    const minBound = dir === 'next' ? -180 : 0;
    const maxBound = dir === 'next' ? 0 : 180;
    for (const p of [0.02, 0.1, 0.25, 0.5, 0.75, 0.9, 0.98]) {
      const c = computeSmoothPaperCurve(p, dir, 0.2, 10);
      let accum = c.rootAngle;
      assert.ok(accum >= minBound - 0.001 && accum <= maxBound + 0.001);
      for (let i = 1; i < c.deltaAngles.length; i++) {
        accum += c.deltaAngles[i];
        assert.ok(accum >= minBound - 0.001 && accum <= maxBound + 0.001);
      }
    }
  }

  const mid6 = computeSmoothPaperCurve(0.5, 'prev', 0, 6);
  assert.equal(mid6.deltaAngles.length, 6);
  assert.ok(mid6.rootAngle > 90);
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

test('computeFlapCurve lays perfectly flat at both resting endpoints and curves above the page plane mid-swing', () => {
  const closed = computeFlapCurve(0, FLAP_CURVE_STRIPS, 'close');
  const open = computeFlapCurve(1, FLAP_CURVE_STRIPS, 'open');

  assert.equal(closed.rootAngle, -180);
  assert.equal(open.rootAngle, 0);
  assert.equal(closed.archLiftZ, 0);
  assert.equal(open.archLiftZ, 0);
  assert.equal(closed.castShadowOpacity, 0);
  assert.equal(open.castShadowOpacity, 0);
  assert.equal(closed.deltaAngles.length, FLAP_CURVE_STRIPS);
  assert.equal(open.deltaAngles.length, FLAP_CURVE_STRIPS);
  for (let i = 0; i < FLAP_CURVE_STRIPS; i++) {
    assert.equal(closed.deltaAngles[i], 0);
    assert.equal(open.deltaAngles[i], 0);
    assert.equal(closed.stripShades[i], 0);
    assert.equal(open.stripSpecs[i], 0);
  }

  // Opening mid-swing: root leads right (> -90), outer strips lag left (< 0)
  const midOpen = computeFlapCurve(0.5, FLAP_CURVE_STRIPS, 'open');
  assert.ok(midOpen.rootAngle > -90);
  assert.ok(midOpen.archLiftZ > 10);
  assert.ok(midOpen.deltaAngles[2] < 0);
  assert.ok(midOpen.castShadowOpacity > 0.1);

  // Closing mid-swing: root leads left (< -90), outer strips lag right (> 0)
  const midClose = computeFlapCurve(0.5, FLAP_CURVE_STRIPS, 'close');
  assert.ok(midClose.rootAngle < -90);
  assert.ok(midClose.deltaAngles[2] > 0);
  assert.ok(midClose.archLiftZ > 10);

  // Check across the full sweep that no strip penetrates behind [-180, 0] and adjacent bends are smooth
  for (const dir of ['open', 'close'] as const) {
    for (const p of [0.02, 0.08, 0.25, 0.5, 0.75, 0.92, 0.98]) {
      const c = computeFlapCurve(p, FLAP_CURVE_STRIPS, dir);
      let accum = c.rootAngle;
      assert.ok(accum >= -180 && accum <= 0, `rootAngle out of bounds at p=${p}, dir=${dir}: ${accum}`);
      for (let i = 1; i < c.deltaAngles.length; i++) {
        accum += c.deltaAngles[i];
        assert.ok(
          accum >= -180 && accum <= 0,
          `strip ${i} worldAngle out of bounds at p=${p}, dir=${dir}: ${accum}`,
        );
        assert.ok(Math.abs(c.deltaAngles[i] - c.deltaAngles[i - 1]) < 12);
      }
    }
  }
});

test('stepPageTurnSpring preserves release momentum, handles dt spikes, stays in [0,1], and settles cleanly', () => {
  const slow = stepPageTurnSpring({progress: 0.25, velocity: 0}, 1, 1 / 60, {isRigidCover: false});
  const fast = stepPageTurnSpring({progress: 0.25, velocity: 2.8}, 1, 1 / 60, {isRigidCover: false});
  assert.ok(fast.progress > slow.progress);
  assert.ok(fast.progress > 0.25 && fast.progress <= 1);

  // Large dt spike must remain bounded and finite
  const spiked = stepPageTurnSpring({progress: 0.4, velocity: 3.5}, 1, 0.8, {isRigidCover: false});
  assert.ok(Number.isFinite(spiked.progress) && spiked.progress >= 0 && spiked.progress <= 1);
  assert.ok(Number.isFinite(spiked.velocity));

  // Full convergence without overshoot beyond [0, 1]
  let paper = {progress: 0.05, velocity: 0.4, settled: false};
  for (let i = 0; i < 160 && !paper.settled; i++) {
    paper = stepPageTurnSpring(paper, 1, 1 / 60, {isRigidCover: false});
    assert.ok(paper.progress >= 0 && paper.progress <= 1);
  }
  assert.equal(paper.settled, true);
  assert.equal(paper.progress, 1);
  assert.equal(paper.velocity, 0);

  // Velocity boost helper bounds cleanly
  assert.equal(computePageTurnVelocityBoost(0), 0);
  assert.equal(computePageTurnVelocityBoost(99), 1);
  assert.equal(computePageTurnVelocityBoost(-99), -1);
});

test('computeSmoothPaperCurve supports 12/8-strip resolution, traveling bend wave, and velocity-coupled curl', () => {
  const early = computeSmoothPaperCurve(0.22, 'next', 0, 12, 0);
  const late = computeSmoothPaperCurve(0.78, 'next', 0, 12, 0);
  assert.equal(early.deltaAngles.length, 12);

  // Verify outer-to-inner bend ratio shifts as the traveling wave rolls toward the spine
  const earlyOuterRatio = Math.abs(early.deltaAngles[8]) / Math.max(0.001, Math.abs(early.deltaAngles[2]));
  const lateOuterRatio = Math.abs(late.deltaAngles[8]) / Math.max(0.001, Math.abs(late.deltaAngles[2]));
  assert.ok(
    earlyOuterRatio > lateOuterRatio,
    `expected outer bend bias early (${earlyOuterRatio.toFixed(2)}) > late (${lateOuterRatio.toFixed(2)})`,
  );

  // Check smoothness across 12 strips and 8 mobile strips
  for (const n of [12, 8]) {
    const mid = computeSmoothPaperCurve(0.45, 'next', 0.3, n, 0.25);
    assert.equal(mid.deltaAngles.length, n);
    for (let i = 2; i < n; i++) {
      assert.ok(Math.abs(mid.deltaAngles[i] - mid.deltaAngles[i - 1]) < 4.5);
    }
  }

  // Faster velocity boost deepens cylindrical arch lift and total curl while staying clamped
  const calm = computeSmoothPaperCurve(0.5, 'next', 0, 12, 0);
  const brisk = computeSmoothPaperCurve(0.5, 'next', 0, 12, 0.9);
  assert.ok(brisk.archLiftZ > calm.archLiftZ);
  const totalCalmCurl = calm.deltaAngles.reduce((acc, a) => acc + Math.abs(a), 0);
  const totalBriskCurl = brisk.deltaAngles.reduce((acc, a) => acc + Math.abs(a), 0);
  assert.ok(totalBriskCurl > totalCalmCurl);
});
