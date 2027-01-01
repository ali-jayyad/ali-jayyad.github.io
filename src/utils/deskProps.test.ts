import test from 'node:test';
import assert from 'node:assert/strict';
import {computePropGlint} from './deskProps';

test('computePropGlint peaks when beam hits prop and drops smoothly when far or lamp off', () => {
  const direct = computePropGlint({
    propU: 0.5,
    propV: 0.5,
    propRadiusPx: 360,
    propBaseStrength: 0.9,
    headU: 0.22,
    headV: 0.4,
    hitU: 0.5,
    hitV: 0.5,
    beamIntensity: 0.9,
    power: 1,
    renderedW: 1600,
    renderedH: 900,
  });

  const far = computePropGlint({
    propU: 0.9,
    propV: 0.85,
    propRadiusPx: 360,
    propBaseStrength: 0.9,
    headU: 0.22,
    headV: 0.4,
    hitU: 0.3,
    hitV: 0.3,
    beamIntensity: 0.9,
    power: 1,
    renderedW: 1600,
    renderedH: 900,
  });

  const off = computePropGlint({
    propU: 0.5,
    propV: 0.5,
    propRadiusPx: 360,
    propBaseStrength: 0.9,
    headU: 0.22,
    headV: 0.4,
    hitU: 0.5,
    hitV: 0.5,
    beamIntensity: 0.9,
    power: 0,
    renderedW: 1600,
    renderedH: 900,
  });

  assert.ok(direct.opacity > 0.75, `expected strong direct glint, got ${direct.opacity}`);
  assert.ok(direct.opacity > far.opacity * 4, 'direct glint must greatly exceed far glint');
  assert.equal(off.opacity, 0);
  assert.ok(direct.scale > far.scale);
});
