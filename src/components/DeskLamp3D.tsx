import {memo, useEffect, useRef} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  DESK_WORLD_H,
  DESK_WORLD_W,
  JOURNAL_DEFAULT_NORM,
  LAMP_HEAD_RADIUS,
  LAMP_LOWER_ARM_LEN,
  LAMP_MOUNT_NORM,
  LAMP_MOUNT_Z,
  LAMP_UPPER_ARM_LEN,
  type LampCoverRect,
  type LampLiveState,
  clamp,
  computeJournalLampLighting,
  computeLampParkedPose,
  computeLampProjection,
  computeLampTargetPose,
  coverNormToScreen,
  getLampMountWorld,
  screenToCoverNorm,
  solveLampArmIK,
  stepLampSpring,
  worldToNorm,
} from '../utils/lampKinematics';

export interface DeskLamp3DProps {
  cover: LampCoverRect;
  isDesktop: boolean;
  lampOn: boolean;
  lampFlickering: boolean;
  /** True when journal is resting closed on the cutting mat; false when hovered/opened */
  isBookResting: boolean;
  /** True when user is reading an opened spread or hovering zoomed cover */
  isDimmedBehindBook: boolean;
  /** Shared mutable live state updated imperatively every frame (zero React re-renders) */
  liveStateRef: React.MutableRefObject<LampLiveState>;
  /** Imperative callback invoked every tick so backdrop mask, book shadow & hotspot sync instantly */
  onLampTick?: (state: LampLiveState) => void;
  /** Click callback forwarded from the 3D lamp head click target */
  onToggleLamp?: () => void;
}

const CAMERA_FOV_DEG = 34;
const CAMERA_Z = DESK_WORLD_H / 2 / Math.tan((CAMERA_FOV_DEG * Math.PI) / 360);

/** Pre-allocated scratch vectors/matrices so the animation loop produces zero GC pressure. */
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _vZ = new THREE.Vector3(0, 0, 1);
const _vRef = new THREE.Vector3();
const _vSide = new THREE.Vector3();
const _vOrthoUp = new THREE.Vector3();
const _vHeadPos = new THREE.Vector3();
const _vWrist = new THREE.Vector3();
const _vElbow = new THREE.Vector3();
const _vShoulder = new THREE.Vector3();
const _vAimTarget = new THREE.Vector3();
const _vHit = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vProj = new THREE.Vector3();
const _mRot = new THREE.Matrix4();
const _qTmp = new THREE.Quaternion();
const _qHead = new THREE.Quaternion();
const _qCone = new THREE.Quaternion();
const _qMount = new THREE.Quaternion();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/** Creates a subtle injection-molded matte ABS micro-grain bump/roughness canvas texture. */
function createPlasticGrainTexture(base: number, variance: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(size, size);
    const d = img.data;
    // Deterministic LCG so textures render identically across reloads
    let seed = 4219;
    for (let i = 0; i < d.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const n = ((seed & 0xff) / 255 - 0.5) * variance;
      const v = Math.max(0, Math.min(255, Math.round(base + n)));
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Creates a brushed anodized aluminum texture for arm tubes and collars. */
function createBrushedMetalTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    let seed = 9187;
    for (let y = 0; y < h; y++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const base = 185 + (((seed & 0xff) / 255) - 0.5) * 32;
      ctx.fillStyle = `rgb(${Math.round(base)},${Math.round(base)},${Math.round(base)})`;
      ctx.fillRect(0, y, w, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 4);
  return tex;
}

/** Creates the luminous curved fluorescent/LED diffuser tube pattern inside the lens collar. */
function createDiffuserRingTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#fff5dc';
    ctx.fillRect(0, 0, size, size);
    // Subtle dark bracket gap where the LED strip starts/ends at the neck side
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, '#c8b48c');
    grad.addColorStop(0.06, '#fff3cf');
    grad.addColorStop(0.5, '#fffaf0');
    grad.addColorStop(0.94, '#fff3cf');
    grad.addColorStop(1, '#c8b48c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Creates soft optical crown-glass reflection arcs matching the workbench photo's lens glint. */
function createLensSheenTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    // Subtle cool-warm domed ambient base
    const base = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.49);
    base.addColorStop(0, 'rgba(220, 232, 240, 0.04)');
    base.addColorStop(0.7, 'rgba(235, 242, 246, 0.09)');
    base.addColorStop(0.9, 'rgba(255, 242, 210, 0.18)');
    base.addColorStop(1, 'rgba(20, 22, 26, 0.34)');
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.49, 0, Math.PI * 2);
    ctx.fill();

    // Subtle internal curved LED diffuser reflections visible through convex crown glass
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(255, 244, 214, 0.28)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.34, Math.PI * 0.62, Math.PI * 0.88);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 248, 226, 0.32)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.33, -Math.PI * 0.18, Math.PI * 0.14);
    ctx.stroke();

    // Crisp studio softbox highlight arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.39, -Math.PI * 0.72, -Math.PI * 0.42);
    ctx.stroke();

    // Bright pinpoint specular catchlight
    const glint = ctx.createRadialGradient(-size * 0.16, -size * 0.17, 1, -size * 0.16, -size * 0.17, size * 0.11);
    glint.addColorStop(0, 'rgba(255, 255, 255, 0.68)');
    glint.addColorStop(0.45, 'rgba(255, 246, 224, 0.18)');
    glint.addColorStop(1, 'rgba(255, 246, 224, 0)');
    ctx.fillStyle = glint;
    ctx.beginPath();
    ctx.arc(-size * 0.16, -size * 0.17, size * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Creates a soft radial contact shadow disc texture for grounding the clamp & head shadow. */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const g = ctx.createRadialGradient(cx, cx, size * 0.08, cx, cx, cx);
    g.addColorStop(0, 'rgba(4, 2, 1, 0.86)');
    g.addColorStop(0.48, 'rgba(6, 3, 2, 0.5)');
    g.addColorStop(0.8, 'rgba(6, 3, 2, 0.14)');
    g.addColorStop(1, 'rgba(6, 3, 2, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Builds a genuine helical coil spring TubeGeometry spanning [0, 1] along +Y. */
function createCoilSpringGeometry(
  length: number,
  coilRadius: number,
  wireRadius: number,
  turns: number,
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const totalSteps = turns * 10;
  for (let i = 0; i <= totalSteps; i++) {
    const t = i / totalSteps;
    const angle = t * turns * Math.PI * 2;
    // Slight straight hook ends
    const taper = t < 0.08 || t > 0.92 ? 0.35 : 1.0;
    const y = (t - 0.5) * length;
    pts.push(new THREE.Vector3(Math.cos(angle) * coilRadius * taper, y, Math.sin(angle) * coilRadius * taper));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, Math.max(48, turns * 12), wireRadius, 6, false);
}

/**
 * Aligns a Y-axis-oriented cylinder/group cleanly between two 3D world points,
 * with a deterministic orthogonal side vector so dual parallel pantograph bars
 * never twist around their longitudinal axis.
 */
function placeSegmentBetween(
  obj: THREE.Object3D,
  start: THREE.Vector3,
  end: THREE.Vector3,
  sideHint: THREE.Vector3,
) {
  _vDir.subVectors(end, start);
  const len = _vDir.length();
  if (len < 1e-4) return;
  _vDir.divideScalar(len);

  _vMid.addVectors(start, end).multiplyScalar(0.5);
  obj.position.copy(_vMid);

  // Build orthonormal basis:
  //   X (side) = parallel to cheek plates / hinge axle (kept stable along arm plane normal)
  //   Y (dir)  = longitudinal axis from start -> end
  //   Z (up)   = separates top & bottom parallel pantograph bars
  _vSide.copy(sideHint);
  const dotSD = _vSide.dot(_vDir);
  _vSide.addScaledVector(_vDir, -dotSD);
  if (_vSide.lengthSq() < 1e-4) {
    _vSide.crossVectors(_vDir, _vZ);
    if (_vSide.lengthSq() < 1e-4) {
      _vSide.set(0, 1, 0);
    }
  }
  _vSide.normalize();
  // Right-handed basis required for Matrix4 -> Quaternion: X (_vSide) x Y (_vDir) = Z (_vOrthoUp)
  _vOrthoUp.crossVectors(_vSide, _vDir).normalize();

  _mRot.makeBasis(_vSide, _vDir, _vOrthoUp);
  obj.quaternion.setFromRotationMatrix(_mRot);
  // Keep scale strictly (1,1,1) so springs, bolts & spacer collars never distort
  obj.scale.set(1, 1, 1);
}

export const DeskLamp3D = memo(function DeskLamp3D({
  cover,
  isDesktop,
  lampOn,
  lampFlickering,
  isBookResting,
  isDimmedBehindBook,
  liveStateRef,
  onLampTick,
  onToggleLamp,
}: DeskLamp3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef(cover);
  coverRef.current = cover;
  const lampOnRef = useRef(lampOn);
  lampOnRef.current = lampOn;
  const lampFlickeringRef = useRef(lampFlickering);
  lampFlickeringRef.current = lampFlickering;
  const isBookRestingRef = useRef(isBookResting);
  isBookRestingRef.current = isBookResting;
  const isDimmedRef = useRef(isDimmedBehindBook);
  isDimmedRef.current = isDimmedBehindBook;
  const onLampTickRef = useRef(onLampTick);
  onLampTickRef.current = onLampTick;
  const onToggleLampRef = useRef(onToggleLamp);
  onToggleLampRef.current = onToggleLamp;

  // Trigger an immediate wake render when props change on idle scenes
  const wakeRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    wakeRef.current?.();
  }, [lampOn, lampFlickering, isBookResting, isDimmedBehindBook, cover.renderedW, cover.renderedH]);

  useEffect(() => {
    if (!isDesktop) return;
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'default',
      premultipliedAlpha: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio environment map for authentic chrome spring, aluminum & crown-glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.42;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      CAMERA_FOV_DEG,
      DESK_WORLD_W / DESK_WORLD_H,
      0.5,
      60,
    );
    camera.position.set(0, 0, CAMERA_Z);
    camera.up.set(0, 1, 0);
    camera.lookAt(0, 0, 0);

    const resizeRenderer = () => {
      const c = coverRef.current;
      const w = Math.max(1, Math.round(c.renderedW));
      const h = Math.max(1, Math.round(c.renderedH));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resizeRenderer();

    // Track disposable resources for clean unmount
    const disposables: Array<{dispose: () => void}> = [envTarget];
    const track = <T extends {dispose: () => void}>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // --- Procedural PBR Textures ---
    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() ?? 1;
    const plasticBump = track(createPlasticGrainTexture(128, 36));
    plasticBump.anisotropy = maxAniso;
    const brushedTex = track(createBrushedMetalTexture());
    brushedTex.anisotropy = maxAniso;
    const diffuserTex = track(createDiffuserRingTexture());
    diffuserTex.anisotropy = maxAniso;
    const lensSheenTex = track(createLensSheenTexture());
    lensSheenTex.anisotropy = maxAniso;
    const contactShadowTex = track(createContactShadowTexture());

    // --- Calibrated Materials (matched to moody dark walnut DSLR workbench exposure) ---
    scene.environmentIntensity = 0.22;

    const whiteAbsMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x9c968d,
        roughness: 0.44,
        metalness: 0.04,
        clearcoat: 0.2,
        clearcoatRoughness: 0.36,
        bumpMap: plasticBump,
        bumpScale: 0.008,
      }),
    );

    const clampBodyMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x7e7971,
        roughness: 0.5,
        metalness: 0.06,
        clearcoat: 0.12,
        clearcoatRoughness: 0.42,
        bumpMap: plasticBump,
        bumpScale: 0.01,
      }),
    );

    const warmHousingTrimMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x7a746c,
        roughness: 0.42,
        metalness: 0.08,
        bumpMap: plasticBump,
        bumpScale: 0.005,
      }),
    );

    const brushedAlumMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xa8a39b,
        roughness: 0.28,
        metalness: 0.84,
        bumpMap: brushedTex,
        bumpScale: 0.006,
      }),
    );

    const stainlessSpringMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb2aca4,
        roughness: 0.22,
        metalness: 0.92,
      }),
    );

    const charcoalAbsMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x2d2b29,
        roughness: 0.62,
        metalness: 0.08,
        bumpMap: plasticBump,
        bumpScale: 0.01,
      }),
    );

    const darkAnodizedMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x201f1d,
        roughness: 0.34,
        metalness: 0.72,
      }),
    );

    const cordMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x262422,
        roughness: 0.68,
        metalness: 0.06,
      }),
    );

    const diffuserMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xd9cfc0,
        map: diffuserTex,
        emissive: new THREE.Color(0xffc970),
        emissiveMap: diffuserTex,
        emissiveIntensity: 2.4,
        roughness: 0.38,
        metalness: 0.0,
      }),
    );

    const innerRimReflectMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6dac6,
        emissive: new THREE.Color(0xffc268),
        emissiveIntensity: 0.65,
        roughness: 0.42,
        metalness: 0.1,
        side: THREE.DoubleSide,
      }),
    );

    const lensGlassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xebf2f7,
        roughness: 0.05,
        metalness: 0.0,
        ior: 1.52,
        reflectivity: 0.95,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        transparent: true,
        opacity: isSoftwareGl ? 0.24 : 0.4,
        depthWrite: false,
      }),
    );

    const lensSheenMat = track(
      new THREE.MeshBasicMaterial({
        map: lensSheenTex,
        transparent: true,
        opacity: 0.48,
        depthWrite: false,
        blending: THREE.NormalBlending,
      }),
    );

    // --- Studio Lighting Rig (moody night workbench contrast + live warm lamp bounce) ---
    const hemiLight = new THREE.HemisphereLight(0x6b82a4, 0x2b1a0c, 0.3);
    scene.add(hemiLight);

    const ambientFill = new THREE.AmbientLight(0xc2aa88, 0.04);
    scene.add(ambientFill);

    // Raking warm directional key so the rounded saucer & arms sculpt deep moody DSLR shading
    const overheadKey = new THREE.DirectionalLight(0xffd9a6, 0.95);
    overheadKey.position.set(4.8, 1.8, 5.2);
    if (!isSoftwareGl) {
      overheadKey.castShadow = true;
      overheadKey.shadow.mapSize.set(1024, 1024);
      overheadKey.shadow.camera.near = 2;
      overheadKey.shadow.camera.far = 26;
      overheadKey.shadow.camera.left = -9;
      overheadKey.shadow.camera.right = 9;
      overheadKey.shadow.camera.top = 6;
      overheadKey.shadow.camera.bottom = -6;
      overheadKey.shadow.bias = -0.0006;
    }
    scene.add(overheadKey);

    // Subtle cool shadow rim from rear-left for authentic studio color separation
    const rimBackLight = new THREE.DirectionalLight(0x6f8cb5, 0.34);
    rimBackLight.position.set(-6.5, -4.0, 5.5);
    scene.add(rimBackLight);

    // Warm tungsten light attached directly inside the magnifying lamp's underside ring
    const headLight = new THREE.PointLight(0xffcb78, 5.8, 10, 1.55);
    scene.add(headLight);

    // Warm bounce reflected back up from the illuminated desk pool onto the lamp underside & arms
    const deskBounceLight = new THREE.PointLight(0xffbe66, 3.2, 9, 1.45);
    scene.add(deskBounceLight);

    // --- Contact Shadow Discs (ground the clamp, arm & head onto the dark walnut desk) ---
    const clampShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
      }),
    );
    const clampShadow = new THREE.Mesh(track(new THREE.PlaneGeometry(2.35, 1.95)), clampShadowMat);
    const mountWorld = getLampMountWorld();
    clampShadow.position.set(mountWorld.x + 0.08, mountWorld.y - 0.1, 0.01);
    scene.add(clampShadow);

    const headCastShadowMat = track(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    );
    const headCastShadow = new THREE.Mesh(
      track(new THREE.PlaneGeometry(2.85, 2.85)),
      headCastShadowMat,
    );
    headCastShadow.position.set(mountWorld.x + 1.15, mountWorld.y - 0.45, 0.015);
    scene.add(headCastShadow);

    // --- 1. Heavy-Duty Die-Cast Desk Clamp Base (anchored flush on wood at left edge) ---
    const clampGroup = new THREE.Group();
    clampGroup.position.set(mountWorld.x, mountWorld.y, 0);

    const baseShape = new THREE.Shape();
    const bw = 0.44;
    const bh = 0.36;
    const br = 0.09;
    baseShape.moveTo(-bw + br, -bh);
    baseShape.lineTo(bw - br, -bh);
    baseShape.quadraticCurveTo(bw, -bh, bw, -bh + br);
    baseShape.lineTo(bw, bh - br);
    baseShape.quadraticCurveTo(bw, bh, bw - br, bh);
    baseShape.lineTo(-bw + br, bh);
    baseShape.quadraticCurveTo(-bw, bh, -bw, bh - br);
    baseShape.lineTo(-bw, -bh + br);
    baseShape.quadraticCurveTo(-bw, -bh, -bw + br, -bh);

    const basePlateGeo = track(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.045,
        bevelSize: 0.035,
        bevelSegments: 4,
      }),
    );
    const basePlate = new THREE.Mesh(basePlateGeo, clampBodyMat);
    basePlate.position.z = 0.015;
    basePlate.castShadow = !isSoftwareGl;
    basePlate.receiveShadow = !isSoftwareGl;
    clampGroup.add(basePlate);

    // Vertical machined socket boss
    const socketGeo = track(new THREE.CylinderGeometry(0.18, 0.22, 0.26, 20));
    socketGeo.rotateX(Math.PI / 2);
    const socket = new THREE.Mesh(socketGeo, warmHousingTrimMat);
    socket.position.set(0.08, 0, 0.22);
    clampGroup.add(socket);

    const collarGeo = track(new THREE.CylinderGeometry(0.195, 0.195, 0.06, 20));
    collarGeo.rotateX(Math.PI / 2);
    const collar = new THREE.Mesh(collarGeo, darkAnodizedMat);
    collar.position.set(0.08, 0, 0.31);
    clampGroup.add(collar);

    // Clamping side thumb knob & mounting bolts
    const boltGeo = track(new THREE.CylinderGeometry(0.044, 0.044, 0.04, 12));
    boltGeo.rotateX(Math.PI / 2);
    const boltOffsets = [
      [-0.27, 0.21],
      [-0.27, -0.21],
      [0.29, 0.21],
      [0.29, -0.21],
    ];
    for (const [bx, by] of boltOffsets) {
      const b = new THREE.Mesh(boltGeo, darkAnodizedMat);
      b.position.set(bx, by, 0.18);
      clampGroup.add(b);
    }

    const sideScrew = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 16)),
      charcoalAbsMat,
    );
    sideScrew.rotation.z = Math.PI / 2;
    sideScrew.position.set(-0.48, 0, 0.12);
    clampGroup.add(sideScrew);

    scene.add(clampGroup);

    // Rotating shoulder yoke sitting in the clamp socket
    const shoulderYoke = new THREE.Group();
    shoulderYoke.position.set(mountWorld.x + 0.08, mountWorld.y, mountWorld.z + 0.08);
    const yokeStem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.115, 0.125, 0.26, 16)),
      brushedAlumMat,
    );
    yokeStem.rotation.x = Math.PI / 2;
    shoulderYoke.add(yokeStem);

    const yokeEarGeo = track(new THREE.BoxGeometry(0.16, 0.06, 0.24));
    const earL = new THREE.Mesh(yokeEarGeo, whiteAbsMat);
    earL.position.set(0, 0.11, 0.06);
    const earR = new THREE.Mesh(yokeEarGeo, whiteAbsMat);
    earR.position.set(0, -0.11, 0.06);
    shoulderYoke.add(earL, earR);

    const shoulderBolt = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.055, 0.055, 0.31, 14)),
      charcoalAbsMat,
    );
    shoulderBolt.position.set(0, 0, 0.12);
    shoulderYoke.add(shoulderBolt);
    scene.add(shoulderYoke);

    // --- 2. Lower Pantograph Dual-Bar Arm (EXACT unstretched 1:1 length!) ---
    const lowerArmGroup = new THREE.Group();
    const lowerTubeGeo = track(new THREE.CylinderGeometry(0.056, 0.056, LAMP_LOWER_ARM_LEN, 14));
    const lowerBarTop = new THREE.Mesh(lowerTubeGeo, whiteAbsMat);
    lowerBarTop.position.z = 0.125;
    const lowerBarBot = new THREE.Mesh(lowerTubeGeo, whiteAbsMat);
    lowerBarBot.position.z = -0.125;
    lowerArmGroup.add(lowerBarTop, lowerBarBot);

    // Brushed aluminum inner tie rods & end clevis collars
    const endCollarGeo = track(new THREE.BoxGeometry(0.18, 0.22, 0.34));
    const lowerCollarA = new THREE.Mesh(endCollarGeo, brushedAlumMat);
    lowerCollarA.position.y = -LAMP_LOWER_ARM_LEN * 0.46;
    const lowerCollarB = new THREE.Mesh(endCollarGeo, brushedAlumMat);
    lowerCollarB.position.y = LAMP_LOWER_ARM_LEN * 0.46;
    lowerArmGroup.add(lowerCollarA, lowerCollarB);

    // Mid-span brace bracket
    const midBraceGeo = track(new THREE.BoxGeometry(0.16, 0.1, 0.32));
    const lowerBrace = new THREE.Mesh(midBraceGeo, charcoalAbsMat);
    lowerBrace.position.y = 0.12;
    lowerArmGroup.add(lowerBrace);

    // Twin crisp coiled stainless-steel tension springs running alongside the lower arm
    const lowerSpringGeo = track(createCoilSpringGeometry(1.06, 0.048, 0.012, 16));
    const lowerSpringL = new THREE.Mesh(lowerSpringGeo, stainlessSpringMat);
    lowerSpringL.position.set(0.115, -0.02, 0.01);
    const lowerSpringR = new THREE.Mesh(lowerSpringGeo, stainlessSpringMat);
    lowerSpringR.position.set(-0.115, -0.02, 0.01);
    lowerArmGroup.add(lowerSpringL, lowerSpringR);

    scene.add(lowerArmGroup);

    // --- 3. Articulated Elbow Knuckle Joint ---
    const elbowGroup = new THREE.Group();
    const elbowPlateGeo = track(new THREE.CylinderGeometry(0.175, 0.175, 0.06, 20));
    elbowPlateGeo.rotateZ(Math.PI / 2);
    const elbowPlateL = new THREE.Mesh(elbowPlateGeo, whiteAbsMat);
    elbowPlateL.position.x = 0.135;
    const elbowPlateR = new THREE.Mesh(elbowPlateGeo, whiteAbsMat);
    elbowPlateR.position.x = -0.135;
    const elbowHub = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 16)),
      darkAnodizedMat,
    );
    elbowHub.rotation.z = Math.PI / 2;
    const elbowKnob = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.105, 0.092, 0.12, 14)),
      charcoalAbsMat,
    );
    elbowKnob.rotation.z = Math.PI / 2;
    elbowKnob.position.x = 0.2;
    const elbowClip = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.085, 0.022, 8, 16)),
      charcoalAbsMat,
    );
    elbowClip.position.set(-0.11, 0.0, 0.18);
    elbowGroup.add(elbowPlateL, elbowPlateR, elbowHub, elbowKnob, elbowClip);
    scene.add(elbowGroup);

    // --- 4. Upper Pantograph Dual-Bar Arm (EXACT unstretched 1:1 length!) ---
    const upperArmGroup = new THREE.Group();
    const upperTubeGeo = track(new THREE.CylinderGeometry(0.05, 0.05, LAMP_UPPER_ARM_LEN, 14));
    const upperBarTop = new THREE.Mesh(upperTubeGeo, whiteAbsMat);
    upperBarTop.position.z = 0.1;
    const upperBarBot = new THREE.Mesh(upperTubeGeo, brushedAlumMat);
    upperBarBot.position.z = -0.1;
    upperArmGroup.add(upperBarTop, upperBarBot);

    const upperCollarA = new THREE.Mesh(endCollarGeo, brushedAlumMat);
    upperCollarA.scale.set(0.9, 0.85, 0.85);
    upperCollarA.position.y = -LAMP_UPPER_ARM_LEN * 0.45;
    const upperCollarB = new THREE.Mesh(endCollarGeo, charcoalAbsMat);
    upperCollarB.scale.set(0.88, 0.8, 0.82);
    upperCollarB.position.y = LAMP_UPPER_ARM_LEN * 0.45;
    upperArmGroup.add(upperCollarA, upperCollarB);

    // Twin stainless tension spring along upper arm
    const upperSpringGeo = track(createCoilSpringGeometry(1.02, 0.042, 0.01, 15));
    const upperSpringL = new THREE.Mesh(upperSpringGeo, stainlessSpringMat);
    upperSpringL.position.set(0.1, -0.02, 0.0);
    const upperSpringR = new THREE.Mesh(upperSpringGeo, stainlessSpringMat);
    upperSpringR.position.set(-0.1, -0.02, 0.0);
    upperArmGroup.add(upperSpringL, upperSpringR);

    // Mid-arm cross spacer collars
    const spacerGeo = track(new THREE.BoxGeometry(0.14, 0.08, 0.28));
    const spacer1 = new THREE.Mesh(spacerGeo, charcoalAbsMat);
    spacer1.position.y = -0.45;
    const spacer2 = new THREE.Mesh(spacerGeo, charcoalAbsMat);
    spacer2.position.y = 0.42;
    upperArmGroup.add(spacer1, spacer2);
    scene.add(upperArmGroup);

    // --- 5. Braided Black Power Cord (smooth dynamic Curve rebuilt only when arm moves) ---
    let cordGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.5, 0.2, 0.8),
        new THREE.Vector3(1.2, 0, 1.2),
      ]),
      16,
      0.024,
      6,
      false,
    );
    const _c0 = new THREE.Vector3();
    const _c1 = new THREE.Vector3();
    const _c2 = new THREE.Vector3();
    const _c3 = new THREE.Vector3();
    const _c4 = new THREE.Vector3();
    const _prevCordElbow = new THREE.Vector3(NaN, NaN, NaN);
    const _prevCordWrist = new THREE.Vector3(NaN, NaN, NaN);
    const cordPts = [_c0, _c1, _c2, _c3, _c4];
    const cordMesh = new THREE.Mesh(cordGeo, cordMat);
    scene.add(cordMesh);

    // --- 6. Composite Circular Magnifying Lamp Head (10+ precision sub-parts) ---
    // Local space of lampHeadGroup:
    //   origin = center of glass lens
    //   +Z = top exterior facing away from desk (dust-cover / top housing side)
    //   -Z = underside facing the desk (glowing circular LED diffuser ring + light cone exit)
    //   -X = neck hinge mount side
    const lampHeadGroup = new THREE.Group();

    const outerR = LAMP_HEAD_RADIUS;
    const innerLensR = outerR * 0.635;

    // 6a. Sculpted lathe profile for the iconic rounded beveled circular ABS saucer housing
    const housingProfile = [
      new THREE.Vector2(innerLensR + 0.015, -0.16), // underside inner lip
      new THREE.Vector2(outerR - 0.14, -0.165), // flat underside rim holding LED diffuser
      new THREE.Vector2(outerR - 0.04, -0.13), // lower bevel curve
      new THREE.Vector2(outerR + 0.02, -0.04), // outer equator low
      new THREE.Vector2(outerR + 0.025, 0.055), // outer equator high
      new THREE.Vector2(outerR - 0.035, 0.145), // upper rounded shoulder
      new THREE.Vector2(outerR - 0.14, 0.185), // top deck edge
      new THREE.Vector2(innerLensR + 0.075, 0.18), // inner bezel rim outer
      new THREE.Vector2(innerLensR + 0.035, 0.145), // recessed lens lip step
      new THREE.Vector2(innerLensR, 0.075), // inner dark collar top
      new THREE.Vector2(innerLensR, -0.09), // inner dark collar wall
      new THREE.Vector2(innerLensR + 0.015, -0.16), // close loop
    ];
    const housingGeo = track(new THREE.LatheGeometry(housingProfile, 48));
    housingGeo.rotateX(Math.PI / 2); // Lathe revolves around Y; rotate so axis is Z
    const housingMesh = new THREE.Mesh(housingGeo, whiteAbsMat);
    housingMesh.castShadow = !isSoftwareGl;
    housingMesh.receiveShadow = !isSoftwareGl;
    lampHeadGroup.add(housingMesh);

    // 6b. Subtle recessed seam ring & flip-lid accent ridge on the top deck
    const topSeam = new THREE.Mesh(
      track(new THREE.TorusGeometry(outerR - 0.115, 0.01, 8, 48)),
      warmHousingTrimMat,
    );
    topSeam.position.z = 0.182;
    lampHeadGroup.add(topSeam);

    // 6c. Dark anodized inner lens retaining collar ring
    const lensCollar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(innerLensR + 0.012, innerLensR + 0.012, 0.22, 40, 1, true)),
      darkAnodizedMat,
    );
    lensCollar.rotation.x = Math.PI / 2;
    lensCollar.position.z = 0.015;
    lampHeadGroup.add(lensCollar);

    // 6d. Top inner bezel trim lip
    const topBezelRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(innerLensR + 0.025, 0.022, 10, 44)),
      warmHousingTrimMat,
    );
    topBezelRing.position.z = 0.145;
    lampHeadGroup.add(topBezelRing);

    // 6e. Underside Recessed Circular LED Diffuser Ring (glows warm tungsten when ON!)
    const diffuserRing = new THREE.Mesh(
      track(new THREE.TorusGeometry((innerLensR + outerR - 0.12) * 0.5, 0.088, 12, 48)),
      diffuserMat,
    );
    diffuserRing.position.z = -0.155;
    diffuserRing.scale.set(1, 1, 0.52);
    lampHeadGroup.add(diffuserRing);

    // 6f. Warm reflective inner baffle lining the underside cavity
    const innerBaffle = new THREE.Mesh(
      track(new THREE.RingGeometry(innerLensR + 0.02, outerR - 0.08, 48)),
      innerRimReflectMat,
    );
    innerBaffle.position.z = -0.168;
    lampHeadGroup.add(innerBaffle);

    // 6g. Domed Convex Optical Magnifying Glass Lens (crown glass)
    const domePts: THREE.Vector2[] = [];
    const domeSegs = 14;
    for (let i = 0; i <= domeSegs; i++) {
      const t = i / domeSegs;
      const r = t * innerLensR;
      const z = Math.cos(t * Math.PI * 0.5) * 0.085;
      domePts.push(new THREE.Vector2(r, z));
    }
    const lensTopGeo = track(new THREE.LatheGeometry(domePts, 40));
    lensTopGeo.rotateX(Math.PI / 2);
    const lensTop = new THREE.Mesh(lensTopGeo, lensGlassMat);
    lensTop.position.z = 0.04;
    lensTop.renderOrder = 3;
    lampHeadGroup.add(lensTop);

    // Subtle specular reflection disc riding flush above the crown glass
    const lensSheenDisc = new THREE.Mesh(
      track(new THREE.CircleGeometry(innerLensR * 0.99, 40)),
      lensSheenMat,
    );
    lensSheenDisc.position.z = 0.115;
    lensSheenDisc.renderOrder = 4;
    lampHeadGroup.add(lensSheenDisc);

    // 6h. Molded Neck Housing Bridge & Power Rocker Switch (positioned on -X side)
    const neckBridge = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.46, 0.34, 0.25)),
      whiteAbsMat,
    );
    neckBridge.position.set(-outerR - 0.08, 0, 0.02);
    lampHeadGroup.add(neckBridge);

    // Slight molded ergonomic side cheeks blending neck into circular rim
    const neckCheekGeo = track(new THREE.BoxGeometry(0.32, 0.42, 0.2));
    const neckCheek = new THREE.Mesh(neckCheekGeo, whiteAbsMat);
    neckCheek.position.set(-outerR + 0.04, 0, 0.01);
    lampHeadGroup.add(neckCheek);

    // Dark recessed tactile power switch button on the neck top (just like the real lamp!)
    const switchFrame = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.15, 0.21, 0.04)),
      warmHousingTrimMat,
    );
    switchFrame.position.set(-outerR - 0.06, 0.0, 0.145);
    const switchBtn = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 0.155, 0.055)),
      charcoalAbsMat,
    );
    switchBtn.position.set(-outerR - 0.06, 0.0, 0.16);
    lampHeadGroup.add(switchFrame, switchBtn);

    // Subtle warm indicator micro-LED dot beside the rocker switch
    const ledDotMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffc864,
        transparent: true,
        opacity: 0.9,
      }),
    );
    const ledDot = new THREE.Mesh(track(new THREE.CircleGeometry(0.018, 12)), ledDotMat);
    ledDot.position.set(-outerR + 0.04, 0, 0.152);
    lampHeadGroup.add(ledDot);

    // Neck tilt wing-knobs
    const neckPivotPin = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.075, 0.075, 0.44, 16)),
      darkAnodizedMat,
    );
    neckPivotPin.position.set(-outerR - 0.24, 0, 0.02);
    const neckWingKnob = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.095, 0.085, 0.09, 12)),
      charcoalAbsMat,
    );
    neckWingKnob.position.set(-outerR - 0.24, 0.24, 0.02);
    lampHeadGroup.add(neckPivotPin, neckWingKnob);

    // Subtle molded grab-tab lip on the outer rim opposite the neck
    const grabTab = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.1, 0.26, 0.05)),
      warmHousingTrimMat,
    );
    grabTab.position.set(outerR + 0.03, 0, 0.13);
    lampHeadGroup.add(grabTab);

    scene.add(lampHeadGroup);

    // --- 7. Custom GLSL Volumetric Light Cone emanating from underside diffuser ring ---
    const coneUniforms = {
      uColor: {value: new THREE.Color(0xffe4b8)},
      uIntensity: {value: 0.16},
      uTime: {value: 0},
    };
    const coneMat = track(
      new THREE.ShaderMaterial({
        uniforms: coneUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormalV;
          varying vec3 vViewPos;
          void main() {
            vUv = uv;
            vNormalV = normalize(normalMatrix * normal);
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vViewPos = -mv.xyz;
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uIntensity;
          uniform float uTime;
          varying vec2 vUv;
          varying vec3 vNormalV;
          varying vec3 vViewPos;
          void main() {
            // vUv.y = 1 near lamp diffuser, 0 at desk plane
            vec3 n = normalize(vNormalV);
            vec3 v = normalize(vViewPos);
            float ndv = abs(dot(n, v));
            float outerSoft = pow(ndv, 1.65);
            float innerCore = pow(ndv, 3.2) * 0.48;

            float axial = pow(smoothstep(0.0, 0.92, vUv.y), 1.35);
            // Smooth top feather right under the diffuser bezel
            float topFade = smoothstep(1.0, 0.85, vUv.y);
            // Subtle drifting volumetric dust-shaft shimmer
            float streak = 0.9 + 0.1 * sin(vUv.x * 25.1327 + uTime * 0.45) * sin(vUv.y * 5.0 - uTime * 0.22);

            float alpha = (outerSoft * 0.55 + innerCore) * axial * topFade * streak * uIntensity;
            gl_FragColor = vec4(uColor * alpha, alpha);
          }
        `,
      }),
    );
    // Unit-height open truncated cone focused from diffuser ring down to tighter illuminated pool
    const coneGeo = track(new THREE.CylinderGeometry(outerR * 0.72, outerR * 1.72, 1.0, 32, 1, true));
    const coneMesh = new THREE.Mesh(coneGeo, coneMat);
    coneMesh.renderOrder = 2;
    scene.add(coneMesh);

    // Subtle soft warm emitter halo right under the diffuser ring for optical bloom realism
    const haloUniforms = {
      uColor: {value: new THREE.Color(0xffd896)},
      uIntensity: {value: 0.55},
    };
    const haloMat = track(
      new THREE.ShaderMaterial({
        uniforms: haloUniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uIntensity;
          varying vec2 vUv;
          void main() {
            float d = length(vUv - vec2(0.5)) * 2.0;
            float ring = smoothstep(1.0, 0.28, d);
            float core = pow(ring, 2.2) * uIntensity;
            gl_FragColor = vec4(uColor * core, core);
          }
        `,
      }),
    );
    const haloDisc = new THREE.Mesh(track(new THREE.PlaneGeometry(outerR * 2.75, outerR * 2.75)), haloMat);
    haloDisc.position.z = -0.2;
    haloDisc.renderOrder = 1;
    lampHeadGroup.add(haloDisc);

    // --- Interactive Pointer Target & Spring Physics State ---
    const defaultPose = computeLampTargetPose(
      JOURNAL_DEFAULT_NORM.u,
      JOURNAL_DEFAULT_NORM.v,
      true,
    );

    let headSpring = {pos: {...defaultPose.headPos}, vel: {x: 0, y: 0, z: 0}};
    let aimSpring = {pos: {...defaultPose.aimTarget}, vel: {x: 0, y: 0, z: 0}};
    let smoothedHeadGoal = {...defaultPose.headPos};
    let smoothedAimGoal = {...defaultPose.aimTarget};
    let targetHeadPos = {...defaultPose.headPos};
    let targetAimPos = {...defaultPose.aimTarget};
    let isPointerInside = false;
    let powerSmooth = lampOnRef.current ? 1.0 : 0.0;
    let lastCordUpdate = 0;

    const parkedPose = computeLampParkedPose();
    const updateTargetFromDefault = () => {
      const rest = computeLampTargetPose(JOURNAL_DEFAULT_NORM.u, JOURNAL_DEFAULT_NORM.v, true);
      targetHeadPos = rest.headPos;
      targetAimPos = rest.aimTarget;
    };

    const updateTargetFromParked = () => {
      targetHeadPos = parkedPose.headPos;
      targetAimPos = parkedPose.aimTarget;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isBookRestingRef.current) return;
      if (!lampOnRef.current && !lampFlickeringRef.current) return;
      isPointerInside = true;
      const norm = screenToCoverNorm(e.clientX, e.clientY, coverRef.current);
      const pose = computeLampTargetPose(norm.u, norm.v, false);
      targetHeadPos = pose.headPos;
      targetAimPos = pose.aimTarget;
      scheduleFrame();
    };

    const onPointerLeave = () => {
      isPointerInside = false;
      updateTargetFromDefault();
      scheduleFrame();
    };

    let lastSizeKey = '';
    let frameId = 0;
    let renderPending = false;
    let disposed = false;
    let lastTickMs = performance.now();
    const startMs = lastTickMs;

    const applyGeometryAndRender = (nowMs: number, dt: number) => {
      const elapsedSec = (nowMs - startMs) * 0.001;
      const resting = isBookRestingRef.current;
      const isPoweredOff = !lampOnRef.current && !lampFlickeringRef.current;

      // Return smoothly to head-down parked pose when turned off and stop following cursor
      if (isPoweredOff) {
        isPointerInside = false;
        updateTargetFromParked();
      } else if (!resting || !isPointerInside) {
        // Return gracefully to default journal-facing pose whenever pointer leaves or book opens
        updateTargetFromDefault();
      }

      // Sync canvas size cleanly if viewport resized
      const c = coverRef.current;
      const sizeKey = `${Math.round(c.renderedW)}x${Math.round(c.renderedH)}`;
      if (sizeKey !== lastSizeKey) {
        lastSizeKey = sizeKey;
        resizeRenderer();
      }

      // Subtle organic mechanical breathing drift when powered on & resting idle
      const idleScale = prefersReducedMotion || isPoweredOff ? 0 : 1;
      const idleBreathX = Math.sin(elapsedSec * 0.85) * 0.032 * idleScale;
      const idleBreathY = Math.cos(elapsedSec * 0.62) * 0.025 * idleScale;
      const idleBreathZ = Math.sin(elapsedSec * 1.15) * 0.035 * idleScale;

      const desiredHead = {
        x: targetHeadPos.x + idleBreathX,
        y: targetHeadPos.y + idleBreathY,
        z: targetHeadPos.z + idleBreathZ,
      };

      if (prefersReducedMotion) {
        smoothedHeadGoal = {...desiredHead};
        smoothedAimGoal = {...targetAimPos};
        headSpring = {pos: desiredHead, vel: {x: 0, y: 0, z: 0}};
        aimSpring = {pos: {...targetAimPos}, vel: {x: 0, y: 0, z: 0}};
      } else {
        // Gentle exponential target easing eliminates sudden whip impulses on fast mouse flicks
        const targetEase = 1 - Math.exp(-5.0 * dt);
        smoothedHeadGoal.x += (desiredHead.x - smoothedHeadGoal.x) * targetEase;
        smoothedHeadGoal.y += (desiredHead.y - smoothedHeadGoal.y) * targetEase;
        smoothedHeadGoal.z += (desiredHead.z - smoothedHeadGoal.z) * targetEase;

        const aimEase = 1 - Math.exp(-6.0 * dt);
        smoothedAimGoal.x += (targetAimPos.x - smoothedAimGoal.x) * aimEase;
        smoothedAimGoal.y += (targetAimPos.y - smoothedAimGoal.y) * aimEase;
        smoothedAimGoal.z += (targetAimPos.z - smoothedAimGoal.z) * aimEase;

        // Weighted critically damped articulated springs (zero jerky overshoot)
        headSpring = stepLampSpring(headSpring, smoothedHeadGoal, dt, 18, 8.8);
        aimSpring = stepLampSpring(aimSpring, smoothedAimGoal, dt, 24, 10.2);
      }

      // Smooth lamp power level (snappy during ignition flicker, silky warm-up fade on toggle)
      const targetPower = lampOnRef.current ? 1 : 0;
      const powerRate = lampFlickeringRef.current ? 36 : 9.5;
      powerSmooth += (targetPower - powerSmooth) * (1 - Math.exp(-powerRate * dt));
      if (Math.abs(targetPower - powerSmooth) < 0.004) powerSmooth = targetPower;

      // Subtle incandescent shimmer when ON
      const subtleShimmer =
        prefersReducedMotion || powerSmooth < 0.05
          ? 1.0
          : 0.985 + 0.015 * Math.sin(elapsedSec * 9.3) * Math.cos(elapsedSec * 3.7);
      const effectivePower = clamp(powerSmooth * subtleShimmer, 0, 1.04);

      _vHeadPos.set(headSpring.pos.x, headSpring.pos.y, headSpring.pos.z);
      _vAimTarget.set(aimSpring.pos.x, aimSpring.pos.y, 0);

      // Compute head orientation: local -Z points toward aimTarget with a gentler
      // downward pitch (softened curve capped at 21°) so the saucer stays naturally
      // lowered toward the desk instead of tilting aggressively sideways.
      _vDir.subVectors(_vHeadPos, _vAimTarget).normalize();
      const maxTiltRad = (21 * Math.PI) / 180;
      const rawTilt = Math.acos(clamp(_vDir.z, -1, 1));
      const targetTilt = Math.min(maxTiltRad, rawTilt * 0.72);
      const horizLen = Math.hypot(_vDir.x, _vDir.y);
      if (horizLen > 1e-4 && targetTilt !== rawTilt) {
        const scaleH = Math.sin(targetTilt) / horizLen;
        _vDir.set(_vDir.x * scaleH, _vDir.y * scaleH, Math.cos(targetTilt)).normalize();
      }

      // Keep neck (-X) oriented cleanly back toward the shoulder clamp mount
      _vShoulder.set(mountWorld.x + 0.08, mountWorld.y, mountWorld.z + 0.08);
      _vRef.subVectors(_vHeadPos, _vShoulder);
      const dotR = _vRef.dot(_vDir);
      _vRef.addScaledVector(_vDir, -dotR);
      if (_vRef.lengthSq() < 1e-4) {
        _vRef.set(1, 0, 0);
      }
      _vRef.normalize(); // local +X points away from clamp (toward desk center)
      _vOrthoUp.crossVectors(_vDir, _vRef).normalize(); // local +Y

      _mRot.makeBasis(_vRef, _vOrthoUp, _vDir);
      _qHead.setFromRotationMatrix(_mRot);

      lampHeadGroup.position.copy(_vHeadPos);
      lampHeadGroup.quaternion.copy(_qHead);

      // Compute exact neck pivot socket point in world space (where upper arm terminates!)
      _vWrist.set(-outerR - 0.24, 0, 0.02).applyQuaternion(_qHead).add(_vHeadPos);

      // Solve 2-bone analytic 3D inverse kinematics for articulated dual-bar arms
      const ik = solveLampArmIK(
        {x: _vShoulder.x, y: _vShoulder.y, z: _vShoulder.z},
        {x: _vWrist.x, y: _vWrist.y, z: _vWrist.z},
        LAMP_LOWER_ARM_LEN,
        LAMP_UPPER_ARM_LEN,
      );
      _vElbow.set(ik.elbowPos.x, ik.elbowPos.y, ik.elbowPos.z);

      // Shared horizontal arm-plane side normal perpendicular to shoulder->wrist XY axis
      const swDx = _vWrist.x - _vShoulder.x;
      const swDy = _vWrist.y - _vShoulder.y;
      const yokeYaw = Math.atan2(swDy, swDx);
      shoulderYoke.rotation.set(0, 0, yokeYaw);
      const armSideNormal = _vA.set(-Math.sin(yokeYaw), Math.cos(yokeYaw), 0).normalize();

      // Place lower & upper pantograph arms cleanly along exact 1:1 unstretched segments
      placeSegmentBetween(lowerArmGroup, _vShoulder, _vElbow, armSideNormal);
      placeSegmentBetween(upperArmGroup, _vElbow, _vWrist, armSideNormal);

      // Align elbow knuckle cheek plates & axle squarely with arm plane normal
      elbowGroup.position.copy(_vElbow);
      _qTmp.setFromAxisAngle(_vZ, yokeYaw - Math.PI / 2);
      elbowGroup.quaternion.copy(_qTmp);

      // Update flexible braided power cord only when the arm geometry actually moves
      const cordMoved =
        !Number.isFinite(_prevCordElbow.x) ||
        _prevCordElbow.distanceToSquared(_vElbow) > 0.000036 ||
        _prevCordWrist.distanceToSquared(_vWrist) > 0.000036;
      if (cordMoved && (nowMs - lastCordUpdate > 32 || !Number.isFinite(_prevCordElbow.x) || isSoftwareGl)) {
        lastCordUpdate = nowMs;
        _prevCordElbow.copy(_vElbow);
        _prevCordWrist.copy(_vWrist);
        const backX = -armSideNormal.x;
        const backY = -armSideNormal.y;
        _c0.set(
          _vShoulder.x + backX * 0.18 - 0.08,
          _vShoulder.y + backY * 0.18,
          0.16,
        );
        _c1.set(
          (_vShoulder.x + _vElbow.x) * 0.5 + backX * 0.14,
          (_vShoulder.y + _vElbow.y) * 0.5 + backY * 0.14,
          (_vShoulder.z + _vElbow.z) * 0.5 - 0.16,
        );
        _c2.set(
          _vElbow.x + backX * 0.18,
          _vElbow.y + backY * 0.18,
          _vElbow.z + 0.04,
        );
        _c3.set(
          (_vElbow.x + _vWrist.x) * 0.5 + backX * 0.12,
          (_vElbow.y + _vWrist.y) * 0.5 + backY * 0.12,
          (_vElbow.z + _vWrist.z) * 0.5 - 0.14,
        );
        _c4.set(
          _vWrist.x + backX * 0.05,
          _vWrist.y + backY * 0.05,
          _vWrist.z - 0.04,
        );
        const newCordGeo = new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(cordPts),
          14,
          0.022,
          5,
          false,
        );
        cordGeo.dispose();
        cordGeo = newCordGeo;
        cordMesh.geometry = cordGeo;
      }

      // --- Update Lamp Lighting, Emissives & Volumetric Beam ---
      const proj = computeLampProjection(
        {x: _vHeadPos.x, y: _vHeadPos.y, z: _vHeadPos.z},
        {x: _vAimTarget.x, y: _vAimTarget.y, z: 0},
        effectivePower,
      );
      _vHit.set(proj.hitWorld.x, proj.hitWorld.y, 0);

      // Update emissive LED diffuser ring & underside reflector
      diffuserMat.emissiveIntensity = 0.03 + effectivePower * 2.65;
      innerRimReflectMat.emissiveIntensity = 0.02 + effectivePower * 0.78;
      ledDotMat.opacity = 0.12 + effectivePower * 0.88;
      haloUniforms.uIntensity.value = effectivePower * 0.62;

      // Subtle bounce light positioned beneath the lens & above desk hit pool
      _vA.set(0, 0, -0.32).applyQuaternion(_qHead).add(_vHeadPos);
      headLight.position.copy(_vA);
      headLight.intensity = effectivePower * 5.8;

      deskBounceLight.position.set(
        THREE.MathUtils.lerp(_vHeadPos.x, _vHit.x, 0.52),
        THREE.MathUtils.lerp(_vHeadPos.y, _vHit.y, 0.52),
        0.9,
      );
      deskBounceLight.intensity = effectivePower * 3.1;

      // Orient & scale the truncated volumetric light cone cleanly from diffuser to desk hit
      _vB.set(0, 0, -0.17).applyQuaternion(_qHead).add(_vHeadPos); // diffuser exit center
      _vMid.addVectors(_vB, _vHit).multiplyScalar(0.5);
      _vDir.subVectors(_vB, _vHit); // points from hit up toward lens
      const coneLen = Math.max(0.5, _vDir.length());
      _vDir.divideScalar(coneLen);

      coneMesh.position.copy(_vMid);
      _qCone.setFromUnitVectors(_vUp, _vDir);
      coneMesh.quaternion.copy(_qCone);
      const spreadScale = clamp((proj.ellipseRyWorld / (outerR * 1.72)) * 0.92, 0.82, 1.68);
      coneMesh.scale.set(spreadScale, coneLen, spreadScale);
      coneUniforms.uTime.value = elapsedSec;
      const dimmedFactor = isDimmedRef.current ? 0.35 : 1.0;
      coneUniforms.uIntensity.value = effectivePower * 0.22 * proj.intensity * dimmedFactor;
      coneMesh.visible = effectivePower > 0.015;

      // Subtle ambient lamp head shadow drifting gently on the dark desk beneath the lamp
      headCastShadow.position.set(
        _vHeadPos.x + 0.38,
        _vHeadPos.y - 0.32,
        0.012,
      );
      headCastShadowMat.opacity = clamp(0.38 + effectivePower * 0.16, 0.28, 0.54);

      // Keep overhead key light matched to moody dark walnut DSLR exposure
      overheadKey.intensity = 0.38 + effectivePower * 0.58;
      hemiLight.intensity = 0.26 + effectivePower * 0.14;

      // Project 3D lamp head center to screen coordinates for the interactive click hotspot
      _vProj.copy(_vHeadPos).project(camera);
      const headScreenX = c.offsetX + (_vProj.x * 0.5 + 0.5) * c.renderedW;
      const headScreenY = c.offsetY + (0.5 - _vProj.y * 0.5) * c.renderedH;
      const headScreenR = (outerR / DESK_WORLD_W) * c.renderedW * 1.18;

      const headNorm = worldToNorm(_vHeadPos.x, _vHeadPos.y);
      const hitScreen = coverNormToScreen(proj.hitNormU, proj.hitNormV, c);

      // Aim direction unit vector in screen space (+x right, +y down)
      const adx = hitScreen.x - headScreenX;
      const ady = hitScreen.y - headScreenY;
      const alen = Math.max(1, Math.hypot(adx, ady));

      const pxPerWorldX = c.renderedW / DESK_WORLD_W;
      const pxPerWorldY = c.renderedH / DESK_WORLD_H;

      const bookLighting = computeJournalLampLighting(
        {x: _vHeadPos.x, y: _vHeadPos.y, z: _vHeadPos.z},
        {x: _vAimTarget.x, y: _vAimTarget.y, z: 0},
        JOURNAL_DEFAULT_NORM.u,
        JOURNAL_DEFAULT_NORM.v,
        effectivePower,
      );

      // Publish live telemetry directly to shared mutable ref (zero React re-renders)
      const state = liveStateRef.current;
      state.active = true;
      state.power = effectivePower;
      state.headScreenX = headScreenX;
      state.headScreenY = headScreenY;
      state.headScreenR = headScreenR;
      state.headNormU = headNorm.u;
      state.headNormV = headNorm.v;
      state.hitScreenX = hitScreen.x;
      state.hitScreenY = hitScreen.y;
      state.hitNormU = proj.hitNormU;
      state.hitNormV = proj.hitNormV;
      state.ellipseRxPx = proj.ellipseRxWorld * pxPerWorldX;
      state.ellipseRyPx = proj.ellipseRyWorld * pxPerWorldY;
      state.ellipseAngleRad = proj.ellipseAngleRad;
      state.beamIntensity = proj.intensity * effectivePower;
      state.aimDirX = adx / alen;
      state.aimDirY = ady / alen;
      state.bookShadowDx = bookLighting.shadowDx;
      state.bookShadowDy = bookLighting.shadowDy;
      state.bookShadowScaleX = bookLighting.shadowScaleX;
      state.bookShadowScaleY = bookLighting.shadowScaleY;
      state.bookShadowOpacity = bookLighting.shadowOpacity;
      state.bookRimAngleDeg = bookLighting.rimAngleDeg;
      state.bookRimStrength = bookLighting.rimStrength;
      state.bookSpotX = bookLighting.spotX;
      state.bookSpotY = bookLighting.spotY;
      state.bookSpotIntensity = bookLighting.spotIntensity;

      onLampTickRef.current?.(state);

      renderer.render(scene, camera);

      // Expose subtle state attributes on canvas for test verification
      renderer.domElement.dataset.headU = headNorm.u.toFixed(3);
      renderer.domElement.dataset.headV = headNorm.v.toFixed(3);
      renderer.domElement.dataset.hitU = proj.hitNormU.toFixed(3);
      renderer.domElement.dataset.hitV = proj.hitNormV.toFixed(3);
      renderer.domElement.dataset.power = effectivePower.toFixed(2);
      renderer.domElement.dataset.parked = isPoweredOff ? 'true' : 'false';
    };

    const scheduleAfterSoftwareDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl?.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl?.flush?.();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const isSettled = () => {
      const dx = Math.hypot(
        targetHeadPos.x - headSpring.pos.x,
        targetHeadPos.y - headSpring.pos.y,
        targetHeadPos.z - headSpring.pos.z,
      );
      const ax = Math.hypot(targetAimPos.x - aimSpring.pos.x, targetAimPos.y - aimSpring.pos.y);
      const gx = Math.hypot(
        targetHeadPos.x - smoothedHeadGoal.x,
        targetHeadPos.y - smoothedHeadGoal.y,
        targetHeadPos.z - smoothedHeadGoal.z,
      );
      const pv = Math.abs((lampOnRef.current ? 1 : 0) - powerSmooth);
      return (
        dx < 0.008 &&
        gx < 0.008 &&
        ax < 0.01 &&
        pv < 0.005 &&
        Math.hypot(headSpring.vel.x, headSpring.vel.y, headSpring.vel.z) < 0.01
      );
    };

    const tick = () => {
      if (disposed || document.hidden) {
        renderPending = false;
        return;
      }
      const nowMs = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTickMs) / 1000));
      lastTickMs = nowMs;

      applyGeometryAndRender(nowMs, dt);

      const settled = isSettled();
      const activelyAnimating = !settled || lampFlickeringRef.current;
      const shouldIdleShimmer =
        !prefersReducedMotion && !isSoftwareGl && lampOnRef.current && !isDimmedRef.current;

      if (activelyAnimating) {
        if (isSoftwareGl) {
          scheduleAfterSoftwareDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      } else if (shouldIdleShimmer) {
        // Gentle idle breathing/shimmer at ~8fps instead of burning 60 full 3D frames/sec
        frameId = window.setTimeout(() => {
          if (!disposed && !document.hidden) {
            frameId = requestAnimationFrame(tick);
          } else {
            renderPending = false;
          }
        }, 120);
      } else {
        // Fully idle (lamp off, dimmed behind open book, or reduced motion): 0% CPU/GPU
        renderPending = false;
      }
    };

    const scheduleFrame = () => {
      if (disposed || document.hidden) return;
      if (renderPending) {
        // Cancel any long idle timeout so pointer movement responds immediately at 60fps
        clearTimeout(frameId);
        cancelAnimationFrame(frameId);
      }
      renderPending = true;
      lastTickMs = performance.now();
      frameId = requestAnimationFrame(tick);
    };
    wakeRef.current = scheduleFrame;

    // Initial synchronous first pose so cover load shows the lamp immediately facing the journal
    applyGeometryAndRender(performance.now(), 1 / 60);
    if (!prefersReducedMotion) {
      renderPending = true;
      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const onVisibility = () => {
      if (!document.hidden && (!prefersReducedMotion || !isSettled())) {
        scheduleFrame();
      }
    };

    window.addEventListener('pointermove', onPointerMove, {passive: true});
    document.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      wakeRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      cordGeo.dispose();
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [isDesktop, liveStateRef]);

  // Unused callback prop kept for semantic symmetry (click target lives outside canvas in Book3DStage)
  void onToggleLamp;
  void _qMount;
  void LAMP_MOUNT_NORM;

  if (!isDesktop) return null;

  return (
    <div
      ref={containerRef}
      data-testid="desk-lamp-3d-canvas"
      aria-hidden="true"
      style={{
        left: `${Math.round(cover.offsetX)}px`,
        top: `${Math.round(cover.offsetY)}px`,
        width: `${Math.round(cover.renderedW)}px`,
        height: `${Math.round(cover.renderedH)}px`,
        opacity: isDimmedBehindBook ? 0.55 : 1,
        transition: 'opacity 320ms ease-out',
      }}
      className={`pointer-events-none fixed ${isDimmedBehindBook ? 'z-[2]' : 'z-[13]'}`}
    />
  );
});
