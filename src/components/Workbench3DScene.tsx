import {memo, useEffect, useRef} from 'react';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {CAMERA_FOV_DEG, computeWorkbenchLayout, type PropTransform} from '../three/workbenchLayout';
import {
  buildAxialResistor,
  buildBenchWire,
  buildCeramicDiscCap,
  buildCuttingMat,
  buildDmm,
  buildDmmProbePen,
  buildFlushCutters,
  buildFunctionGenerator,
  buildIcChip,
  buildMainPcb,
  buildOrganizerBox,
  buildOscilloscope,
  buildPartsTray,
  buildPen,
  buildPottedPlant,
  buildPrecisionTool,
  buildRainbowBundle,
  buildSmallBluePcb,
  buildSolderingStand,
  buildSteelRuler,
  type BuiltModelBundle,
} from '../three/workbenchModels';
import {createWorkbenchTextures} from '../three/workbenchTextures';

export interface Workbench3DSceneProps {
  viewportW: number;
  viewportH: number;
  bookWidthPx: number;
  bookHeightPx: number;
  isDesktop: boolean;
}

function detectSoftwareWebGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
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

function placeProp(obj: THREE.Object3D, t: PropTransform, visible: boolean, y = 0): void {
  obj.visible = visible;
  obj.position.set(t.x, y, t.z);
  obj.rotation.set(0, t.rotY, 0);
  if (t.scale !== undefined) obj.scale.setScalar(t.scale);
}

export const Workbench3DScene = memo(function Workbench3DScene({
  viewportW,
  viewportH,
  bookWidthPx,
  bookHeightPx,
  isDesktop,
}: Workbench3DSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({viewportW, viewportH, bookWidthPx, bookHeightPx, isDesktop});
  propsRef.current = {viewportW, viewportH, bookWidthPx, bookHeightPx, isDesktop};

  const applyLayoutRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x4a2a12, 1);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x4a2a12);

    // Studio environment reflections for stainless steel ruler, BNC collars, glass, and pen clip
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(CAMERA_FOV_DEG, 16 / 9, 10, 400);
    camera.up.set(0, 0, -1); // -Z = top of screen, +X = right of screen, +Y = toward camera
    camera.position.set(0, 145, 0);
    camera.lookAt(0, 0, 0);

    // High-contrast warm key + cool subtle fill/rim studio lighting for deep photorealistic shadows
    const hemiLight = new THREE.HemisphereLight(0x9ac0e8, 0x1a0e06, 0.46);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffebd0, 2.65);
    keyLight.position.set(-34, 78, -30);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 25;
    keyLight.shadow.camera.far = 220;
    keyLight.shadow.camera.left = -68;
    keyLight.shadow.camera.right = 68;
    keyLight.shadow.camera.top = 48;
    keyLight.shadow.camera.bottom = -48;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 2.6;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7cb0e8, 0.82);
    rimLight.position.set(48, 38, 30);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textures = createWorkbenchTextures(maxAniso);

    // Deep walnut-stained oiled oak tabletop spanning the entire bench background
    textures.oakWood.repeat.set(2.4, 1.8);
    textures.oakBump.repeat.set(2.4, 1.8);
    textures.oakRoughness.repeat.set(2.4, 1.8);
    const deskGeo = new THREE.PlaneGeometry(240, 160);
    deskGeo.rotateX(-Math.PI / 2);
    const deskMat = new THREE.MeshStandardMaterial({
      map: textures.oakWood,
      bumpMap: textures.oakBump,
      bumpScale: 0.16,
      roughnessMap: textures.oakRoughness,
      roughness: 1.0,
      metalness: 0.0,
    });
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.position.y = 0;
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    // Hero reference bench props (built once and positioned dynamically on resize)
    const scope = buildOscilloscope(textures, isSoftwareGl);
    const funcGen = buildFunctionGenerator(textures, isSoftwareGl);
    const dmm = buildDmm(textures, isSoftwareGl);
    const plant = buildPottedPlant(textures);
    const solderingStand = buildSolderingStand(textures);
    const organizerBox = buildOrganizerBox(textures);
    const rainbowBundle = buildRainbowBundle(textures);
    const mainPcb = buildMainPcb(textures);
    const smallPcbA = buildSmallBluePcb(textures);
    const smallPcbB = buildSmallBluePcb(textures);
    const pen = buildPen(textures);
    const capTray = buildPartsTray('caps', textures);
    const resistorTray = buildPartsTray('resistors', textures);
    const steelRuler = buildSteelRuler(textures);
    const cutters = buildFlushCutters(textures);
    const screwdriver = buildPrecisionTool(textures, 1.0);
    const probeStylus = buildPrecisionTool(textures, 0.86);
    const dmmProbeRed = buildDmmProbePen('#a61f1b', textures);
    const dmmProbeBlack = buildDmmProbePen('#15181d', textures);

    const staticBundles: BuiltModelBundle[] = [
      scope,
      funcGen,
      dmm,
      plant,
      solderingStand,
      organizerBox,
      rainbowBundle,
      mainPcb,
      smallPcbA,
      smallPcbB,
      pen,
      capTray,
      resistorTray,
      steelRuler,
      cutters,
      screwdriver,
      probeStylus,
      dmmProbeRed,
      dmmProbeBlack,
    ];
    for (const b of staticBundles) scene.add(b.group);

    let cuttingMatBundle: BuiltModelBundle | null = null;
    const scatterGroup = new THREE.Group();
    scene.add(scatterGroup);
    let scatterBundles: BuiltModelBundle[] = [];

    const clearScatter = () => {
      for (const b of scatterBundles) {
        scatterGroup.remove(b.group);
        b.dispose();
      }
      scatterBundles = [];
    };

    // On-demand render scheduler with software WebGL fence pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== 'function') {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    let lastLayoutKey = '';

    const applyLayout = () => {
      if (disposed) return;
      const p = propsRef.current;
      const w = Math.max(1, Math.round(p.viewportW));
      const h = Math.max(1, Math.round(p.viewportH));
      const layout = computeWorkbenchLayout({
        viewportW: w,
        viewportH: h,
        bookWidthPx: p.bookWidthPx,
        bookHeightPx: p.bookHeightPx,
        isDesktop: p.isDesktop,
      });

      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.set(0, layout.cameraY, 0);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();

      const vis = layout.showDesktopWorkbench;
      const matY = 0.28; // resting top surface of green cutting mat

      // Place top instrument row on oak wood tabletop (y = 0)
      placeProp(scope.group, layout.oscilloscope, vis, 0);
      placeProp(funcGen.group, layout.functionGenerator, vis, 0);
      placeProp(dmm.group, layout.dmm, vis, 0);
      placeProp(plant.group, layout.plant, vis, 0);
      placeProp(solderingStand.group, layout.solderingStand, vis, 0);

      // Side & mat props
      placeProp(organizerBox.group, layout.organizerBox, vis, 0);
      placeProp(rainbowBundle.group, layout.rainbowBundle, vis, matY);
      placeProp(mainPcb.group, layout.mainPcb, vis, matY);
      placeProp(smallPcbA.group, layout.smallPcbA, vis, matY);
      placeProp(smallPcbB.group, layout.smallPcbB, vis, matY);
      placeProp(pen.group, layout.pen, vis, matY);
      placeProp(capTray.group, layout.capTray, vis, matY);
      placeProp(resistorTray.group, layout.resistorTray, vis, matY);
      placeProp(steelRuler.group, layout.steelRuler, vis, matY);
      placeProp(cutters.group, layout.cutters, vis, matY);
      placeProp(screwdriver.group, layout.screwdriver, vis, 0);
      placeProp(probeStylus.group, layout.probeStylus, vis, matY);
      placeProp(dmmProbeRed.group, layout.dmmProbeRed, vis, 0);
      placeProp(dmmProbeBlack.group, layout.dmmProbeBlack, vis, 0);

      const layoutKey = `${Math.round(w / 16)}x${Math.round(h / 16)}:${vis ? 1 : 0}`;
      if (layoutKey !== lastLayoutKey) {
        lastLayoutKey = layoutKey;

        if (cuttingMatBundle) {
          scene.remove(cuttingMatBundle.group);
          cuttingMatBundle.dispose();
          cuttingMatBundle = null;
        }
        cuttingMatBundle = buildCuttingMat(layout.cuttingMat.w, layout.cuttingMat.d, textures);
        cuttingMatBundle.group.position.set(layout.cuttingMat.x, 0, layout.cuttingMat.z);
        scene.add(cuttingMatBundle.group);

        clearScatter();

        for (const ic of layout.icChips) {
          const b = buildIcChip(ic.w, ic.d, ic.h, textures);
          b.group.position.set(ic.x, matY, ic.z);
          b.group.rotation.y = ic.rotY;
          scatterGroup.add(b.group);
          scatterBundles.push(b);
        }

        for (const r of layout.resistors) {
          const b = buildAxialResistor(r.variant, textures);
          b.group.position.set(r.x, matY, r.z);
          b.group.rotation.y = r.rotY;
          scatterGroup.add(b.group);
          scatterBundles.push(b);
        }

        for (const cc of layout.ceramicCaps) {
          const b = buildCeramicDiscCap(textures);
          b.group.position.set(cc.x, matY, cc.z);
          b.group.rotation.y = cc.rotY;
          scatterGroup.add(b.group);
          scatterBundles.push(b);
        }

        for (const wire of layout.wires) {
          const b = buildBenchWire(wire.points, wire.color, wire.radius);
          scatterGroup.add(b.group);
          scatterBundles.push(b);
        }
      }

      requestRender();
    };

    applyLayoutRef.current = applyLayout;
    applyLayout();

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onContextLost = (e: Event) => e.preventDefault();
    const onContextRestored = () => requestRender();
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    return () => {
      disposed = true;
      applyLayoutRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      canvas.removeEventListener('webglcontextlost', onContextLost, false);
      canvas.removeEventListener('webglcontextrestored', onContextRestored, false);
      clearScatter();
      if (cuttingMatBundle) {
        scene.remove(cuttingMatBundle.group);
        cuttingMatBundle.dispose();
      }
      for (const b of staticBundles) b.dispose();
      deskGeo.dispose();
      deskMat.dispose();
      textures.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  useEffect(() => {
    applyLayoutRef.current?.();
  }, [viewportW, viewportH, bookWidthPx, bookHeightPx, isDesktop]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1]"
    />
  );
});
