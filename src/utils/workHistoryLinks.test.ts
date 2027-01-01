import assert from 'node:assert/strict';
import test from 'node:test';
import type {EngineeringProject, ExperienceEntry} from '../types/journal';
import {resolveRoleProjects} from './workHistoryLinks';

const makeProject = (id: string, index: number): EngineeringProject => ({
  id,
  index,
  title: `Project ${index}`,
  subtitle: 'Sub',
  roleLabel: 'Firmware',
  domain: 'UAV & Autonomous',
  scopes: ['Firmware'],
  summary: 'Summary',
  metrics: [],
  problemFix: {problem: 'Problem', fix: 'Fix'},
  features: [],
  technologies: [],
  hardware: [],
  firmware: [],
  primaryMcu: 'STM32H7',
  connectivityLabel: 'CAN',
});

const PROJECTS = [makeProject('p1', 1), makeProject('p2', 2), makeProject('p7', 7)];

test('resolveRoleProjects returns unique matching projects in declared order', () => {
  const role: ExperienceEntry = {
    id: 'epazz',
    role: 'Senior Engineer',
    company: 'Epazz',
    period: '2026',
    highlights: [],
    linkedProjectIds: ['p7', 'missing-id', 'p1', 'p7'],
  };
  const result = resolveRoleProjects(role, PROJECTS);
  assert.deepEqual(
    result.map((p) => p.id),
    ['p7', 'p1'],
  );
});

test('resolveRoleProjects returns empty list safely when unlinked or undefined', () => {
  assert.deepEqual(resolveRoleProjects(null, PROJECTS), []);
  assert.deepEqual(
    resolveRoleProjects(
      {id: 'r', role: 'Eng', company: 'Co', period: '2020', highlights: []},
      PROJECTS,
    ),
    [],
  );
});
