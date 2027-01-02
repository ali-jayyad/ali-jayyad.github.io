import * as THREE from 'three';

export interface CordTubeBuffers {
  geometry: THREE.BufferGeometry;
  tubularSegments: number;
  radialSegments: number;
  radius: number;
  /** Pre-allocated scratch Catmull-Rom curve & vectors — zero per-frame allocations. */
  curve: THREE.CatmullRomCurve3;
  points: THREE.Vector3[];
}

const _p = new THREE.Vector3();
const _t = new THREE.Vector3();
const _tPrev = new THREE.Vector3();
const _n = new THREE.Vector3();
const _b = new THREE.Vector3();
const _rotAxis = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _vertex = new THREE.Vector3();
const _normal = new THREE.Vector3();

/**
 * Allocates a single reusable BufferGeometry for the flexible lamp power cord
 * whose vertex positions and normals are updated in-place via parallel-transport
 * (Bishop) frames without ever creating or disposing TubeGeometry objects.
 */
export function createReusableCordTube(
  initialPoints: THREE.Vector3[],
  tubularSegments = 16,
  radius = 0.022,
  radialSegments = 5,
): CordTubeBuffers {
  const ringVerts = radialSegments + 1;
  const ringCount = tubularSegments + 1;
  const vertexCount = ringCount * ringVerts;

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    for (let j = 0; j <= radialSegments; j++) {
      const idx = i * ringVerts + j;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = j / radialSegments;
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * ringVerts + j;
      const b = (i + 1) * ringVerts + j;
      const c = (i + 1) * ringVerts + (j + 1);
      const d = i * ringVerts + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  const points = initialPoints.map((pt) => pt.clone());
  const curve = new THREE.CatmullRomCurve3(points);
  const buffers: CordTubeBuffers = {
    geometry,
    tubularSegments,
    radialSegments,
    radius,
    curve,
    points,
  };
  updateReusableCordTube(buffers);
  return buffers;
}

/**
 * Updates vertex positions and normals in-place along `buffers.points` with zero
 * heap allocations and zero WebGL buffer re-creation.
 */
export function updateReusableCordTube(buffers: CordTubeBuffers): void {
  const {geometry, tubularSegments, radialSegments, radius, curve} = buffers;
  const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
  const normAttr = geometry.getAttribute('normal') as THREE.BufferAttribute;
  const positions = posAttr.array as Float32Array;
  const normals = normAttr.array as Float32Array;
  const ringVerts = radialSegments + 1;

  // Compute initial orthonormal frame at t = 0
  curve.getTangentAt(0, _tPrev);
  if (_tPrev.lengthSq() < 1e-10) {
    _tPrev.set(0, 0, 1);
  } else {
    _tPrev.normalize();
  }

  // Pick a stable reference vector not collinear with _tPrev
  const ax = Math.abs(_tPrev.x);
  const ay = Math.abs(_tPrev.y);
  const az = Math.abs(_tPrev.z);
  if (ax <= ay && ax <= az) {
    _v.set(1, 0, 0);
  } else if (ay <= ax && ay <= az) {
    _v.set(0, 1, 0);
  } else {
    _v.set(0, 0, 1);
  }
  _n.crossVectors(_tPrev, _v).normalize();
  _b.crossVectors(_tPrev, _n).normalize();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    curve.getPointAt(u, _p);

    if (i > 0) {
      curve.getTangentAt(u, _t);
      if (_t.lengthSq() > 1e-10) {
        _t.normalize();
        _rotAxis.crossVectors(_tPrev, _t);
        const sinLen = _rotAxis.length();
        if (sinLen > 1e-5) {
          _rotAxis.divideScalar(sinLen);
          const angle = Math.acos(Math.max(-1, Math.min(1, _tPrev.dot(_t))));
          _q.setFromAxisAngle(_rotAxis, angle);
          _n.applyQuaternion(_q).normalize();
        }
        _b.crossVectors(_t, _n).normalize();
        _tPrev.copy(_t);
      }
    }

    for (let j = 0; j <= radialSegments; j++) {
      const theta = (j / radialSegments) * Math.PI * 2;
      const cosT = -Math.cos(theta);
      const sinT = Math.sin(theta);

      _normal.set(
        cosT * _n.x + sinT * _b.x,
        cosT * _n.y + sinT * _b.y,
        cosT * _n.z + sinT * _b.z,
      ).normalize();

      _vertex.set(
        _p.x + radius * _normal.x,
        _p.y + radius * _normal.y,
        _p.z + radius * _normal.z,
      );

      const offset = (i * ringVerts + j) * 3;
      positions[offset] = _vertex.x;
      positions[offset + 1] = _vertex.y;
      positions[offset + 2] = _vertex.z;

      normals[offset] = _normal.x;
      normals[offset + 1] = _normal.y;
      normals[offset + 2] = _normal.z;
    }
  }

  posAttr.needsUpdate = true;
  normAttr.needsUpdate = true;
  geometry.computeBoundingSphere();
}
