import * as THREE from 'three';
import {FUNCGEN_TILT_X, SCOPE_TILT_X} from './workbenchLayout';
import type {WorkbenchTextures} from './workbenchTextures';

export interface BuiltModelBundle {
  group: THREE.Group;
  dispose: () => void;
}

class ResourceTracker {
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  geo<T extends THREE.BufferGeometry>(g: T): T {
    this.geometries.push(g);
    return g;
  }

  mat<T extends THREE.Material>(m: T): T {
    this.materials.push(m);
    return m;
  }

  dispose(): void {
    for (const g of this.geometries) g.dispose();
    for (const m of this.materials) m.dispose();
    this.geometries = [];
    this.materials = [];
  }
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw, hh);
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

function groundGroupToFloor(group: THREE.Group): THREE.Box3 {
  group.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(group);
  if (Number.isFinite(box.min.y)) {
    group.position.y -= box.min.y;
    group.updateMatrixWorld(true);
    box.setFromObject(group);
  }
  return box;
}

function addContactShadow(
  parent: THREE.Group,
  tracker: ResourceTracker,
  textures: WorkbenchTextures,
  width: number,
  depth: number,
  offsetX = 0.45,
  offsetZ = 0.72,
  opacity = 0.48,
): void {
  const geo = tracker.geo(new THREE.PlaneGeometry(width, depth));
  geo.rotateX(-Math.PI / 2);
  const mat = tracker.mat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(offsetX, 0.015, offsetZ);
  mesh.renderOrder = 1;
  parent.add(mesh);
}

function enableShadowsRecursive(obj: THREE.Object3D, cast = true, receive = true): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function makeKnob(
  tracker: ResourceTracker,
  radius: number,
  height: number,
  bodyMat: THREE.Material,
  capMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(radius * 0.92, radius, height, 18)),
    bodyMat,
  );
  base.position.y = height / 2;
  g.add(base);
  const cap = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(radius * 0.74, radius * 0.78, height * 0.24, 18)),
    capMat,
  );
  cap.position.y = height + height * 0.08;
  g.add(cap);
  return g;
}

function makeBncJack(
  tracker: ResourceTracker,
  metalMat: THREE.Material,
  ringMat: THREE.Material,
  innerMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const washer = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.68, 0.72, 0.16, 18)),
    ringMat,
  );
  washer.position.y = 0.08;
  g.add(washer);
  const barrel = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.46, 0.48, 0.95, 18)),
    metalMat,
  );
  barrel.position.y = 0.55;
  g.add(barrel);
  const inner = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.32, 0.32, 0.98, 14)),
    innerMat,
  );
  inner.position.y = 0.56;
  g.add(inner);
  const pin = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 8)),
    metalMat,
  );
  pin.position.y = 0.58;
  g.add(pin);
  return g;
}

/** Teal-green self-healing PVC cutting mat sitting cleanly on the warm oak desk */
export function buildCuttingMat(
  w: number,
  d: number,
  textures: WorkbenchTextures,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const edgeMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x05221e, roughness: 0.88, metalness: 0.0}),
  );
  const topMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.cuttingMat,
      bumpMap: textures.cuttingMatBump,
      bumpScale: 0.08,
      roughnessMap: textures.cuttingMatRoughness,
      roughness: 1.0,
      metalness: 0.0,
    }),
  );

  const matThickness = 0.28;
  const geo = tracker.geo(new THREE.BoxGeometry(w, matThickness, d));
  const mat = new THREE.Mesh(geo, [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat]);
  mat.position.y = matThickness / 2;
  mat.receiveShadow = true;
  mat.castShadow = true;
  root.add(mat);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Rigol DS1104Z-inspired oscilloscope (yellow square CH1 + cyan sine CH2) */
export function buildOscilloscope(
  textures: WorkbenchTextures,
  isSoftwareGl: boolean,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const body = new THREE.Group();

  const shellMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0xb2b8c0,
      roughness: 1.0,
      roughnessMap: textures.plasticRoughness,
      metalness: 0.05,
      bumpMap: textures.plasticBump,
      bumpScale: 0.05,
    }),
  );
  const panelMat = tracker.mat(
    new THREE.MeshStandardMaterial({map: textures.scopePanel, roughness: 0.56, metalness: 0.05}),
  );
  const darkMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x14171c, roughness: 0.68}),
  );
  const screenMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.scopeScreen,
      emissiveMap: textures.scopeScreen,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.92,
      roughness: 0.14,
    }),
  );
  const glassMat = tracker.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6f4ff,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: isSoftwareGl ? 0.14 : 0.1,
      depthWrite: false,
    }),
  );
  const metalMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.brushedMetal,
      roughnessMap: textures.metalRoughness,
      roughness: 1.0,
      metalness: 0.95,
    }),
  );
  const knobBody = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xc8ced6, roughness: 0.46, metalness: 0.06}),
  );
  const knobGrey = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x9aa3ad, roughness: 0.42, metalness: 0.08}),
  );
  const blueBtn = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x2a7de1,
      emissive: 0x104080,
      emissiveIntensity: 0.35,
      roughness: 0.38,
    }),
  );
  const greenBtn = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x35d67f,
      emissive: 0x1b8f51,
      emissiveIntensity: 0.55,
      roughness: 0.36,
    }),
  );
  const innerPtfe = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xe9e6dc, roughness: 0.55}),
  );

  // Sculpted chassis (29.2 x 15.2 x 11.4 cm)
  const chassisGeo = tracker.geo(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(29.2, 15.2, 1.2), {
      depth: 10.6,
      bevelEnabled: true,
      bevelThickness: 0.45,
      bevelSize: 0.42,
      bevelSegments: 2,
    }),
  );
  chassisGeo.translate(0, 0, -5.3);
  body.add(new THREE.Mesh(chassisGeo, shellMat));

  // Front faceplate
  const panel = new THREE.Mesh(tracker.geo(new THREE.PlaneGeometry(28.2, 14.2)), panelMat);
  panel.position.set(0, 0, 5.78);
  body.add(panel);

  // Glowing waveform LCD
  const screen = new THREE.Mesh(tracker.geo(new THREE.PlaneGeometry(14.8, 9.2)), screenMat);
  screen.position.set(-5.6, 0.55, 5.83);
  body.add(screen);
  const glass = new THREE.Mesh(tracker.geo(new THREE.PlaneGeometry(14.8, 9.2)), glassMat);
  glass.position.set(-5.6, 0.55, 5.9);
  glass.renderOrder = 3;
  body.add(glass);

  // Left vertical softkey column
  const skGeo = tracker.geo(new THREE.BoxGeometry(0.95, 0.55, 0.34));
  for (let i = 0; i < 6; i++) {
    const sk = new THREE.Mesh(skGeo, i === 5 ? greenBtn : blueBtn);
    sk.position.set(-13.45, 3.6 - i * 1.45, 5.88);
    body.add(sk);
  }

  // Right control buttons & rotary encoders
  const kb1 = makeKnob(tracker, 1.05, 0.9, knobBody, knobGrey);
  kb1.rotation.x = Math.PI / 2;
  kb1.position.set(6.2, 2.8, 5.78);
  body.add(kb1);

  const kb2 = makeKnob(tracker, 0.72, 0.75, knobBody, knobGrey);
  kb2.rotation.x = Math.PI / 2;
  kb2.position.set(6.2, 0.1, 5.78);
  body.add(kb2);

  for (let i = 0; i < 4; i++) {
    const chK = makeKnob(tracker, 0.68, 0.76, knobBody, knobGrey);
    chK.rotation.x = Math.PI / 2;
    chK.position.set(9.8 + (i % 2) * 2.5, 3.2 - Math.floor(i / 2) * 2.9, 5.78);
    body.add(chK);
  }

  const bSmall = tracker.geo(new THREE.BoxGeometry(1.15, 0.58, 0.34));
  for (let i = 0; i < 6; i++) {
    const btn = new THREE.Mesh(bSmall, i === 0 ? greenBtn : blueBtn);
    btn.position.set(3.8 + (i % 2) * 1.5, 3.8 - Math.floor(i / 2) * 1.15, 5.9);
    body.add(btn);
  }

  // 4 BNC jacks along bottom-right
  const bncColors = [0xf2be1a, 0x1fb9e8, 0xd150f2, 0x2e72f2];
  for (let i = 0; i < 4; i++) {
    const bnc = makeBncJack(
      tracker,
      metalMat,
      tracker.mat(new THREE.MeshStandardMaterial({color: bncColors[i], roughness: 0.4})),
      innerPtfe,
    );
    bnc.rotation.x = Math.PI / 2;
    bnc.position.set(4.8 + i * 2.4, -4.7, 5.76);
    body.add(bnc);
  }

  // Dark arched top handle
  const handle = new THREE.Mesh(
    tracker.geo(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-8.4, 7.6, -0.4),
          new THREE.Vector3(-7.4, 9.6, -0.4),
          new THREE.Vector3(7.4, 9.6, -0.4),
          new THREE.Vector3(8.4, 7.6, -0.4),
        ]),
        24,
        0.46,
        10,
        false,
      ),
    ),
    darkMat,
  );
  body.add(handle);

  body.rotation.x = SCOPE_TILT_X;
  root.add(body);
  const box = groundGroupToFloor(root);
  enableShadowsRecursive(body, true, true);
  addContactShadow(root, tracker, textures, box.max.x - box.min.x + 6, box.max.z - box.min.z + 5, 0.7, 1.2, 0.56);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Keysight 33500B-inspired Trueform Waveform Generator */
export function buildFunctionGenerator(
  textures: WorkbenchTextures,
  isSoftwareGl: boolean,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const body = new THREE.Group();

  const shellMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0x9fa7b0,
      roughness: 1.0,
      roughnessMap: textures.plasticRoughness,
      metalness: 0.08,
      bumpMap: textures.plasticBump,
      bumpScale: 0.045,
    }),
  );
  const panelMat = tracker.mat(
    new THREE.MeshStandardMaterial({map: textures.funcGenPanel, roughness: 0.56, metalness: 0.06}),
  );
  const screenMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.funcGenScreen,
      emissiveMap: textures.funcGenScreen,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.96,
      roughness: 0.14,
    }),
  );
  const glassMat = tracker.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8ecff,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: isSoftwareGl ? 0.14 : 0.1,
      depthWrite: false,
    }),
  );
  const metalMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.brushedMetal,
      roughnessMap: textures.metalRoughness,
      roughness: 1.0,
      metalness: 0.95,
    }),
  );
  const keyMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xc8cfd7, roughness: 0.46}),
  );
  const darkKey = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x2a3038, roughness: 0.58}),
  );
  const ptfeMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xdcd7c9, roughness: 0.56}),
  );

  const chassisGeo = tracker.geo(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(23.8, 10.6, 0.95), {
      depth: 16.0,
      bevelEnabled: true,
      bevelThickness: 0.36,
      bevelSize: 0.35,
      bevelSegments: 2,
    }),
  );
  chassisGeo.translate(0, 0, -8.0);
  body.add(new THREE.Mesh(chassisGeo, shellMat));

  const panel = new THREE.Mesh(tracker.geo(new THREE.PlaneGeometry(22.8, 9.8)), panelMat);
  panel.position.set(0, 0, 8.39);
  body.add(panel);

  const screen = new THREE.Mesh(tracker.geo(new THREE.PlaneGeometry(11.6, 5.8)), screenMat);
  screen.position.set(-4.7, 0.5, 8.44);
  body.add(screen);
  const glass = new THREE.Mesh(tracker.geo(new THREE.PlaneGeometry(11.6, 5.8)), glassMat);
  glass.position.set(-4.7, 0.5, 8.5);
  glass.renderOrder = 3;
  body.add(glass);

  // Keypad cluster
  const kGeo = tracker.geo(new THREE.BoxGeometry(0.95, 0.62, 0.3));
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const k = new THREE.Mesh(kGeo, keyMat);
      k.position.set(2.8 + c * 1.32, 2.25 - r * 0.96, 8.5);
      body.add(k);
    }
  }
  const dial = makeKnob(tracker, 1.45, 0.92, keyMat, metalMat);
  dial.rotation.x = Math.PI / 2;
  dial.position.set(8.6, 1.5, 8.4);
  body.add(dial);

  // Soft keys under screen
  const skGeo = tracker.geo(new THREE.BoxGeometry(2.0, 0.52, 0.32));
  for (let i = 0; i < 4; i++) {
    const sk = new THREE.Mesh(skGeo, darkKey);
    sk.position.set(-8.1 + i * 2.55, -3.5, 8.5);
    body.add(sk);
  }

  // Output BNC jacks
  const out1 = makeBncJack(tracker, metalMat, darkKey, ptfeMat);
  out1.rotation.x = Math.PI / 2;
  out1.position.set(4.5, -3.3, 8.38);
  body.add(out1);
  const out2 = makeBncJack(tracker, metalMat, darkKey, ptfeMat);
  out2.rotation.x = Math.PI / 2;
  out2.position.set(7.6, -3.3, 8.38);
  body.add(out2);

  body.rotation.x = FUNCGEN_TILT_X;
  root.add(body);
  const box = groundGroupToFloor(root);
  enableShadowsRecursive(body, true, true);
  addContactShadow(root, tracker, textures, box.max.x - box.min.x + 5, box.max.z - box.min.z + 5, 0.65, 1.1, 0.54);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Compact red UNI-T-style Digital Multimeter */
export function buildDmm(
  textures: WorkbenchTextures,
  isSoftwareGl: boolean,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const redHolster = tracker.mat(
    new THREE.MeshStandardMaterial({
      color: 0xa81e1a,
      roughness: 1.0,
      roughnessMap: textures.plasticRoughness,
      metalness: 0.0,
      bumpMap: textures.plasticBump,
      bumpScale: 0.05,
    }),
  );
  const bodyMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x14171c, roughness: 0.56}),
  );
  const faceMat = tracker.mat(
    new THREE.MeshStandardMaterial({map: textures.dmmFaceplate, roughness: 0.54}),
  );
  const lcdMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.dmmScreen,
      roughness: 0.2,
      emissive: 0x9aa68c,
      emissiveIntensity: 0.14,
    }),
  );
  const glassMat = tracker.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4fff6,
      roughness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: isSoftwareGl ? 0.16 : 0.1,
      depthWrite: false,
    }),
  );
  const metalMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xd4dae0, roughness: 0.24, metalness: 0.92}),
  );
  const blackMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x16191d, roughness: 0.6}),
  );

  const holsterGeo = tracker.geo(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(8.4, 15.2, 1.5), {
      depth: 3.1,
      bevelEnabled: true,
      bevelThickness: 0.4,
      bevelSize: 0.38,
      bevelSegments: 2,
    }),
  );
  holsterGeo.rotateX(Math.PI / 2);
  holsterGeo.translate(0, 3.5, 0);
  root.add(new THREE.Mesh(holsterGeo, redHolster));

  const faceGeo = tracker.geo(new THREE.PlaneGeometry(7.2, 13.8));
  faceGeo.rotateX(-Math.PI / 2);
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.set(0, 3.92, 0);
  root.add(face);

  const lcdGeo = tracker.geo(new THREE.PlaneGeometry(5.6, 3.2));
  lcdGeo.rotateX(-Math.PI / 2);
  const lcd = new THREE.Mesh(lcdGeo, lcdMat);
  lcd.position.set(0, 3.95, -4.1);
  root.add(lcd);
  const glass = new THREE.Mesh(lcdGeo.clone(), glassMat);
  tracker.geo(glass.geometry);
  glass.position.set(0, 4.0, -4.1);
  root.add(glass);

  // Rotary dial
  const dialDisc = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(1.9, 2.05, 0.48, 24)),
    bodyMat,
  );
  dialDisc.position.set(0, 4.15, 0.9);
  root.add(dialDisc);
  const ridge = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(0.75, 0.65, 3.6)), blackMat);
  ridge.position.set(0, 4.5, 0.9);
  ridge.rotation.y = 0.6;
  root.add(ridge);

  // Banana jacks
  for (const [jx, mat] of [[-2.0, redHolster], [0, blackMat], [2.0, redHolster]] as Array<[number, THREE.Material]>) {
    const rim = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.54, 0.58, 0.4, 16)), mat);
    rim.position.set(jx, 4.05, 5.4);
    root.add(rim);
    const hole = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.28, 0.28, 0.44, 12)), metalMat);
    hole.position.set(jx, 4.07, 5.4);
    root.add(hole);
  }

  // Subtle backward tilt so it echoes the reference top-right DMM stand angle
  root.rotation.x = -0.35;
  groundGroupToFloor(root);
  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 12, 18.5, 0.6, 0.85, 0.52);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Small glazed white ceramic pot with lush green leafy bench plant */
export function buildPottedPlant(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const potMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xc9c0b2, roughness: 0.36, metalness: 0.03}),
  );
  const soilMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x261a10, roughness: 0.96}),
  );

  const pot = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(4.4, 3.3, 6.2, 24)),
    potMat,
  );
  pot.position.y = 3.1;
  root.add(pot);

  const soil = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(4.0, 4.0, 0.6, 20)),
    soilMat,
  );
  soil.position.y = 5.95;
  root.add(soil);

  // Sculpted organic rounded leaves fanning outward
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(1.15, 0.7, 0.9, 2.2);
  leafShape.quadraticCurveTo(0, 3.1, -0.9, 2.2);
  leafShape.quadraticCurveTo(-1.15, 0.7, 0, 0);
  const leafGeo = tracker.geo(new THREE.ShapeGeometry(leafShape, 8));

  const greens = [0x1e5c16, 0x297020, 0x348428, 0x184b12];
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2 + (i % 3) * 0.2;
    const ring = i < 7 ? 0.9 : i < 14 ? 2.1 : 3.2;
    const leafMat = tracker.mat(
      new THREE.MeshStandardMaterial({
        color: greens[i % greens.length],
        roughness: 0.34,
        side: THREE.DoubleSide,
      }),
    );
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.set(
      Math.cos(angle) * ring,
      6.4 + (i < 7 ? 1.8 : i < 14 ? 0.9 : 0.2),
      Math.sin(angle) * ring,
    );
    leaf.rotation.set(-0.55 - (i % 3) * 0.22, -angle + Math.PI / 2, (i % 2 ? 0.15 : -0.15));
    const s = 0.85 + (i % 4) * 0.15;
    leaf.scale.setScalar(s);
    root.add(leaf);
  }

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 12.5, 12.5, 0.8, 0.95, 0.48);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Black weighted soldering iron stand with brass sponge tray & blue iron */
export function buildSolderingStand(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const baseMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x13161a, roughness: 0.62, metalness: 0.14}),
  );
  const metalMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.brushedMetal,
      roughnessMap: textures.metalRoughness,
      roughness: 1.0,
      metalness: 0.94,
    }),
  );
  const blueGrip = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x124b9e, roughness: 0.5}),
  );
  const spongeMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.brassSponge,
      roughness: 0.34,
      metalness: 0.82,
    }),
  );

  const baseGeo = tracker.geo(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(6.4, 11.4, 0.8), {
      depth: 2.2,
      bevelEnabled: true,
      bevelThickness: 0.25,
      bevelSize: 0.25,
      bevelSegments: 2,
    }),
  );
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.translate(0, 2.45, 0);
  root.add(new THREE.Mesh(baseGeo, baseMat));

  // Brass sponge recess tray
  const sponge = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(4.4, 0.4, 4.2)), spongeMat);
  sponge.position.set(0, 2.65, 2.8);
  root.add(sponge);

  // Coiled spring holder
  const coil = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(1.35, 0.22, 10, 24)),
    metalMat,
  );
  coil.position.set(0, 3.6, -2.5);
  coil.rotation.x = Math.PI / 2 - 0.55;
  root.add(coil);

  // Blue-handled soldering iron resting inside stand
  const iron = new THREE.Group();
  const handle = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.85, 0.72, 6.2, 18)),
    blueGrip,
  );
  handle.position.y = 3.1;
  iron.add(handle);
  const shaft = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.28, 0.36, 4.5, 14)),
    metalMat,
  );
  shaft.position.y = -2.2;
  iron.add(shaft);
  iron.position.set(0, 4.8, -3.2);
  iron.rotation.set(0.65, 0.1, -0.45);
  root.add(iron);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 10.5, 15.5, 0.65, 0.85, 0.54);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Translucent frosted plastic component organizer box filled with electronics parts */
export function buildOrganizerBox(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const plasticMat = tracker.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6edf5,
      roughness: 0.32,
      metalness: 0.0,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    }),
  );
  const wallMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xd0d8e0, roughness: 0.42, transparent: true, opacity: 0.75}),
  );

  // Base tray
  const box = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(10.8, 2.2, 19.6)), plasticMat);
  box.position.y = 1.1;
  root.add(box);

  // Compartment dividers
  for (let i = -2; i <= 2; i++) {
    const div = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(10.6, 2.1, 0.22)), wallMat);
    div.position.set(0, 1.05, i * 3.8);
    root.add(div);
  }
  const mid = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(0.22, 2.1, 19.4)), wallMat);
  mid.position.set(0, 1.05, 0);
  root.add(mid);

  // Colorful stocked components inside compartments
  const partColors = [0x1c69d4, 0xdfb128, 0x20252b, 0x2f88c7, 0xcaa348];
  const partGeo = tracker.geo(new THREE.BoxGeometry(1.15, 0.75, 0.9));
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 2; c++) {
      const mat = tracker.mat(
        new THREE.MeshStandardMaterial({color: partColors[(r + c) % partColors.length], roughness: 0.48}),
      );
      for (let k = 0; k < 4; k++) {
        const m = new THREE.Mesh(partGeo, mat);
        m.position.set(
          (c === 0 ? -2.7 : 2.7) + (k % 2 - 0.5) * 1.4,
          0.65,
          -7.5 + r * 3.8 + (Math.floor(k / 2) - 0.5) * 1.2,
        );
        m.rotation.y = (k + r) * 0.4;
        root.add(m);
      }
    }
  }

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 14.5, 23.5, 0.7, 0.9, 0.42);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Coiled rainbow DuPont jumper wire bundle tied with a rubber band */
export function buildRainbowBundle(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const colors = ['#d93832', '#e88b25', '#edd031', '#2fa35e', '#2678d9', '#f2f2f2', '#20242a'];
  const crimpMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0x171a1e, roughness: 0.65}));
  const bandMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0xc9b280, roughness: 0.78}));
  const crimpGeo = tracker.geo(new THREE.BoxGeometry(0.32, 0.32, 1.3));

  for (let i = 0; i < 16; i++) {
    const r = 4.6 + (i % 6) * 0.42;
    const mat = tracker.mat(
      new THREE.MeshStandardMaterial({color: colors[i % colors.length], roughness: 0.52}),
    );
    const pts: THREE.Vector3[] = [];
    const startA = -0.35 + (i % 5) * 0.08;
    const endA = Math.PI * 1.68 + (i % 4) * 0.1;
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const a = startA + t * (endA - startA);
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.35 + (i % 3) * 0.22, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    root.add(new THREE.Mesh(tracker.geo(new THREE.TubeGeometry(curve, 36, 0.17, 7, false)), mat));

    // Black DuPont housing tips
    const pEnd = curve.getPointAt(0.02);
    const c = new THREE.Mesh(crimpGeo, crimpMat);
    c.position.copy(pEnd);
    c.lookAt(curve.getPointAt(0.06));
    root.add(c);
  }

  // Beige rubber band holding coil together
  const band = new THREE.Mesh(
    tracker.geo(new THREE.TorusGeometry(1.6, 0.18, 10, 20)),
    bandMat,
  );
  band.position.set(1.5, 0.55, 5.2);
  band.rotation.x = Math.PI / 2;
  band.rotation.z = 0.2;
  root.add(band);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 15.5, 15.5, 0.5, 0.7, 0.42);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Main forest-green STM32 carrier PCB matching the reference board with green terminal blocks */
export function buildMainPcb(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const w = 11.4;
  const d = 9.0;

  const edgeMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0x051c0f, roughness: 0.72}));
  const topMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.pcbTop,
      bumpMap: textures.pcbBump,
      bumpScale: 0.045,
      roughnessMap: textures.pcbRoughness,
      roughness: 1.0,
      metalness: 0.18,
    }),
  );
  const termGreen = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x1a7f34, roughness: 0.46}),
  );
  const silverMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.brushedMetal,
      roughnessMap: textures.metalRoughness,
      roughness: 1.0,
      metalness: 0.94,
    }),
  );
  const epoxyMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x13161a, roughness: 0.54}),
  );
  const brassMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xb89036, roughness: 0.28, metalness: 0.92}),
  );

  const board = new THREE.Mesh(
    tracker.geo(new THREE.BoxGeometry(w, 0.28, d)),
    [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat],
  );
  board.position.y = 0.24;
  root.add(board);

  // Center LQFP-100 MCU
  const mcu = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(2.3, 0.26, 2.3)), epoxyMat);
  mcu.position.set(0.2, 0.51, 0.1);
  root.add(mcu);

  // Two bright green screw terminal blocks (signature detail from reference photo!)
  const tGeo = tracker.geo(new THREE.BoxGeometry(1.5, 0.95, 2.1));
  const t1 = new THREE.Mesh(tGeo, termGreen);
  t1.position.set(3.4, 0.85, -3.5);
  t1.rotation.y = Math.PI / 2;
  root.add(t1);
  const t2 = new THREE.Mesh(tGeo, termGreen);
  t2.position.set(4.5, 0.85, 1.4);
  root.add(t2);

  // Silver USB/shielded connectors along left edge
  const connGeo = tracker.geo(new THREE.BoxGeometry(1.3, 0.72, 1.45));
  for (const cz of [-2.4, 0.4, 2.6]) {
    const c = new THREE.Mesh(connGeo, silverMat);
    c.position.set(-w / 2 + 0.5, 0.72, cz);
    root.add(c);
  }

  // Brass corner standoffs/screws
  const screwGeo = tracker.geo(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 12));
  for (const [cx, cz] of [[-5.0, -3.8], [5.0, -3.8], [-5.0, 3.8], [5.0, 3.8]]) {
    const s = new THREE.Mesh(screwGeo, brassMat);
    s.position.set(cx, 0.44, cz);
    root.add(s);
  }

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, w + 3.2, d + 3.0, 0.4, 0.55, 0.48);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Small royal-blue breakout sensor PCB */
export function buildSmallBluePcb(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const w = 4.6;
  const d = 4.6;

  const edgeMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0x082246, roughness: 0.66}));
  const topMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.pcbSmallBlue,
      bumpMap: textures.pcbBump,
      bumpScale: 0.035,
      roughnessMap: textures.pcbRoughness,
      roughness: 1.0,
      metalness: 0.18,
    }),
  );
  const epoxyMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0x13161a, roughness: 0.54}));

  const b = new THREE.Mesh(
    tracker.geo(new THREE.BoxGeometry(w, 0.22, d)),
    [edgeMat, edgeMat, topMat, edgeMat, edgeMat, edgeMat],
  );
  b.position.y = 0.18;
  root.add(b);

  const chip = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(1.4, 0.22, 1.4)), epoxyMat);
  chip.position.set(0, 0.4, 0);
  root.add(chip);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, w + 1.8, d + 1.8, 0.2, 0.3, 0.4);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Black DIP/SOIC integrated circuit with silver side leads */
export function buildIcChip(
  w: number,
  d: number,
  h: number,
  textures: WorkbenchTextures,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const epoxy = tracker.mat(new THREE.MeshStandardMaterial({color: 0x191d21, roughness: 0.52}));
  const pinMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xcad1d8, roughness: 0.26, metalness: 0.9}),
  );

  const body = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(w, h, d)), epoxy);
  body.position.y = h / 2 + 0.08;
  root.add(body);

  const count = Math.max(4, Math.floor(w / 0.42));
  const pinGeo = tracker.geo(new THREE.BoxGeometry(0.11, 0.09, 0.42));
  for (let i = 0; i < count; i++) {
    const px = -w / 2 + 0.28 + (i / Math.max(1, count - 1)) * (w - 0.56);
    const p1 = new THREE.Mesh(pinGeo, pinMat);
    p1.position.set(px, 0.08, -d / 2 - 0.14);
    root.add(p1);
    const p2 = new THREE.Mesh(pinGeo, pinMat);
    p2.position.set(px, 0.08, d / 2 + 0.14);
    root.add(p2);
  }

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, w + 1.1, d + 1.2, 0.15, 0.2, 0.36);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Sleek glossy black metal ballpoint pen */
export function buildPen(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const bodyMat = tracker.mat(
    new THREE.MeshPhysicalMaterial({color: 0x1a1e24, roughness: 0.22, clearcoat: 0.85, metalness: 0.35}),
  );
  const chrome = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0xdbe0e6, roughness: 0.2, metalness: 0.95}),
  );

  const barrel = new THREE.Mesh(
    tracker.geo(new THREE.CylinderGeometry(0.46, 0.42, 13.8, 16)),
    bodyMat,
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.46, 0);
  root.add(barrel);

  const tip = new THREE.Mesh(tracker.geo(new THREE.ConeGeometry(0.42, 1.8, 16)), chrome);
  tip.rotation.x = Math.PI / 2;
  tip.position.set(0, 0.46, 7.8);
  root.add(tip);

  const clip = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(0.22, 0.22, 4.2)), chrome);
  clip.position.set(0, 0.94, -4.1);
  root.add(clip);

  const ring = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.48, 0.48, 0.45, 16)), chrome);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 0.46, 0.8);
  root.add(ring);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 2.2, 17.5, 0.3, 0.4, 0.42);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Clear acrylic square tray filled with blue electrolytic caps OR blue axial resistors */
export function buildPartsTray(
  kind: 'caps' | 'resistors',
  textures: WorkbenchTextures,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const trayMat = tracker.mat(
    new THREE.MeshPhysicalMaterial({
      color: 0xeaf2fa,
      roughness: 0.16,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );

  // Outer tray walls
  const w = 6.2;
  const d = 6.2;
  const h = 1.6;
  const floor = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(w, 0.18, d)), trayMat);
  floor.position.y = 0.09;
  root.add(floor);
  const w1 = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(w, h, 0.22)), trayMat);
  w1.position.set(0, h / 2, -d / 2);
  root.add(w1);
  const w2 = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(w, h, 0.22)), trayMat);
  w2.position.set(0, h / 2, d / 2);
  root.add(w2);
  const w3 = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(0.22, h, d)), trayMat);
  w3.position.set(-w / 2, h / 2, 0);
  root.add(w3);
  const w4 = new THREE.Mesh(tracker.geo(new THREE.BoxGeometry(0.22, h, d)), trayMat);
  w4.position.set(w / 2, h / 2, 0);
  root.add(w4);

  if (kind === 'caps') {
    const capMap = textures.capMaps.get('470uF')!;
    const capMat = tracker.mat(new THREE.MeshStandardMaterial({map: capMap, roughness: 0.36}));
    const alum = tracker.mat(new THREE.MeshStandardMaterial({color: 0xd0d6de, roughness: 0.25, metalness: 0.9}));
    const cGeo = tracker.geo(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 14));
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(cGeo, [capMat, alum, capMat]);
      m.position.set(-2.1 + (i % 4) * 1.4, 0.72, -2.0 + Math.floor(i / 4) * 1.35);
      m.rotation.set((i % 3) * 0.45, i * 0.8, (i % 2) * 1.2);
      root.add(m);
    }
  } else {
    const rMap = textures.resistorMaps.get('10k')!;
    const rMat = tracker.mat(new THREE.MeshStandardMaterial({map: rMap, roughness: 0.42}));
    const leadMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0xd0d6dd, roughness: 0.22, metalness: 0.92}));
    const bGeo = tracker.geo(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 10));
    bGeo.rotateZ(Math.PI / 2);
    const lGeo = tracker.geo(new THREE.CylinderGeometry(0.035, 0.035, 4.6, 6));
    lGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < 12; i++) {
      const z = -2.3 + i * 0.42;
      const b = new THREE.Mesh(bGeo, rMat);
      b.position.set((i % 2) * 0.12, 0.48 + (i % 3) * 0.1, z);
      root.add(b);
      const l = new THREE.Mesh(lGeo, leadMat);
      l.position.set(0, 0.48 + (i % 3) * 0.1, z);
      root.add(l);
    }
  }

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, w + 2.0, d + 2.0, 0.35, 0.45, 0.42);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Brushed stainless steel 30 cm metric ruler */
export function buildSteelRuler(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const topMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.rulerMetal,
      roughnessMap: textures.metalRoughness,
      roughness: 0.9,
      metalness: 0.9,
    }),
  );
  const sideMat = tracker.mat(
    new THREE.MeshStandardMaterial({color: 0x7c848e, roughness: 0.36, metalness: 0.9}),
  );
  const ruler = new THREE.Mesh(
    tracker.geo(new THREE.BoxGeometry(31.5, 0.14, 3.3)),
    [sideMat, sideMat, topMat, sideMat, sideMat, sideMat],
  );
  ruler.position.y = 0.07;
  root.add(ruler);
  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 32.5, 4.4, 0.2, 0.28, 0.36);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Blue-handled ergonomic flush diagonal wire cutters */
export function buildFlushCutters(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();

  const gripMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0x124899, roughness: 0.58}));
  const steelMat = tracker.mat(
    new THREE.MeshStandardMaterial({
      map: textures.brushedMetal,
      roughnessMap: textures.metalRoughness,
      roughness: 1.0,
      metalness: 0.94,
    }),
  );

  // Two curved handles
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.45, 0.45, -1.2),
      new THREE.Vector3(s * 1.4, 0.42, 2.2),
      new THREE.Vector3(s * 2.1, 0.38, 6.2),
      new THREE.Vector3(s * 1.9, 0.35, 9.2),
    ]);
    root.add(new THREE.Mesh(tracker.geo(new THREE.TubeGeometry(curve, 18, 0.56, 10, false)), gripMat));

    const jaw = new THREE.Mesh(tracker.geo(new THREE.ConeGeometry(0.65, 3.8, 6)), steelMat);
    jaw.rotation.x = -Math.PI / 2;
    jaw.rotation.z = s * -0.18;
    jaw.scale.set(0.6, 1, 1.3);
    jaw.position.set(s * 0.38, 0.42, -3.2);
    root.add(jaw);
  }
  const pivot = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.75, 0.75, 0.65, 16)), steelMat);
  pivot.position.set(0, 0.42, -1.2);
  root.add(pivot);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 6.8, 15.8, 0.45, 0.55, 0.44);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Red or black multimeter test probe pen */
export function buildDmmProbePen(colorHex: string, textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const gripMat = tracker.mat(new THREE.MeshStandardMaterial({color: colorHex, roughness: 0.52}));
  const steelMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0xd5dbe0, roughness: 0.22, metalness: 0.94}));

  const body = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.45, 0.52, 10.5, 14)), gripMat);
  body.rotation.x = Math.PI / 2;
  body.position.set(0, 0.48, 0);
  root.add(body);
  const guard = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.78, 0.78, 0.35, 14)), gripMat);
  guard.rotation.x = Math.PI / 2;
  guard.position.set(0, 0.48, -3.8);
  root.add(guard);
  const tip = new THREE.Mesh(tracker.geo(new THREE.ConeGeometry(0.16, 2.2, 10)), steelMat);
  tip.rotation.x = -Math.PI / 2;
  tip.position.set(0, 0.48, -6.2);
  root.add(tip);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 2.2, 14.5, 0.3, 0.4, 0.38);

  return {group: root, dispose: () => tracker.dispose()};
}

/** Black & silver precision screwdriver / fine probe stylus */
export function buildPrecisionTool(
  textures: WorkbenchTextures,
  scale = 1,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const gripMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0x20252b, roughness: 0.56}));
  const metalMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0xcbd2d8, roughness: 0.22, metalness: 0.94}));

  const handle = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.42, 0.36, 9.2, 12)), gripMat);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(0, 0.4, 0);
  root.add(handle);
  const shaft = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.12, 0.16, 5.2, 10)), metalMat);
  shaft.rotation.x = Math.PI / 2;
  shaft.position.set(0, 0.4, -7.2);
  root.add(shaft);

  root.scale.setScalar(scale);
  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 1.8, 16.0, 0.25, 0.32, 0.36);

  return {group: root, dispose: () => tracker.dispose()};
}

export function buildAxialResistor(
  variant: string,
  textures: WorkbenchTextures,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const bodyMap = textures.resistorMaps.get(variant) ?? textures.resistorMaps.get('10k')!;
  const bodyMat = tracker.mat(new THREE.MeshStandardMaterial({map: bodyMap, roughness: 0.42}));
  const leadMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0xd0d5dc, roughness: 0.22, metalness: 0.94}));

  const pts = [
    new THREE.Vector2(0.0, -0.58),
    new THREE.Vector2(0.19, -0.52),
    new THREE.Vector2(0.21, -0.38),
    new THREE.Vector2(0.18, -0.2),
    new THREE.Vector2(0.18, 0.2),
    new THREE.Vector2(0.21, 0.38),
    new THREE.Vector2(0.19, 0.52),
    new THREE.Vector2(0.0, 0.58),
  ];
  const bodyGeo = tracker.geo(new THREE.LatheGeometry(pts, 14));
  bodyGeo.rotateZ(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 0.22;
  root.add(body);

  const leadGeo = tracker.geo(new THREE.CylinderGeometry(0.045, 0.045, 3.6, 8));
  leadGeo.rotateZ(Math.PI / 2);
  const lead = new THREE.Mesh(leadGeo, leadMat);
  lead.position.y = 0.22;
  root.add(lead);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 4.0, 1.4, 0.12, 0.18, 0.34);

  return {group: root, dispose: () => tracker.dispose()};
}

export function buildCeramicDiscCap(textures: WorkbenchTextures): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const bodyMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0xd98434, roughness: 0.42}));
  const leadMat = tracker.mat(new THREE.MeshStandardMaterial({color: 0xd4d9e0, roughness: 0.24, metalness: 0.92}));

  const disc = new THREE.Mesh(tracker.geo(new THREE.CylinderGeometry(0.45, 0.45, 0.26, 16)), bodyMat);
  disc.position.y = 0.14;
  root.add(disc);
  const leadGeo = tracker.geo(new THREE.CylinderGeometry(0.032, 0.032, 1.15, 6));
  leadGeo.rotateX(Math.PI / 2);
  const l1 = new THREE.Mesh(leadGeo, leadMat);
  l1.position.set(-0.15, 0.08, 0.8);
  root.add(l1);
  const l2 = new THREE.Mesh(leadGeo, leadMat);
  l2.position.set(0.15, 0.08, 0.8);
  root.add(l2);

  enableShadowsRecursive(root, true, true);
  addContactShadow(root, tracker, textures, 1.8, 2.6, 0.1, 0.16, 0.32);

  return {group: root, dispose: () => tracker.dispose()};
}

export function buildBenchWire(
  points: Array<[number, number, number]>,
  colorHex: string,
  radius: number,
): BuiltModelBundle {
  const tracker = new ResourceTracker();
  const root = new THREE.Group();
  const mat = tracker.mat(new THREE.MeshStandardMaterial({color: colorHex, roughness: 0.56}));
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  root.add(new THREE.Mesh(tracker.geo(new THREE.TubeGeometry(curve, 36, radius, 9, false)), mat));
  enableShadowsRecursive(root, true, true);
  return {group: root, dispose: () => tracker.dispose()};
}
