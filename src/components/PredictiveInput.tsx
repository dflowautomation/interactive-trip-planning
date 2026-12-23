'use client';

import React, { useState, useRef, useEffect, useCallback, useId } from 'react';
import { createPortal } from 'react-dom';
import { MapPin, Globe } from 'lucide-react';

export interface PredictiveOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface PredictiveInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (option: PredictiveOption) => void;
  options: PredictiveOption[];
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  wrapperClassName?: string;
  iconType?: 'place' | 'country';
  emptyLabel?: string;
}

export default function PredictiveInput({
  value,
  onChange,
  onSelect,
  options,
  placeholder,
  ariaLabel,
  className = '',
  wrapperClassName = '',
  iconType = 'place',
}: PredictiveInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [dropdownRect, setDropdownRect] = useState<{
    top: number;
    left: number;
    width: number;
    openUpward: boolean;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const updatePosition = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < 230 && rect.top > 230;
    setDropdownRect({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: Math.max(rect.width, 210),
      openUpward,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const handleScrollOrResize = () => updatePosition();
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, updatePosition]);

  const safeActiveIndex = options.length > 0 ? Math.min(activeIndex, options.length - 1) : 0;

  const handleSelectOption = (option: PredictiveOption) => {
    onSelect(option);
    setIsOpen(false);
    setActiveIndex(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' && options.length > 0) {
        e.preventDefault();
        setIsOpen(true);
        setActiveIndex(0);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (options.length > 0) {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (options.length > 0) {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Enter' && options.length > 0) {
      e.preventDefault();
      handleSelectOption(options[safeActiveIndex]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === 'Tab') {
      setIsOpen(false);
    }
  };

  const renderHighlightedLabel = (label: string, query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return label;
    const idx = label.toLowerCase().indexOf(trimmed.toLowerCase());
    if (idx === -1) return label;
    return (
      <>
        {label.slice(0, idx)}
        <span className="text-accent font-bold">{label.slice(idx, idx + trimmed.length)}</span>
        {label.slice(idx + trimmed.length)}
      </>
    );
  };

  const dropdown =
    isOpen && dropdownRect && options.length > 0 && typeof document !== 'undefined'
      ? createPortal(
          <div
            id={listboxId}
            role="listbox"
            aria-label={`${ariaLabel} suggestions`}
            style={{
              position: 'fixed',
              top: dropdownRect.top,
              left: dropdownRect.left,
              width: Math.min(dropdownRect.width, window.innerWidth - 24),
              transform: dropdownRect.openUpward ? 'translateY(-100%)' : undefined,
            }}
            className="z-[70] glass-strong rounded-xl border border-border shadow-2xl overflow-hidden max-h-56 overflow-y-auto animate-fade-in"
          >
            <div className="py-1">
              {options.map((opt, idx) => {
                const isHighlighted = idx === safeActiveIndex;
                return (
                  <button
                    key={`${opt.value}-${opt.sublabel || ''}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={isHighlighted}
                    onMouseDown={(e) => {
                      // Prevent input blur before selection completes
                      e.preventDefault();
                      handleSelectOption(opt);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`w-full min-h-[38px] px-3 py-2 text-left flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                      isHighlighted
                        ? 'bg-accent/15 text-text-primary'
                        : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {iconType === 'country' ? (
                        <Globe size={13} className="text-accent flex-shrink-0" aria-hidden="true" />
                      ) : (
                        <MapPin size={13} className="text-accent flex-shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-medium truncate">
                        {renderHighlightedLabel(opt.label, value)}
                      </span>
                    </span>
                    {opt.sublabel && (
                      <span className="text-[11px] text-text-tertiary truncate flex-shrink-0 max-w-[45%]">
                        {opt.sublabel}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`relative min-w-0 ${wrapperClassName}`}>
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={isOpen && options.length > 0}
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setActiveIndex(0);
        }}
        onFocus={() => {
          setIsOpen(true);
          setActiveIndex(0);
        }}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        className={className}
      />
      {dropdown}
    </div>
  );
}
