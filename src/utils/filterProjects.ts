import {
  ContactFormErrors,
  ContactFormValues,
  FilterState,
  Project,
  ProjectDomain,
} from '../types/portfolio';

export const PROJECT_DOMAINS: Array<ProjectDomain | 'All'> = [
  'All',
  'UAV & Autonomous',
  'Medical & Wearables',
  'Automotive & Fleet',
  'Power, Test & Industrial',
  'Sports & Fitness',
  'Smart Home & IoT',
];

export const TECHNOLOGY_FILTERS: string[] = [
  'All',
  'STM32',
  'ESP32',
  'Nordic',
  'Arduino',
  'BLE',
  'Wi-Fi',
  'LoRaWAN',
  'GSM/LTE',
  'CAN / FDCAN',
  'RS485',
  'USB-PD / PoE',
  'AWS IoT',
  'RTOS',
  'PX4 / UAV',
  'Altium Designer',
  'Flutter',
];

export function filterProjects(projects: Project[], state: FilterState): Project[] {
  const query = state.search.trim().toLowerCase();

  const filtered = projects.filter((project) => {
    if (state.domain !== 'All' && project.domain !== state.domain) {
      return false;
    }

    if (state.scope !== 'All' && !project.scopes.includes(state.scope)) {
      return false;
    }

    if (state.technology !== 'All') {
      const techNeedle = state.technology.toLowerCase();
      const matchesTag = project.filterTags.some(
        (tag) => tag.toLowerCase() === techNeedle
      );
      const matchesTechList = project.technologies.some((tech) =>
        tech.toLowerCase().includes(techNeedle)
      );
      if (!matchesTag && !matchesTechList) {
        return false;
      }
    }

    if (query.length > 0) {
      const searchableCorpus = [
        project.title,
        project.subtitle,
        project.roleLabel,
        project.organization ?? '',
        project.period ?? '',
        project.evidenceStatus ?? '',
        project.domain,
        project.summary,
        project.primaryMcu,
        ...project.features,
        ...project.technologies,
        ...project.filterTags,
        ...project.hardware,
        ...project.firmware,
        ...(project.cloud ?? []),
        ...(project.mobileApp ?? []),
        ...(project.designTools ?? []),
      ]
        .join(' ')
        .toLowerCase();

      const terms = query.split(/\s+/).filter(Boolean);
      const matchesAllTerms = terms.every((term) => searchableCorpus.includes(term));
      if (!matchesAllTerms) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  if (state.sort === 'title') {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (state.sort === 'complexity') {
    sorted.sort((a, b) => {
      const scoreA = a.hardware.length + a.features.length + a.technologies.length;
      const scoreB = b.hardware.length + b.features.length + b.technologies.length;
      return scoreB - scoreA || a.index - b.index;
    });
  } else {
    sorted.sort((a, b) => a.index - b.index);
  }

  return sorted;
}

export function getDomainCounts(projects: Project[]): Record<string, number> {
  const counts: Record<string, number> = { All: projects.length };
  for (const project of projects) {
    counts[project.domain] = (counts[project.domain] ?? 0) + 1;
  }
  return counts;
}

export function mapSkillToFilterTag(skill: string): string {
  const normalized = skill.trim().toLowerCase();
  const mapping: Record<string, string> = {
    'esp32/8266': 'ESP32',
    'esp32': 'ESP32',
    'stm32': 'STM32',
    'stm32h743 / h753': 'STM32',
    'nordic': 'Nordic',
    'atmel': 'Atmel',
    'microchip': 'LoRaWAN',
    'raspberry pi': 'Raspberry Pi',
    'arduino': 'Arduino',
    'altium designer': 'Altium Designer',
    'rtos': 'RTOS',
    'freertos': 'RTOS',
    'cmsis-rtos v2': 'RTOS',
    'zephyr rtos': 'RTOS',
    'px4 / uav control': 'PX4 / UAV',
    'drv8313 / bldc': 'PX4 / UAV',
    'iot core': 'AWS IoT',
    'aws iot core': 'AWS IoT',
    'dynamo db': 'AWS IoT',
    'cognito services': 'AWS IoT',
    'iam': 'AWS IoT',
    'wi-fi': 'Wi-Fi',
    'gps': 'GPS',
    'gsm': 'GSM/LTE',
    'ble': 'BLE',
    'lora wan': 'LoRaWAN',
    'mqtt': 'MQTT',
    'can': 'CAN / FDCAN',
    'can / fdcan': 'CAN / FDCAN',
    'rs485': 'RS485',
    'usb cdc / uart': 'STM32',
    'git / bitbucket': 'STM32',
    'jira & confluence': 'PX4 / UAV',
    'c': 'C/C++',
    'c++': 'C/C++',
    'python': 'Python',
  };
  return mapping[normalized] ?? skill;
}

export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const errors: ContactFormErrors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please include a brief project or role description (at least 10 characters).';
  }
  return errors;
}

export function buildMailtoUrl(recipientEmail: string, values: ContactFormValues): string {
  const subject = encodeURIComponent(
    `[Portfolio Inquiry: ${values.inquiryType}] from ${values.name.trim()}`
  );
  const body = encodeURIComponent(
    `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\nInquiry Type: ${values.inquiryType}\n\nMessage:\n${values.message.trim()}`
  );
  return `mailto:${recipientEmail}?subject=${subject}&body=${body}`;
}
