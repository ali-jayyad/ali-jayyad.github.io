import {memo} from 'react';

export interface WorkbenchLiveEffectsProps {
  isDesktop: boolean;
  lampOn?: boolean;
}

/**
 * Lightweight animated workbench atmosphere layered over the pre-baked static
 * lit/unlit desk photography (all static STM32 board shadows, lamp light cone,
 * and secondary cast shadows are baked directly into the backdrop WebPs; dust
 * motes run inside the single WorkbenchDustParticles canvas).
 */
export const WorkbenchLiveEffects = memo(function WorkbenchLiveEffects({
  isDesktop,
}: WorkbenchLiveEffectsProps) {
  if (!isDesktop) {
    return (
      <div
        data-testid="workbench-live-effects"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Mobile soldering iron stand upper-right: delicate rising heat wisps */}
        <div
          style={{
            left: '85.5%',
            top: '8%',
            width: '12%',
            height: '20%',
          }}
          className="pointer-events-none absolute overflow-visible"
        >
          <span className="solder-wisp solder-wisp-1" />
          <span className="solder-wisp solder-wisp-2" />
        </div>
      </div>
    );
  }

  return (
    <div
      data-testid="workbench-live-effects"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Soldering iron stand upper-right: delicate rising flux/heat smoke wisps */}
      <div
        style={{
          left: '79.2%',
          top: '0.5%',
          width: '7.5%',
          height: '22%',
        }}
        className="pointer-events-none absolute overflow-visible"
      >
        <span className="solder-wisp solder-wisp-1" />
        <span className="solder-wisp solder-wisp-2" />
        <span className="solder-wisp solder-wisp-3" />
      </div>

      {/* Hot coffee mug lower-right: curling organic steam plumes */}
      <div
        data-testid="coffee-steam"
        style={{
          left: '86.2%',
          top: '68%',
          width: '11.5%',
          height: '22%',
        }}
        className="pointer-events-none absolute overflow-visible"
      >
        <span className="coffee-steam-base" />
        <span className="coffee-steam-plume coffee-steam-1" />
        <span className="coffee-steam-plume coffee-steam-2" />
        <span className="coffee-steam-plume coffee-steam-3" />
        <span className="coffee-steam-plume coffee-steam-4" />
        <span className="coffee-steam-plume coffee-steam-5" />
      </div>
    </div>
  );
});
