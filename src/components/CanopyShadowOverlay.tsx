import {memo} from 'react';

/**
 * Lightweight static dappled sunlight/shadow wash rendered behind the 3D journal
 * using pure CSS radial gradients (zero SVG Gaussian blur, zero mix-blend-mode cost)
 * so page turns stay silky-smooth at 60fps.
 */
export const CanopyShadowOverlay = memo(function CanopyShadowOverlay() {
  return (
    <div
      aria-hidden="true"
      style={{
        contain: 'strict',
        backgroundImage: [
          'radial-gradient(ellipse 32% 26% at 10% 14%, rgba(8, 20, 36, 0.38) 0%, transparent 72%)',
          'radial-gradient(ellipse 28% 30% at 4% 48%, rgba(8, 20, 36, 0.32) 0%, transparent 72%)',
          'radial-gradient(ellipse 30% 24% at 92% 24%, rgba(96, 148, 200, 0.11) 0%, transparent 70%)',
          'radial-gradient(ellipse 34% 28% at 90% 84%, rgba(6, 16, 30, 0.42) 0%, transparent 72%)',
          'radial-gradient(ellipse 30% 20% at 22% 90%, rgba(6, 16, 30, 0.32) 0%, transparent 70%)',
          'radial-gradient(ellipse 26% 22% at 74% 8%, rgba(102, 152, 204, 0.09) 0%, transparent 68%)',
        ].join(', '),
      }}
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
});

