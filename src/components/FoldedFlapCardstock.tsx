import {memo} from 'react';
import foldedFlapCollageImg from '../assets/images/folded_flap_collage.webp';

export const FoldedFlapCardstock = memo(function FoldedFlapCardstock({
  embedded = false,
}: {
  embedded?: boolean;
}) {
  return (
    <div
      data-testid={embedded ? undefined : 'folded-flap-cardstock'}
      className={`${
        embedded ? 'paper-grain-insert-fast' : 'paper-grain-insert'
      } relative h-full w-full overflow-hidden rounded-l-[18px] border border-r-0 border-[#1A2A1E]/25 ${
        embedded ? '' : 'shadow-[-8px_12px_24px_rgba(2,10,8,0.36)]'
      }`}
    >
      {/* Pre-baked green cardstock engineering doodles & ink marks (zero live CSS filters/masks/blends) */}
      <img
        src={foldedFlapCollageImg}
        alt="Hand-drawn engineering doodles for gimbal, SmartTee, wearable, vehicle tracker, and solar camper projects"
        draggable={false}
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover opacity-[0.95]"
      />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-gradient-to-l from-[#0C2616]/25 to-transparent" />
      <span className="pointer-events-none absolute top-5 left-3 font-cover-mono text-[9.5px] font-semibold tracking-[0.26em] text-[#1D1E1C]/75 vertical-perforation">
        COMPANIES
      </span>
    </div>
  );
});

export default FoldedFlapCardstock;
