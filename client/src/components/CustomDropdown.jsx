import React, { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomDropdown({
  options = [],
  value = '',
  onChange,
  placeholder = 'Select option',
  label = null,
  variant = 'default',
  className = '',
  id: providedId
}) {
  const autoId = useId();
  const id = providedId || autoId;
  const listboxId = `${id}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const triggerRef = useRef(null);

  const normalized = options.map((opt) =>
    typeof opt === 'object' ? opt : { value: opt, label: String(opt) }
  );

  const selectedIndex = normalized.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? normalized[selectedIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const openMenu = () => {
    setIsOpen(true);
    setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
  };

  const closeMenu = (restoreFocus = false) => {
    setIsOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const selectOption = (opt) => {
    if (onChange) onChange({ target: { value: opt.value } });
    closeMenu(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        closeMenu(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        setHighlightedIndex((prev) => (prev + 1) % normalized.length);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
      } else {
        setHighlightedIndex((prev) => (prev - 1 + normalized.length) % normalized.length);
      }
      return;
    }

    if (e.key === 'Home' && isOpen) {
      e.preventDefault();
      setHighlightedIndex(0);
      return;
    }

    if (e.key === 'End' && isOpen) {
      e.preventDefault();
      setHighlightedIndex(normalized.length - 1);
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) {
        openMenu();
      } else if (highlightedIndex >= 0 && normalized[highlightedIndex]) {
        selectOption(normalized[highlightedIndex]);
      }
    }
  };

  const isBare = variant === 'search';

  return (
    <div className={`zi-dropdown ${className}`} ref={wrapperRef}>
      {label && (
        <label htmlFor={id} className="zi-label">
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        className={`zi-dropdown-trigger${isBare ? ' zi-dropdown-trigger-bare' : ''}`}
        onClick={() => (isOpen ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
      >
        <span className={`zi-dropdown-value${!selectedOption ? ' zi-dropdown-placeholder' : ''}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown className="zi-dropdown-chevron" size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          className="zi-dropdown-menu"
          role="listbox"
          aria-labelledby={label ? id : undefined}
        >
          {normalized.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <div
                key={`${opt.value}-${idx}`}
                role="option"
                aria-selected={isSelected}
                data-highlighted={isHighlighted ? 'true' : 'false'}
                className="zi-dropdown-option"
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => selectOption(opt)}
              >
                <span>{opt.label}</span>
                {isSelected && <Check size={15} strokeWidth={2} aria-hidden="true" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
