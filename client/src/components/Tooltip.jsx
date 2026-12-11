import React, { useState, useRef, useEffect } from 'react';

// Shared warm-state tracker so subsequent tooltips open instantly (Emil's rule)
let lastTooltipClosedAt = 0;

function Tooltip({ content, children }) {
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const timerRef = useRef(null);

  const handleEnter = () => {
    clearTimeout(timerRef.current);
    const recentlyOpen = Date.now() - lastTooltipClosedAt < 500;
    if (recentlyOpen) {
      setInstant(true);
      setOpen(true);
    } else {
      setInstant(false);
      timerRef.current = setTimeout(() => setOpen(true), 360);
    }
  };

  const handleLeave = () => {
    clearTimeout(timerRef.current);
    if (open) {
      lastTooltipClosedAt = Date.now();
    }
    setOpen(false);
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <span
      className="zi-tooltip-wrap"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onFocus={handleEnter}
      onBlur={handleLeave}
    >
      {children}
      {open && content && (
        <span
          className="zi-tooltip-bubble"
          role="tooltip"
          data-instant={instant ? 'true' : 'false'}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export default Tooltip;
