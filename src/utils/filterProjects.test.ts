import test from 'node:test';
import assert from 'node:assert/strict';
import { PROJECTS } from '../data/projects';
import {
  buildMailtoUrl,
  filterProjects,
  getDomainCounts,
  mapSkillToFilterTag,
  validateContactForm,
} from './filterProjects';
import { FilterState } from '../types/portfolio';

const DEFAULT_FILTER: FilterState = {
  search: '',
  domain: 'All',
  scope: 'All',
  technology: 'All',
  sort: 'index',
};

test('returns all 24 projects with default filter state', () => {
  const result = filterProjects(PROJECTS, DEFAULT_FILTER);
  assert.equal(result.length, 24);
  assert.equal(result[0].id, 'iq-nano-gimbal');
  assert.equal(result[23].id, 'golf-swing-coach');
});

test('filters projects by multi-term full-text search across hardware and protocols', () => {
  const stm32Results = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    search: 'STM32',
  });
  assert.equal(stm32Results.length, 7);
  assert.deepEqual(
    stm32Results.map((p) => p.id),
    [
      'iq-nano-gimbal',
      'iq-glider-control',
      'drone-attachment-machine',
      'darkhive',
      'rv-automation',
      'custom-poe-switch',
      'water-management-lorawan',
    ]
  );

  const combinedSearch = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    search: 'nRF52832 Zephyr',
  });
  assert.equal(combinedSearch.length, 1);
  assert.equal(combinedSearch[0].id, 'smart-cushion');

  const epazzSearch = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    search: 'ZenaTech',
  });
  assert.equal(epazzSearch.length, 6);
});

test('filters projects by domain, scope, and technology simultaneously', () => {
  const result = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    domain: 'Power, Test & Industrial',
    technology: 'LoRaWAN',
    scope: 'Hardware & PCB',
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'water-management-lorawan');

  const auditResult = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    scope: 'Audit & Research',
  });
  assert.equal(auditResult.length, 3);
  assert.deepEqual(
    auditResult.map((p) => p.id),
    ['hv-bms-design-review', 'drone-attachment-machine', 'drone-anc-feasibility']
  );

  const rs485Result = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    technology: 'RS485',
  });
  assert.equal(rs485Result.length, 1);
  assert.equal(rs485Result[0].id, 'iq-glider-control');
});

test('sorts projects alphabetically and by technical depth', () => {
  const alpha = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    sort: 'title',
  });
  assert.equal(alpha[0].title, 'Automated Drone Attachment Machine');

  const complex = filterProjects(PROJECTS, {
    ...DEFAULT_FILTER,
    sort: 'complexity',
  });
  assert.ok(
    complex[0].hardware.length + complex[0].features.length + complex[0].technologies.length >=
      complex[23].hardware.length + complex[23].features.length + complex[23].technologies.length
  );
});

test('computes accurate domain counts matching 24 total projects', () => {
  const counts = getDomainCounts(PROJECTS);
  assert.equal(counts.All, 24);
  const sum = Object.entries(counts)
    .filter(([key]) => key !== 'All')
    .reduce((acc, [, count]) => acc + count, 0);
  assert.equal(sum, 24);
});

test('maps resume skills cleanly to project filter tags', () => {
  assert.equal(mapSkillToFilterTag('ESP32/8266'), 'ESP32');
  assert.equal(mapSkillToFilterTag('LoRa WAN'), 'LoRaWAN');
  assert.equal(mapSkillToFilterTag('IoT Core'), 'AWS IoT');
  assert.equal(mapSkillToFilterTag('STM32H743 / H753'), 'STM32');
  assert.equal(mapSkillToFilterTag('CAN / FDCAN'), 'CAN / FDCAN');
});

test('validates contact form fields and constructs mailto URL', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'invalid-email',
    inquiryType: 'Firmware Consulting',
    message: 'Too short',
  });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.message);

  const valid = validateContactForm({
    name: 'Sarah Chen',
    email: 'sarah@example.com',
    inquiryType: 'Embedded Product Architecture',
    message: 'Looking for STM32 and BLE firmware engineering support for Q1.',
  });
  assert.deepEqual(valid, {});

  const mailto = buildMailtoUrl('Jayyad.mehmood@gmail.com', {
    name: 'Sarah Chen',
    email: 'sarah@example.com',
    inquiryType: 'Embedded Product Architecture',
    message: 'Need STM32 firmware help.',
  });
  assert.ok(mailto.startsWith('mailto:Jayyad.mehmood@gmail.com?subject='));
  assert.ok(mailto.includes('Sarah%20Chen'));
});

test('exposes updated Lahore location and ZENA company detail without Nasdaq prefix', async () => {
  const { PROFILE } = await import('../data/profile');
  assert.equal(PROFILE.location, 'Lahore, Pakistan');
  const epazz = PROFILE.experience.find((e) => e.id === 'epazz-zenatech');
  assert.ok(epazz);
  assert.equal(epazz.companyDetail, 'ZENA · AI Autonomous UAVs & Robotics');
  assert.equal(PROFILE.certifications[0].title, 'Training on PLC and HMI');
});


