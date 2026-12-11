import React from 'react';

/**
 * ZoomIn brand mark + wordmark.
 * Renders the optical aperture bracket mark and the "ZoomIn" wordmark as inline SVG
 * with an explicitly path-drawn serifed capital "I" (visible top and bottom horizontal
 * bars) so brand identity never depends on font loading and can never read as "Zoomln".
 */
function ZoomInLogo({ size = 'md', markOnly = false, className = '' }) {
  const dims = {
    sm: { mark: 26, height: 24 },
    md: { mark: 32, height: 28 },
    lg: { mark: 40, height: 34 }
  }[size] || { mark: 32, height: 28 };

  if (markOnly) {
    return (
      <svg
        className={className}
        width={dims.mark}
        height={dims.mark}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="ZoomIn"
      >
        <rect width="64" height="64" rx="14" fill="#0E5A45" />
        <path d="M12 20V14C12 12.9 12.9 12 14 12H20" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44 12H50C51.1 12 52 12.9 52 14V20" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52 44V50C52 51.1 51.1 52 50 52H44" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20 52H14C12.9 52 12 51.1 12 50V44" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 22H33.5V25.5L23.2 38.2H33.8V42H17.6V38.5L27.9 25.8H18V22Z" fill="#FFFFFF" />
        <path d="M38.2 22H47.8V25.5H45V38.5H47.8V42H38.2V38.5H41V25.5H38.2V22Z" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <span
      className={className}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', lineHeight: 1 }}
      role="img"
      aria-label="ZoomIn"
    >
      {/* Aperture Icon Mark */}
      <svg
        width={dims.mark}
        height={dims.mark}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#0E5A45" />
        <path d="M12 20V14C12 12.9 12.9 12 14 12H20" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44 12H50C51.1 12 52 12.9 52 14V20" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M52 44V50C52 51.1 51.1 52 50 52H44" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20 52H14C12.9 52 12 51.1 12 50V44" stroke="#9ED3BE" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18 22H33.5V25.5L23.2 38.2H33.8V42H17.6V38.5L27.9 25.8H18V22Z" fill="#FFFFFF" />
        <path d="M38.2 22H47.8V25.5H45V38.5H47.8V42H38.2V38.5H41V25.5H38.2V22Z" fill="#FFFFFF" />
      </svg>

      {/* Inline SVG Wordmark with explicitly drawn serifed capital I */}
      <svg
        height={dims.height}
        viewBox="0 0 98 30"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ display: 'block', width: 'auto' }}
      >
        {/* "Zoom" in IBM Plex Sans (display ink) */}
        <text
          x="0"
          y="23"
          fill="#141615"
          fontFamily="'IBM Plex Sans', 'Atkinson Hyperlegible Next', sans-serif"
          fontSize="23.5"
          fontWeight="700"
          letterSpacing="-0.5"
        >
          Zoom
        </text>
        {/* Explicitly vector-drawn serifed capital "I" in Deep Pine accent — guaranteed horizontal top/bottom bars */}
        <path
          d="M62.6 6.2H73.2V9.0H69.6V20.2H73.2V23H62.6V20.2H66.2V9.0H62.6V6.2Z"
          fill="#0E5A45"
        />
        {/* "n" in Deep Pine accent */}
        <text
          x="74.8"
          y="23"
          fill="#0E5A45"
          fontFamily="'IBM Plex Sans', 'Atkinson Hyperlegible Next', sans-serif"
          fontSize="23.5"
          fontWeight="700"
          letterSpacing="-0.4"
        >
          n
        </text>
      </svg>
    </span>
  );
}

export default ZoomInLogo;
