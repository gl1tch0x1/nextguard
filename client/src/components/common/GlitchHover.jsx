import React from 'react';

/**
 * Lightweight, dependency-free chromatic glitch effect.
 *
 * The previous implementation depended on the optional `powerglitch`
 * package. Keeping the effect CSS-only avoids a hard build dependency while
 * preserving the hover treatment used on the Copilot section.
 */
export const SMOOTH_HOVER_GLITCH_CONFIG = {
  playMode: 'hover',
  durationMs: 420
};

/**
 * Backwards-compatible hook. The effect is handled entirely by CSS, so this
 * only exposes a ref for callers that still use the hook API.
 */
export function useSmoothGlitch() {
  const ref = React.useRef(null);
  return {
    ref,
    startGlitch: () => {},
    stopGlitch: () => {}
  };
}

export default function GlitchHover({
  children,
  className = '',
  style = {},
  as: Tag = 'span'
}) {
  return (
    <Tag
      className={`glitch-hover-wrapper glitch-hover-css ${className}`.trim()}
      style={{ display: 'inline-block', cursor: 'pointer', ...style }}
    >
      {children}
    </Tag>
  );
}
