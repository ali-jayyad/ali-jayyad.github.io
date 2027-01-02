import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {createReusableCordTube, updateReusableCordTube} from './lampCordGeometry';

test('createReusableCordTube builds valid geometry with finite coordinates and unit normals', () => {
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.4, 0.2, 0.5),
    new THREE.Vector3(0.9, 0.1, 0.7),
    new THREE.Vector3(1.3, -0.1, 0.4),
    new THREE.Vector3(1.6, 0.0, 0.2),
  ];
  const tube = createReusableCordTube(pts, 14, 0.022, 5);
  const posAttr = tube.geometry.getAttribute('position') as THREE.BufferAttribute;
  const normAttr = tube.geometry.getAttribute('normal') as THREE.BufferAttribute;

  assert.equal(posAttr.count, 15 * 6);
  for (let i = 0; i < posAttr.count; i++) {
    assert.ok(Number.isFinite(posAttr.getX(i)));
    assert.ok(Number.isFinite(posAttr.getY(i)));
    assert.ok(Number.isFinite(posAttr.getZ(i)));
    const nLen = Math.hypot(normAttr.getX(i), normAttr.getY(i), normAttr.getZ(i));
    assert.ok(Math.abs(nLen - 1) < 1e-4, `Expected unit normal, got ${nLen}`);
  }
  tube.geometry.dispose();
});

test('updateReusableCordTube morphs existing buffers in-place without reallocating attributes', () => {
  const pts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.3, 0.3, 0.3),
    new THREE.Vector3(0.8, 0.2, 0.8),
    new THREE.Vector3(1.2, 0.4, 0.6),
    new THREE.Vector3(1.5, 0.1, 0.3),
  ];
  const tube = createReusableCordTube(pts, 14, 0.022, 5);
  const origPosAttr = tube.geometry.getAttribute('position');
  const firstXBefore = origPosAttr.getX(origPosAttr.count - 1);

  tube.points[4].set(2.4, -0.6, 0.9);
  updateReusableCordTube(tube);

  const posAttrAfter = tube.geometry.getAttribute('position');
  assert.strictEqual(posAttrAfter, origPosAttr, 'Position BufferAttribute should be reused in-place');
  const firstXAfter = posAttrAfter.getX(posAttrAfter.count - 1);
  assert.notEqual(firstXAfter, firstXBefore, 'End ring vertices should track moved control point');
  assert.ok(Math.abs(firstXAfter - 2.4) < 0.05);
  tube.geometry.dispose();
});
