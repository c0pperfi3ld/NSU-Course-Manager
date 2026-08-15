import React from 'react';

export default function ProgressBar({ value, label, colorClass }) {
  const safeValue = Math.min(100, Math.max(0, value || 0));
  
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
      {label && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{label}</span>}
      <div className="progress-bar" style={{ height: '8px', background: 'var(--bg-tertiary)', borderRadius: '4px', overflow: 'hidden' }}>
        <div 
          className={`progress-bar-fill ${colorClass ? colorClass : ''}`} 
          style={{ 
            width: `${safeValue}%`,
            height: '100%',
            background: colorClass ? `var(--${colorClass})` : 'var(--accent-primary)',
            transition: 'width 0.3s ease'
          }}
        ></div>
      </div>
    </div>
  );
}
