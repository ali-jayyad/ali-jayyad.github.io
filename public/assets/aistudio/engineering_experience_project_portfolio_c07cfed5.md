# Engineering Experience & Project Portfolio
## Resume Source Document — Muhammad Ali Jayyad

> **Purpose:** A detailed source document for preparing a technical resume, LinkedIn profile, project portfolio, and interview preparation.
>
> **Evidence rule:** This document separates completed implementation and testing from design reviews, research, and work that remains in progress. Do not present proposed specifications or planned features as completed product functionality.

---

## 1. Professional Profile

**Working professional positioning:** Embedded Systems / Firmware Engineer  
**Profile title appearing in internal work profile:** Senior Embedded Systems Engineer  
**Specialization:** Embedded firmware, microcontroller-based control systems, UAV systems, motor and actuator control, sensor integration, electronics validation, and electromechanical system integration.

### Resume-ready professional summary

Embedded Systems Engineer experienced in developing and integrating microcontroller-based control and monitoring systems for UAV, robotics, propulsion, and test-equipment applications. Hands-on work includes STM32H7 and Arduino firmware, C/C++ development, FreeRTOS-based applications, sensor and actuator drivers, BLDC motor-control interfaces, CAN/FDCAN and RS485 communication, load-cell instrumentation, data acquisition, and hardware/firmware troubleshooting.

Experienced in taking engineering tasks across the development cycle: reviewing system requirements and schematics, defining MCU interfaces and pin mappings, implementing firmware, integrating real hardware, debugging electrical and communication issues, validating system behaviour, and preparing engineering documentation and user manuals. Project work also includes gimbal stabilization systems, PX4-connected platforms, automated drone-handling machinery, battery-management-system design reviews, and drone acoustic-noise research.

*This summary is based on the available conversation history and accessible project records. Adjust the title and seniority to match the formal employment title used by the employer.*

---

## 2. Core Technical Skills

### Embedded firmware and microcontrollers
- C and C++ for embedded firmware development.
- STM32 microcontrollers, particularly STM32H743 and STM32H753 families.
- STM32 HAL, peripheral configuration, GPIO, timers, PWM, input capture, interrupts, ADC, SPI, I2C, UART, USB CDC, FDCAN.
- FreeRTOS and CMSIS-RTOS v2 task-based firmware.
- Arduino Uno and Arduino-based test and measurement firmware.
- Driver development, application-layer firmware, state machines, fault handling, watchdog/timeouts, and safe startup/shutdown behaviour.
- Firmware configuration, debugging, hardware bring-up, and version control with Git.

### Communication and integration
- CAN / FDCAN, including integration with external CAN transceivers and CAN-connected motor controllers.
- RS485 serial communication with motor controllers.
- UART, USB CDC, SPI, I2C, PWM, and RC/PWM signal capture.
- MQTT topic and message architecture for connected machine systems.
- PX4 flight-controller integration concepts and CUAV X7 Pro interfaces.
- Serial telemetry and CSV data streaming to PC applications.

### Motor, actuator, and motion control
- BLDC and gimbal motor control interfaces.
- DRV8313 three-phase motor-driver integration.
- GM3506 gimbal motors.
- PWM phase sequencing, enable/disable control, direction and rotation verification.
- Harmonic-drive actuator integration, including TD60-80 family command/feedback interfaces.
- Linear actuator coordination, limit-switch feedback, interlocks, and synchronized actuator groups.
- Motor startup sequencing, throttle ramping, direction interlocks, communication-loss handling, and emergency-stop behaviour.

### Sensors, instrumentation, and data acquisition
- IMUs, including MPU6050/GY-87 class devices.
- Magnetic encoders, including AS5048A interface definition.
- Magnetometer integration planning and heading-estimation considerations.
- HX711 load-cell ADC and load-cell calibration.
- Flow-sensor pulse measurement.
- Hall-effect / magnetic position sensing, limit switches, and actuator feedback.
- ADC selection and comparison, including HX711, ADS1232, and ADS1256 research.
- Measurement stability, drift diagnosis, noise, calibration, repeatability, and fault isolation.

### Hardware engineering and validation
- MCU pin mapping and peripheral allocation.
- Embedded hardware interface specifications and PCB design handoff documentation.
- Review of power, signal-level, protection, grounding, connector, and test-point requirements.
- Schematic and datasheet review.
- Hardware/firmware integration and bench testing.
- System-level verification, test procedures, commissioning, and engineering reports.

### Tools and engineering workflow
- STM32CubeIDE / STM32CubeMX workflow (based on STM32 peripheral configuration and firmware tasks).
- Git and Bitbucket.
- Jira and Confluence for engineering task tracking and technical documentation.
- Ubuntu/Linux command-line development and USB/serial troubleshooting.
- Python for test/demo tooling and technical workflow support where applicable.
- Excel Data Streamer and CSV-based test data capture.
- Technical documentation in Markdown and engineering reports.

**Skill-level caution:** The project record supports hands-on use of the technologies named in implementation and test work. It does not establish proficiency level, years of experience, or formal certification for each tool.

---

## 3. Selected Engineering Projects

## Project 1 — IQ-Nano Three-Axis Gimbal Control System

**Domain:** UAV / camera stabilization / embedded motor control  
**Role description:** Embedded Firmware and Hardware Integration Engineer  
**Project period evidenced:** 2026  
**Overall evidence:** Firmware and driver work, real-hardware motor testing, PCB hardware specification, and mechanical design review.

### System overview
Development and engineering review of a three-axis camera gimbal with Roll, Pitch, and Yaw axes. The project uses an STM32H743-based controller and three brushless gimbal motors, with motor drivers, inertial sensing, and absolute encoder interfaces.

### Work performed
- Implemented firmware drivers for the sensors and actuators used by the gimbal and verified the driver implementation with actual hardware.
- Integrated three DRV8313 three-phase motor drivers with three GM3506 gimbal motors.
- Implemented and verified motor phase sequencing and rotation using the actual driver and motor hardware.
- Supported independent motor-axis operation, driver enable/disable, and rotation-direction control.
- Reviewed stabilization behaviour and collaborated with the mechanical team when testing exposed mechanical stability issues.
- Prepared a hardware design specification based on the validated proof-of-concept and existing firmware pin assignments.
- Defined the STM32H743VIT6 controller baseline and MCU pin map.
- Documented Roll/Pitch/Yaw motor-driver PWM/timer interfaces, driver control and feedback signals, three AS5048A absolute encoder interfaces, shared SPI and individual chip-selects, and payload IMU I2C interface.
- Documented USB CDC, UART service/debug, CAN flight-controller communication, SWD programming/debugging, status LEDs, buttons, connector groups, and test-point requirements.
- Reviewed mechanical CAD and design inputs from the Taiwan team and prepared recommendations around encoder availability, IMU mounting and alignment, cable routing, centre of gravity, and adjustable mechanical joints.

### Technologies and components
- STM32H743VIT6 / Cortex-M7
- C/C++ embedded firmware
- DRV8313 three-phase motor drivers
- GM3506 BLDC gimbal motors
- AS5048A magnetic absolute encoders (interface specification)
- IMU over I2C
- SPI, I2C, PWM/timers, USB CDC, UART, CAN, SWD
- Jira, Confluence, CAD review inputs, hardware specification documentation

### Resume-ready bullets
- Developed and hardware-verified embedded drivers for sensors and actuators in an STM32-based three-axis gimbal controller.
- Integrated three DRV8313 motor drivers with three GM3506 gimbal motors and verified phase sequencing and motor rotation on physical hardware.
- Authored the gimbal controller PCB hardware specification, including MCU pin mapping and motor, encoder, IMU, communication, debug, connector, and test interfaces.
- Reviewed gimbal mechanical CAD and identified integration risks involving encoder feedback, IMU mounting, cable-induced imbalance, centre of gravity, and mechanical adjustability.

### Status and qualification
- **Completed:** Sensor/actuator driver implementation and hardware verification; DRV8313/GM3506 integration and rotation verification; PCB hardware specification.
- **Review / follow-up engineering:** Mechanical recommendations and further stabilization validation.
- Do not claim the final gimbal achieved a particular angular accuracy, stabilization bandwidth, or vibration performance unless separate test results confirm it.

**Internal references**
- Jira: https://epazz.atlassian.net/browse/ZDIQN-186
- Gimbal PCB specification: https://epazz.atlassian.net/wiki/spaces/ZIN/pages/6916866098/3-Axes+Gimbal+PCB+specs
- Mechanical design review: https://epazz.atlassian.net/wiki/spaces/ZIN/pages/7192903681/Gimbal+Mechanical+Design+Review

---

## Project 2 — IQ-Glider Embedded Control Board and Propulsion / Steering Integration

**Domain:** Marine / autonomous platform / embedded control  
**Role description:** Embedded Firmware Engineer  
**Project period evidenced:** 2026  
**Overall evidence:** STM32H753 firmware development, motor safety logic, actuator communication, and PX4/control-board integration work.

### System overview
An STM32H753-based control board acts as an interface between a CUAV X7 Pro flight controller running PX4 and propulsion/steering motor controllers. The work includes control input processing, propulsion safety, steering actuator communication, and system integration.

### Work performed
- Developed firmware for STM32H753ZI using STM32 HAL and CMSIS-RTOS v2 / FreeRTOS task architecture.
- Worked with RC/PWM input capture for throttle and steering command inputs.
- Implemented safe motor startup at zero throttle.
- Implemented RC/PWM signal validation to detect invalid, missing, or out-of-range commands.
- Implemented RS485 communication timeout handling; communication loss commands the motors to zero throttle and moves the firmware to a safe state.
- Implemented motor-controller fault monitoring and immediate throttle shutdown for critical failures.
- Worked on controlled throttle ramping, direction-change interlocks, emergency-stop behaviour, and recovery requirements.
- Developed and integrated a TD60-80 harmonic-drive actuator driver for steering, including initialization, enable/disable, fault reset, position command/feedback, timeout/error handling, and movement test cases.
- Investigated and configured CAN/FDCAN communication, including 1 Mbps Classic CAN communication with actuator controllers.
- Worked on PX4 integration requirements for the CUAV X7 Pro and the custom control-board interface.

### Technologies and components
- STM32H753ZI
- C/C++, STM32 HAL
- FreeRTOS / CMSIS-RTOS v2
- PWM input capture, timers, interrupts
- RS485
- CAN / FDCAN and CAN transceivers
- TD60-80 harmonic-drive actuator
- CUAV X7 Pro, PX4, QGroundControl
- Git / Bitbucket

### Resume-ready bullets
- Developed STM32H753 embedded firmware for propulsion and steering control, integrating RC/PWM inputs and motor-controller communication.
- Implemented fail-safe motor command handling, including zero-throttle startup, PWM validation, RS485 timeout detection, motor-fault response, and immediate throttle shutdown.
- Developed a CAN-based driver interface for a TD60-80 harmonic-drive actuator, covering initialization, enable/disable, fault reset, position commands, feedback, and communication error handling.
- Worked on the control-board interface between a CUAV X7 Pro/PX4 flight controller and external propulsion and steering systems.

### Status and qualification
- **Implemented / verified:** Safe startup, PWM validation, RS485 timeout response, motor fault monitoring, and immediate zero-throttle shutdown were documented as completed.
- **In progress / integration scope:** Broader safety handling, steering control, PX4 integration, and system-level acceptance.
- Do not claim complete vessel autonomy, full PX4 vehicle certification, or final field validation unless separately evidenced.

**Internal references**
- Jira: https://epazz.atlassian.net/browse/IG-30
- Jira: https://epazz.atlassian.net/browse/IG-71
- Jira: https://epazz.atlassian.net/browse/IG-80
- Control-board feature documentation: https://epazz.atlassian.net/wiki/spaces/IQGlider/pages/7039877122/Control+Board+Features

---

## Project 3 — Gasoline Engine Thrust Test Bench and Data Acquisition System

**Domain:** Test engineering / instrumentation / embedded measurement  
**Role description:** Embedded Firmware and Test-System Integration Engineer  
**Project period evidenced:** September 2026  
**Overall evidence:** Hardware debugging, calibration, testing on two boards, application workflow validation, and handover to the test team.

### System overview
An Arduino Uno-based gasoline engine test-bench control and measurement system for thrust and flow monitoring. The setup combines a 300 kg load cell, HX711 ADC, flow sensor, GY-87/MPU6050 IMU, I2C LCD, serial telemetry, and a desktop dashboard / Excel-based data workflow.

### Work performed
- Developed and improved Arduino firmware for load-cell measurement, flow sensing, serial data output, and test-bench operation.
- Configured serial communication at 57,600 baud and a 10 Hz data output target for Excel Data Streamer.
- Implemented the required sensor-channel output and persistent channel labels for test data capture.
- Worked on startup tare, calibration, zero stability, measurement repeatability, and recovery behaviour.
- Debugged board-level issues with the Sharjah testing team, including wiring, shorts, continuity, and individual module checks.
- Identified and resolved a missing ground connection on the HX711 ADC module that caused load-reading drift.
- Earlier troubleshooting also identified an HX711 clock-line short to ground.
- Tested two control boards using the updated firmware and dashboard application for real-time thrust monitoring and data recording.
- Validated the end-to-end workflow from calibration and measurement through CSV recording/export.
- Prepared user and technical manuals and handed over the complete setup to the testing team through a live demonstration.

### Technologies and components
- Arduino Uno
- C/C++ / Arduino firmware
- HX711 24-bit load-cell ADC
- 300 kg, 2 mV/V load cell
- Flow sensor and pulse measurement
- GY-87 / MPU6050 IMU
- I2C LCD
- UART / USB serial
- Excel Data Streamer
- Desktop dashboard and CSV data recording

### Results and engineering observations
- Two control boards were tested with the updated firmware and dashboard.
- The complete calibration, measurement, and recording workflow was demonstrated to the testing team.
- The 300 kg load cell produces a relatively small full-scale signal (approximately 10 mV in the reviewed setup); the estimated measurement error was approximately 50–150 g. This is a hardware limitation, not a claimed firmware accuracy figure.
- Resolving the missing HX711 ground connection improved measurement stability.

### Resume-ready bullets
- Developed and validated Arduino-based firmware for a gasoline engine thrust test bench integrating load-cell, flow, and IMU measurements.
- Diagnosed and resolved HX711 hardware grounding and signal issues that caused load-measurement drift.
- Tested two control boards with a real-time monitoring dashboard and CSV data-recording workflow.
- Completed calibration and system validation, prepared operating documentation, and handed over the test setup to the testing team through a live demonstration.

**Internal references**
- Jira: https://epazz.atlassian.net/browse/ZDCB-490
- User manual: https://epazz.atlassian.net/wiki/spaces/CB/pages/6955008001/Thrust+Tester+-+User+Manual
- Firmware documentation: https://epazz.atlassian.net/wiki/spaces/CB/pages/7077003265/Thrust+Tester+-+Firmware+Documentation

---

## Project 4 — Custom Battery Management System (BMS) Design and Firmware Review

**Domain:** Battery systems / electronics validation / embedded firmware audit  
**Role description:** Embedded Systems and Hardware Review Engineer  
**Project period evidenced:** September 2026  
**Overall evidence:** Completed design-level and firmware review; physical hardware was not available for bench validation.

### System overview
A custom battery-management design based on the Texas Instruments BQ79656-Q1 battery-monitoring AFE, modified for a high-voltage battery configuration described in the project as 24S / 100 V, with the reviewed implementation described as a 20S configuration. This discrepancy is retained here because it was part of the design-review scope and should be reconciled before making a precise product claim.

### Work performed
- Reviewed the custom BMS schematic against the BQ79656-Q1 datasheet and reference design.
- Reviewed battery-cell measurement paths, voltage ranges, supply rails, protection circuits, component ratings, cell balancing, temperature/current monitoring, communication, and AFE configuration.
- Reviewed firmware initialization, configuration, cell-voltage acquisition, diagnostics, balancing, and fault-handling logic.
- Identified major software issues involving state-of-charge/current integration, current sign conventions, calibration and unit definitions, arithmetic overflow, and boundary handling.
- Identified missing or incomplete protective actuation, AFE communication-loss handling, invalid-measurement handling, CAN/UART timeout and scheduling behaviour, and EEPROM/configuration handling.
- Documented the difference between monitoring/telemetry functionality and a complete safety-capable BMS with autonomous protective action.
- Prepared findings and recommendations for hardware and firmware changes before PCB fabrication and physical testing.

### Technologies and components
- TI BQ79656-Q1 battery-monitoring AFE
- Battery cell-voltage monitoring and balancing concepts
- Embedded C firmware review
- CAN / UART communication
- Schematic and datasheet review
- Protection and fault-handling architecture
- Technical audit and validation documentation

### Resume-ready bullets
- Conducted a design-level and firmware review of a custom high-voltage BMS based on the TI BQ79656-Q1.
- Audited cell-monitoring, balancing, sensing, communication, configuration, and protection-related implementation against the AFE datasheet and reference design.
- Identified critical SOC calculation, current-measurement, overflow, communication fault-handling, and missing protective-actuation issues.
- Produced engineering findings and corrective recommendations ahead of hardware fabrication and bench validation.

### Status and qualification
- **Completed:** Design and firmware assessment and issue documentation.
- **Not performed:** Physical battery-pack or BMS hardware testing, because the hardware and battery packs were unavailable.
- Do not claim that the BMS was fully validated, certified, or proven safe in hardware.

**Internal reference**
- Jira: https://epazz.atlassian.net/browse/ZDCB-482

---

## Project 5 — Automated Drone Attachment Machine

**Domain:** Robotics / industrial automation / electromechanical systems  
**Role description:** Embedded Systems and Controls Engineer  
**Project period evidenced:** 2026  
**Overall evidence:** System assessment, control architecture, component selection, sensor/feedback definition, firmware planning, and communication architecture.

### System overview
An automated machine that receives a drone, aligns it using precision plates and actuators, identifies and handles requested attachments, and coordinates loading/unloading operations. The system uses a multi-position tray and communicates with a control-centre application, drone, and attachment-related devices.

### Work performed
- Assessed the machine's control architecture and identified where open-loop motion needed position/state feedback.
- Worked with the mechanical team on drone alignment mechanisms, actuator selection, component identification, and control requirements.
- Defined the alignment-control concept using eight linear actuators arranged as two synchronized groups of four, with linear guides and alignment limit-switch feedback.
- Contributed to the STM32H7 firmware requirements for drone detection, actuator sequencing, synchronization, state reporting, timeout detection, driver faults, emergency-stop response, and interlocks.
- Reviewed sensor and feedback requirements for tray home/position, pickup/loading positions, drone feet, and attachment presence.
- Evaluated limit switches, Hall-effect / magnetic gear-tooth sensing, linear actuators, and position feedback components.
- Worked on the MQTT communication architecture between the attachment-machine controller, control centre, drone, and job/attachment entities.
- Helped define structured topics and message categories for commands, acknowledgements, events, state, telemetry, alarms, and availability.
- Prepared a dummy-value communication/visualization demo based on the documented protocol.

### Technologies and components
- STM32H7 embedded-control target
- Linear actuators and synchronized actuator groups
- Linear guides and alignment plates
- Limit switches and Hall-effect / magnetic position sensors
- Position feedback and interlock logic
- MQTT
- Python-based demonstration tooling
- State-machine and fault-handling design
- Jira / Confluence engineering documentation

### Resume-ready bullets
- Contributed to the embedded control architecture of an automated drone attachment-handling machine, covering drone detection, alignment, actuator sequencing, feedback, and safety interlocks.
- Defined synchronized control requirements for an eight-actuator drone alignment mechanism and its position-confirmation logic.
- Assessed sensor and limit-switch feedback to improve closed-loop machine operation and prevent downstream actions before alignment confirmation.
- Developed the MQTT topic and message architecture for communication between the machine, control centre, drone, and attachment workflow.

### Status and qualification
- **Completed / documented:** System assessment, component and feedback reviews, communication architecture, and protocol demonstration work.
- **In progress / planned:** Full production firmware implementation, final hardware choices, physical commissioning, and complete machine acceptance.
- Do not describe the entire machine as fully commissioned or production-deployed based on the available evidence.

**Internal references**
- MQTT architecture: https://epazz.atlassian.net/wiki/spaces/ZAM/pages/6853132306/MQTT+Communication+Architecture
- Major features: https://epazz.atlassian.net/wiki/spaces/ZAM/pages/6784319489/10+-+Attachment+Machine+Major+Features
- Jira alignment firmware: https://epazz.atlassian.net/browse/ZAM-41
- Jira control assessment: https://epazz.atlassian.net/browse/ZAM-45
- Jira MQTT demo: https://epazz.atlassian.net/browse/ZAM-49

---

## Project 6 — Active Noise Cancellation (ANC) Ring Feasibility for Drone Propellers

**Domain:** UAV research / acoustics / systems engineering  
**Role description:** Engineering Research and Feasibility Study  
**Project period evidenced:** September 2026  
**Overall evidence:** Technical research report and feasibility assessment; not a completed flight-ready ANC implementation.

### System overview
Research into a circumferential array of secondary acoustic sources around a drone propeller to reduce dominant tonal noise, particularly blade-passage frequency (BPF) and harmonics.

### Work performed
- Investigated the acoustic sources contributing to drone noise, including tonal propeller noise, broadband aerodynamic noise, motor/ESC noise, and structural vibration.
- Reviewed published propeller and drone ANC research and compared demonstrated laboratory results with the requirements of a compact UAV implementation.
- Evaluated reference signals such as rotor phase, tachometer, RPM, and ESC timing.
- Reviewed multi-input/multi-output (MIMO) feedforward control and adaptive algorithms such as filtered-x LMS (FxLMS).
- Assessed microphone placement, wind contamination, acoustic feedback, source spacing, spatial aliasing, weight, power, airflow interference, and changing RPM.
- Proposed a staged prototype approach using a fixed propeller test stand, multiple independently driven sources, microphone arrays, and measurements of noise, thrust, RPM, power, mass, and temperature.
- Prepared a technical report explaining the feasibility, evidence, limitations, and practical development path.

### Technologies and concepts
- Active noise control / active noise cancellation
- Blade-passage frequency and harmonics
- Rotor-synchronous reference signals
- MIMO feedforward control
- FxLMS adaptive control
- Microphone arrays and acoustic measurement
- Propeller test stands and system trade-off analysis

### Resume-ready bullets
- Conducted a technical feasibility study of an active noise-cancellation ring for UAV propellers, focusing on blade-passage tones and harmonic noise.
- Evaluated published research, MIMO feedforward and FxLMS control approaches, acoustic sensing, and rotor-synchronous reference signals.
- Assessed flight-integration trade-offs involving source count, spatial aliasing, microphone wind noise, feedback, weight, power, and aerodynamic impact.
- Produced a technical engineering report and staged prototype recommendations for laboratory validation.

### Status and qualification
- **Completed:** Research, feasibility assessment, and technical report.
- **Not claimed:** A functioning ANC ring, measured in-flight noise reduction, or flight-ready hardware.

**Internal reference**
- Jira: https://epazz.atlassian.net/browse/ZDIQN-175
- Technical report: *Active Noise Cancellation for Drone Noise — ANC Ring* (available in the project document library).

---

## 4. Additional Engineering Work and Technical Exposure

The following subjects also appear in the available engineering discussions and project records. Include them selectively depending on the job description and only claim the level of responsibility supported by your own work.

### IQ-OCTO / agricultural UAV control-board architecture
- Reviewed and discussed STM32H753 control-board pin mapping and interfaces for external subsystems.
- Project documents cover FDCAN connections to a battery BMS and motor controllers, load-cell measurement, actuator outputs, sensor inputs, and control-board features.
- Related work items include control-board requirements, firmware development, and MCU pin mapping.
- **Resume treatment:** Include as ongoing system architecture / hardware-interface work only if you can confirm your direct contribution and implementation status. Do not claim the complete control-board firmware is finished based on requirements tickets alone.

### ADC and load-cell measurement research
- Compared HX711 with higher-performance ADC options such as ADS1232 and ADS1256 for low-level load-cell measurement.
- Considered resolution, programmable gain, low-rate noise, input protection, grounding, filtering, and suitability for a 300 kg load-cell application.
- **Resume treatment:** Can be listed under instrumentation and analog measurement evaluation, not as a completed production ADC redesign.

### USB logging and embedded Linux debugging
- Worked through STM32H7 USB CDC logging and Ubuntu-side device-detection troubleshooting.
- **Resume treatment:** Add USB CDC and Linux-based embedded debugging to skills if comfortable discussing the actual setup and debugging process.

### Git and firmware project management
- Maintained STM32 firmware repositories in Bitbucket, worked with development branches, commits, and project-specific source organization.
- **Resume treatment:** Include Git and Bitbucket under tools; do not state advanced CI/CD experience unless separately confirmed.

---

## 5. Consolidated Technology Matrix

| Area | Technologies / components evidenced |
|---|---|
| MCU platforms | STM32H743, STM32H753, Arduino Uno |
| Firmware languages | C, C++ |
| RTOS | FreeRTOS, CMSIS-RTOS v2 |
| STM32 peripherals | GPIO, timers, PWM, input capture, interrupts, ADC, SPI, I2C, UART, USB CDC, FDCAN |
| Motor control | DRV8313, GM3506, TD60-80 actuator, PWM, phase sequencing, direction and enable control |
| Flight-control ecosystem | PX4, CUAV X7 Pro, QGroundControl (integration context) |
| Communication | CAN, FDCAN, RS485, UART, SPI, I2C, USB, MQTT |
| Sensors | IMU / MPU6050, magnetometer (integration scope), AS5048A (interface specification), Hall sensors, limit switches |
| Instrumentation | HX711, load cells, flow sensors, Excel Data Streamer, CSV logging |
| Battery systems | TI BQ79656-Q1, cell monitoring, balancing, SOC/current firmware review |
| Automation | Linear actuators, alignment mechanisms, position feedback, state machines, interlocks |
| Research / control | ANC, BPF, MIMO, FxLMS, acoustic measurement |
| Engineering workflow | Git, Bitbucket, Jira, Confluence, Ubuntu/Linux, technical reports and test documentation |

---

## 6. Strongest Resume Achievements

Use these as a starting point for the top half of a resume:

1. Integrated and hardware-tested three DRV8313 three-phase motor drivers with three GM3506 gimbal motors, verifying motor phase sequencing and rotation.
2. Completed a firmware-compatible STM32H743 three-axis gimbal PCB specification covering MCU pin mapping, motor drivers, absolute encoders, IMU, communication, and debug interfaces.
3. Developed embedded safety logic for an STM32H753 propulsion controller, including zero-throttle startup, PWM validation, RS485 timeout response, and motor-fault shutdown.
4. Developed and integrated a CAN-based TD60-80 actuator driver for steering command and feedback.
5. Debugged and stabilized a gasoline thrust-measurement setup by resolving HX711 grounding and signal issues; validated two boards and handed the system over with documentation and training.
6. Completed a design-level review of a TI BQ79656-Q1-based BMS and documented critical SOC, current-measurement, communication, and protection deficiencies.
7. Contributed to the control and communication architecture of an automated drone attachment machine, including synchronized alignment actuators, feedback sensors, safety interlocks, and MQTT messaging.
8. Produced a technical feasibility report for a drone propeller ANC ring, evaluating control methods and practical flight-integration constraints.

---

## 7. Suggested Resume Experience Section

**Embedded Systems Engineer — [Company Name]**  
*[Start Month/Year] – Present | [Location]*

- Develop and integrate embedded firmware for UAV, robotics, propulsion, and automated electromechanical systems using STM32H7 and Arduino platforms.
- Implement peripheral drivers, sensor interfaces, actuator control, communication protocols, and application-level state machines in C/C++.
- Integrate and debug motor drivers, BLDC motors, harmonic-drive actuators, load cells, IMUs, encoders, and position-feedback sensors.
- Develop robust control behaviour including safe startup, command validation, communication timeouts, fault detection, interlocks, and emergency-stop handling.
- Perform hardware bring-up, bench testing, calibration, troubleshooting, and system-level validation in collaboration with mechanical, electronics, and testing teams.
- Prepare hardware interface specifications, MCU pin maps, design reviews, test procedures, technical reports, and user documentation.
- Collaborate with cross-functional teams to translate system requirements and mechanical designs into embedded control and hardware-interface requirements.

**Important:** Confirm your official job title, company name, employment dates, and location before using this section. The wording above is a draft based on the project record, not a verified employment contract or HR record.

---

## 8. Information to Add Before Finalizing the Resume

The project history provides technical content, but the following personal career details are not sufficiently established in the reviewed records:

- Official current job title and employer name.
- Employment start date and previous employment history.
- Total professional experience in years/months.
- Degree, university, graduation year, and academic projects.
- Certifications and formal training.
- Exact proficiency level for C, C++, Python, STM32, RTOS, PCB tools, and CAD tools.
- Whether you personally authored all listed firmware modules or contributed as part of a team.
- Additional measurable outcomes: test duration, sampling stability, motor speed/torque, positioning accuracy, response time, communication reliability, and number of deployed units.
- Public portfolio links or sanitized code samples that can be shared with recruiters.

Avoid publishing proprietary schematics, firmware, internal Jira links, customer data, or confidential project details in a public resume.

---

## 9. Research Scope and Limitations

This portfolio was assembled from:
- Available ChatGPT conversation context and retained project discussions.
- Searchable files in the ChatGPT file/library context, including firmware notes, technical reports, and engineering reviews.
- Accessible company Jira and Confluence records, including project issues, comments, specifications, and internal documentation.

It is **not a guaranteed export of every historical chat or every file on the user's computer**. I did not inspect the user's entire local filesystem, private email, or every external account. The connected Atlassian workspace was searchable, but search results are not proof that every record in the workspace was reviewed.

Project status and technical claims should be checked against the latest source records before publication. Internal links are included for traceability and should be removed from a public resume.

---

## 10. Recommended Resume Positioning

Based on the available evidence, the strongest professional positioning is:

**Embedded Systems Engineer | STM32 Firmware | UAV & Robotics | Motor Control | Hardware Integration**

A suitable resume should prioritize:
1. STM32 firmware and real-hardware integration.
2. UAV gimbal and propulsion-control engineering.
3. CAN/RS485 communication and actuator integration.
4. Instrumentation, calibration, and test-system development.
5. Hardware specifications, design reviews, and cross-functional engineering.
6. Research and feasibility work as a secondary section.

Keep the resume focused on implemented and tested engineering outcomes. Use a separate **Selected R&D Projects** section for feasibility studies and design reviews.
