import { Project } from '../types/portfolio';

export const PROJECTS: Project[] = [
  {
    id: 'iq-nano-gimbal',
    index: 1,
    title: 'IQ-Nano Three-Axis Gimbal Control System',
    subtitle: 'STM32H743 Brushless UAV Camera Stabilization',
    roleLabel: 'Embedded Firmware & Hardware Integration',
    organization: 'Epazz / ZenaTech (ZenaDrone)',
    period: '2026',
    evidenceStatus: 'Hardware-Verified Drivers & PCB Spec',
    domain: 'UAV & Autonomous',
    scopes: ['Firmware', 'Hardware & PCB'],
    summary:
      'Three-axis Roll/Pitch/Yaw UAV camera gimbal driven by an STM32H743 microcontroller, DRV8313 three-phase drivers, GM3506 brushless gimbal motors, AS5048A absolute encoders, and payload IMU interfaces.',
    metrics: [
      { label: 'MCU Core', value: 'STM32H743 (480 MHz)' },
      { label: 'Encoders', value: '3x AS5048A (14-bit SPI)' },
      { label: 'Motor Stage', value: '3x DRV8313 BLDC' },
      { label: 'Host Buses', value: 'CAN · I2C · USB CDC' },
    ],
    problemFix: {
      problem:
        'Sharing SPI across three AS5048A magnetic encoders alongside PWM motor timers and gimbal wiring risked bus contention and axis misalignment.',
      fix: 'Mapped dedicated chip-select timing slots, hardware-verified DRV8313 phase sequencing, and validated CoG/encoder mounting ahead of stabilization.',
    },
    features: [
      'Completed: Implemented and hardware-verified sensor and actuator drivers on physical gimbal hardware',
      'Completed: Integrated three DRV8313 three-phase motor drivers with GM3506 BLDC motors, verifying phase sequencing, enable/disable, and direction control',
      'Completed: Authored STM32H743VIT6 PCB hardware specification covering PWM timers, shared SPI with AS5048A chip-selects, I2C IMU, USB CDC, UART, CAN, and SWD',
      'Review / Follow-up: Reviewed mechanical CAD inputs for IMU alignment, cable routing, centre of gravity, and encoder mounting ahead of stabilization validation',
    ],
    technologies: ['STM32H743', 'BLDC Control', 'DRV8313', 'CAN', 'SPI / I2C', 'USB CDC'],
    filterTags: ['STM32', 'CAN / FDCAN', 'C/C++', 'PX4 / UAV'],
    hardware: [
      'STM32H743VIT6 (ARM Cortex-M7)',
      '3x DRV8313 Three-Phase Motor Drivers',
      '3x GM3506 Brushless Gimbal Motors',
      '3x AS5048A Magnetic Absolute Encoders (SPI spec)',
      'Payload IMU (I2C) & CAN Flight-Controller Bus',
    ],
    firmware: ['C / C++', 'STM32 HAL'],
    designTools: ['STM32CubeMX / Pin Mapping', 'Hardware Interface Spec'],
    externalUrl: 'https://www.zenatech.com/',
    primaryMcu: 'STM32H743VIT6',
    connectivityLabel: 'CAN · SPI · I2C · PWM',
    images: [
      {
        src: './images/projects/iq-nano-gimbal/iq-nano-1.webp',
        caption: 'ZenaDrone IQ-Nano compact autonomous indoor UAV platform',
      },
      {
        src: './images/projects/iq-nano-gimbal/iq-nano-2.webp',
        caption: 'IQ-Nano airframe and camera payload housing',
      },
      {
        src: './images/projects/iq-nano-gimbal/iq-nano-3.webp',
        caption: 'IQ-Nano inspection flight configuration',
      },
    ],
  },
  {
    id: 'iq-glider-control',
    index: 2,
    title: 'IQ-Glider Propulsion & Steering Control Board',
    subtitle: 'STM32H753 PX4-Interfaced Marine UAV Control',
    roleLabel: 'Embedded Firmware Engineer',
    organization: 'Epazz / ZenaTech (ZenaDrone)',
    period: '2026',
    evidenceStatus: 'Safety Logic Implemented · System Integration',
    domain: 'UAV & Autonomous',
    scopes: ['Firmware'],
    summary:
      'STM32H753ZI control board bridging a CUAV X7 Pro (PX4) flight controller with marine propulsion and TD60-80 harmonic-drive steering actuators using FreeRTOS, Classic CAN/FDCAN, and RS485.',
    metrics: [
      { label: 'CAN Link', value: '1 Mbps Classic / FDCAN' },
      { label: 'Propulsion Bus', value: 'RS485 Fail-Safe' },
      { label: 'RTOS Stack', value: 'FreeRTOS / CMSIS-v2' },
      { label: 'Flight Host', value: 'CUAV X7 Pro (PX4)' },
    ],
    problemFix: {
      problem:
        'Marine propulsion and harmonic-drive steering require deterministic cutoffs if PX4 RC/PWM inputs drop or RS485 times out under load.',
      fix: 'Implemented zero-throttle startup gating, continuous RC/PWM signal checks, throttle-ramping interlocks, and deterministic RS485 timeout shutdown.',
    },
    features: [
      'Verified: Fail-safe zero-throttle startup, RC/PWM signal validation, RS485 communication timeout shutdown, and motor-controller fault monitoring',
      'Implemented: CAN-based driver for TD60-80 harmonic-drive steering actuator covering initialization, enable/disable, fault reset, and position command/feedback',
      'Implemented: CMSIS-RTOS v2 / FreeRTOS task architecture with 1 Mbps Classic CAN / FDCAN communication and throttle ramping interlocks',
      'In Progress: Broader PX4 / CUAV X7 Pro integration and full system-level marine acceptance testing',
    ],
    technologies: ['STM32H753', 'FreeRTOS', 'CAN / FDCAN', 'RS485', 'PX4', 'Harmonic Drive'],
    filterTags: ['STM32', 'RTOS', 'CAN / FDCAN', 'RS485', 'C/C++', 'PX4 / UAV'],
    hardware: [
      'STM32H753ZI (ARM Cortex-M7)',
      'CUAV X7 Pro Flight Controller (PX4)',
      'TD60-80 Harmonic-Drive Steering Actuator',
      'RS485 Propulsion Controller & CAN Transceivers',
    ],
    firmware: ['C / C++', 'FreeRTOS / CMSIS-RTOS v2'],
    externalUrl: 'https://www.zenadrone.com/',
    primaryMcu: 'STM32H753ZI',
    connectivityLabel: 'CAN 1Mbps · RS485 · PX4',
    images: [
      {
        src: './images/projects/iq-glider-control/iq-glider-1.webp',
        caption: 'ZenaDrone IQ-Glider autonomous maritime drone launch and docking platform',
      },
      {
        src: './images/projects/iq-glider-control/zd-2000-glider.webp',
        caption: 'ZenaDrone 2000 & IQ-Glider integrated marine defense system',
      },
    ],
  },
  {
    id: 'gasoline-thrust-bench',
    index: 3,
    title: 'Gasoline Engine Thrust Test Bench & DAQ',
    subtitle: '300 kg Load-Cell, Flow & IMU Telemetry Instrumentation',
    roleLabel: 'Embedded Firmware & Test Integration',
    organization: 'Epazz / ZenaTech (ZenaDrone)',
    period: 'Sep 2026',
    evidenceStatus: 'Validated & Handed Over (2 Boards)',
    domain: 'Power, Test & Industrial',
    scopes: ['Firmware', 'Hardware & PCB'],
    summary:
      'Arduino Uno-based propulsion test-bench instrumentation combining a 300 kg load cell (HX711 ADC), fuel flow sensor, MPU6050 IMU, and 57,600-baud serial telemetry streaming to Excel Data Streamer and CSV logs.',
    metrics: [
      { label: 'Load Range', value: '300 kg (2 mV/V)' },
      { label: 'Serial DAQ', value: '57,600 baud · 10 Hz' },
      { label: 'ADC Path', value: '24-bit HX711 + IMU' },
      { label: 'Floor Limit', value: '50–150 g Sensor Step' },
    ],
    problemFix: {
      problem:
        'Load-cell telemetry exhibited erratic zero-drift across the initial DAQ boards during bench bring-up.',
      fix: 'Isolated and fixed a missing HX711 ground reference and a clock-line ground short, restoring clean startup tare and CSV streaming across both boards.',
    },
    features: [
      'Validated on 2 control boards with real-time desktop dashboard, startup tare, calibration, and CSV export workflow',
      'Configured 57,600-baud UART/USB telemetry at 10 Hz with persistent channel labels for Excel Data Streamer',
      'Diagnosed and resolved missing HX711 ground reference and clock-line ground short causing load-reading drift',
      'Authored user and firmware manuals and completed live demonstration handover (noting 50–150 g physical resolution limit of the 300 kg load cell)',
    ],
    technologies: ['Arduino Uno', 'HX711 ADC', 'Load Cell', 'Flow Sensor', 'MPU6050 IMU', 'CSV Telemetry'],
    filterTags: ['Arduino', 'C/C++'],
    hardware: [
      'Arduino Uno',
      '300 kg (2 mV/V) Load Cell & HX711 24-bit ADC',
      'Fuel Flow Pulse Sensor',
      'GY-87 / MPU6050 IMU & I2C LCD',
    ],
    firmware: ['C / C++ (Arduino)'],
    primaryMcu: 'Arduino Uno',
    connectivityLabel: 'UART 57.6k · 10Hz DAQ',
    images: [
      {
        src: './images/projects/gasoline-thrust-bench/drone-propulsion-1.webp',
        caption: 'ZenaDrone propulsion and powertrain hardware architecture context',
      },
    ],
  },
  {
    id: 'hv-bms-design-review',
    index: 4,
    title: 'Custom High-Voltage BMS Design & Firmware Audit',
    subtitle: 'TI BQ79656-Q1 20S/24S Battery Architecture Review',
    roleLabel: 'Embedded Systems & Hardware Audit',
    organization: 'Epazz / ZenaTech (ZenaDrone)',
    period: 'Sep 2026',
    evidenceStatus: 'Completed Design & Firmware Audit',
    domain: 'Power, Test & Industrial',
    scopes: ['Audit & Research', 'Hardware & PCB', 'Firmware'],
    summary:
      'Comprehensive schematic and embedded C firmware audit of a custom high-voltage (20S/24S ~100V) UAV Battery Management System built around the Texas Instruments BQ79656-Q1 monitoring AFE.',
    metrics: [
      { label: 'Pack Stack', value: '20S / 24S (~100V HV)' },
      { label: 'Battery AFE', value: 'TI BQ79656-Q1' },
      { label: 'Isolation Bus', value: 'CAN / UART' },
      { label: 'Audit Scope', value: 'Schematic + C Code' },
    ],
    problemFix: {
      problem:
        'Pre-fabrication review uncovered SOC integration sign inversions, integer overflow risks, missing AFE comm-loss timeouts, and autonomous FET actuation gaps.',
      fix: 'Delivered a corrective schematic and embedded C firmware roadmap resolving boundary checks, EEPROM safety, and deterministic fault cutoffs pre-fab.',
    },
    features: [
      'Audited schematics, cell sensing paths, supply rails, protection circuits, balancing, and component ratings against TI BQ79656-Q1 reference design',
      'Identified critical firmware defects in SOC current integration, sign conventions, arithmetic overflow, and boundary checks',
      'Documented gaps in autonomous protective actuation, AFE communication-loss timeouts, CAN/UART scheduling, and EEPROM handling',
      'Delivered pre-fabrication corrective roadmap (physical battery pack bench testing not yet performed)',
    ],
    technologies: ['TI BQ79656-Q1', 'High-Voltage BMS', 'CAN / UART', 'Schematic Audit'],
    filterTags: ['CAN / FDCAN', 'C/C++', 'PX4 / UAV'],
    hardware: [
      'TI BQ79656-Q1 Automotive Battery Monitor AFE',
      '20S / 24S (~100V) Cell Sensing & Balancing Topology',
      'CAN / UART Isolation & Protection Circuits',
    ],
    firmware: ['Embedded C (Firmware Audit)'],
    primaryMcu: 'TI BQ79656-Q1 AFE',
    connectivityLabel: 'CAN · UART · Cell Audit',
    images: [
      {
        src: './images/projects/hv-bms-design-review/zenadrone-1000-power.webp',
        caption: 'ZenaDrone 1000 heavy-lift UAV platform supported by high-voltage battery systems',
      },
    ],
  },
  {
    id: 'drone-attachment-machine',
    index: 5,
    title: 'Automated Drone Attachment Machine',
    subtitle: 'Synchronized 8-Actuator Alignment & MQTT Control',
    roleLabel: 'Embedded Controls & System Architecture',
    organization: 'Epazz / ZenaTech (ZenaDrone)',
    period: '2026',
    evidenceStatus: 'Architecture & MQTT Demo Complete',
    domain: 'UAV & Autonomous',
    scopes: ['Firmware', 'Cloud & Mobile', 'Audit & Research'],
    summary:
      'Control and communication architecture for an automated drone-handling station featuring eight synchronized linear actuators, closed-loop Hall/limit-switch feedback, safety interlocks, and MQTT messaging.',
    metrics: [
      { label: 'Actuation', value: '8x Linear (2x 4 Sync)' },
      { label: 'Control Target', value: 'STM32H7' },
      { label: 'Telemetry', value: 'MQTT Command / Alarm' },
      { label: 'Safety Path', value: 'E-Stop + Limit Switches' },
    ],
    problemFix: {
      problem:
        'Unsynchronized multi-axis actuator travel risks mechanical binding against airframes during automated docking cycles.',
      fix: 'Architected two 4-actuator synchronized groups with Hall position sensing, end-stop confirmation, fault timeouts, and MQTT alarm interlocks.',
    },
    features: [
      'Defined closed-loop alignment architecture using 8 linear actuators (2 synchronized groups of 4) with linear guides and limit-switch confirmation',
      'Specified STM32H7 firmware requirements for drone detection, actuator sequencing, fault timeouts, and emergency-stop interlocks',
      'Evaluated Hall-effect / magnetic gear-tooth position sensing and multi-position tray feedback requirements',
      'Architected MQTT command/telemetry/alarm topics linking machine controller, control centre, and drone, plus Python protocol demo (production commissioning in progress)',
    ],
    technologies: ['STM32H7', 'Linear Actuators', 'MQTT', 'Hall Sensors', 'Python Demo'],
    filterTags: ['STM32', 'MQTT', 'Python', 'PX4 / UAV'],
    hardware: [
      'STM32H7 Embedded Control Target',
      '8x Synchronized Linear Actuators & Linear Guides',
      'Limit Switches & Hall-Effect Position Sensors',
    ],
    firmware: ['C / C++ (Architecture)', 'Python (MQTT Demo)'],
    cloud: ['MQTT Control-Centre Broker'],
    primaryMcu: 'STM32H7',
    connectivityLabel: 'MQTT · 8-Actuator Sync',
    images: [
      {
        src: './images/projects/drone-attachment-machine/zenadrone-station-1.webp',
        caption: 'ZenaDrone fleet deployment and automated station ecosystem',
      },
      {
        src: './images/projects/drone-attachment-machine/zenadrone-station-2.webp',
        caption: 'ZenaDrone autonomous platform hardware lineup',
      },
    ],
  },
  {
    id: 'drone-anc-feasibility',
    index: 6,
    title: 'Drone Propeller Active Noise Cancellation Study',
    subtitle: 'MIMO Feedforward & FxLMS Acoustic Feasibility Report',
    roleLabel: 'Engineering Research & Feasibility',
    organization: 'Epazz / ZenaTech (ZenaDrone)',
    period: 'Sep 2026',
    evidenceStatus: 'Feasibility Study & Test-Stand Proposal',
    domain: 'UAV & Autonomous',
    scopes: ['Audit & Research'],
    summary:
      'Technical feasibility assessment of a circumferential Active Noise Cancellation (ANC) ring for UAV propellers targeting tonal blade-passage frequency (BPF) and harmonic acoustic signatures.',
    metrics: [
      { label: 'Algorithm', value: 'MIMO + FxLMS' },
      { label: 'Target Band', value: 'Tonal BPF Harmonics' },
      { label: 'Phase Ref', value: 'Rotor RPM / ESC Sync' },
      { label: 'Deliverable', value: 'Test-Stand Spec' },
    ],
    problemFix: {
      problem:
        'Rotor wash wind noise, acoustic feedback, and spatial aliasing destabilize open-loop cancellation rings on multirotor craft.',
      fix: 'Scoped an ESC/tachometer-synchronous FxLMS architecture with spatial-aliasing constraints and a gated static propeller test-stand protocol.',
    },
    features: [
      'Evaluated drone acoustic spectrum: tonal BPF harmonics, broadband rotor noise, motor/ESC tones, and structural vibration',
      'Assessed MIMO feedforward control and adaptive Filtered-x LMS (FxLMS) driven by rotor-synchronous RPM / ESC timing references',
      'Analyzed UAV integration constraints including spatial aliasing, microphone wind contamination, acoustic feedback, weight, and power budgets',
      'Proposed a staged static propeller test-stand prototype measuring sound pressure, thrust, RPM, power, and thermal metrics',
    ],
    technologies: ['ANC / FxLMS', 'MIMO Control', 'Acoustic Sensing', 'UAV Propulsion'],
    filterTags: ['PX4 / UAV'],
    hardware: [
      'Circumferential Secondary Acoustic Source Array (Proposed)',
      'Microphone Reference Array & Tachometer / ESC Sync',
      'Fixed Propeller Test Stand Instrumentation',
    ],
    firmware: ['Research & Feasibility Report'],
    primaryMcu: 'Acoustic MIMO / FxLMS',
    connectivityLabel: 'BPF Harmonics · Test Proposal',
    images: [
      {
        src: './images/projects/drone-anc-feasibility/drone-propeller-anc.webp',
        caption: 'UAV rotor and propeller assembly target for blade-passage frequency ANC analysis',
      },
    ],
  },
  {
    id: 'trescare',
    index: 7,
    title: 'Trescare',
    subtitle: 'Continuous Multi-Vital Health Wristband',
    roleLabel: 'Firmware Development',
    domain: 'Medical & Wearables',
    scopes: ['Firmware', 'Cloud & Mobile'],
    summary:
      'Lightweight wearable wristband monitoring four essential vitals—Heart Rate, SpO2, Skin Temperature, and Blood Pressure—with fall detection, UWB positioning, and AWS IoT telemetry.',
    metrics: [
      { label: 'UWB Accuracy', value: '~10 cm Localization' },
      { label: 'Vitals Tracked', value: 'HR · SpO2 · Temp · BP' },
      { label: 'Radios', value: 'Wi-Fi 6 · BLE 5 · UWB' },
      { label: 'SoC / RTOS', value: 'ESP32-C6 · FreeRTOS' },
    ],
    problemFix: {
      problem:
        'Continuous optical PPG sensing, UWB ranging, and Wi-Fi cloud sync rapidly drain compact wrist-worn battery capacity.',
      fix: 'Scheduled NTP/AWS-synced measurement intervals under FreeRTOS with deep-sleep duty cycling, fuel-gauge monitoring, and BLE provisioning.',
    },
    features: [
      'PPG sensor hub for continuous tracking of Heart Rate, SpO2, Blood Pressure, and Skin Temperature',
      'Accelerometer-based fall detection with instant alert dispatch',
      'Wi-Fi & AWS IoT cloud health monitoring and Over-the-Air (OTA) firmware updates',
      'Bluetooth Low Energy (BLE) for local device provisioning and configuration',
      'Ultra-Wideband (UWB) & Wi-Fi positioning with up to 10 cm accuracy',
      'Fuel gauge battery monitoring and deep-sleep power optimization',
      'AWS and NTP-synchronized RTC for monitoring interval scheduling',
    ],
    technologies: ['BLE', 'Wi-Fi', 'UWB', 'PPG', 'FreeRTOS', 'AWS IoT'],
    filterTags: ['BLE', 'Wi-Fi', 'UWB', 'AWS IoT', 'RTOS', 'ESP32', 'C/C++'],
    hardware: [
      'ESP32-C6 (RISC-V single-core, Wi-Fi 6, BLE 5)',
      'MAX32664 PPG Sensor Hub',
      'Accelerometer (fall detection)',
      'Fuel Gauge IC',
      'Real-Time Clock (RTC)',
    ],
    firmware: ['C (FreeRTOS)'],
    cloud: ['AWS IoT'],
    externalUrl: 'https://www.tres.in/',
    primaryMcu: 'ESP32-C6',
    connectivityLabel: 'Wi-Fi 6 · BLE 5 · UWB',
    images: [
      {
        src: './images/projects/trescare/watch-front.png',
        caption: 'Trescare multi-vital health monitoring wristband hardware',
      },
      {
        src: './images/projects/trescare/band-app.png',
        caption: 'Trescare wearable and mobile health insights ecosystem',
      },
      {
        src: './images/projects/trescare/dashboard-graph.png',
        caption: 'Remote vitals monitoring dashboard interface',
      },
    ],
  },
  {
    id: 'smarttee',
    index: 8,
    title: 'SmartTee',
    subtitle: 'Robotic Baseball Training Tee',
    roleLabel: 'Firmware Development',
    domain: 'Sports & Fitness',
    scopes: ['Firmware', 'Cloud & Mobile'],
    summary:
      'Automated robotic baseball tee that adjusts elevation per shot using a Time-of-Flight ball sensor, motor encoder feedback, player height profiles, onboard LCD UI, and BLE mobile control.',
    metrics: [
      { label: 'SoC / RF', value: 'nRF52832 · BLE' },
      { label: 'Ball Sensor', value: 'Time-of-Flight (ToF)' },
      { label: 'Safety Cutoff', value: 'BMA400 Tilt Detect' },
      { label: 'Elevation Loop', value: 'Rotary Motor Encoder' },
    ],
    problemFix: {
      problem:
        'Motorized elevation stages risk mechanical stall or unsafe motion if tipped over mid-drill or left idle between batting rounds.',
      fix: 'Combined BMA400 tilt shutdown, encoder stall fault detection, limit-switch guards, and peripheral power-gating in deep sleep.',
    },
    features: [
      'Automatic height adjustment triggered per swing/shot with manual override',
      'Predefined height ranges stored for individual player profiles',
      'Time-of-Flight (ToF) optical sensor for instant ball presence detection',
      'Tilt detection via BMA400 accelerometer to halt operation safely',
      'Precision motor encoder step feedback and RFID module version verification',
      'Fault detection & alerts for motor stalls, limit switch faults, and low battery',
      'Low-power deep sleep modes with selective peripheral power gating',
    ],
    technologies: ['BLE', 'Motor Control', 'ToF', 'RFID', 'Low Power'],
    filterTags: ['BLE', 'Nordic', 'C/C++'],
    hardware: [
      'nRF52832 (ARM Cortex-M4 with FPU)',
      'Time-of-Flight (ToF) Sensor',
      'BMA400 Accelerometer',
      'Onboard LCD Display',
      'RFID Module',
      'Rotary Motor Encoder',
    ],
    firmware: ['C / C++'],
    externalUrl: 'https://robosporttechnologies.com/',
    primaryMcu: 'nRF52832',
    connectivityLabel: 'BLE · ToF · RFID',
    images: [
      {
        src: './images/projects/smarttee/smarttee-field.jpg',
        caption: 'SmartTee automated batting training zone setup',
      },
      {
        src: './images/projects/smarttee/smarttee-unit.png',
        caption: 'RoboSport SmartTee motorized elevation hardware unit',
      },
    ],
  },
  {
    id: 'darkhive',
    index: 9,
    title: 'Darkhive',
    subtitle: 'Smart Drone Battery Pack & USB-PD BMS',
    roleLabel: 'Firmware Development',
    domain: 'UAV & Autonomous',
    scopes: ['Firmware'],
    summary:
      'Intelligent autonomous drone battery pack integrating a 45W USB Power Delivery controller, precision fuel gauge, fault recovery, and TPS firmware security on an ultra-low-power STM32 MCU.',
    metrics: [
      { label: 'Charge Profile', value: '45W USB-C PD (15V)' },
      { label: 'Fuel Gauge', value: 'TI BQ40Z50 SMBus' },
      { label: 'Host MCU', value: 'STM32L073 (Ultra-LP)' },
      { label: 'Port Mode', value: 'USB 2.0 DRP + TPS' },
    ],
    problemFix: {
      problem:
        'Tactical sUAS packs in field storage can enter deep-discharge lockout and still require safe rapid USB-C PD recovery and flash verification.',
      fix: 'Implemented dead-battery pre-charge recovery across BQ25792/TPS25750, continuous BQ40Z50 impedance gauging, and TPS-gated secure updates.',
    },
    features: [
      'Efficient charging and discharging control with dead-battery detection',
      'High-accuracy battery state-of-charge monitoring via BQ40Z50 fuel gauge',
      'USB-C Power Delivery sink up to 45W (15V) for rapid field charging',
      'USB 2.0 Dual Role Port (DRP) data and power negotiation',
      'Low-power sleep optimization, hardware fault detection, and recovery',
      'Secure flash updates triggered during TPS scanning when required',
    ],
    technologies: ['USB PD', 'Fuel Gauging', 'BMS', 'I2C / SMBus'],
    filterTags: ['USB-PD / PoE', 'STM32', 'C/C++', 'PX4 / UAV'],
    hardware: [
      'STM32L073 (ARM Cortex-M0+)',
      'TPS25750 USB-PD Controller',
      'BQ25792 Buck-Boost Battery Charger',
      'BQ40Z50 Impedance Track Fuel Gauge',
      '24C256 EEPROM (telemetry & config storage)',
    ],
    firmware: ['C'],
    externalUrl: 'https://www.darkhive.com/',
    primaryMcu: 'STM32L073',
    connectivityLabel: 'USB-PD 45W · DRP',
    images: [
      {
        src: './images/projects/darkhive/darkhive-drone.jpg',
        caption: 'Darkhive YellowJacket compact tactical autonomous sUAS drone',
      },
    ],
  },
  {
    id: 'smart-obd-tracker',
    index: 10,
    title: 'Smart OBD Diagnostic & Tracking Device',
    subtitle: 'Connected Vehicle Telematics (GPS & GPRS/LTE)',
    roleLabel: 'Hardware, Firmware & Product Design',
    domain: 'Automotive & Fleet',
    scopes: ['Hardware & PCB', 'Firmware', 'Product Design', 'Cloud & Mobile'],
    summary:
      'End-to-end connected car & fleet telemetry device combining multi-constellation GNSS, LTE-M/NB-IoT cellular connectivity, OBD-II engine diagnostics, AWS cloud, and a Flutter mobile app.',
    metrics: [
      { label: 'GNSS Fix', value: 'u-blox NEO-8M Multi' },
      { label: 'Cellular Link', value: 'LTE-M / NB-IoT / EGPRS' },
      { label: 'OBD Bridge', value: 'STN1110 OBD-to-UART' },
      { label: 'Host MCU', value: 'SAMD51 (Cortex-M4)' },
    ],
    problemFix: {
      problem:
        'Engine cranking voltage drops or sudden OBD port unplugging interrupt critical crash-detection and Diagnostic Trouble Code (DTC) uplinks.',
      fix: 'Integrated an internal backup battery switchover circuit with resilient MQTT queuing so tamper, crash, and DTC alerts always reach AWS IoT.',
    },
    features: [
      'Real-time vehicle GPS tracking, trip histories, and custom geo-fencing',
      'Live engine health, Diagnostic Trouble Code (DTC) alerts, and predictive maintenance',
      'Fuel consumption monitoring, fuel economy tracking, and nearby station lookup',
      'Crash response detection and driver behavior scoring reports',
      'Built-in backup battery for tamper and power-loss resilience',
    ],
    technologies: ['GPS', 'GSM/LTE', 'OBD-II', 'MQTT', 'AWS IoT', 'Flutter'],
    filterTags: ['GPS', 'GSM/LTE', 'MQTT', 'AWS IoT', 'Atmel', 'Flutter', 'C/C++'],
    hardware: [
      'SAMD51 (32-bit ARM Cortex-M4)',
      'u-blox SARA-R4 (LTE-M / NB-IoT / EGPRS)',
      'u-blox NEO-8M (GPS, Galileo, GLONASS, BeiDou)',
      'STN1110 (OBD-to-UART Interpreter)',
    ],
    firmware: ['C++'],
    cloud: ['AWS'],
    mobileApp: ['Flutter'],
    primaryMcu: 'SAMD51',
    connectivityLabel: 'LTE-M · GNSS · OBD-II',
    images: [
      {
        src: './images/projects/smart-obd-tracker/end-product.png',
        caption: 'Smart OBD diagnostic and LTE-M/GNSS vehicle tracker finished enclosure',
      },
      {
        src: './images/projects/smart-obd-tracker/hardware-1.jpg',
        caption: 'Assembled vehicle telematics PCB and cellular/GNSS antennas',
      },
      {
        src: './images/projects/smart-obd-tracker/hardware-2.jpg',
        caption: 'Bench bring-up and OBD connector hardware validation',
      },
      {
        src: './images/projects/smart-obd-tracker/pcb.png',
        caption: '3D Altium PCB layout featuring SAMD51, SARA-R4, and NEO-8M',
      },
    ],
  },
  {
    id: 'rv-automation',
    index: 11,
    title: 'RV Automation System',
    subtitle: 'Modular CAN-Bus & Cellular Coach Control',
    roleLabel: 'Hardware & Firmware Development',
    domain: 'Automotive & Fleet',
    scopes: ['Hardware & PCB', 'Firmware', 'Cloud & Mobile'],
    summary:
      'Distributed three-node RV automation architecture linking a cellular cloud gateway, coulomb-counting battery monitor, and appliance controller over high-speed CAN bus and MQTT.',
    metrics: [
      { label: 'Fieldbus', value: 'MCP2518FD CAN FD' },
      { label: 'Architecture', value: '3 Distributed Nodes' },
      { label: 'SOC Tracking', value: 'Coulomb Counting' },
      { label: 'Cloud Uplink', value: 'SARA-R4 LTE -> MQTT' },
    ],
    problemFix: {
      problem:
        'Long RV chassis wiring harnesses between battery bays and cabin switches cause voltage drop and noisy analog telemetry.',
      fix: 'Split the architecture into three isolated CAN-connected PCBs—STM32L475 cellular gateway, STM32L010 battery monitor, and load controller.',
    },
    features: [
      'Gateway & Main Control Unit bridging CAN bus telemetry to Android dashboard and cloud',
      'Dedicated Battery Monitor calculating State of Charge (SoC) via coulomb counting',
      'Modular Equipment Controller for remote appliance monitoring and switching',
      'Cellular remote diagnostics and fleet monitoring tailored for RV rental operators',
    ],
    technologies: ['GSM/LTE', 'CAN Bus', 'MQTT', 'Coulomb Counting'],
    filterTags: ['GSM/LTE', 'CAN / FDCAN', 'MQTT', 'STM32', 'C/C++'],
    hardware: [
      'STM32L475 (ARM Cortex-M4 Gateway)',
      'STM32L010 (Ultra-Low-Power Node MCU)',
      'SARA-R4 (LTE-M / NB-IoT / EGPRS)',
      'MCP2518FD CAN FD Controller',
      'MCP2551 CAN Transceiver',
    ],
    firmware: ['C'],
    cloud: ['Hive MQTT Broker'],
    primaryMcu: 'STM32L475 / L010',
    connectivityLabel: 'CAN FD · LTE-M · MQTT',
    images: [
      {
        src: './images/projects/rv-automation/gateway-pcb-1.png',
        caption: 'RV Automation Gateway & Main Control PCB top 3D view',
      },
      {
        src: './images/projects/rv-automation/bm-pcb-1.png',
        caption: 'Coulomb-counting Battery Monitor node PCB design',
      },
      {
        src: './images/projects/rv-automation/eq-pcb-1.png',
        caption: 'CAN-connected Equipment Controller board layout',
      },
      {
        src: './images/projects/rv-automation/gateway-pcb-2.png',
        caption: 'Gateway PCB bottom layer routing and cellular RF section',
      },
    ],
  },
  {
    id: 'custom-poe-switch',
    index: 12,
    title: 'Custom PoE Switch',
    subtitle: 'IEEE 802.3at / 802.3bt Gigabit Power Switch',
    roleLabel: 'Firmware Development',
    domain: 'Power, Test & Industrial',
    scopes: ['Firmware'],
    summary:
      'Managed high-power Gigabit Power-over-Ethernet switch supporting configurable IEEE 802.3at/802.3bt negotiation, automatic PD classification, and custom in-band signaling.',
    metrics: [
      { label: 'PoE Spec', value: 'IEEE 802.3at / 802.3bt' },
      { label: 'PSE Stage', value: '4-Pair Type-4 (8-Ch)' },
      { label: 'Switch Fabric', value: '7-Port Gigabit Eth' },
      { label: 'Controller', value: 'STM32F407VG' },
    ],
    problemFix: {
      problem:
        'Mixing legacy and high-power Type-4 Powered Devices across uplink and auxiliary rails risks classification faults and supply brownouts.',
      fix: 'Engineered automated per-port 802.3at/bt classification, dynamic uplink/auxiliary power switchover, and custom in-band data signaling.',
    },
    features: [
      'Dynamic PSE configuration tailored to connected Powered Device (PD) requirements',
      'Selectable input power source between PD uplink or auxiliary power supply',
      'Full compliance with IEEE 802.3at (PoE+) and 802.3bt (4-pair high-power) standards',
      'Custom signaling interleaved alongside Gigabit Ethernet data',
      'Per-port configuration, automated port detection, and power classification',
    ],
    technologies: ['Ethernet', 'PoE (802.3at/bt)', 'PSE/PD Control'],
    filterTags: ['USB-PD / PoE', 'STM32', 'C/C++'],
    hardware: [
      'STM32F407VG (ARM Cortex-M4)',
      '4-Pair Type-4 8-Channel PoE PSE Controller',
      'IEEE 802.3bt High-Power PD Interface',
      '7-Port Gigabit Ethernet Switch IC',
    ],
    firmware: ['C'],
    primaryMcu: 'STM32F407VG',
    connectivityLabel: 'Gigabit Ethernet · 802.3bt',
  },
  {
    id: 'reverse-engineering-pcb',
    index: 13,
    title: 'Hardware Reverse Engineering & PCB',
    subtitle: 'Schematic Capture, Production Gerbers & BOM',
    roleLabel: 'Hardware Reverse Engineering',
    domain: 'Power, Test & Industrial',
    scopes: ['Hardware & PCB'],
    summary:
      'Complete physical board teardown and electrical reverse engineering to reconstruct clean multi-sheet schematics, manufacturing-ready PCB layout files, and a verified Bill of Materials.',
    metrics: [
      { label: 'EDA Platform', value: 'Altium Designer' },
      { label: 'Stackup', value: 'Multi-Layer PCB' },
      { label: 'Deliverables', value: 'Sch · Gerbers · BOM' },
      { label: 'Audit', value: '100% Net Continuity' },
    ],
    problemFix: {
      problem:
        'Legacy production assemblies lacked editable CAD design files, blocking alternate component sourcing and board revisions.',
      fix: 'Completed physical teardown and netlist verification to deliver clean hierarchical Altium schematics, manufacturing Gerbers, and sourced BOMs.',
    },
    features: [
      'Full netlist and trace reconstruction from existing production hardware',
      'Clean hierarchical schematic capture ready for engineering revisions',
      'Fabrication-ready PCB Gerber, drill, and pick-and-place production files',
      'Complete sourced Bill of Materials (BOM) with component tolerances and footprints',
    ],
    technologies: ['Altium Designer', 'Schematic Capture', 'PCB Layout', 'BOM'],
    filterTags: ['Altium Designer'],
    hardware: ['Multi-layer PCB Assembly (Reverse Engineered)'],
    firmware: ['Hardware Engineering'],
    designTools: ['Altium Designer'],
    primaryMcu: 'Altium Designer',
    connectivityLabel: 'Schematic · Gerbers · BOM',
    images: [
      {
        src: './images/projects/reverse-engineering-pcb/pcb-render.png',
        caption: 'Reconstructed 3D PCB assembly in Altium Designer',
      },
      {
        src: './images/projects/reverse-engineering-pcb/board-1.jpg',
        caption: 'Original target PCB board prior to schematic reconstruction',
      },
      {
        src: './images/projects/reverse-engineering-pcb/board-2.jpg',
        caption: 'Detailed trace and component inspection on multi-layer assembly',
      },
      {
        src: './images/projects/reverse-engineering-pcb/board-3.jpg',
        caption: 'Reverse-engineered hardware verification unit',
      },
    ],
  },
  {
    id: 'water-management-lorawan',
    index: 14,
    title: 'Water Management & Energy Calculation',
    subtitle: '4-Channel Commercial LoRaWAN Irrigation System',
    roleLabel: 'Hardware, Firmware & Product Design',
    domain: 'Power, Test & Industrial',
    scopes: ['Hardware & PCB', 'Firmware', 'Product Design', 'Cloud & Mobile'],
    summary:
      'Long-range LoRaWAN telemetry and automated irrigation controller monitoring four independent water channels for flow rate, temperature, soil moisture, leakage, and monthly energy usage.',
    metrics: [
      { label: 'Zone Channels', value: '4x Flow + Temp Valves' },
      { label: 'RF Link', value: 'LoRaWAN (RN2903)' },
      { label: 'Host MCU', value: 'STM32L073CZT6' },
      { label: 'Cloud Stack', value: 'TTS + TagoIO' },
    ],
    problemFix: {
      problem:
        'Commercial multi-zone irrigation lines suffer silent leaks, freeze/over-temp swings, and runaway valve open faults in remote fields.',
      fix: 'Implemented continuous 4-channel flow/temp thresholding, max irrigation timeouts, leak alarms, and ultra-low-power LoRaWAN uplinks.',
    },
    features: [
      '4-channel simultaneous water flow rate and fluid temperature measurement',
      'Automated soil moisture monitoring and irrigation valve control',
      'Real-time leakage detection, high/low thermal alerts, and irrigation timeout protection',
      'Battery gauging and LoRaWAN network join/status indication',
      'Cloud telemetry on The Things Stack with TagoIO dashboards and monthly reports',
    ],
    technologies: ['LoRaWAN', 'The Things Stack', 'TagoIO', 'Ultra-Low Power'],
    filterTags: ['LoRaWAN', 'STM32', 'C/C++'],
    hardware: [
      'STM32L073CZT6 (Ultra-Low-Power MCU)',
      'Microchip RN2903 LoRa Transceiver',
      '4x Flow & Temperature Sensor Channels',
    ],
    firmware: ['C'],
    cloud: ['The Things Stack (LoRaWAN)', 'TagoIO Dashboard'],
    primaryMcu: 'STM32L073CZT6',
    connectivityLabel: 'LoRaWAN · The Things Stack',
    images: [
      {
        src: './images/projects/water-management-lorawan/hardware-1.jpg',
        caption: '4-channel LoRaWAN water management and energy controller prototype',
      },
      {
        src: './images/projects/water-management-lorawan/hardware-2.jpg',
        caption: 'Enclosure and field wiring assembly for irrigation telemetry',
      },
      {
        src: './images/projects/water-management-lorawan/gp-pcb-1.png',
        caption: 'STM32L073 & RN2903 LoRaWAN custom PCB 3D layout',
      },
      {
        src: './images/projects/water-management-lorawan/device-models.png',
        caption: 'Industrial product enclosures for commercial deployment',
      },
    ],
  },
  {
    id: 'smart-cushion',
    index: 15,
    title: 'Smart Cushion',
    subtitle: 'Ergonomic Posture Telemetry & Zephyr RTOS Seat',
    roleLabel: 'Hardware, Firmware & Product Design',
    domain: 'Medical & Wearables',
    scopes: ['Hardware & PCB', 'Firmware', 'Product Design', 'Cloud & Mobile'],
    summary:
      'Ergonomic seat cushion embedded with an array of force-sensitive resistors (FSR) and a Nordic BLE SoC running Zephyr RTOS to classify sitting posture and deliver live mobile alerts.',
    metrics: [
      { label: 'RTOS Core', value: 'Zephyr RTOS (Threads)' },
      { label: 'SoC / Radio', value: 'nRF52832 · BLE GATT' },
      { label: 'Sensor Array', value: 'Multi-Zone FSR Matrix' },
      { label: 'Client App', value: 'Flutter Analytics' },
    ],
    problemFix: {
      problem:
        'Continuous multi-zone FSR matrix scanning alongside responsive BLE posture notifications risks high current draw and thread starvation.',
      fix: 'Designed structured Zephyr RTOS worker threads to poll FSR zones efficiently and emit real-time BLE posture alerts to Flutter.',
    },
    features: [
      'Multi-zone force-sensitive resistor (FSR) pressure mapping for posture classification',
      'Real-time posture alerts and behavioral break reminders over BLE',
      'Historical sitting behavior analytics and ergonomic reporting in Flutter app',
      'Multithreaded sensor sampling and BLE GATT service under Zephyr RTOS',
    ],
    technologies: ['BLE', 'FSR Sensors', 'Zephyr RTOS', 'Flutter'],
    filterTags: ['BLE', 'RTOS', 'Nordic', 'C/C++', 'Flutter'],
    hardware: [
      'nRF52832 (ARM Cortex-M4 with FPU)',
      'Multi-Zone Force-Sensitive Resistor (FSR) Array',
    ],
    firmware: ['C', 'Zephyr RTOS'],
    mobileApp: ['Flutter'],
    primaryMcu: 'nRF52832',
    connectivityLabel: 'BLE · Zephyr RTOS · FSR',
    images: [
      {
        src: './images/projects/smart-cushion/pcb-1.jpg',
        caption: 'Smart Cushion nRF52832 BLE sensor hub hardware (top view)',
      },
      {
        src: './images/projects/smart-cushion/pcb-2.jpg',
        caption: 'Fabricated compact PCB assembly for FSR matrix scanning',
      },
      {
        src: './images/projects/smart-cushion/pcb-design.png',
        caption: '3D CAD and Altium PCB capture for ergonomic posture node',
      },
    ],
  },
  {
    id: 'wireless-coach-comms',
    index: 16,
    title: 'Wireless Coach Communication System',
    subtitle: 'Low-Latency ESP-NOW & BLE Sports Audio Link',
    roleLabel: 'Firmware & System Architecture',
    domain: 'Sports & Fitness',
    scopes: ['Firmware', 'Cloud & Mobile'],
    summary:
      'Long-range sideline-to-field wireless audio communication system pairing a compact lightweight earpiece, charging dock, and Flutter mobile app via ESP-NOW and BLE.',
    metrics: [
      { label: 'Field RF', value: 'Long-Range ESP-NOW' },
      { label: 'App Bridge', value: 'nRF52832 BLE' },
      { label: 'Dual Silicon', value: 'nRF52832 + ESP32' },
      { label: 'Form Factor', value: 'Earpiece + Dock' },
    ],
    problemFix: {
      problem:
        'Classic Bluetooth lacks stadium sideline-to-field range while standard Wi-Fi pairing adds unacceptable audio latency.',
      fix: 'Combined low-latency peer-to-peer ESP-NOW audio frames on ESP32 with an nRF52832 BLE control bridge to the coach Flutter app.',
    },
    features: [
      'Long-range, low-latency peer-to-peer transmission using ESP-NOW protocol',
      'Compact, lightweight wearable earpiece paired with dedicated charging dock',
      'BLE bridge to Flutter mobile application for coach channel management during training and matches',
    ],
    technologies: ['BLE', 'ESP-NOW', 'Dual-MCU Audio'],
    filterTags: ['BLE', 'ESP32', 'Nordic', 'C/C++', 'Flutter'],
    hardware: [
      'nRF52832 (ARM Cortex-M4 with FPU)',
      'ESP32 (ESP-NOW Long-Range Transceiver)',
      'Lightweight Earpiece & Charging Dock',
    ],
    firmware: ['C', 'C++'],
    mobileApp: ['Flutter'],
    primaryMcu: 'nRF52832 + ESP32',
    connectivityLabel: 'ESP-NOW · BLE',
    images: [
      {
        src: './images/projects/wireless-coach-comms/cd-front.jpg',
        caption: 'Wireless Coach charging dock and base enclosure',
      },
      {
        src: './images/projects/wireless-coach-comms/ep-front.jpg',
        caption: 'Compact lightweight player/coach wearable earpiece unit',
      },
      {
        src: './images/projects/wireless-coach-comms/wcc-3dpcb.png',
        caption: '3D PCB design for dual-MCU ESP-NOW & BLE audio hardware',
      },
      {
        src: './images/projects/wireless-coach-comms/wcc-pcb1.jpg',
        caption: 'Assembled RF audio communication PCB prototype',
      },
    ],
  },
  {
    id: 'robot-companion-pet',
    index: 17,
    title: 'Robot Companion Pet',
    subtitle: 'Voice-Interactive Elder Care & Vitals Companion',
    roleLabel: 'Embedded Software & Integration',
    domain: 'Smart Home & IoT',
    scopes: ['Firmware', 'Cloud & Mobile'],
    summary:
      'Assistive robotic companion designed for elderly care facilities, combining body vitals monitoring with offline/cloud voice recognition, text-to-speech interaction, and a companion mobile app.',
    metrics: [
      { label: 'Compute', value: 'Raspberry Pi (Python)' },
      { label: 'Voice Engine', value: 'Offline/Cloud + TTS' },
      { label: 'Sensing', value: 'Resident Body Vitals' },
      { label: 'Caregiver Sync', value: 'Wi-Fi · BT · Flutter' },
    ],
    problemFix: {
      problem:
        'Elderly care companions must keep conversational voice response snappy without interrupting background vitals telemetry.',
      fix: 'Isolated asynchronous Python voice/TTS pipelines from continuous vitals reporting and Flutter caregiver sync over Wi-Fi/BLE.',
    },
    features: [
      'Continuous body vitals monitoring for elderly residents in care homes',
      'Natural voice command processing for news briefings, weather updates, and music playback',
      'Integrated Text-to-Speech (TTS) conversational feedback',
      'Wi-Fi & Bluetooth connectivity synced with a Flutter caregiver app',
    ],
    technologies: ['Bluetooth', 'Wi-Fi', 'Voice Recognition', 'Text-to-Speech'],
    filterTags: ['BLE', 'Wi-Fi', 'Raspberry Pi', 'Python', 'Flutter'],
    hardware: ['Raspberry Pi', 'Audio Microphone & Speaker Array', 'Vitals Sensors'],
    firmware: ['Python'],
    mobileApp: ['Flutter'],
    primaryMcu: 'Raspberry Pi',
    connectivityLabel: 'Wi-Fi · Bluetooth · Voice AI',
    images: [
      {
        src: './images/projects/robot-companion-pet/pet-2.jpg',
        caption: 'Robot Companion Pet enclosure for interactive elder care',
      },
      {
        src: './images/projects/robot-companion-pet/pet-1.jpg',
        caption: 'Finished robotic companion prototype during bedside testing',
      },
      {
        src: './images/projects/robot-companion-pet/internal-1.jpg',
        caption: 'Internal Raspberry Pi, audio transducer, and vitals electronics assembly',
      },
      {
        src: './images/projects/robot-companion-pet/internal-4.png',
        caption: '3D mechanical CAD and internal packaging layout',
      },
    ],
  },
  {
    id: 'text-projection-ad',
    index: 18,
    title: 'Text Projection for Advertisement',
    subtitle: 'Proximity-Activated BLE Optical Projector',
    roleLabel: 'Hardware, Firmware & Prototyping',
    domain: 'Smart Home & IoT',
    scopes: ['Hardware & PCB', 'Firmware', 'Cloud & Mobile'],
    summary:
      'Motion-activated retail display projector that measures hand proximity, triggers a high-power projection LED and scrolling LCD message, and updates text and colors dynamically via Bluetooth.',
    metrics: [
      { label: 'MCU / RF', value: 'ESP32 · Bluetooth' },
      { label: 'Trigger Mode', value: 'Hand Proximity Range' },
      { label: 'Optics Stage', value: 'High-Power Proj. LED' },
      { label: 'UI Control', value: 'LCD + Flutter BLE' },
    ],
    problemFix: {
      problem:
        'Running high-power retail projection LEDs continuously wastes energy and builds enclosure heat during idle foot-traffic gaps.',
      fix: 'Gated the high-power LED and scrolling LCD trigger behind live range measurements, with dynamic copy and RGB updates via Bluetooth.',
    },
    features: [
      'Real-time range measurement between device and approaching hand',
      'Automatic activation of high-power projection LED when hand enters trigger range',
      'Synchronized LCD scrolling text animation upon proximity detection',
      'Live programmable advertisement copy and RGB text colors via Flutter BLE app',
    ],
    technologies: ['Bluetooth', 'Proximity Sensing', 'Optical Projection'],
    filterTags: ['BLE', 'ESP32', 'C/C++', 'Flutter'],
    hardware: ['ESP32 Microcontroller', 'High-Power Projection LED', 'LCD Module', 'Range Sensor'],
    firmware: ['C++'],
    mobileApp: ['Flutter'],
    primaryMcu: 'ESP32',
    connectivityLabel: 'Bluetooth · Optical LED',
    images: [
      {
        src: './images/projects/text-projection-ad/proto-1.jpg',
        caption: 'Motion-activated optical text projector working bench prototype',
      },
      {
        src: './images/projects/text-projection-ad/enclosure.png',
        caption: 'Industrial enclosure CAD model with lens and LCD aperture',
      },
      {
        src: './images/projects/text-projection-ad/3d-model.png',
        caption: 'Exploded mechanical & optical 3D assembly view',
      },
      {
        src: './images/projects/text-projection-ad/pcb-1.png',
        caption: 'ESP32 LED driver and proximity sensor PCB layout',
      },
    ],
  },
  {
    id: 'boxing-force-pad',
    index: 19,
    title: 'Boxing Force Measurement Pad',
    subtitle: 'Smart Strike-Force Thai Pad (Bluetooth)',
    roleLabel: 'Hardware, Firmware & Prototyping',
    domain: 'Sports & Fitness',
    scopes: ['Hardware & PCB', 'Firmware', 'Cloud & Mobile'],
    summary:
      'Bluetooth-enabled impact force measurement system integrated into a boxing thai-pad with instant RGB LED strike intensity feedback and session trend tracking on Android.',
    metrics: [
      { label: 'MCU / RF', value: 'ESP32 · Bluetooth' },
      { label: 'Sensing', value: 'Fast Impact Force' },
      { label: 'Visual Cue', value: 'Addressable RGB Pad' },
      { label: 'Client App', value: 'Flutter Session Log' },
    ],
    problemFix: {
      problem:
        'Explosive martial-arts strikes last only a few milliseconds, causing slow polling loops to miss peak impact force.',
      fix: 'Engineered high-speed impact peak capture on ESP32 driving instant RGB strike intensity bars and reliable Android session telemetry.',
    },
    features: [
      'High-speed measurement of punch and kick impact force',
      'Integrated RGB LED array on thai-pad cover for immediate trainer/athlete feedback',
      'Bluetooth telemetry streaming to Flutter Android app for session history and power trends',
    ],
    technologies: ['Bluetooth', 'Impact Sensing', 'RGB Feedback'],
    filterTags: ['BLE', 'ESP32', 'C/C++', 'Flutter'],
    hardware: ['ESP32 Microcontroller', 'Force Impact Sensors', 'Addressable RGB LED Strip'],
    firmware: ['C++'],
    mobileApp: ['Flutter'],
    primaryMcu: 'ESP32',
    connectivityLabel: 'Bluetooth · Impact Telemetry',
    images: [
      {
        src: './images/projects/boxing-force-pad/poc-v2.jpg',
        caption: 'Boxing Force Measurement Pad FSR & RGB prototype integration',
      },
      {
        src: './images/projects/boxing-force-pad/cover-design.png',
        caption: 'Thai-pad outer cover graphic with integrated strike-zone LED indicators',
      },
      {
        src: './images/projects/boxing-force-pad/pcb-1.png',
        caption: 'ESP32 impact sensor conditioning and Bluetooth PCB',
      },
      {
        src: './images/projects/boxing-force-pad/v3-pcb.png',
        caption: 'Version 3 FSR conditioning PCB 3D render',
      },
    ],
  },
  {
    id: 'bluetooth-emv-card',
    index: 20,
    title: 'Bluetooth Enabled EMV Card',
    subtitle: 'Ultra-Thin Smart Payment Card & Charging Case',
    roleLabel: 'Hardware, Firmware & Product Design',
    domain: 'Medical & Wearables',
    scopes: ['Hardware & PCB', 'Firmware', 'Product Design'],
    summary:
      'Ultra-low-power Bluetooth 5.3 smart EMV payment card and companion charging case engineered for compact card-form constraints and seamless Android app pairing.',
    metrics: [
      { label: 'SoC / Radio', value: 'nRF52832 · BLE 5.3' },
      { label: 'Form Factor', value: 'Ultra-Thin EMV Card' },
      { label: 'Power Budget', value: 'Deep-Sleep Profile' },
      { label: 'Charging', value: 'Custom Dock Case' },
    ],
    problemFix: {
      problem:
        'Card-sized micro-batteries cannot sustain continuous BLE advertising while strict card thickness constrains PCB stackup and antenna space.',
      fix: 'Built ultra-low-power sleep/wake states paired with compact nRF52832 card routing and a dedicated companion charging case.',
    },
    features: [
      'Ultra-low-power sleep architecture tailored for thin card-sized battery capacity',
      'Bluetooth 5.3 wireless connectivity with Android companion app integration',
      'Custom charging case hardware and power management integration',
    ],
    technologies: ['Bluetooth 5.3', 'Low Power', 'EMV Hardware'],
    filterTags: ['BLE', 'Nordic', 'C/C++'],
    hardware: ['nRF52832 (Bluetooth 5.3 SoC)', 'EMV Card Assembly & Charging Case'],
    firmware: ['C++'],
    primaryMcu: 'nRF52832',
    connectivityLabel: 'Bluetooth 5.3 · Ultra-Low Power',
    images: [
      {
        src: './images/projects/bluetooth-emv-card/rc-pcb1.png',
        caption: 'Ultra-thin Bluetooth 5.3 EMV card PCB layout (top view)',
      },
      {
        src: './images/projects/bluetooth-emv-card/rc-pcb2.png',
        caption: 'Smart EMV card PCB bottom routing and battery pads',
      },
      {
        src: './images/projects/bluetooth-emv-card/cd-pcb1.png',
        caption: 'Companion card charging dock PCB top 3D view',
      },
      {
        src: './images/projects/bluetooth-emv-card/cd-pcb2.png',
        caption: 'Companion card charging dock PCB bottom view',
      },
    ],
  },
  {
    id: 'rgb-light-panels',
    index: 21,
    title: 'IoT Decoration RGB Light Panels',
    subtitle: 'Modular Music-Synced Wi-Fi Wall Lighting',
    roleLabel: 'Hardware, Firmware & Prototyping',
    domain: 'Smart Home & IoT',
    scopes: ['Hardware & PCB', 'Firmware', 'Cloud & Mobile'],
    summary:
      'Wall-mounted modular geometric RGB light panels featuring real-time music synchronization, curated ambient lighting scenes, AWS cloud connectivity, and Flutter mobile control.',
    metrics: [
      { label: 'MCU / RF', value: 'ESP32 · Wi-Fi' },
      { label: 'Audio Mode', value: 'Real-Time Beat Sync' },
      { label: 'Cloud Sync', value: 'AWS IoT Core' },
      { label: 'Mobile App', value: 'Flutter Scene UI' },
    ],
    problemFix: {
      problem:
        'Synchronous addressable LED matrix frame rates stutter when Wi-Fi MQTT packets stall the main animation loop.',
      fix: 'Decoupled real-time beat-detection lighting frames from asynchronous AWS IoT cloud commands across modular panel tiles.',
    },
    features: [
      'Addressable RGB LED matrix animations across modular wall-mounted panels',
      'Real-time audio beat and music synchronization engine',
      'Predefined ambient themes and custom color palette scheduling',
      'AWS cloud control paired with Flutter Android application',
    ],
    technologies: ['Wi-Fi', 'AWS IoT', 'Music Sync', 'Flutter'],
    filterTags: ['Wi-Fi', 'AWS IoT', 'ESP32', 'C/C++', 'Flutter'],
    hardware: ['ESP32 Microcontroller', 'Modular Addressable RGB Panels'],
    firmware: ['C++'],
    cloud: ['AWS'],
    mobileApp: ['Flutter'],
    primaryMcu: 'ESP32',
    connectivityLabel: 'Wi-Fi · AWS · Music Sync',
    images: [
      {
        src: './images/projects/rgb-light-panels/panel-1.jpg',
        caption: 'Wall-mounted modular geometric RGB light panels illuminated',
      },
      {
        src: './images/projects/rgb-light-panels/panel-2.jpg',
        caption: 'Multi-color music-synced lighting scene on modular wall grid',
      },
      {
        src: './images/projects/rgb-light-panels/pcb-1.png',
        caption: 'ESP32 controller and addressable LED driver PCB layout',
      },
    ],
  },
  {
    id: 'rgb-night-lamp',
    index: 22,
    title: 'IoT Decoration RGB Night Lamp',
    subtitle: 'Battery-Powered Wi-Fi Smart Table Lamp',
    roleLabel: 'Hardware, Firmware & Prototyping',
    domain: 'Smart Home & IoT',
    scopes: ['Hardware & PCB', 'Firmware', 'Cloud & Mobile'],
    summary:
      'Portable battery-powered Wi-Fi RGB table lamp combining custom ESP32 hardware, smooth dimming/color firmware, Blynk cloud control, and an Android companion interface.',
    metrics: [
      { label: 'MCU / RF', value: 'ESP32 · Wi-Fi' },
      { label: 'Power Mode', value: 'Cordless Battery Pack' },
      { label: 'Cloud Sync', value: 'Blynk + Android App' },
      { label: 'Control', value: 'PWM Dimming & Scenes' },
    ],
    problemFix: {
      problem:
        'Cordless Wi-Fi RGB lamps risk visible flicker at low dim levels and rapid battery drain between active room sessions.',
      fix: 'Implemented smooth PWM color/dimming curves paired with dedicated onboard battery charging and scheduled Blynk control.',
    },
    features: [
      'Full-spectrum RGB mood lighting in a cordless battery-powered enclosure',
      'Wi-Fi remote dimming, color scenes, and timer control via Blynk & Android app',
      'Hardware power management for portable battery operation',
    ],
    technologies: ['Wi-Fi', 'Blynk Cloud', 'RGB Lighting'],
    filterTags: ['Wi-Fi', 'ESP32', 'C/C++'],
    hardware: ['ESP32 Microcontroller', 'RGB LED Array & Battery Charging Circuit'],
    firmware: ['C++'],
    cloud: ['Blynk'],
    primaryMcu: 'ESP32',
    connectivityLabel: 'Wi-Fi · Blynk',
    images: [
      {
        src: './images/projects/rgb-night-lamp/lamp-1.jpg',
        caption: 'Cordless Wi-Fi RGB Night Lamp hardware prototype',
      },
      {
        src: './images/projects/rgb-night-lamp/lamp-2.jpg',
        caption: 'Ambient warm-to-RGB color dimming test',
      },
      {
        src: './images/projects/rgb-night-lamp/lamp-3.jpg',
        caption: 'Portable night lamp illuminated in low-light setting',
      },
    ],
  },
  {
    id: 'remote-equipment-control',
    index: 23,
    title: 'Remote Equipment Control',
    subtitle: 'Wi-Fi Smart Socket & Load Switch',
    roleLabel: 'Hardware & Firmware Development',
    domain: 'Smart Home & IoT',
    scopes: ['Hardware & PCB', 'Firmware'],
    summary:
      'Wi-Fi connected smart socket engineered for safe remote equipment switching with integrated RGB state feedback and Android application control.',
    metrics: [
      { label: 'MCU / RF', value: 'ESP32 · Local Wi-Fi' },
      { label: 'Power Stage', value: 'AC Relay Load Switch' },
      { label: 'Status UI', value: 'Integrated RGB Ring' },
      { label: 'Client App', value: 'Android Control' },
    ],
    problemFix: {
      problem:
        'Remote AC load switching requires unambiguous local visual load status and reliable isolation between mains relays and low-voltage RF logic.',
      fix: 'Separated AC relay switching traces on custom ESP32 PCB hardware with synchronized RGB load-state feedback.',
    },
    features: [
      'Remote AC/equipment power switching over local Wi-Fi and Android app',
      'Integrated RGB status lighting for clear visual load state feedback',
      'Compact ESP32 control board and relay driver hardware',
    ],
    technologies: ['Wi-Fi', 'Smart Socket', 'Relay Control'],
    filterTags: ['Wi-Fi', 'ESP32', 'C/C++'],
    hardware: ['ESP32 Microcontroller', 'AC Relay & RGB Indicator Circuit'],
    firmware: ['C++'],
    primaryMcu: 'ESP32',
    connectivityLabel: 'Wi-Fi · Smart Load Control',
    images: [
      {
        src: './images/projects/remote-equipment-control/product.png',
        caption: 'Remote Equipment Control Wi-Fi smart socket enclosure render',
      },
      {
        src: './images/projects/remote-equipment-control/pcb-1.png',
        caption: 'ESP32 AC relay switching and power supply PCB (top view)',
      },
      {
        src: './images/projects/remote-equipment-control/pcb-2.png',
        caption: 'Smart load controller PCB layout (bottom view)',
      },
    ],
  },
  {
    id: 'golf-swing-coach',
    index: 24,
    title: 'Golf Swing Measurement / Mobile Coach',
    subtitle: 'Club-Mounted IMU Speed & Angle Telemetry PoC',
    roleLabel: 'Proof of Concept (Hardware & Firmware)',
    domain: 'Sports & Fitness',
    scopes: ['Hardware & PCB', 'Firmware'],
    summary:
      'Compact club-mountable Proof-of-Concept sensor unit measuring golf swing speed, club angle, and strike force via an Inertial Measurement Unit (IMU) streamed over Bluetooth.',
    metrics: [
      { label: 'Hardware', value: 'Arduino + Raspberry Pi' },
      { label: 'Motion Core', value: 'Shaft-Mounted IMU' },
      { label: 'RF Link', value: 'HM-05 Bluetooth' },
      { label: 'Stage', value: 'Hardware & FW PoC' },
    ],
    problemFix: {
      problem:
        'Bulky sensor assemblies mounted on a golf shaft alter swing weight and balance during live athlete motion capture.',
      fix: 'Reduced the shaft payload to a lightweight IMU + Arduino + HM-05 Bluetooth unit streaming raw swing telemetry to a companion Raspberry Pi.',
    },
    features: [
      'High-rate Inertial Measurement Unit (IMU) capture for club head speed and swing angle',
      'Ultra-compact form factor easily mountable onto a standard golf club shaft',
      'Wireless Bluetooth data streaming to companion processing unit',
    ],
    technologies: ['Bluetooth', 'IMU Telemetry', 'Motion Sensing'],
    filterTags: ['BLE', 'Raspberry Pi', 'Arduino', 'Python', 'C/C++'],
    hardware: [
      'Raspberry Pi',
      'Arduino',
      'HM-05 Bluetooth Module',
      'Inertial Measurement Unit (IMU)',
    ],
    firmware: ['Python', 'C++'],
    primaryMcu: 'Arduino + Raspberry Pi',
    connectivityLabel: 'Bluetooth · 6-Axis IMU',
    images: [
      {
        src: './images/projects/golf-swing-coach/block-diagram.png',
        caption: 'Golf Swing Measurement & Mobile Coach telemetry block diagram',
      },
    ],
  },
];
