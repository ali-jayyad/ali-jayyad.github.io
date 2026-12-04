import { motion } from 'motion/react';
import { User } from 'lucide-react';
import { PROFILE } from '../data/profile';

const KEY_METRICS = [
  {
    value: '24',
    label: 'Hardware & IoT Projects',
    detail: 'UAVs, medical wearables, BMS & smart hardware',
  },
  {
    value: '9+ Yrs',
    label: 'Embedded Leadership',
    detail: 'Senior Engineer at Epazz (ZenaTech) · ex-MST & AMS IoT',
  },
  {
    value: '8+',
    label: 'Buses & RF Stacks',
    detail: 'CAN/FDCAN, RS485, BLE 5.3, Wi-Fi 6, LTE-M, LoRaWAN, UWB',
  },
  {
    value: 'Full Stack',
    label: 'Silicon to Cloud Delivery',
    detail: 'STM32H7, Altium PCB, FreeRTOS, PX4 & AWS IoT',
  },
];

export function Hero() {
  return (
    <section id="top" className="relative border-b border-white/[0.1] bg-transparent">
      <div className="mx-auto max-w-6xl px-6 pt-14 pb-16 lg:pt-20 lg:pb-22">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl"
        >
          {/* Portrait Photo Placeholder + Identity Kicker */}
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div
              data-testid="portrait-placeholder"
              aria-label="Portrait photo placeholder for Muhammad Ali Jayyad"
              className="relative flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-[14px] border-[1.5px] border-dashed border-[#E5A93C]/55 bg-[#131417]/95 shadow-[4px_4px_0_0_#23252C]"
            >
              {/* Technical corner ticks */}
              <span
                aria-hidden="true"
                className="absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#E5A93C]/70"
              />
              <span
                aria-hidden="true"
                className="absolute right-1.5 bottom-1.5 h-2 w-2 border-r border-b border-[#E5A93C]/70"
              />
              <User className="h-8 w-8 text-zinc-500" aria-hidden="true" />
              <span className="mt-1.5 font-mono text-[10px] tracking-wide text-zinc-400">
                Photo Slot
              </span>
            </div>

            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-zinc-400">
                <span>{PROFILE.location}</span>
                <span className="text-zinc-600" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#E5A93C]">Epazz / ZenaTech</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-zinc-200">
                {PROFILE.title}
              </p>
              <p className="mt-0.5 text-xs text-zinc-400">
                Autonomous UAVs · Embedded Firmware · Altium PCB · AWS IoT
              </p>
            </div>
          </div>

          {/* Oversized Architectural Name Lockup */}
          <h1 className="mt-8 font-display text-4xl font-bold tracking-tight text-zinc-50 sm:text-6xl lg:text-[4.5rem] lg:leading-[1.01] text-balance">
            Muhammad Ali{' '}
            <span className="block text-[#E5A93C]">Jayyad</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-200 sm:text-lg">
            {PROFILE.summary}
          </p>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400">
            {PROFILE.objective}
          </p>
        </motion.div>

        {/* Full-Width 4-Column KPI Strip Below Hero */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-white/[0.1] pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {KEY_METRICS.map((metric) => (
            <div key={metric.label} className="flex flex-col">
              <span className="font-mono text-2xl font-semibold tracking-tight text-zinc-50 tabular-nums">
                {metric.value}
              </span>
              <span className="mt-1 text-sm font-medium text-zinc-200">{metric.label}</span>
              <span className="mt-1 text-xs leading-relaxed text-zinc-400">{metric.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
