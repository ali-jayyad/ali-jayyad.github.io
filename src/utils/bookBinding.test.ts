import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildBookSectionTabs,
  computeSectionTabsState,
} from './bookBinding';

test('buildBookSectionTabs covers Intro, Work, Skills, Projects, and Contact in order', () => {
  const tabs = buildBookSectionTabs(4, 28);
  assert.equal(tabs.length, 5);
  assert.deepEqual(
    tabs.map((t) => [t.id, t.targetPage, t.endPage]),
    [
      ['intro', 1, 1],
      ['work', 2, 2],
      ['skills', 3, 3],
      ['projects', 4, 27],
      ['contact', 28, 28],
    ],
  );
  // Tabs sit cleanly ordered top-to-bottom within safe margins
  for (let i = 1; i < tabs.length; i++) {
    assert.ok(tabs[i].topPct > tabs[i - 1].topPct);
  }
});

test('computeSectionTabsState moves tabs from right fore-edge to left as pages turn past', () => {
  // On Intro (page 1): Intro is active on right; all others remain on right
  const onIntro = computeSectionTabsState(1, 4, 28);
  assert.equal(onIntro[0].isActive, true);
  assert.equal(onIntro[0].side, 'right');
  assert.equal(onIntro[1].side, 'right');

  // On Project #03 (page 6): Intro, Work, Skills flipped to left; Projects active on right; Contact on right
  const onProject = computeSectionTabsState(6, 4, 28);
  assert.equal(onProject[0].side, 'left');
  assert.equal(onProject[1].side, 'left');
  assert.equal(onProject[2].side, 'left');
  assert.equal(onProject[3].isActive, true);
  assert.equal(onProject[3].side, 'right');
  assert.equal(onProject[4].side, 'right');

  // On Contact (page 28): Projects moved left; Contact active on right
  const onContact = computeSectionTabsState(28, 4, 28);
  assert.equal(onContact[3].side, 'left');
  assert.equal(onContact[4].isActive, true);
  assert.equal(onContact[4].side, 'right');

  // On Back Cover (page 29): all tabs lie on the left fore-edge
  const onBack = computeSectionTabsState(29, 4, 28);
  assert.ok(onBack.every((t) => t.side === 'left' && !t.isActive));
});
