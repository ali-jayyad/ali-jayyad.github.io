import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_FIELD_ICON_KINDS,
  canSelectIcon,
  evaluateIconNetwork,
  MAX_SELECTED_ICONS,
  toggleSelectedIcon,
} from './iconNetwork';

test('catalog defines 19 distinct non-repeating embedded/IoT/UAV icons', () => {
  assert.equal(ALL_FIELD_ICON_KINDS.length, 19);
  assert.equal(new Set(ALL_FIELD_ICON_KINDS).size, 19);
});

test('keeps quadcopter rotors inactive until HV Battery is connected', () => {
  const droneOnly = evaluateIconNetwork(['drone']);
  assert.equal(droneOnly.statuses.drone?.active, false);
  assert.equal(droneOnly.allActive, false);
  assert.match(droneOnly.statuses.drone?.reason ?? '', /Battery/i);

  const dronePowered = evaluateIconNetwork(['drone', 'battery']);
  assert.equal(dronePowered.statuses.drone?.active, true);
  assert.equal(dronePowered.statuses.battery?.active, true);
  assert.equal(dronePowered.allActive, true);
  assert.equal(dronePowered.links.length, 1);
  assert.equal(dronePowered.scenarioTitle, 'Powered Quadcopter Flight');
});

test('powers OBD-II exclusively from Vehicle instead of drone HV Battery', () => {
  const obdOnly = evaluateIconNetwork(['obd_car']);
  assert.equal(obdOnly.statuses.obd_car?.active, false);
  assert.match(obdOnly.statuses.obd_car?.reason ?? '', /Vehicle/i);

  assert.equal(canSelectIcon(['obd_car'], 'vehicle'), true);
  assert.equal(canSelectIcon(['obd_car'], 'battery'), false);
  assert.equal(canSelectIcon(['obd_car'], 'usb_pd'), false);

  const obdWithVehicle = evaluateIconNetwork(['vehicle', 'obd_car', 'can_bus', 'gps']);
  assert.equal(obdWithVehicle.statuses.vehicle?.active, true);
  assert.equal(obdWithVehicle.statuses.obd_car?.active, true);
  assert.equal(obdWithVehicle.statuses.can_bus?.active, true);
  assert.equal(obdWithVehicle.statuses.gps?.active, true);
  assert.equal(obdWithVehicle.allActive, true);
  assert.equal(obdWithVehicle.scenarioTitle, 'Smart OBD-II Fleet Tracker');
});

test('blocks selecting components incompatible with current selection and caps at 4', () => {
  // Drone cannot be paired with tethered USB-C PD, car OBD-II, Vehicle, or biometric ECG
  assert.equal(canSelectIcon(['drone'], 'battery'), true);
  assert.equal(canSelectIcon(['drone'], 'flight_controller'), true);
  assert.equal(canSelectIcon(['drone'], 'usb_pd'), false);
  assert.equal(canSelectIcon(['drone'], 'obd_car'), false);
  assert.equal(canSelectIcon(['drone'], 'vehicle'), false);
  assert.equal(canSelectIcon(['drone'], 'ecg_sensor'), false);

  // Attempting to select incompatible icon leaves selection unchanged
  let sel = toggleSelectedIcon([], 'drone');
  sel = toggleSelectedIcon(sel, 'usb_pd');
  assert.deepEqual(sel, ['drone']);

  sel = toggleSelectedIcon(sel, 'battery');
  sel = toggleSelectedIcon(sel, 'flight_controller');
  sel = toggleSelectedIcon(sel, 'gps');
  assert.equal(sel.length, MAX_SELECTED_ICONS);

  // Cannot exceed 4 icons
  const fifth = toggleSelectedIcon(sel, 'lidar');
  assert.deepEqual(fifth, sel);

  // Clicking an already-selected icon deselects it
  sel = toggleSelectedIcon(sel, 'gps');
  assert.deepEqual(sel, ['drone', 'battery', 'flight_controller']);
});

test('enforces coherence across non-UAV domains such as OBD fleet and medical wearables', () => {
  assert.equal(canSelectIcon(['obd_car'], 'can_bus'), true);
  assert.equal(canSelectIcon(['obd_car'], 'gps'), true);
  assert.equal(canSelectIcon(['obd_car'], 'lidar'), false);
  assert.equal(canSelectIcon(['obd_car'], 'solar'), false);

  assert.equal(canSelectIcon(['ecg_sensor'], 'ble_beacon'), true);
  assert.equal(canSelectIcon(['ecg_sensor'], 'battery'), true);
  assert.equal(canSelectIcon(['ecg_sensor'], 'gimbal'), false);

  const uavRtk = evaluateIconNetwork(['battery', 'drone', 'flight_controller', 'gps']);
  assert.equal(uavRtk.scenarioTitle, 'Autonomous RTK Waypoint UAV');
  assert.equal(uavRtk.allActive, true);
  assert.equal(uavRtk.matchedProjectId, 'iq-glider-control');

  const uavGimbal = evaluateIconNetwork(['battery', 'drone', 'flight_controller', 'gimbal']);
  assert.equal(uavGimbal.allActive, true);
  assert.equal(uavGimbal.matchedProjectId, 'iq-nano-gimbal');

  const obdFleet = evaluateIconNetwork(['vehicle', 'obd_car', 'can_bus', 'gps']);
  assert.equal(obdFleet.matchedProjectId, 'smart-obd-tracker');

  const medicalWearable = evaluateIconNetwork(['battery', 'mcu', 'ecg_sensor', 'ble_beacon']);
  assert.equal(medicalWearable.scenarioTitle, 'Trescare Biometric Wearable');
  assert.equal(medicalWearable.allActive, true);
  assert.equal(medicalWearable.matchedProjectId, 'trescare');
});
