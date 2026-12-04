import { ProfileData } from '../types/portfolio';

export const PROFILE: ProfileData = {
  name: 'Muhammad Ali Jayyad',
  title: 'Senior Embedded Systems Engineer',
  location: 'Lahore, Pakistan',
  phone: '+92 316 4532626',
  email: 'Jayyad.mehmood@gmail.com',
  linkedinHandle: 'ali-jayyad',
  linkedinUrl: 'https://www.linkedin.com/in/ali-jayyad/',
  objective:
    'Building safety-critical embedded firmware, autonomous UAV control systems, and AI-enabled IoT products across Robotics, Security, and Industrial Automation.',
  summary:
    'Senior Embedded Systems Engineer with 9+ years spanning STM32H7 UAV gimbals, marine propulsion control, medical wearables, high-voltage BMS design reviews, and end-to-end IoT products from Altium PCB capture to AWS cloud.',
  languages: ['English', 'Urdu', 'Punjabi'],
  experience: [
    {
      id: 'epazz-zenatech',
      role: 'Senior Embedded System Engineer',
      company: 'Epazz (ZenaTech / ZenaDrone)',
      companyDetail: 'ZENA · AI Autonomous UAVs & Robotics',
      companyUrl: 'https://www.zenatech.com/',
      period: '2026 – Present',
      highlights: [
        'Developing STM32H743 and STM32H753 embedded firmware in C/C++ with FreeRTOS / CMSIS-RTOS v2 for UAV gimbals, marine propulsion/steering control boards, and test instrumentation.',
        'Integrating DRV8313 three-phase BLDC drivers, GM3506 gimbal motors, TD60-80 harmonic-drive actuators, and CUAV X7 Pro / PX4 flight-controller interfaces over CAN/FDCAN and RS485.',
        'Implementing fail-safe motor and actuator logic including zero-throttle startup, RC/PWM signal validation, RS485 communication timeout shutdowns, and fault monitoring.',
        'Authoring MCU pin maps and PCB hardware interface specifications, auditing TI BQ79656-Q1 high-voltage BMS designs, and validating test-bench instrumentation and MQTT automation architectures.',
      ],
    },
    {
      id: 'mst',
      role: 'Senior Embedded System Engineer',
      company: 'MST',
      period: '2024 – 2026',
      highlights: [
        'Developed robust and efficient firmware for medical devices with emphasis on safety-critical reliability.',
        'Designed low-power, real-time embedded software adhering to industry-standard compliance.',
        'Integrated embedded hardware with IoT-enabled medical platforms over BLE, Wi-Fi, and LTE for secure remote monitoring.',
      ],
    },
    {
      id: 'ams-lead',
      role: 'Team Lead – Embedded Systems & IoT Product Development',
      company: 'AMS IoT.',
      period: '2020 – 2024',
      highlights: [
        'Managed the complete lifecycle of multiple IoT products from initial concept through production and market launch.',
        'Led cross-functional teams spanning firmware, hardware, mobile, and web engineering, plus mechanical and manufacturing partners.',
        'Architected wireless stacks (BLE, GSM, LTE, Wi-Fi), AWS IoT Core & MQTT pipelines, and Over-the-Air (OTA) firmware updates.',
      ],
    },
    {
      id: 'ams-eng',
      role: 'Embedded System Engineer',
      company: 'AMS IoT.',
      period: '2017 – 2020',
      highlights: [
        'Designed hardware circuits and developed embedded firmware for smart vehicle tracking and remote monitoring systems.',
        'Delivered production IoT hardware built on ARM Cortex-M, STM32, GSM/GPS, and CAN Bus.',
        'Executed multi-layer PCB design, hardware bring-up, debugging, and FOTA firmware delivery.',
      ],
    },
    {
      id: 'ams-intern',
      role: 'R&D Intern',
      company: 'AMS IoT.',
      period: '2017',
      highlights: [
        'Joined as one of the earliest hires during the startup phase to conduct R&D and feasibility studies.',
        'Built rapid hardware and firmware prototypes for early-stage IoT product validation.',
      ],
    },
  ],
  skillGroups: [
    {
      id: 'languages',
      title: 'Languages & RTOS',
      items: [
        'C',
        'C++',
        'Python',
        'JavaScript',
        'FreeRTOS',
        'CMSIS-RTOS v2',
        'Zephyr RTOS',
      ],
    },
    {
      id: 'mcus',
      title: 'MCUs, Control & EDA',
      items: [
        'STM32H743 / H753',
        'STM32',
        'ESP32/8266',
        'Nordic',
        'Atmel',
        'Raspberry Pi',
        'Arduino',
        'Altium Designer',
        'PX4 / UAV Control',
      ],
    },
    {
      id: 'protocols',
      title: 'Buses, RF & Actuators',
      items: [
        'CAN / FDCAN',
        'RS485',
        'BLE',
        'Wi-Fi',
        'LoRa WAN',
        'GSM',
        'GPS',
        'MQTT',
        'DRV8313 / BLDC',
      ],
    },
    {
      id: 'aws',
      title: 'Cloud, Test & Workflow',
      items: [
        'AWS IoT Core',
        'Dynamo DB',
        'Cognito Services',
        'IAM',
        'USB CDC / UART',
        'Git / Bitbucket',
        'Jira & Confluence',
      ],
    },
  ],
  education: [
    {
      degree: 'BS Electrical Engineering',
      institution: 'The University of Lahore, Lahore',
      period: '2012 – 2017',
    },
    {
      degree: 'Intermediate in Pre-Engineering',
      institution: 'Punjab College of Science, Lahore',
      period: '2010 – 2012',
    },
  ],
  certifications: [
    {
      title: 'Training on PLC and HMI',
      issuer: 'AMS Power & Industrial Engineering (Pvt.) Ltd.',
    },
    {
      title: 'PLC Workshop',
      issuer: 'Mechatronics Engineering Solutions',
    },
  ],
};
