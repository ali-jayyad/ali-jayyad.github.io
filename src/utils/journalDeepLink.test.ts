import assert from 'node:assert/strict';
import test from 'node:test';
import type {EngineeringProject} from '../types/journal';
import {formatJournalHash, parseJournalHash} from './journalDeepLink';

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

const SAMPLE = [
  makeProject('iq-nano', 1),
  makeProject('iq-glider', 2),
  makeProject('thrust-bench', 3),
  makeProject('hv-bms', 4),
];
const TOTAL_PAGES = 10; // 0..3 front sections, 4..7 projects, 8 contact, 9 back cover

test('parseJournalHash resolves named sections and cover', () => {
  assert.deepEqual(parseJournalHash('', SAMPLE, TOTAL_PAGES), {pageIndex: 0, sheetProjectId: null});
  assert.deepEqual(parseJournalHash('#intro', SAMPLE, TOTAL_PAGES), {pageIndex: 1, sheetProjectId: null});
  assert.deepEqual(parseJournalHash('#work', SAMPLE, TOTAL_PAGES), {pageIndex: 2, sheetProjectId: null});
  assert.deepEqual(parseJournalHash('#skills', SAMPLE, TOTAL_PAGES), {pageIndex: 3, sheetProjectId: null});
  assert.deepEqual(parseJournalHash('#contact', SAMPLE, TOTAL_PAGES), {pageIndex: 8, sheetProjectId: null});
  assert.deepEqual(parseJournalHash('#back', SAMPLE, TOTAL_PAGES), {pageIndex: 9, sheetProjectId: null});
});

test('parseJournalHash resolves numbered project and sheet deep-links', () => {
  assert.deepEqual(parseJournalHash('#project-03', SAMPLE, TOTAL_PAGES), {
    pageIndex: 6,
    sheetProjectId: null,
  });
  assert.deepEqual(parseJournalHash('#p=4', SAMPLE, TOTAL_PAGES), {
    pageIndex: 7,
    sheetProjectId: null,
  });
  assert.deepEqual(parseJournalHash('#sheet=hv-bms', SAMPLE, TOTAL_PAGES), {
    pageIndex: 7,
    sheetProjectId: 'hv-bms',
  });
});

test('parseJournalHash falls back safely on unknown hashes', () => {
  assert.deepEqual(parseJournalHash('#sheet=nonexistent', SAMPLE, TOTAL_PAGES), {
    pageIndex: 0,
    sheetProjectId: null,
  });
  assert.deepEqual(parseJournalHash('#unknown-section', SAMPLE, TOTAL_PAGES), {
    pageIndex: 0,
    sheetProjectId: null,
  });
});

test('formatJournalHash roundtrips pages and active sheet', () => {
  assert.equal(
    formatJournalHash({
      pageIndex: 0,
      sheetProjectId: null,
      projects: SAMPLE,
      contactPage: 8,
      backCoverPage: 9,
    }),
    '',
  );
  assert.equal(
    formatJournalHash({
      pageIndex: 6,
      sheetProjectId: null,
      projects: SAMPLE,
      contactPage: 8,
      backCoverPage: 9,
    }),
    '#project-03',
  );
  assert.equal(
    formatJournalHash({
      pageIndex: 7,
      sheetProjectId: 'hv-bms',
      projects: SAMPLE,
      contactPage: 8,
      backCoverPage: 9,
    }),
    '#sheet=hv-bms',
  );
  assert.equal(
    formatJournalHash({
      pageIndex: 8,
      sheetProjectId: null,
      projects: SAMPLE,
      contactPage: 8,
      backCoverPage: 9,
    }),
    '#contact',
  );
});
