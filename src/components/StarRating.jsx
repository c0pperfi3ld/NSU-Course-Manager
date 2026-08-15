import React, { useState } from 'react';

/**
 * Reusable star rating component.
 * Props:
 *   value: number (0-5, supports halves)
 *   onChange: function (newValue) => void — if omitted, read-only
 *   size: 'sm' | 'md' | 'lg'
 *   label: optional label shown next to stars
 *   showValue: boolean — show numeric value
 *   readOnly: boolean
 */
export default function StarRating({ value = 0, onChange, size = 'md', label, showValue = false, readOnly = false }) {
  const [hover, setHover] = useState(null);

  const display = hover != null ? hover : value;
  const isInteractive = !readOnly && typeof onChange === 'function';

  const handleClick = (e, starIndex) => {
    if (!isInteractive) return;
    e.stopPropagation();
    // Click on left half = half star, right half = full star
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const isHalf = x < rect.width / 2;
    const newVal = isHalf ? starIndex + 0.5 : starIndex + 1;
    onChange(newVal);
  };

  return (
    <div className={`star-rating star-rating-${size}`} onClick={e => e.stopPropagation()}>
      {label && <span className="star-rating-label">{label}</span>}
      <div className="star-rating-stars" onMouseLeave={() => setHover(null)}>
        {[0, 1, 2, 3, 4].map(i => {
          const filled = display >= i + 1;
          const half = !filled && display >= i + 0.5;
          return (
            <button
              key={i}
              type="button"
              className={`star-btn ${filled ? 'filled' : ''} ${half ? 'half' : ''} ${isInteractive ? 'interactive' : ''}`}
              onClick={e => handleClick(e, i)}
              onMouseMove={e => {
                if (!isInteractive) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const isHalf = x < rect.width / 2;
                setHover(isHalf ? i + 0.5 : i + 1);
              }}
              disabled={!isInteractive}
              data-tooltip={isInteractive ? `${display} / 5 — click left half for 0.5, right half for 1` : `${value} / 5`}
            >
              <svg viewBox="0 0 24 24" width="100%" height="100%">
                <defs>
                  <linearGradient id={`half-${i}`}>
                    <stop offset="50%" stopColor="currentColor" />
                    <stop offset="50%" stopColor="var(--bg-tertiary)" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                  fill={filled ? 'currentColor' : half ? `url(#half-${i})` : 'var(--bg-tertiary)'}
                  stroke="currentColor"
                  strokeWidth="0.5"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          );
        })}
      </div>
      {showValue && (
        <span className="star-rating-value">
          {value > 0 ? value.toFixed(1) : '—'}
          <span className="star-rating-max">/5</span>
        </span>
      )}
    </div>
  );
}
