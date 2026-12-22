export interface WorkbenchViewportInput {
  viewportW: number;
  viewportH: number;
  bookWidthPx: number;
  bookHeightPx: number;
  isDesktop: boolean;
}

export interface PropTransform {
  x: number;
  z: number;
  rotY: number;
  scale?: number;
}

export interface WirePathSpec {
  points: Array<[number, number, number]>;
  color: string;
  radius: number;
  dupont?: boolean;
}

export interface WorkbenchLayout {
  worldW: number;
  worldH: number;
  cameraY: number;
  cameraFovDeg: number;
  showDesktopWorkbench: boolean;
  cuttingMat: {w: number; d: number; x: number; z: number};
  oscilloscope: PropTransform;
  functionGenerator: PropTransform;
  dmm: PropTransform;
  plant: PropTransform;
  solderingStand: PropTransform;
  organizerBox: PropTransform;
  mainPcb: PropTransform;
  smallPcbA: PropTransform;
  smallPcbB: PropTransform;
  pen: PropTransform;
  capTray: PropTransform;
  resistorTray: PropTransform;
  steelRuler: PropTransform;
  cutters: PropTransform;
  screwdriver: PropTransform;
  probeStylus: PropTransform;
  dmmProbeRed: PropTransform;
  dmmProbeBlack: PropTransform;
  rainbowBundle: PropTransform;
  icChips: Array<{x: number; z: number; rotY: number; w: number; d: number; h: number}>;
  resistors: Array<{x: number; z: number; rotY: number; variant: string}>;
  ceramicCaps: Array<{x: number; z: number; rotY: number}>;
  wires: WirePathSpec[];
}

export const CAMERA_FOV_DEG = 24;
export const SCOPE_TILT_X = -0.88;
export const FUNCGEN_TILT_X = -0.92;

/**
 * Computes a complete reference-faithful flat-lay electronics workbench layout
 * where the closed leather journal rests right in the empty center of the teal-green
 * cutting mat surrounded by every instrument & prop from the reference photo:
 *  - Top row on oak wood: Rigol scope, Keysight generator, red UNI-T DMM, plant, soldering stand
 *  - Left edge: organizer box, coiled rainbow DuPont bundle, green STM32 PCB, blue breakouts, DIP ICs
 *  - Right edge: black pen, clear capacitor & resistor trays, DMM probes, blue flush cutters, screwdriver
 *  - Bottom center: 30 cm brushed stainless steel ruler
 */
export function computeWorkbenchLayout(input: WorkbenchViewportInput): WorkbenchLayout {
  const {viewportW, viewportH, isDesktop} = input;

  // Map the bench frame consistently so the 16:10 / 16:9 composition mirrors the reference photo
  // with fixed world height ~62 cm (1 Three.js unit = 1 cm across the wide bench).
  const worldH = 62;
  const aspect = Math.max(0.55, viewportW / Math.max(1, viewportH));
  const worldW = worldH * aspect;

  const halfFovRad = ((CAMERA_FOV_DEG / 2) * Math.PI) / 180;
  const cameraY = worldH / 2 / Math.tan(halfFovRad);

  const hw = worldW / 2;
  const hh = worldH / 2;

  // Horizontal scale factor gently compresses/expands edge props on narrow vs ultrawide viewports
  const sx = Math.min(1.22, Math.max(0.76, worldW / 98));

  // Teal-green cutting mat sits centered slightly lower on the oak desk (exact reference framing!)
  const matW = Math.min(worldW * 0.87, 86 * sx);
  const matD = 40.5;
  const matZ = 7.4;

  // Top instrument row sits above the cutting mat on the oak desk
  const topRowZ = -21.2;

  return {
    worldW,
    worldH,
    cameraY,
    cameraFovDeg: CAMERA_FOV_DEG,
    showDesktopWorkbench: isDesktop,
    cuttingMat: {w: matW, d: matD, x: 0, z: matZ},

    // Top row: Rigol oscilloscope, Keysight generator, red UNI-T DMM, potted plant, soldering stand
    oscilloscope: {x: -26.5 * sx, z: topRowZ + 0.6, rotY: 0.14, scale: 0.94},
    functionGenerator: {x: 8.6 * sx, z: topRowZ + 0.2, rotY: -0.02, scale: 0.92},
    dmm: {x: 29.8 * sx, z: topRowZ + 1.4, rotY: -0.08, scale: 0.88},
    plant: {x: Math.min(hw - 3.5, 43.5 * sx), z: -hh + 4.8, rotY: 0.35, scale: 1.0},
    solderingStand: {x: Math.min(hw - 2.6, 44.8 * sx), z: -10.8, rotY: -0.10, scale: 0.95},

    // Left flank props
    organizerBox: {x: -hw + 2.8, z: -0.8, rotY: 0.32, scale: 1.05},
    rainbowBundle: {x: -Math.min(hw - 6.8, 37.5 * sx), z: 18.2, rotY: 0.25, scale: 1.02},
    mainPcb: {x: -23.8 * sx, z: -1.4, rotY: 0.42, scale: 1.18},
    smallPcbA: {x: -18.5 * sx, z: 14.2, rotY: 0.35, scale: 0.96},
    smallPcbB: {x: -11.5 * sx, z: 23.6, rotY: -0.12, scale: 0.84},

    // Right flank props
    pen: {x: 22.8 * sx, z: 0.8, rotY: 0.03, scale: 1.0},
    capTray: {x: 29.8 * sx, z: -3.2, rotY: 0.01, scale: 1.02},
    resistorTray: {x: 29.8 * sx, z: 5.2, rotY: -0.02, scale: 1.02},
    dmmProbeBlack: {x: 37.8 * sx, z: 1.4, rotY: -0.18, scale: 1.0},
    dmmProbeRed: {x: 41.2 * sx, z: 2.2, rotY: -0.22, scale: 1.0},
    screwdriver: {x: 44.4 * sx, z: 4.5, rotY: -0.05, scale: 0.98},
    cutters: {x: 38.2 * sx, z: 18.8, rotY: 0.46, scale: 1.06},
    probeStylus: {x: 28.6 * sx, z: 20.8, rotY: -0.62, scale: 0.96},

    // Bottom-center brushed stainless steel 30cm ruler
    steelRuler: {x: 8.6 * sx, z: 23.8, rotY: 0, scale: 1.05},

    // Scattered black DIP/SOIC IC chips on bottom-left cutting mat
    icChips: isDesktop
      ? [
          {x: -20.5 * sx, z: 8.4, rotY: 0.04, w: 3.4, d: 1.8, h: 0.55},
          {x: -24.8 * sx, z: 10.6, rotY: -0.02, w: 2.6, d: 1.3, h: 0.48},
          {x: -23.4 * sx, z: 15.6, rotY: 0.08, w: 2.8, d: 1.1, h: 0.46},
          {x: -16.8 * sx, z: 19.6, rotY: 0.02, w: 2.4, d: 1.3, h: 0.45},
          {x: -21.2 * sx, z: 21.8, rotY: -0.06, w: 3.1, d: 1.5, h: 0.52},
          {x: -18.8 * sx, z: 23.8, rotY: 0.01, w: 2.0, d: 1.0, h: 0.42},
          {x: -5.2 * sx, z: 18.8, rotY: -0.18, w: 3.2, d: 1.1, h: 0.48},
          {x: -25.6 * sx, z: 20.4, rotY: 0.14, w: 1.8, d: 1.0, h: 0.4},
          {x: -14.2 * sx, z: 16.4, rotY: 0.25, w: 1.6, d: 1.1, h: 0.42},
        ]
      : [],

    // Loose axial resistors near bottom-left steel ruler
    resistors: isDesktop
      ? [
          {x: -9.8 * sx, z: 19.8, rotY: 0.12, variant: '10k'},
          {x: -6.4 * sx, z: 22.8, rotY: -0.25, variant: '220'},
          {x: -3.2 * sx, z: 20.6, rotY: 0.08, variant: '4k7'},
          {x: -8.2 * sx, z: 24.4, rotY: 1.48, variant: '1k'},
          {x: -6.8 * sx, z: 24.6, rotY: 1.52, variant: '330'},
          {x: -15.4 * sx, z: 10.2, rotY: -0.5, variant: '10k'},
        ]
      : [],

    // Orange ceramic disc capacitors (exact reference cluster!)
    ceramicCaps: isDesktop
      ? [
          {x: -12.6 * sx, z: 18.2, rotY: 0.35},
          {x: -11.4 * sx, z: 19.4, rotY: -0.6},
          {x: -10.0 * sx, z: 18.0, rotY: 0.9},
          {x: -13.2 * sx, z: 20.6, rotY: -0.2},
          {x: -11.0 * sx, z: 21.2, rotY: 1.15},
        ]
      : [],

    // Curved BNC coax & DMM cables from the top instruments (matching reference flow!)
    wires: isDesktop
      ? [
          // Rigol CH1 black BNC loop curving into Keysight left side
          {
            color: '#191d22',
            radius: 0.38,
            points: [
              [-15.2 * sx, 3.2, topRowZ + 7.2],
              [-11.8 * sx, 0.45, -10.6],
              [-5.5 * sx, 0.42, -10.0],
              [0.5 * sx, 0.45, -14.2],
            ],
          },
          // Rigol CH2 black BNC cable sweeping softly left-up
          {
            color: '#1e2329',
            radius: 0.36,
            points: [
              [-11.6 * sx, 3.2, topRowZ + 7.2],
              [-8.5 * sx, 0.45, -11.2],
              [-3.2 * sx, 0.42, -11.8],
            ],
          },
          // Keysight red output cable curving across upper-right to far right oak desk
          {
            color: '#c92f29',
            radius: 0.34,
            points: [
              [14.2 * sx, 2.8, topRowZ + 6.8],
              [22.5 * sx, 0.46, -10.2],
              [34.5 * sx, 0.44, -4.2],
              [44.2 * sx, 0.46, 3.5],
              [46.8 * sx, 0.48, 12.2],
            ],
          },
          // Keysight black output cable running parallel beside red cable
          {
            color: '#1c2026',
            radius: 0.34,
            points: [
              [16.8 * sx, 2.8, topRowZ + 6.8],
              [24.2 * sx, 0.44, -10.8],
              [36.0 * sx, 0.42, -4.8],
              [45.8 * sx, 0.46, 2.8],
              [47.8 * sx, 0.48, 11.4],
            ],
          },
          // Background power cord arcs near top edge behind instruments
          {
            color: '#191d22',
            radius: 0.42,
            points: [
              [20.2 * sx, 0.46, -hh + 1.2],
              [26.5 * sx, 0.46, -hh + 2.8],
              [34.0 * sx, 0.46, -hh + 0.4],
            ],
          },
          {
            color: '#20242a',
            radius: 0.38,
            points: [
              [30.5 * sx, 0.46, -hh + 3.2],
              [36.2 * sx, 0.46, -12.8],
              [43.8 * sx, 0.46, -10.0],
            ],
          },
        ]
      : [],
  };
}
