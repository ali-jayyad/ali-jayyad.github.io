import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStartupLampFlickerSchedule,
  computeLampHotspotBounds,
  DESKTOP_LAMP_HEAD_NORM,
  resolveEffectiveLampOn,
  shouldRunStartupLampFlicker,
} from './workbenchLamp';

test('computeLampHotspotBounds centers circular hotspot on 16:9 desktop cover rect', () => {
  const bounds = computeLampHotspotBounds({
    renderedW: 1600,
    renderedH: 900,
    offsetX: 0,
    offsetY: 0,
  });

  const expectedW = Math.round(1600 * DESKTOP_LAMP_HEAD_NORM.diameterX);
  const expectedH = Math.round(900 * DESKTOP_LAMP_HEAD_NORM.diameterY);
  const centerX = bounds.left + bounds.width / 2;
  const centerY = bounds.top + bounds.height / 2;

  assert.equal(bounds.width, expectedW);
  assert.equal(bounds.height, expectedH);
  assert.ok(Math.abs(centerX - 1600 * DESKTOP_LAMP_HEAD_NORM.cx) <= 1);
  assert.ok(Math.abs(centerY - 900 * DESKTOP_LAMP_HEAD_NORM.cy) <= 1);
});

test('computeLampHotspotBounds accounts for negative crop offsets on taller viewports', () => {
  // 1440x900 viewport on 16:9 image renders 1600x900 with offsetX = -80
  const bounds = computeLampHotspotBounds({
    renderedW: 1600,
    renderedH: 900,
    offsetX: -80,
    offsetY: 0,
  });

  const centerX = bounds.left + bounds.width / 2;
  assert.ok(Math.abs(centerX - (-80 + 1600 * DESKTOP_LAMP_HEAD_NORM.cx)) <= 1);
});

test('buildStartupLampFlickerSchedule flickers on and off multiple times before settling on', () => {
  const schedule = buildStartupLampFlickerSchedule();

  assert.ok(schedule.length >= 5);
  assert.equal(schedule[0].lampOn, true);
  assert.ok(schedule[0].atMs > 0);

  let prevMs = 0;
  let offDips = 0;
  for (let i = 0; i < schedule.length; i++) {
    const step = schedule[i];
    assert.ok(step.atMs > prevMs, 'schedule timestamps must strictly increase');
    prevMs = step.atMs;
    if (!step.lampOn) offDips++;
    assert.equal(step.isFinal, i === schedule.length - 1);
  }

  assert.ok(offDips >= 2, 'schedule should dip off at least twice to read as a flicker');
  assert.equal(schedule[schedule.length - 1].lampOn, true);
  assert.equal(schedule[schedule.length - 1].isFinal, true);
});

test('shouldRunStartupLampFlicker runs only on desktop cover without reduced motion', () => {
  assert.equal(
    shouldRunStartupLampFlicker({isDesktop: true, pageIndex: 0, prefersReducedMotion: false}),
    true,
  );
  assert.equal(
    shouldRunStartupLampFlicker({isDesktop: false, pageIndex: 0, prefersReducedMotion: false}),
    false,
  );
  assert.equal(
    shouldRunStartupLampFlicker({isDesktop: true, pageIndex: 1, prefersReducedMotion: false}),
    false,
  );
  assert.equal(
    shouldRunStartupLampFlicker({isDesktop: true, pageIndex: 0, prefersReducedMotion: true}),
    false,
  );
});

test('resolveEffectiveLampOn auto-turns off when journal is zoomed/opened and respects manual off on return', () => {
  // User left lamp ON: on table -> ON, zoomed/opened -> OFF, back on table -> ON
  assert.equal(resolveEffectiveLampOn({userLampOn: true, isBookResting: true}), true);
  assert.equal(resolveEffectiveLampOn({userLampOn: true, isBookResting: false}), false);
  assert.equal(resolveEffectiveLampOn({userLampOn: true, isBookResting: true}), true);

  // User manually turned lamp OFF: stays OFF on table, zoomed/opened, and back on table
  assert.equal(resolveEffectiveLampOn({userLampOn: false, isBookResting: true}), false);
  assert.equal(resolveEffectiveLampOn({userLampOn: false, isBookResting: false}), false);
  assert.equal(resolveEffectiveLampOn({userLampOn: false, isBookResting: true}), false);
});
