import React, { useState, useMemo, useRef } from 'react';
import useAppStore from '../store/useAppStore';
import StarRating from './StarRating';
import { FACULTY_CATEGORIES, SOCIAL_PLATFORMS } from '../utils/constants';
import { calculateCourseTotal } from '../utils/scoring';

function Avatar({ faculty, size = 64 }) {
  if (faculty.image) {
    return (
      <img
        src={faculty.image}
        alt={faculty.fullName}
        className="faculty-avatar-img"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="faculty-avatar-initials"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {faculty.initials || '?'}
    </div>
  );
}

function categoryClass(category) {
  return 'faculty-category-' + (category || 'Full-time').toLowerCase().replace(/[^a-z]/g, '');
}

/**
 * Auto-derive initials from a full name.
 * "Dr. John Smith" → "JS" (skip titles)
 * "John Ronald Reuel Tolkien" → "JRT" (all words)
 * "Madonna" → "M"
 */
function autoInitials(fullName) {
  if (!fullName) return '';
  const titles = new Set(['dr', 'prof', 'mr', 'mrs', 'ms', 'miss', 'sir', 'dame', 'rev']);
  const words = fullName
    .trim()
    .split(/\s+/)
    .filter(w => !titles.has(w.toLowerCase().replace(/\.$/, '')));
  if (words.length === 0) return '';
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase();
  return words.map(w => w.slice(0, 1).toUpperCase()).join('').slice(0, 5);
}

export default function Faculty() {
  const {
    faculty, courses, selectedFacultyId,
    addFaculty, updateFaculty, deleteFaculty, selectFaculty,
  } = useAppStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const fileInputRef = useRef(null);
  const detailFileInputRef = useRef(null);

  const enrichedFaculty = useMemo(() => {
    return faculty.map(f => {
      // Auto-derive semesters from courses that have matching facultyInitials
      const matchedCourses = courses.filter(c =>
        f.initials && c.facultyInitials &&
        c.facultyInitials.toUpperCase() === f.initials.toUpperCase()
      );
      const semesters = Array.from(new Set(matchedCourses.map(c => c.semester).filter(Boolean))).sort();
      return { ...f, _matchedCourses: matchedCourses, _semesters: semesters };
    });
  }, [faculty, courses]);

  // Find unlinked courses: courses with facultyInitials that don't match any faculty
  const unlinkedByInitials = useMemo(() => {
    const facultyInitials = new Set(
      faculty.filter(f => f.initials).map(f => f.initials.toUpperCase())
    );
    const map = new Map();
    for (const c of courses) {
      if (!c.facultyInitials) continue;
      const key = c.facultyInitials.toUpperCase();
      if (facultyInitials.has(key)) continue; // already linked
      if (!map.has(key)) {
        map.set(key, { initials: c.facultyInitials, courses: [] });
      }
      map.get(key).courses.push(c);
    }
    return Array.from(map.values()).sort((a, b) => b.courses.length - a.courses.length);
  }, [faculty, courses]);

  // Create faculty from an unlinked course group
  const createFacultyFromUnlinked = (initials, courseList) => {
    const id = addFaculty({ initials });
    // Optionally pre-fill notes with course names
    if (courseList && courseList.length > 0) {
      const courseNames = courseList.map(c => `${c.courseCode || '—'}: ${c.courseTitle || 'Untitled'}`).join('\n');
      const newFaculty = useAppStore.getState().faculty.find(f => f.id === id);
      if (newFaculty) {
        useAppStore.getState().updateFaculty(id, {
          notes: `Courses taught:\n${courseNames}`,
        });
      }
    }
    selectFaculty(id);
  };

  const [sortBy, setSortBy] = useState('name');
  const [cardSize, setCardSize] = useState(260);
  const [thumbSize, setThumbSize] = useState(72);

  const filtered = useMemo(() => {
    let list = [...enrichedFaculty];
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(f =>
        (f.fullName && f.fullName.toLowerCase().includes(s)) ||
        (f.initials && f.initials.toLowerCase().includes(s)) ||
        (f.email && f.email.toLowerCase().includes(s)) ||
        (f.office && f.office.toLowerCase().includes(s))
      );
    }
    if (categoryFilter) {
      list = list.filter(f => f.category === categoryFilter);
    }

    list.sort((a, b) => {
      if (sortBy === 'rating') {
        const ratingA = (a.rating || 0) + (a.personalityRating || 0);
        const ratingB = (b.rating || 0) + (b.personalityRating || 0);
        if (ratingB !== ratingA) return ratingB - ratingA;
      }
      return (a.fullName || a.initials || '').localeCompare(b.fullName || b.initials || '');
    });

    return list;
  }, [enrichedFaculty, search, categoryFilter, sortBy]);

  const selected = enrichedFaculty.find(f => f.id === selectedFacultyId);

  // ── Image upload handler ────────────────────────────────────
  const handleImageUpload = (e, facultyId) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Image too large. Please use an image under 2MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      updateFaculty(facultyId, { image: event.target.result });
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // allow re-uploading the same file
  };

  // ── List view ───────────────────────────────────────────────
  if (!selected) {
    return (
      <div className="faculty-view">
        <div className="faculty-toolbar" style={{ flexWrap: 'wrap' }}>
          <input
            type="text"
            className="search-input"
            placeholder="Search faculty..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: '150px' }}
          />
          <select
            className="select"
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            style={{ width: '140px' }}
          >
            <option value="">All Categories</option>
            {FACULTY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            className="select"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ width: '130px' }}
          >
            <option value="name">Sort by Name</option>
            <option value="rating">Sort by Rating</option>
          </select>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: 'auto' }}>
            <div data-tooltip="Thumbnail Size" style={{ display: 'flex', alignItems: 'center' }}>
              <span style={{ fontSize: '0.75rem', marginRight: '0.2rem' }}>🖼</span>
              <input type="range" min="40" max="120" value={thumbSize} onChange={e => setThumbSize(Number(e.target.value))} style={{ width: '60px' }} />
            </div>
            <div data-tooltip="Card Size" style={{ display: 'flex', alignItems: 'center', marginRight: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', marginRight: '0.2rem' }}>🗂</span>
              <input type="range" min="200" max="400" value={cardSize} onChange={e => setCardSize(Number(e.target.value))} style={{ width: '60px' }} />
            </div>
            <button
              className="btn btn-primary"
              onClick={() => addFaculty()}
              data-tooltip="Add a new faculty member"
            >
              + Add Faculty
            </button>
          </div>
        </div>

        {unlinkedByInitials.length > 0 && (
          <section className="faculty-unlinked">
            <div className="faculty-unlinked-header">
              <span className="faculty-unlinked-icon">🔗</span>
              <div>
                <div className="faculty-unlinked-title">Unlinked Faculty</div>
                <div className="faculty-unlinked-desc">
                  {unlinkedByInitials.length} faculty {unlinkedByInitials.length === 1 ? 'initials appears' : 'initials appear'} in your courses but {unlinkedByInitials.length === 1 ? 'has' : 'have'} no profile yet. Click to create one with the courses pre-linked.
                </div>
              </div>
            </div>
            <div className="faculty-unlinked-list">
              {unlinkedByInitials.map(({ initials, courses: linkedCourses }) => (
                <div
                  key={initials}
                  className="faculty-unlinked-row"
                  onClick={() => createFacultyFromUnlinked(initials, linkedCourses)}
                  data-tooltip={`Create faculty profile for ${initials} (${linkedCourses.length} course${linkedCourses.length === 1 ? '' : 's'})`}
                >
                  <div className="faculty-unlinked-initials">{initials}</div>
                  <div className="faculty-unlinked-courses">
                    {linkedCourses.slice(0, 3).map(c => (
                      <div key={c.id} className="faculty-unlinked-course">
                        <span className="faculty-unlinked-course-code">{c.courseCode || '—'}</span>
                        <span className="faculty-unlinked-course-title">{c.courseTitle || 'Untitled'}</span>
                        {c.semester && <span className="faculty-unlinked-course-sem">📅 {c.semester}</span>}
                      </div>
                    ))}
                    {linkedCourses.length > 3 && (
                      <div className="faculty-unlinked-more">+{linkedCourses.length - 3} more course{linkedCourses.length - 3 === 1 ? '' : 's'}</div>
                    )}
                  </div>
                  <div className="faculty-unlinked-action">
                    <span className="btn btn-primary btn-sm">+ Create Profile</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {filtered.length === 0 ? (
          <div className="empty-state" style={{ height: '60vh' }}>
            <div className="empty-state-icon">👨‍🏫</div>
            <div className="empty-state-title">
              {faculty.length === 0 ? 'No faculty yet' : 'No matches'}
            </div>
            <div className="empty-state-text">
              {faculty.length === 0
                ? 'Add faculty members to track their contact info, ratings, and the courses they teach.'
                : 'Try a different search or category filter.'}
            </div>
            {faculty.length === 0 && (
              <button className="btn btn-primary" onClick={() => addFaculty()} data-tooltip="Add your first faculty">
                + Add Your First Faculty
              </button>
            )}
          </div>
        ) : (
          <div className="faculty-grid" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${cardSize}px, 1fr))` }}>
            {filtered.map(f => (
              <div
                key={f.id}
                className="faculty-card"
                onClick={() => selectFaculty(f.id)}
                data-tooltip="Open faculty page"
              >
                <Avatar faculty={f} size={thumbSize} />
                <div className="faculty-card-info">
                  <div className="faculty-card-name">{f.fullName || 'Unnamed'}</div>
                  <div className="faculty-card-initials">{f.initials || '—'}</div>
                  <span className={`faculty-category-badge ${categoryClass(f.category)}`}>
                    {f.category || 'Full-time'}
                  </span>
                  <div className="faculty-card-ratings">
                    <StarRating value={f.rating || 0} size="sm" readOnly />
                    <StarRating value={f.personalityRating || 0} size="sm" readOnly />
                  </div>
                  <div className="faculty-card-meta">
                    {f._matchedCourses.length > 0 && (
                      <span>📚 {f._matchedCourses.length} course{f._matchedCourses.length === 1 ? '' : 's'}</span>
                    )}
                    {f._semesters.length > 0 && (
                      <span>📅 {f._semesters.length} sem{f._semesters.length === 1 ? '' : 's'}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── Detail view ─────────────────────────────────────────────
  return (
    <div className="faculty-view faculty-detail">
      <div className="faculty-detail-header">
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => selectFaculty(null)}
          data-tooltip="Back to faculty list"
        >
          ←
        </button>
        <div style={{ flex: 1 }} />
        <button
          className="btn btn-danger btn-sm"
          onClick={() => {
            if (confirm(`Delete ${selected.fullName || selected.initials || 'this faculty'}? This cannot be undone.`)) {
              deleteFaculty(selected.id);
            }
          }}
          data-tooltip="Delete this faculty"
        >
          Delete
        </button>
      </div>

      {/* Hero */}
      <div className="faculty-hero">
        <div className="faculty-hero-bg" />
        <div className="faculty-hero-content">
          <div className="faculty-avatar-large-wrap">
            <Avatar faculty={selected} size={120} />
            <button
              className="faculty-avatar-upload"
              onClick={() => detailFileInputRef.current?.click()}
              data-tooltip={selected.image ? 'Change image' : 'Upload image'}
            >
              📷
            </button>
            <input
              ref={detailFileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={e => handleImageUpload(e, selected.id)}
            />
          </div>
          <div className="faculty-hero-info">
            <input
              className="input-inline"
              style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', width: '100%', marginBottom: '0.3rem' }}
              placeholder="Full name"
              value={selected.fullName}
              onChange={e => {
                const newName = e.target.value;
                const updates = { fullName: newName };
                // Auto-suggest initials if currently empty or matches previous auto-suggestion
                if (!selected.initials || selected.initials === '') {
                  updates.initials = autoInitials(newName);
                }
                updateFaculty(selected.id, updates);
              }}
            />
            <div className="faculty-hero-meta">
              <div className="faculty-initials-wrap" data-tooltip="Initials — matches course faculty field. Click ✨ to auto-fill from name.">
                <input
                  className="input-inline faculty-initials-input"
                  style={{ width: '80px', fontWeight: 800, textAlign: 'center', fontSize: '1.1rem', letterSpacing: '0.05em' }}
                  placeholder="ABC"
                  value={selected.initials}
                  onChange={e => updateFaculty(selected.id, { initials: e.target.value.toUpperCase().slice(0, 5) })}
                />
                {selected.fullName && (
                  <button
                    className="faculty-initials-auto"
                    onClick={() => updateFaculty(selected.id, { initials: autoInitials(selected.fullName) })}
                    data-tooltip={`Auto-fill: ${autoInitials(selected.fullName)}`}
                  >
                    ✨
                  </button>
                )}
              </div>
              <select
                className="select select-sm"
                value={selected.category}
                onChange={e => updateFaculty(selected.id, { category: e.target.value })}
                data-tooltip="Faculty type"
                style={{ width: '140px' }}
              >
                {FACULTY_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="faculty-hero-ratings">
              <StarRating
                label="Teaching"
                value={selected.rating || 0}
                onChange={v => updateFaculty(selected.id, { rating: v })}
                showValue
                size="md"
              />
              <StarRating
                label="Personality"
                value={selected.personalityRating || 0}
                onChange={v => updateFaculty(selected.id, { personalityRating: v })}
                showValue
                size="md"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="faculty-detail-grid">
        {/* Contact */}
        <section className="faculty-section">
          <div className="faculty-section-title">📞 Contact</div>
          <div className="faculty-field">
            <label>Mobile</label>
            <input
              className="input"
              type="tel"
              placeholder="+1 555 123 4567"
              value={selected.mobile || ''}
              onChange={e => updateFaculty(selected.id, { mobile: e.target.value })}
            />
          </div>
          <div className="faculty-field">
            <label>Email</label>
            <input
              className="input"
              type="email"
              placeholder="faculty@university.edu"
              value={selected.email || ''}
              onChange={e => updateFaculty(selected.id, { email: e.target.value })}
            />
          </div>
          <div className="faculty-field">
            <label>Office</label>
            <input
              className="input"
              placeholder="Room 301, SAC Building"
              value={selected.office || ''}
              onChange={e => updateFaculty(selected.id, { office: e.target.value })}
            />
          </div>
        </section>

        {/* Academic */}
        <section className="faculty-section">
          <div className="faculty-section-title">📚 Courses & Semesters</div>
          {selected._matchedCourses.length === 0 ? (
            <div className="empty-state" style={{ padding: '1rem 0.5rem', gap: '0.3rem' }}>
              <div className="empty-state-text" style={{ fontSize: '0.78rem' }}>
                No matching courses. Add courses with the initials <strong>{selected.initials || '—'}</strong> in the faculty field to link them here.
              </div>
            </div>
          ) : (
            <>
              <div className="faculty-sems">
                {selected._semesters.length > 0 ? (
                  selected._semesters.map(sem => (
                    <span key={sem} className="faculty-sem-pill">📅 {sem}</span>
                  ))
                ) : (
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    No semester info on linked courses
                  </span>
                )}
              </div>
              <div className="faculty-courses">
                {selected._matchedCourses.map(c => {
                  const { totalPercentage } = calculateCourseTotal(c.assessments, {
                    curve: c.curve || 0,
                    curveEnabled: !!c.curveEnabled,
                  });
                  return (
                    <div key={c.id} className="faculty-course-row">
                      <div className="faculty-course-info">
                        <span className="faculty-course-code">{c.courseCode || '—'}</span>
                        <span className="faculty-course-title">{c.courseTitle || 'Untitled'}</span>
                      </div>
                      <span className="faculty-course-grade">
                        {totalPercentage > 0 ? totalPercentage.toFixed(1) + '%' : '—'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        {/* Social Media */}
        <section className="faculty-section">
          <div className="faculty-section-title">🌐 Social Media</div>
          {SOCIAL_PLATFORMS.map(p => (
            <div key={p.key} className="faculty-field faculty-social-row">
              <span className="faculty-social-icon" title={p.label}>{p.icon}</span>
              <input
                className="input"
                type="url"
                placeholder={p.placeholder}
                value={selected.social?.[p.key] || ''}
                onChange={e => updateFaculty(selected.id, { social: { ...selected.social, [p.key]: e.target.value } })}
              />
              {selected.social?.[p.key] && (
                <a
                  href={selected.social[p.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm btn-icon"
                  data-tooltip={`Open ${p.label}`}
                >
                  ↗
                </a>
              )}
            </div>
          ))}
        </section>

        {/* Custom Links */}
        <section className="faculty-section">
          <div className="faculty-section-title">
            🔗 Custom Links
            <button
              className="btn btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => addFacultyLink(selected.id, { label: '', url: '' })}
              data-tooltip="Add a custom link"
            >
              + Add
            </button>
          </div>
          {(selected.links || []).length === 0 ? (
            <div className="empty-state" style={{ padding: '0.75rem 0.5rem', gap: '0.2rem' }}>
              <div className="empty-state-text" style={{ fontSize: '0.78rem' }}>
                No custom links yet. Add publications, lab pages, course resources, etc.
              </div>
            </div>
          ) : (
            <div className="faculty-custom-links">
              {selected.links.map(link => (
                <div key={link.id} className="faculty-custom-link-row">
                  <input
                    className="input"
                    placeholder="Label (e.g. Research Lab)"
                    value={link.label}
                    onChange={e => {
                      const newLinks = selected.links.map(l => l.id === link.id ? { ...l, label: e.target.value } : l);
                      updateFaculty(selected.id, { links: newLinks });
                    }}
                    style={{ flex: '0 0 160px' }}
                  />
                  <input
                    className="input"
                    type="url"
                    placeholder="https://..."
                    value={link.url}
                    onChange={e => {
                      const newLinks = selected.links.map(l => l.id === link.id ? { ...l, url: e.target.value } : l);
                      updateFaculty(selected.id, { links: newLinks });
                    }}
                    style={{ flex: 1 }}
                  />
                  {link.url && (
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost btn-sm btn-icon"
                      data-tooltip="Open link"
                    >
                      ↗
                    </a>
                  )}
                  <button
                    className="btn btn-ghost btn-sm btn-icon"
                    onClick={() => {
                      const newLinks = selected.links.filter(l => l.id !== link.id);
                      updateFaculty(selected.id, { links: newLinks });
                    }}
                    data-tooltip="Remove link"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Notes */}
      <section className="faculty-section faculty-notes-section">
        <div className="faculty-section-title">📝 Notes</div>
        <textarea
          className="input"
          style={{ minHeight: '140px', resize: 'vertical', lineHeight: 1.6, fontFamily: 'inherit' }}
          placeholder="Personal notes about this faculty — teaching style, grading fairness, what worked for you, etc."
          value={selected.notes || ''}
          onChange={e => updateFaculty(selected.id, { notes: e.target.value })}
        />
      </section>
    </div>
  );
}
