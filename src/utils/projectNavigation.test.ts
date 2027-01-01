import assert from 'node:assert/strict';
import test from 'node:test';
import type {EngineeringProject} from '../types/journal';
import {getProjectNavState} from './projectNavigation';

function makeProject(id: string, index: number): EngineeringProject {
  return {
    id,
    index,
    title: `Project ${index}`,
    subtitle: 'Subtitle',
    roleLabel: 'Lead',
    domain: 'UAV & Autonomous',
    scopes: ['Firmware'],
    summary: 'Summary',
    problemFix: {
      problem: 'Problem',
      fix: 'Fix',
    },
    features: [],
    hardware: [],
    firmware: [],
    technologies: [],
    metrics: [],
    primaryMcu: 'STM32H7',
    connectivityLabel: 'CAN',
  };
}

test('getProjectNavState resolves first, middle, last, and missing entries accurately', () => {
  const list = [makeProject('p1', 1), makeProject('p2', 2), makeProject('p3', 3)];

  const first = getProjectNavState(list, 'p1');
  assert.equal(first.currentIndex, 0);
  assert.equal(first.total, 3);
  assert.equal(first.prevProject, null);
  assert.equal(first.nextProject?.id, 'p2');

  const mid = getProjectNavState(list, 'p2');
  assert.equal(mid.currentIndex, 1);
  assert.equal(mid.prevProject?.id, 'p1');
  assert.equal(mid.nextProject?.id, 'p3');

  const last = getProjectNavState(list, 'p3');
  assert.equal(last.currentIndex, 2);
  assert.equal(last.prevProject?.id, 'p2');
  assert.equal(last.nextProject, null);

  const missing = getProjectNavState(list, 'unknown');
  assert.equal(missing.currentIndex, -1);
  assert.equal(missing.prevProject, null);
  assert.equal(missing.nextProject, null);

  const empty = getProjectNavState([], 'p1');
  assert.equal(empty.total, 0);
  assert.equal(empty.prevProject, null);
  assert.equal(empty.nextProject, null);
});
