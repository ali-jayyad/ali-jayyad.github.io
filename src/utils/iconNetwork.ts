export type FieldIconKind =
  | 'drone'
  | 'battery'
  | 'flight_controller'
  | 'gimbal'
  | 'bldc_esc'
  | 'mcu'
  | 'lidar'
  | 'gps'
  | 'camera'
  | 'ecg_sensor'
  | 'ble_beacon'
  | 'wifi_cloud'
  | 'lora_radio'
  | 'obd_car'
  | 'vehicle'
  | 'can_bus'
  | 'load_cell'
  | 'usb_pd'
  | 'solar';

export interface FieldIconMeta {
  kind: FieldIconKind;
  label: string;
  shortLabel: string;
  category: 'power' | 'uav' | 'compute' | 'sensor' | 'comms';
}

export const FIELD_ICON_CATALOG: Record<FieldIconKind, FieldIconMeta> = {
  drone: { kind: 'drone', label: 'IQ-Nano Quadcopter', shortLabel: 'Quadcopter', category: 'uav' },
  battery: { kind: 'battery', label: 'HV LiPo Battery', shortLabel: 'HV Battery', category: 'power' },
  flight_controller: {
    kind: 'flight_controller',
    label: 'PX4 Flight Controller',
    shortLabel: 'PX4 Ctrl',
    category: 'compute',
  },
  gimbal: { kind: 'gimbal', label: '3-Axis Gimbal', shortLabel: 'Gimbal', category: 'uav' },
  bldc_esc: { kind: 'bldc_esc', label: 'DRV8313 BLDC ESC', shortLabel: 'BLDC ESC', category: 'uav' },
  mcu: { kind: 'mcu', label: 'STM32H7 MCU', shortLabel: 'STM32 MCU', category: 'compute' },
  lidar: { kind: 'lidar', label: '360° LiDAR Scanner', shortLabel: 'LiDAR', category: 'sensor' },
  gps: { kind: 'gps', label: 'GNSS / RTK Module', shortLabel: 'GNSS GPS', category: 'sensor' },
  camera: { kind: 'camera', label: 'EO/IR Camera Payload', shortLabel: 'Camera', category: 'sensor' },
  ecg_sensor: { kind: 'ecg_sensor', label: 'Biometric ECG Sensor', shortLabel: 'ECG Sensor', category: 'sensor' },
  ble_beacon: { kind: 'ble_beacon', label: 'BLE 5.3 Radio', shortLabel: 'BLE 5.3', category: 'comms' },
  wifi_cloud: { kind: 'wifi_cloud', label: 'AWS IoT Cloud', shortLabel: 'AWS Cloud', category: 'comms' },
  lora_radio: { kind: 'lora_radio', label: 'LoRaWAN Transceiver', shortLabel: 'LoRaWAN', category: 'comms' },
  obd_car: { kind: 'obd_car', label: 'OBD-II Fleet Port', shortLabel: 'OBD-II', category: 'sensor' },
  vehicle: { kind: 'vehicle', label: 'Vehicle (12V OBD)', shortLabel: 'Vehicle', category: 'power' },
  can_bus: { kind: 'can_bus', label: 'CAN / FDCAN Bus', shortLabel: 'CAN Bus', category: 'comms' },
  load_cell: { kind: 'load_cell', label: 'Thrust Load Cell', shortLabel: 'Load Cell', category: 'sensor' },
  usb_pd: { kind: 'usb_pd', label: 'USB-C 45W PD', shortLabel: 'USB-C PD', category: 'power' },
  solar: { kind: 'solar', label: 'Solar MPPT Panel', shortLabel: 'Solar MPPT', category: 'power' },
};

export const ALL_FIELD_ICON_KINDS: FieldIconKind[] = Object.keys(
  FIELD_ICON_CATALOG
) as FieldIconKind[];

export const MAX_SELECTED_ICONS = 4;

/**
 * Curated 4-node workable embedded/UAV/IoT system architectures.
 * A component may only be added to the active selection if the resulting set
 * is a subset of at least one complete workable system below (ensuring every
 * selection path stays coherent and meaningful).
 */
export const WORKABLE_ARCHITECTURES: FieldIconKind[][] = [
  // Autonomous UAV & Aerial Payload Systems
  ['drone', 'battery', 'flight_controller', 'gps'],
  ['drone', 'battery', 'flight_controller', 'lidar'],
  ['drone', 'battery', 'flight_controller', 'camera'],
  ['drone', 'battery', 'flight_controller', 'gimbal'],
  ['drone', 'battery', 'flight_controller', 'bldc_esc'],
  ['drone', 'battery', 'flight_controller', 'can_bus'],
  ['drone', 'battery', 'flight_controller', 'lora_radio'],
  ['drone', 'battery', 'gimbal', 'camera'],
  ['drone', 'battery', 'gimbal', 'mcu'],
  ['drone', 'battery', 'gimbal', 'lidar'],
  ['drone', 'battery', 'bldc_esc', 'mcu'],
  ['drone', 'battery', 'lidar', 'camera'],
  ['drone', 'battery', 'gps', 'lora_radio'],

  // Gimbal & Sensor Bench Systems
  ['battery', 'mcu', 'bldc_esc', 'gimbal'],
  ['usb_pd', 'mcu', 'bldc_esc', 'gimbal'],
  ['battery', 'mcu', 'gimbal', 'camera'],
  ['usb_pd', 'mcu', 'gimbal', 'camera'],
  ['battery', 'flight_controller', 'gimbal', 'camera'],
  ['battery', 'gimbal', 'camera', 'lidar'],
  ['battery', 'mcu', 'lidar', 'camera'],
  ['usb_pd', 'mcu', 'lidar', 'wifi_cloud'],

  // Propulsion & Thrust Test Bench Systems
  ['battery', 'mcu', 'bldc_esc', 'load_cell'],
  ['usb_pd', 'mcu', 'bldc_esc', 'load_cell'],
  ['battery', 'mcu', 'load_cell', 'ble_beacon'],
  ['usb_pd', 'mcu', 'load_cell', 'wifi_cloud'],
  ['battery', 'can_bus', 'flight_controller', 'bldc_esc'],
  ['battery', 'can_bus', 'mcu', 'bldc_esc'],
  ['battery', 'can_bus', 'mcu', 'gimbal'],

  // Medical & Biometric Wearables
  ['battery', 'mcu', 'ecg_sensor', 'ble_beacon'],
  ['battery', 'mcu', 'ecg_sensor', 'wifi_cloud'],
  ['battery', 'ecg_sensor', 'ble_beacon', 'wifi_cloud'],
  ['usb_pd', 'mcu', 'ecg_sensor', 'wifi_cloud'],
  ['usb_pd', 'mcu', 'ecg_sensor', 'ble_beacon'],

  // Automotive & Fleet Telematics (OBD-II draws 12V VBAT power directly from Vehicle)
  ['vehicle', 'obd_car', 'can_bus', 'gps'],
  ['vehicle', 'obd_car', 'gps', 'wifi_cloud'],
  ['vehicle', 'obd_car', 'mcu', 'can_bus'],
  ['vehicle', 'obd_car', 'mcu', 'gps'],
  ['vehicle', 'obd_car', 'mcu', 'ble_beacon'],
  ['vehicle', 'obd_car', 'can_bus', 'wifi_cloud'],
  ['vehicle', 'obd_car', 'ble_beacon', 'gps'],
  ['vehicle', 'can_bus', 'gps', 'wifi_cloud'],

  // Off-Grid Solar, LoRaWAN & Cloud IoT Nodes
  ['solar', 'battery', 'mcu', 'lora_radio'],
  ['solar', 'battery', 'mcu', 'gps'],
  ['solar', 'battery', 'lora_radio', 'gps'],
  ['solar', 'mcu', 'lora_radio', 'wifi_cloud'],
  ['solar', 'battery', 'mcu', 'ble_beacon'],
  ['battery', 'mcu', 'lora_radio', 'wifi_cloud'],
  ['battery', 'mcu', 'lora_radio', 'gps'],
  ['battery', 'mcu', 'gps', 'wifi_cloud'],
  ['battery', 'mcu', 'ble_beacon', 'wifi_cloud'],

  // Smart Power & USB-PD BMS Systems
  ['usb_pd', 'battery', 'mcu', 'can_bus'],
  ['usb_pd', 'battery', 'mcu', 'ble_beacon'],
  ['usb_pd', 'battery', 'mcu', 'wifi_cloud'],
  ['usb_pd', 'battery', 'solar', 'mcu'],
];

/**
 * Checks whether `candidate` can validly be added to `current` without breaking compatibility
 * or exceeding the 4-component limit.
 */
export function canSelectIcon(
  current: FieldIconKind[],
  candidate: FieldIconKind
): boolean {
  if (current.includes(candidate)) return true;
  if (current.length >= MAX_SELECTED_ICONS) return false;
  if (current.length === 0) return true;

  const next = [...current, candidate];
  return WORKABLE_ARCHITECTURES.some((arch) =>
    next.every((item) => arch.includes(item))
  );
}

export function getCompatibleCandidates(current: FieldIconKind[]): Set<FieldIconKind> {
  const compatible = new Set<FieldIconKind>();
  for (const kind of ALL_FIELD_ICON_KINDS) {
    if (!current.includes(kind) && canSelectIcon(current, kind)) {
      compatible.add(kind);
    }
  }
  return compatible;
}

export function toggleSelectedIcon(
  current: FieldIconKind[],
  clicked: FieldIconKind
): FieldIconKind[] {
  if (current.includes(clicked)) {
    return current.filter((k) => k !== clicked);
  }
  if (!canSelectIcon(current, clicked)) {
    return current;
  }
  return [...current, clicked];
}

export interface IconStatus {
  active: boolean;
  reason?: string;
}

export interface NetworkEvaluation {
  selected: FieldIconKind[];
  statuses: Partial<Record<FieldIconKind, IconStatus>>;
  links: Array<[FieldIconKind, FieldIconKind]>;
  compatibleNext: Set<FieldIconKind>;
  scenarioTitle: string;
  scenarioHint: string;
  matchedProjectId?: string;
  matchedProjectTitle?: string;
  allActive: boolean;
}

function hasAny(set: Set<FieldIconKind>, items: FieldIconKind[]): boolean {
  return items.some((item) => set.has(item));
}

function hasAll(set: Set<FieldIconKind>, items: FieldIconKind[]): boolean {
  return items.every((item) => set.has(item));
}

const SCENARIO_RULES: Array<{
  requires: FieldIconKind[];
  title: string;
  hint: string;
  projectId?: string;
  projectTitle?: string;
}> = [
  {
    requires: ['battery', 'drone', 'flight_controller', 'gimbal'],
    title: 'IQ-Nano Stabilized PX4 Gimbal',
    hint: 'Battery powers PX4 flight stack, gimbal motors, and quadcopter rotors.',
    projectId: 'iq-nano-gimbal',
    projectTitle: 'IQ-Nano Three-Axis Gimbal',
  },
  {
    requires: ['battery', 'drone', 'flight_controller', 'gps'],
    title: 'Autonomous RTK Waypoint UAV',
    hint: 'Battery powers PX4 flight stack, GNSS lock, and quadcopter rotors.',
    projectId: 'iq-glider-control',
    projectTitle: 'IQ-Glider Control Board',
  },
  {
    requires: ['battery', 'drone', 'gimbal', 'camera'],
    title: 'Stabilized Aerial ISR Quadcopter',
    hint: 'Battery spins rotors while 3-axis gimbal stabilizes the EO/IR camera.',
    projectId: 'iq-nano-gimbal',
    projectTitle: 'IQ-Nano Three-Axis Gimbal',
  },
  {
    requires: ['battery', 'drone', 'flight_controller', 'lidar'],
    title: 'Autonomous LiDAR Mapping Drone',
    hint: 'PX4 coordinates LiDAR terrain sweeps on an energized airframe.',
    projectId: 'iq-glider-control',
    projectTitle: 'IQ-Glider Control Board',
  },
  {
    requires: ['battery', 'drone', 'flight_controller', 'bldc_esc'],
    title: 'PX4 Brushless Propulsion Airframe',
    hint: 'DRV8313 ESCs drive quadcopter motors under PX4 closed-loop control.',
    projectId: 'iq-glider-control',
    projectTitle: 'IQ-Glider Control Board',
  },
  {
    requires: ['battery', 'drone', 'flight_controller', 'lora_radio'],
    title: 'Automated Drone Station Link',
    hint: 'PX4 quadcopter coordinates automated station telemetry over sub-GHz RF.',
    projectId: 'drone-attachment-machine',
    projectTitle: 'Drone Attachment Machine',
  },
  {
    requires: ['battery', 'mcu', 'bldc_esc', 'gimbal'],
    title: 'IQ-Nano 3-Axis Gimbal Controller',
    hint: 'STM32H7 drives three-phase BLDC actuators for precision camera tilt/pan.',
    projectId: 'iq-nano-gimbal',
    projectTitle: 'IQ-Nano Three-Axis Gimbal',
  },
  {
    requires: ['battery', 'mcu', 'bldc_esc', 'load_cell'],
    title: 'Propulsion Thrust Test Bench & DAQ',
    hint: 'STM32H7 commands BLDC throttle while logging 300 kg load-cell thrust.',
    projectId: 'gasoline-thrust-bench',
    projectTitle: 'Thrust Test Bench & DAQ',
  },
  {
    requires: ['usb_pd', 'mcu', 'bldc_esc', 'load_cell'],
    title: 'USB-PD Thrust Bench & DAQ',
    hint: 'USB-C PD powers MCU logging live BLDC load-cell thrust curves.',
    projectId: 'gasoline-thrust-bench',
    projectTitle: 'Thrust Test Bench & DAQ',
  },
  {
    requires: ['battery', 'can_bus', 'flight_controller', 'bldc_esc'],
    title: 'IQ-Glider CAN Bus Propulsion Control',
    hint: 'PX4 flight controller dispatches high-speed CAN thrust commands.',
    projectId: 'iq-glider-control',
    projectTitle: 'IQ-Glider Control Board',
  },
  {
    requires: ['battery', 'mcu', 'ecg_sensor', 'ble_beacon'],
    title: 'Trescare Biometric Wearable',
    hint: 'MCU samples live ECG waveforms and streams vitals over BLE 5.3.',
    projectId: 'trescare',
    projectTitle: 'Trescare Health Wristband',
  },
  {
    requires: ['battery', 'ecg_sensor', 'ble_beacon', 'wifi_cloud'],
    title: 'Cloud Remote Patient Monitor',
    hint: 'BLE medical wearable relays ECG telemetry up to AWS IoT Core.',
    projectId: 'trescare',
    projectTitle: 'Trescare Health Wristband',
  },
  {
    requires: ['battery', 'mcu', 'ecg_sensor', 'wifi_cloud'],
    title: 'Trescare Cloud Vitals Node',
    hint: 'MCU streams multi-vital telemetry up to AWS IoT Core.',
    projectId: 'trescare',
    projectTitle: 'Trescare Health Wristband',
  },
  {
    requires: ['vehicle', 'obd_car', 'can_bus', 'gps'],
    title: 'Smart OBD-II Fleet Tracker',
    hint: 'Vehicle 12V powers OBD-II CAN diagnostics and live GNSS fleet coordinates.',
    projectId: 'smart-obd-tracker',
    projectTitle: 'Smart OBD Diagnostic Tracker',
  },
  {
    requires: ['vehicle', 'obd_car', 'gps', 'wifi_cloud'],
    title: 'Connected Fleet Cloud Telemetry',
    hint: 'Vehicle-powered OBD-II engine metrics and GNSS synced to AWS IoT Core.',
    projectId: 'smart-obd-tracker',
    projectTitle: 'Smart OBD Diagnostic Tracker',
  },
  {
    requires: ['vehicle', 'obd_car', 'mcu', 'ble_beacon'],
    title: 'BLE Vehicle Diagnostic Dongle',
    hint: 'Vehicle 12V OBD port powers STM32 diagnostic bridge over BLE 5.3.',
    projectId: 'smart-obd-tracker',
    projectTitle: 'Smart OBD Diagnostic Tracker',
  },
  {
    requires: ['vehicle', 'obd_car', 'mcu', 'can_bus'],
    title: 'Vehicle ECU CAN Bus Bridge',
    hint: 'Vehicle 12V powers STM32 decoding live OBD-II and CAN/FDCAN frames.',
    projectId: 'smart-obd-tracker',
    projectTitle: 'Smart OBD Diagnostic Tracker',
  },
  {
    requires: ['solar', 'battery', 'mcu', 'lora_radio'],
    title: 'Off-Grid Solar LoRaWAN Node',
    hint: 'Solar MPPT charges the pack for long-range STM32 LoRa telemetry.',
    projectId: 'water-management-lorawan',
    projectTitle: 'Water Management LoRaWAN',
  },
  {
    requires: ['solar', 'mcu', 'lora_radio', 'wifi_cloud'],
    title: 'Solar LoRaWAN-to-Cloud Gateway',
    hint: 'Clean solar node relays sub-GHz field packets to AWS IoT Core.',
    projectId: 'water-management-lorawan',
    projectTitle: 'Water Management LoRaWAN',
  },
  {
    requires: ['usb_pd', 'battery', 'mcu', 'can_bus'],
    title: 'Darkhive 45W USB-PD Smart Battery',
    hint: '45W USB-C PD fast-charges battery with STM32 CAN telemetry.',
    projectId: 'darkhive',
    projectTitle: 'Darkhive Smart Battery Pack',
  },
  {
    requires: ['battery', 'gimbal', 'camera', 'lidar'],
    title: 'Multi-Sensor EO/LiDAR Gimbal Pod',
    hint: 'Camera aperture and LiDAR sweep active on stabilized payload.',
    projectId: 'iq-nano-gimbal',
    projectTitle: 'IQ-Nano Three-Axis Gimbal',
  },
  {
    requires: ['battery', 'drone', 'flight_controller'],
    title: 'PX4 Stabilized Quadcopter Flight',
    hint: 'Battery powers PX4 attitude control and synchronized rotor spin.',
    projectId: 'iq-glider-control',
    projectTitle: 'IQ-Glider Control Board',
  },
  {
    requires: ['battery', 'drone', 'gimbal'],
    title: 'Quadcopter with Stabilized Gimbal',
    hint: 'Rotors spinning and gimbal stabilizing under battery bus power.',
    projectId: 'iq-nano-gimbal',
    projectTitle: 'IQ-Nano Three-Axis Gimbal',
  },
  {
    requires: ['battery', 'drone', 'lidar'],
    title: 'LiDAR-Equipped Hovering UAV',
    hint: 'Battery energizes spinning propellers and 360° LiDAR beam sweeps.',
    projectId: 'drone-anc-feasibility',
    projectTitle: 'Drone ANC & Rotor Study',
  },
  {
    requires: ['battery', 'drone'],
    title: 'Powered Quadcopter Flight',
    hint: 'HV Battery energizes ESCs — propellers are spinning.',
    projectId: 'hv-bms-design-review',
    projectTitle: 'HV UAV BMS Design Audit',
  },
  {
    requires: ['usb_pd', 'battery', 'mcu'],
    title: 'Smart 45W USB-PD Charging Pack',
    hint: 'USB-C PD charges battery under STM32 fuel-gauge supervision.',
    projectId: 'darkhive',
    projectTitle: 'Darkhive Smart Battery Pack',
  },
  {
    requires: ['usb_pd', 'battery'],
    title: '45W USB-C PD Fast Charging',
    hint: 'USB-PD injector actively replenishes HV battery cells.',
    projectId: 'darkhive',
    projectTitle: 'Darkhive Smart Battery Pack',
  },
  {
    requires: ['solar', 'battery'],
    title: 'Solar MPPT Battery Harvester',
    hint: 'Photovoltaic array charges HV battery pack.',
  },
  {
    requires: ['battery', 'gimbal', 'camera'],
    title: 'Stabilized Optical Gimbal Rig',
    hint: 'EO/IR camera shutter open on powered 3-axis gimbal.',
    projectId: 'iq-nano-gimbal',
    projectTitle: 'IQ-Nano Three-Axis Gimbal',
  },
  {
    requires: ['battery', 'mcu', 'ecg_sensor'],
    title: 'Powered ECG Acquisition Node',
    hint: 'STM32 MCU actively sampling biometric ECG signal.',
    projectId: 'trescare',
    projectTitle: 'Trescare Health Wristband',
  },
  {
    requires: ['battery', 'mcu', 'lora_radio'],
    title: 'Long-Range LoRaWAN Telemetry Node',
    hint: 'MCU modulates sub-GHz LoRaWAN RF frames.',
    projectId: 'water-management-lorawan',
    projectTitle: 'Water Management LoRaWAN',
  },
  {
    requires: ['battery', 'mcu', 'lidar'],
    title: 'STM32 LiDAR Rangefinder Bench',
    hint: 'MCU triggers continuous 360° laser time-of-flight scans.',
    projectId: 'smarttee',
    projectTitle: 'SmartTee ToF Training System',
  },
  {
    requires: ['usb_pd', 'mcu', 'load_cell'],
    title: 'USB-PD Bench Thrust DAQ',
    hint: 'USB-PD powers MCU logging live shear load-cell measurements.',
    projectId: 'gasoline-thrust-bench',
    projectTitle: 'Thrust Test Bench & DAQ',
  },
  {
    requires: ['usb_pd', 'mcu', 'lidar'],
    title: 'Benchtop LiDAR Test Fixture',
    hint: 'USB-C PD powers MCU and sweeping optical LiDAR scanner.',
    projectId: 'smarttee',
    projectTitle: 'SmartTee ToF Training System',
  },
  {
    requires: ['vehicle', 'obd_car', 'gps'],
    title: 'OBD-II + GNSS Vehicle Tracker',
    hint: 'Vehicle 12V powers OBD telematics and live satellite positioning.',
    projectId: 'smart-obd-tracker',
    projectTitle: 'Smart OBD Diagnostic Tracker',
  },
  {
    requires: ['vehicle', 'obd_car'],
    title: 'Vehicle-Powered OBD-II Link',
    hint: 'OBD-II interface draws 12V power and ECU diagnostics from Vehicle.',
    projectId: 'smart-obd-tracker',
    projectTitle: 'Smart OBD Diagnostic Tracker',
  },
  {
    requires: ['battery', 'gps', 'wifi_cloud'],
    title: 'Cloud Asset GNSS Uplink',
    hint: 'Battery powers live GPS coordinates streamed to AWS IoT Core.',
    projectId: 'rv-automation',
    projectTitle: 'RV Automation CAN System',
  },
  {
    requires: ['battery', 'mcu', 'ble_beacon', 'wifi_cloud'],
    title: 'IoT RGB Cloud Lighting Node',
    hint: 'MCU bridges BLE provisioning and AWS IoT Core control.',
    projectId: 'rgb-light-panels',
    projectTitle: 'IoT RGB Light Panels',
  },
];

function isSensiblePair(a: FieldIconKind, b: FieldIconKind, set: Set<FieldIconKind>): boolean {
  const pair = new Set([a, b]);
  const has = (k: FieldIconKind) => pair.has(k);

  if (has('drone') && has('usb_pd')) return false;
  if (has('vehicle')) return hasAny(pair, ['obd_car', 'can_bus', 'gps', 'mcu', 'wifi_cloud', 'ble_beacon']);
  if (has('battery')) return a !== b;
  if (has('usb_pd')) return !has('drone') && !has('obd_car');
  if (has('solar')) return has('battery') || has('mcu') || has('lora_radio') || has('ble_beacon');

  if (has('flight_controller')) {
    return hasAny(pair, ['drone', 'gimbal', 'bldc_esc', 'gps', 'lidar', 'camera', 'can_bus']);
  }
  if (has('mcu')) {
    return hasAny(pair, [
      'gimbal',
      'bldc_esc',
      'lidar',
      'gps',
      'camera',
      'ecg_sensor',
      'ble_beacon',
      'wifi_cloud',
      'lora_radio',
      'obd_car',
      'can_bus',
      'load_cell',
    ]);
  }
  if (has('can_bus')) {
    return hasAny(pair, ['bldc_esc', 'obd_car', 'gimbal', 'drone', 'gps', 'vehicle']) || set.has('mcu') || set.has('flight_controller');
  }
  if (has('bldc_esc')) return hasAny(pair, ['drone', 'gimbal', 'load_cell']);
  if (has('gimbal')) return hasAny(pair, ['drone', 'camera', 'lidar']);
  if (has('ble_beacon')) return hasAny(pair, ['ecg_sensor', 'wifi_cloud', 'gps', 'load_cell', 'obd_car']);
  if (has('lora_radio')) return hasAny(pair, ['gps', 'wifi_cloud', 'drone']);
  if (has('obd_car')) return hasAny(pair, ['gps', 'wifi_cloud', 'ble_beacon', 'can_bus', 'mcu']);
  if (has('wifi_cloud')) return hasAny(pair, ['gps', 'ecg_sensor', 'camera', 'lidar', 'obd_car', 'can_bus']);

  return false;
}

export function evaluateIconNetwork(selected: FieldIconKind[]): NetworkEvaluation {
  const compatibleNext = getCompatibleCandidates(selected);

  if (selected.length === 0) {
    return {
      selected: [],
      statuses: {},
      links: [],
      compatibleNext,
      scenarioTitle: '',
      scenarioHint: '',
      allActive: false,
    };
  }

  const set = new Set<FieldIconKind>(selected);
  const hasBattery = set.has('battery');
  const hasUsbPd = set.has('usb_pd');
  const hasSolar = set.has('solar');
  const hasVehicle = set.has('vehicle');
  const hasMainPower = hasBattery || hasUsbPd || hasVehicle;
  const hasLowPower = hasMainPower || hasSolar;
  const hasCompute = set.has('mcu') || set.has('flight_controller');

  const statuses: Partial<Record<FieldIconKind, IconStatus>> = {};

  for (const kind of selected) {
    switch (kind) {
      case 'battery':
        statuses.battery = {
          active: true,
          reason: hasUsbPd || hasSolar ? 'Charging' : 'Power Online',
        };
        break;
      case 'usb_pd':
        statuses.usb_pd = {
          active: true,
          reason: hasBattery ? 'Fast Charging' : '45W Bench Power',
        };
        break;
      case 'solar':
        statuses.solar = {
          active: true,
          reason: hasBattery ? 'Charging' : 'Solar Ready',
        };
        break;
      case 'vehicle':
        statuses.vehicle = {
          active: true,
          reason: set.has('obd_car') ? 'Powering OBD-II' : '12V Bus Online',
        };
        break;
      case 'drone':
        statuses.drone = hasBattery
          ? { active: true, reason: 'Rotors Active' }
          : { active: false, reason: 'Needs HV Battery' };
        break;
      case 'flight_controller':
        statuses.flight_controller = hasMainPower
          ? { active: true, reason: 'AHRS Active' }
          : { active: false, reason: 'Needs Battery' };
        break;
      case 'mcu':
        statuses.mcu = hasLowPower
          ? { active: true, reason: 'Firmware Active' }
          : { active: false, reason: 'Needs Power' };
        break;
      case 'gimbal':
        if (!hasMainPower) {
          statuses.gimbal = { active: false, reason: 'Needs Power' };
        } else if (!hasCompute && !set.has('bldc_esc') && !set.has('drone')) {
          statuses.gimbal = { active: false, reason: 'Needs MCU / PX4' };
        } else {
          statuses.gimbal = { active: true, reason: 'Stabilizing' };
        }
        break;
      case 'bldc_esc':
        if (!hasMainPower) {
          statuses.bldc_esc = { active: false, reason: 'Needs Power' };
        } else if (!hasCompute && !set.has('drone')) {
          statuses.bldc_esc = { active: false, reason: 'Needs MCU / PX4' };
        } else {
          statuses.bldc_esc = { active: true, reason: 'PWM Commutating' };
        }
        break;
      case 'lidar':
        if (!hasMainPower) {
          statuses.lidar = { active: false, reason: 'Needs Power' };
        } else if (!hasCompute && !set.has('drone') && !set.has('gimbal')) {
          statuses.lidar = { active: false, reason: 'Needs MCU / Drone' };
        } else {
          statuses.lidar = { active: true, reason: '360° Scanning' };
        }
        break;
      case 'gps':
        statuses.gps = hasMainPower
          ? { active: true, reason: 'GNSS Locked' }
          : { active: false, reason: 'Needs Power' };
        break;
      case 'camera':
        if (!hasMainPower) {
          statuses.camera = { active: false, reason: 'Needs Power' };
        } else if (!hasCompute && !set.has('gimbal') && !set.has('drone')) {
          statuses.camera = { active: false, reason: 'Needs Gimbal / Drone' };
        } else {
          statuses.camera = { active: true, reason: 'Shutter Armed' };
        }
        break;
      case 'ecg_sensor':
        if (!hasMainPower) {
          statuses.ecg_sensor = { active: false, reason: 'Needs Power' };
        } else if (!hasCompute && !set.has('ble_beacon') && !set.has('wifi_cloud')) {
          statuses.ecg_sensor = { active: false, reason: 'Needs MCU / BLE' };
        } else {
          statuses.ecg_sensor = { active: true, reason: 'Sampling ECG' };
        }
        break;
      case 'ble_beacon':
        if (!hasLowPower) {
          statuses.ble_beacon = { active: false, reason: 'Needs Power' };
        } else if (selected.length < 2) {
          statuses.ble_beacon = { active: false, reason: 'Needs Paired Node' };
        } else {
          statuses.ble_beacon = { active: true, reason: 'BLE Advertising' };
        }
        break;
      case 'wifi_cloud':
        if (!hasLowPower) {
          statuses.wifi_cloud = { active: false, reason: 'Needs Power' };
        } else if (!hasAny(set, ['mcu', 'ble_beacon', 'lora_radio', 'gps', 'obd_car', 'ecg_sensor', 'vehicle'])) {
          statuses.wifi_cloud = { active: false, reason: 'Needs MCU / RF' };
        } else {
          statuses.wifi_cloud = { active: true, reason: 'MQTT Streaming' };
        }
        break;
      case 'lora_radio':
        if (!hasLowPower) {
          statuses.lora_radio = { active: false, reason: 'Needs Power' };
        } else if (!hasAny(set, ['mcu', 'gps', 'wifi_cloud', 'solar'])) {
          statuses.lora_radio = { active: false, reason: 'Needs MCU / GPS' };
        } else {
          statuses.lora_radio = { active: true, reason: 'Sub-GHz Active' };
        }
        break;
      case 'obd_car':
        statuses.obd_car = hasVehicle
          ? { active: true, reason: '12V ECU Online' }
          : { active: false, reason: 'Needs Vehicle' };
        break;
      case 'can_bus':
        if (!hasMainPower) {
          statuses.can_bus = { active: false, reason: 'Needs Power' };
        } else if (!hasAny(set, ['mcu', 'flight_controller', 'obd_car', 'bldc_esc', 'vehicle'])) {
          statuses.can_bus = { active: false, reason: 'Needs Controller / OBD' };
        } else {
          statuses.can_bus = { active: true, reason: 'FDCAN Active' };
        }
        break;
      case 'load_cell':
        if (!hasMainPower) {
          statuses.load_cell = { active: false, reason: 'Needs Power' };
        } else if (!hasCompute && !set.has('bldc_esc')) {
          statuses.load_cell = { active: false, reason: 'Needs MCU / ESC' };
        } else {
          statuses.load_cell = { active: true, reason: 'DAQ Logging' };
        }
        break;
    }
  }

  const links: Array<[FieldIconKind, FieldIconKind]> = [];
  for (let i = 0; i < selected.length; i++) {
    for (let j = i + 1; j < selected.length; j++) {
      if (isSensiblePair(selected[i], selected[j], set)) {
        links.push([selected[i], selected[j]]);
      }
    }
  }

  let matchedRule: {
    title: string;
    hint: string;
    projectId?: string;
    projectTitle?: string;
  } | null = null;
  for (const rule of SCENARIO_RULES) {
    if (hasAll(set, rule.requires)) {
      matchedRule = {
        title: rule.title,
        hint: rule.hint,
        projectId: rule.projectId,
        projectTitle: rule.projectTitle,
      };
      break;
    }
  }

  const allActive = selected.every((k) => Boolean(statuses[k]?.active));

  if (matchedRule) {
    return {
      selected,
      statuses,
      links,
      compatibleNext,
      scenarioTitle: matchedRule.title,
      scenarioHint: matchedRule.hint,
      matchedProjectId: allActive ? matchedRule.projectId : undefined,
      matchedProjectTitle: allActive ? matchedRule.projectTitle : undefined,
      allActive,
    };
  }

  return {
    selected,
    statuses,
    links,
    compatibleNext,
    scenarioTitle: selected.map((k) => FIELD_ICON_CATALOG[k].shortLabel).join(' + '),
    scenarioHint: '',
    matchedProjectId: undefined,
    matchedProjectTitle: undefined,
    allActive,
  };
}
