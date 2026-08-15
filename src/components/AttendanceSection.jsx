import React, { useState } from 'react';
import useAppStore from '../store/useAppStore';

export default function AttendanceSection({ course }) {
  const addCourseClass = useAppStore(s => s.addCourseClass);
  const updateCourseClass = useAppStore(s => s.updateCourseClass);
  const deleteCourseClass = useAppStore(s => s.deleteCourseClass);

  const [expandedId, setExpandedId] = useState(null);

  const classes = course.attendance || [];

  const handleAddClass = () => {
    let nextDateStr = new Date().toISOString().split('T')[0];

    if (classes.length > 0 && course.scheduleDays) {
      const lastClass = classes[classes.length - 1];
      const lastDate = new Date(lastClass.date);
      if (!isNaN(lastDate.getTime())) {
        const schedule = course.scheduleDays;
        const lastDayOfWeek = lastDate.getDay();

        let daysToAdd = 7;
        if (schedule === 'ST') {
          if (lastDayOfWeek === 0) daysToAdd = 2;
          else if (lastDayOfWeek === 2) daysToAdd = 5;
          else daysToAdd = 2;
        } else if (schedule === 'MW') {
          if (lastDayOfWeek === 1) daysToAdd = 2;
          else if (lastDayOfWeek === 3) daysToAdd = 5;
          else daysToAdd = 2;
        } else if (schedule === 'RA') {
          if (lastDayOfWeek === 4) daysToAdd = 2;
          else if (lastDayOfWeek === 6) daysToAdd = 5;
          else daysToAdd = 2;
        }

        const nextDate = new Date(lastDate.getTime());
        nextDate.setDate(nextDate.getDate() + daysToAdd);
        nextDateStr = nextDate.toISOString().split('T')[0];
      }
    }

    addCourseClass(course.id, {
      topic: `Class ${classes.length + 1}`,
      date: nextDateStr
    });
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'present': return 'var(--success)';
      case 'absent': return 'var(--danger)';
      case 'upcoming': return 'var(--info)';
      default: return 'var(--text-muted)';
    }
  };

  const presentCount = classes.filter(c => c.status === 'present').length;
  const absentCount = classes.filter(c => c.status === 'absent').length;
  const upcomingCount = classes.filter(c => c.status === 'upcoming').length;
  const totalConducted = presentCount + absentCount;
  const attendancePercentage = totalConducted > 0 ? (presentCount / totalConducted) * 100 : 0;

  return (
    <div className="attendance-section">
      <div className="attendance-header">
        <h3 style={{ fontSize: '1.1rem', margin: '0 0 0.5rem 0' }}>Attendance & Plan</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div className="attendance-stats">
            <span data-tooltip="Total Present" style={{ color: 'var(--success)' }}>✔ {presentCount}</span>
            <span data-tooltip="Total Absent" style={{ color: 'var(--danger)', marginLeft: '0.75rem' }}>✖ {absentCount}</span>
            <span data-tooltip="Upcoming" style={{ color: 'var(--info)', marginLeft: '0.75rem' }}>📅 {upcomingCount}</span>
            {totalConducted > 0 && (
              <span className="badge" style={{ marginLeft: '1rem', background: 'var(--bg-secondary)', color: attendancePercentage >= 80 ? 'var(--success)' : 'var(--warning)' }}>
                {attendancePercentage.toFixed(0)}%
              </span>
            )}
          </div>
          <button className="btn btn-primary btn-sm" onClick={handleAddClass}>+ Add Class</button>
        </div>
      </div>

      <div className="attendance-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {classes.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem 1rem' }}>
            <div className="empty-state-title" style={{ fontSize: '0.9rem' }}>No classes tracked yet</div>
            <div className="empty-state-text" style={{ fontSize: '0.75rem' }}>Add a class to start tracking attendance, topics, and plan modules.</div>
          </div>
        ) : (
          classes.map((cls, index) => (
            <div key={cls.id} className="attendance-card" style={{
              background: 'var(--card-bg)',
              border: `1px solid var(--card-border)`,
              borderLeft: `3px solid ${getStatusColor(cls.status)}`,
              borderRadius: '6px',
              overflow: 'hidden'
            }}>
              <div
                className="attendance-card-header"
                style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '0.5rem' }}
                onClick={() => setExpandedId(expandedId === cls.id ? null : cls.id)}
              >
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div 
                    title={cls.status}
                    style={{ 
                      width: '12px', height: '12px', borderRadius: '50%', 
                      backgroundColor: getStatusColor(cls.status),
                      boxShadow: '0 0 4px rgba(0,0,0,0.2)'
                    }} 
                  />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>#{index + 1}</span>
                  <input
                    type="date"
                    className="input-inline"
                    style={{ fontSize: '0.8rem', padding: '0 0.2rem', width: '105px' }}
                    value={cls.date}
                    onClick={e => e.stopPropagation()}
                    onChange={e => updateCourseClass(course.id, cls.id, { date: e.target.value })}
                  />
                  <input
                    className="input-inline"
                    style={{ fontSize: '0.85rem', flex: 1, fontWeight: 500 }}
                    value={cls.topic}
                    placeholder="Topic / Activity"
                    onClick={e => e.stopPropagation()}
                    onChange={e => updateCourseClass(course.id, cls.id, { topic: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }} onClick={e => e.stopPropagation()}>
                  {[
                    { key: 'present', color: 'var(--success)', label: '✔' },
                    { key: 'absent', color: 'var(--danger)', label: '✖' },
                    { key: 'upcoming', color: 'var(--info)', label: '◎' },
                  ].map(st => (
                    <div
                      key={st.key}
                      title={st.key.charAt(0).toUpperCase() + st.key.slice(1)}
                      onClick={() => updateCourseClass(course.id, cls.id, { status: st.key })}
                      style={{
                        width: '20px', height: '20px', borderRadius: '50%',
                        backgroundColor: cls.status === st.key ? st.color : 'transparent',
                        border: `2px solid ${st.color}`,
                        cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.6rem', color: cls.status === st.key ? '#fff' : st.color,
                        transform: cls.status === st.key ? 'scale(1.15)' : 'scale(1)',
                        transition: 'all 0.15s ease',
                        boxShadow: cls.status === st.key ? `0 0 6px ${st.color}` : 'none',
                      }}
                    >
                      {st.label}
                    </div>
                  ))}
                </div>
                <button
                  className="btn btn-icon btn-ghost"
                  style={{ width: '22px', height: '22px', padding: 0 }}
                  onClick={e => { e.stopPropagation(); deleteCourseClass(course.id, cls.id); }}
                >
                  ×
                </button>
              </div>

              {expandedId === cls.id && (
                <div className="attendance-card-body" style={{ padding: '0.5rem', borderTop: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.2)' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Modules / Assessments</label>
                      <input
                        className="input"
                        style={{ fontSize: '0.8rem', padding: '0.3rem' }}
                        value={(cls.linkedAssessments || []).join(', ')}
                        placeholder="e.g. Quiz 1, Midterm"
                        onChange={e => {
                          const val = e.target.value;
                          const arr = val ? val.split(',').map(s => s.trim()).filter(Boolean) : [];
                          updateCourseClass(course.id, cls.id, { linkedAssessments: arr });
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Class Notes / Plan</label>
                    <textarea
                      className="input"
                      style={{ fontSize: '0.8rem', padding: '0.3rem', minHeight: '60px', resize: 'vertical' }}
                      value={cls.notes || ''}
                      placeholder="What to prepare, readings, etc..."
                      onChange={e => updateCourseClass(course.id, cls.id, { notes: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
