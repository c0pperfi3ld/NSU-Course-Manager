import React, { useMemo, useState } from 'react';
import useAppStore from '../store/useAppStore';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function timeToMinutes(timeStr) {
  if (!timeStr) return null;
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM|am|pm))?$/);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const ampm = match[3] ? match[3].toUpperCase() : null;
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + m;
}

// Generate consistent hue from course code
function getCourseHue(str) {
  if (!str) return 260; // Default purple-ish
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % 360;
}

export default function RoutineMaker() {
  const courses = useAppStore(s => s.courses);
  const [selectedSemester, setSelectedSemester] = useState('All');
  
  const semesters = useMemo(() => {
    const sems = new Set(courses.map(c => c.semester).filter(Boolean));
    return ['All', ...Array.from(sems).sort()];
  }, [courses]);

  // Convert courses into derived blocks for the grid
  const blocks = useMemo(() => {
    const list = [];
    const seen = new Set();
    courses.forEach(c => {
      if (selectedSemester !== 'All' && c.semester !== selectedSemester) return;
      if (c.scheduleDays && c.scheduleTime && c.scheduleEndTime) {
        let activeDays = [];
        if (c.scheduleDays === 'ST') activeDays = ['Sunday', 'Tuesday'];
        else if (c.scheduleDays === 'MW') activeDays = ['Monday', 'Wednesday'];
        else if (c.scheduleDays === 'RA') activeDays = ['Thursday', 'Saturday'];

        const startMins = timeToMinutes(c.scheduleTime);
        const endMins = timeToMinutes(c.scheduleEndTime);
        
        if (startMins != null && endMins != null && endMins > startMins) {
          activeDays.forEach(day => {
            const key = `${c.id}-${day}`;
            if (seen.has(key)) return;
            seen.add(key);
            list.push({
              id: key,
              course: c,
              day,
              startMins,
              endMins
            });
          });
        }
      }
    });
    return list;
  }, [courses, selectedSemester]);

  const MIN_TIME = 8 * 60; // 8:00 AM
  const MAX_TIME = 21 * 60; // 9:00 PM (21:00)
  const TOTAL_MINS = MAX_TIME - MIN_TIME;
  const HOUR_HEIGHT = 70; // px per hour

  // Generate hours for y-axis
  const hours = [];
  for (let i = 8; i <= 18; i++) {
    const ampm = i >= 12 ? 'PM' : 'AM';
    const hr = i > 12 ? i - 12 : i;
    hours.push(`${hr} ${ampm}`);
  }

  return (
    <div className="routine-maker" style={{ padding: '2rem', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      <div className="header-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.2rem' }}>Class Routine</h2>
          <p style={{ color: 'var(--text-muted)' }}>Visualize your weekly schedule from 8 AM to 9 PM.</p>
        </div>
        <select 
          className="select" 
          value={selectedSemester} 
          onChange={e => setSelectedSemester(e.target.value)}
          style={{ minWidth: '150px' }}
        >
          {semesters.map(s => (
            <option key={s} value={s}>{s === 'All' ? 'All Semesters' : s}</option>
          ))}
        </select>
      </div>

      <div className="routine-grid-container" style={{ 
        flex: 1, 
        overflowY: 'auto', 
        border: '1px solid var(--border-color)', 
        borderRadius: '12px',
        background: 'linear-gradient(to bottom, rgba(14,165,233,0.05) 0%, rgba(234,179,8,0.05) 40%, rgba(244,63,94,0.05) 100%)',
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div className="routine-grid-inner" style={{ 
          display: 'flex', 
          minWidth: '900px', 
          position: 'relative',
        }}>
        {/* Time Axis */}
        <div className="time-axis" style={{ 
          width: '75px', 
          borderRight: '1px solid var(--border-color)',
          background: 'var(--bg-tertiary)',
          position: 'relative'
        }}>
          <div style={{ height: '44px', borderBottom: '1px solid var(--border-color)' }}></div>
          <div style={{ position: 'relative', height: `${(TOTAL_MINS / 60) * HOUR_HEIGHT}px` }}>
            {hours.map((h, i) => (
              <div key={h} style={{
                position: 'absolute',
                top: `${i * HOUR_HEIGHT}px`,
                width: '100%',
                textAlign: 'right',
                paddingRight: '10px',
                transform: 'translateY(-50%)',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                fontWeight: 700,
                letterSpacing: '0.02em'
              }}>
                {h}
              </div>
            ))}
          </div>
        </div>

        {/* Days Columns */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: `repeat(${DAYS.length}, 1fr)` }}>
          {DAYS.map(day => (
            <div key={day} style={{ borderRight: '1px solid var(--border-color)', position: 'relative' }}>
              <div style={{ 
                height: '44px', 
                borderBottom: '1px solid var(--border-color)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                fontSize: '0.85rem',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                background: 'var(--bg-tertiary)',
                color: 'var(--text-primary)'
              }}>
                {day.substring(0, 3)}
              </div>
              
              <div style={{ position: 'relative', height: `${(TOTAL_MINS / 60) * HOUR_HEIGHT}px` }}>
                {/* Background grid lines */}
                {hours.map((_, i) => (
                  <div key={i} style={{
                    position: 'absolute',
                    top: `${i * HOUR_HEIGHT}px`,
                    left: 0,
                    right: 0,
                    height: '1px',
                    background: 'var(--border-color)',
                    opacity: 0.6
                  }} />
                ))}

                {/* Render blocks */}
                {blocks.filter(b => b.day === day).map(b => {
                  const startOffset = b.startMins - MIN_TIME;
                  const duration = b.endMins - b.startMins;
                  
                  // Skip rendering if it's completely out of the 8am-6pm range
                  if (startOffset + duration <= 0 || startOffset >= TOTAL_MINS) return null;

                  const top = (Math.max(0, startOffset) / 60) * HOUR_HEIGHT;
                  const height = (Math.min(duration, TOTAL_MINS - startOffset) / 60) * HOUR_HEIGHT;
                  const hue = getCourseHue(b.course.courseCode);
                  const primaryColor = `hsl(${hue}, 70%, 65%)`;
                  const bgColor = `hsla(${hue}, 70%, 50%, 0.2)`;
                  const bgGradient = `linear-gradient(135deg, hsla(${hue}, 70%, 60%, 0.3) 0%, rgba(20, 18, 45, 0.85) 100%)`;

                  return (
                    <div key={b.id} className="routine-block" style={{
                      position: 'absolute',
                      top: `${top}px`,
                      left: '4px',
                      right: '4px',
                      height: `${height}px`,
                      background: bgGradient,
                      border: `1px solid hsla(${hue}, 70%, 60%, 0.55)`,
                      borderLeft: `4px solid ${primaryColor}`,
                      borderRadius: '6px',
                      padding: '0.35rem 0.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.2rem',
                      overflow: 'hidden',
                      backdropFilter: 'blur(8px)',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.35)',
                      zIndex: 10,
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={e => { 
                      e.currentTarget.style.zIndex = 50; 
                      e.currentTarget.style.transform = 'scale(1.02)';
                      e.currentTarget.style.height = 'auto';
                      e.currentTarget.style.minHeight = `${height}px`;
                      e.currentTarget.style.boxShadow = `0 6px 16px hsla(${hue}, 70%, 60%, 0.4)`;
                    }}
                    onMouseLeave={e => { 
                      e.currentTarget.style.zIndex = 10; 
                      e.currentTarget.style.transform = 'scale(1)'; 
                      e.currentTarget.style.height = `${height}px`;
                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.35)';
                    }}
                    >
                      <div style={{ fontSize: '0.85rem', fontWeight: 800, color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
                        <span style={{ letterSpacing: '0.02em' }}>{b.course.courseCode || 'Untitled'}</span>
                        <span style={{ fontSize: '0.62rem', fontWeight: 700, background: bgColor, padding: '0.1rem 0.35rem', borderRadius: '4px', color: primaryColor }}>{b.course.scheduleDays}</span>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#f1f5f9', fontWeight: 500, lineHeight: '1.25', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {b.course.courseTitle || ''}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: '#cbd5e1', fontWeight: 600, display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: 'auto', flexShrink: 0 }}>
                        <span>🏫 {b.course.classroom || '—'}</span>
                        <span>⏰ {b.course.scheduleTime}–{b.course.scheduleEndTime}</span>
                        {b.course.facultyInitials && (
                          <span style={{ marginLeft: 'auto', color: primaryColor, fontWeight: 700 }}>{b.course.facultyInitials}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
    </div>
  );
}
