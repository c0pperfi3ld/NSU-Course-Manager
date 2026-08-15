import React, { useState, useRef, useEffect, useMemo } from 'react';
import useAppStore from '../store/useAppStore';

/**
 * Smart faculty initials input with typeahead dropdown.
 * - Type to search existing faculty by initials OR name
 * - Shows matching faculty as suggestions
 * - If no match, offers to create new faculty inline
 * - Selecting a faculty auto-fills the initials
 * - Optional callback when a new faculty is created (for opening the faculty page)
 */
export default function SmartFacultyInput({ value, onChange, onCreateNew, placeholder = 'Fac.', autoOpenCreate = false }) {
  const faculty = useAppStore(s => s.faculty);
  const addFaculty = useAppStore(s => s.addFaculty);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value || '');
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Sync external value changes
  useEffect(() => {
    setQuery(value || '');
  }, [value]);

  // Click outside to close
  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Auto-open create modal if requested
  useEffect(() => {
    if (autoOpenCreate && onCreateNew) {
      onCreateNew(query);
    }
  }, [autoOpenCreate]);

  // Build candidate list: faculty whose initials or name match the query
  const candidates = useMemo(() => {
    const q = (query || '').toLowerCase().trim();
    if (!q) {
      // Show all faculty, sorted by initials
      return [...faculty].sort((a, b) => (a.initials || '').localeCompare(b.initials || ''));
    }
    return faculty
      .filter(f =>
        (f.initials && f.initials.toLowerCase().includes(q)) ||
        (f.fullName && f.fullName.toLowerCase().includes(q))
      )
      .sort((a, b) => {
        // Exact initials match first
        const aInit = (a.initials || '').toLowerCase();
        const bInit = (b.initials || '').toLowerCase();
        if (aInit === q && bInit !== q) return -1;
        if (bInit === q && aInit !== q) return 1;
        if (aInit.startsWith(q) && !bInit.startsWith(q)) return -1;
        if (bInit.startsWith(q) && !aInit.startsWith(q)) return 1;
        return (a.initials || '').localeCompare(b.initials || '');
      })
      .slice(0, 8);
  }, [faculty, query]);

  const exactMatch = useMemo(() => {
    if (!query) return null;
    return faculty.find(f => (f.initials || '').toLowerCase() === query.toLowerCase());
  }, [faculty, query]);

  const handleSelect = (f) => {
    onChange(f.initials);
    setQuery(f.initials);
    setOpen(false);
  };

  const handleCreateNew = () => {
    if (!query.trim()) return;
    // Check if a faculty with these initials already exists
    if (exactMatch) {
      // Shouldn't happen if UI is correct, but safe fallback
      handleSelect(exactMatch);
      return;
    }
    if (onCreateNew) {
      // Let parent handle (open modal, etc.)
      onCreateNew(query.toUpperCase().slice(0, 5));
    } else {
      // Inline create
      const id = addFaculty({ initials: query.toUpperCase().slice(0, 5) });
      onChange(query.toUpperCase().slice(0, 5));
      setOpen(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIndex(i => Math.min(i + 1, candidates.length)); // +1 for "create" option
      setOpen(true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (highlightIndex < candidates.length) {
        handleSelect(candidates[highlightIndex]);
      } else {
        handleCreateNew();
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const showCreateOption = query.trim() && !exactMatch;
  const selectedFaculty = faculty.find(f => f.initials === value);

  return (
    <div className="smart-faculty-input" ref={containerRef}>
      <input
        ref={inputRef}
        className="input-inline"
        style={{ width: '70px', fontWeight: 600 }}
        placeholder={placeholder}
        value={query}
        onChange={e => {
          const v = e.target.value.toUpperCase().slice(0, 5);
          setQuery(v);
          onChange(v);
          setOpen(true);
          setHighlightIndex(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        data-tooltip="Type to search faculty — ↓ to pick, Enter to select"
      />

      {open && (
        <div className="smart-faculty-dropdown">
          {candidates.length === 0 && !showCreateOption && (
            <div className="smart-faculty-empty">
              No faculty yet. Type initials to create one.
            </div>
          )}

          {candidates.length > 0 && (
            <div className="smart-faculty-section-label">
              {query ? 'Matches' : 'All faculty'} ({candidates.length})
            </div>
          )}

          {candidates.map((f, i) => (
            <div
              key={f.id}
              className={`smart-faculty-option ${highlightIndex === i ? 'highlighted' : ''} ${selectedFaculty?.id === f.id ? 'selected' : ''}`}
              onClick={() => handleSelect(f)}
              onMouseEnter={() => setHighlightIndex(i)}
            >
              <div className="smart-faculty-option-avatar">
                {f.image
                  ? <img src={f.image} alt={f.fullName} />
                  : <span>{(f.initials || '?').slice(0, 2)}</span>
                }
              </div>
              <div className="smart-faculty-option-info">
                <div className="smart-faculty-option-name">{f.fullName || 'Unnamed'}</div>
                <div className="smart-faculty-option-meta">
                  <span className="smart-faculty-option-initials">{f.initials}</span>
                  <span className={`smart-faculty-option-category faculty-category-${(f.category || 'Full-time').toLowerCase().replace(/[^a-z]/g, '')}`}>
                    {f.category || 'Full-time'}
                  </span>
                </div>
              </div>
              {selectedFaculty?.id === f.id && (
                <span className="smart-faculty-option-check">✓</span>
              )}
            </div>
          ))}

          {showCreateOption && (
            <>
              {candidates.length > 0 && <div className="smart-faculty-divider" />}
              <div
                className={`smart-faculty-option smart-faculty-create ${highlightIndex === candidates.length ? 'highlighted' : ''}`}
                onClick={handleCreateNew}
                onMouseEnter={() => setHighlightIndex(candidates.length)}
              >
                <div className="smart-faculty-option-avatar smart-faculty-create-icon">
                  +
                </div>
                <div className="smart-faculty-option-info">
                  <div className="smart-faculty-option-name">Create new faculty</div>
                  <div className="smart-faculty-option-meta">
                    <span className="smart-faculty-option-initials">{query.toUpperCase()}</span>
                    <span style={{ color: 'var(--accent-primary)', fontSize: '0.7rem' }}>
                      Add a new profile with these initials
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
