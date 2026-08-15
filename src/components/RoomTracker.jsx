import React, { useMemo } from 'react';
import useAppStore from '../store/useAppStore';
import StarRating from './StarRating';

export default function RoomTracker() {
  const courses = useAppStore(s => s.courses);
  const roomNotes = useAppStore(s => s.roomNotes);
  const updateRoomNotes = useAppStore(s => s.updateRoomNotes);

  const roomData = useMemo(() => {
    const rooms = {};
    courses.forEach(c => {
      if (c.classroom) {
        const room = c.classroom.toUpperCase();
        if (!rooms[room]) {
          rooms[room] = {
            id: room,
            courses: []
          };
        }
        rooms[room].courses.push(c);
      }
    });
    return Object.values(rooms).sort((a, b) => a.id.localeCompare(b.id));
  }, [courses]);

  return (
    <div className="room-tracker" style={{ padding: '2rem', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="header-section">
        <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>Room Tracker</h2>
        <p style={{ color: 'var(--text-muted)' }}>Rate classrooms, view courses taken, and manage pros, cons & helpful tips.</p>
      </div>

      {roomData.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-title">No rooms tracked yet</div>
          <div className="empty-state-text">Add classrooms to your courses to start tracking room ratings, pros, cons & tips here.</div>
        </div>
      ) : (
        <div className="rooms-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {roomData.map(room => {
            const notes = roomNotes[room.id] || { pros: '', cons: '', tips: '', rating: 0 };
            return (
              <div key={room.id} className="room-card" style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                boxShadow: 'var(--shadow-sm)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-primary)', margin: 0 }}>
                    {room.id}
                  </h3>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-tertiary)', padding: '0.2rem 0.6rem', borderRadius: '12px' }}>
                    {room.courses.length} Course{room.courses.length === 1 ? '' : 's'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-tertiary)', padding: '0.5rem 0.75rem', borderRadius: '8px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Room Rating</span>
                  <StarRating
                    value={notes.rating || 0}
                    onChange={r => updateRoomNotes(room.id, { rating: r })}
                    size="md"
                    showValue={true}
                  />
                </div>

                <div className="room-courses" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.25rem', textTransform: 'uppercase' }}>Courses in this room</div>
                  {room.courses.map(c => (
                    <div key={c.id} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.15rem 0' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{c.courseCode || 'Unnamed'}</span>
                      <span style={{ color: 'var(--text-muted)' }}>· {c.semester || 'No semester'}</span>
                    </div>
                  ))}
                </div>

                <div className="room-notes-section" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', flex: 1 }}>
                  <div className="note-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      ✓ Pros
                    </label>
                    <textarea
                      className="input"
                      style={{ width: '100%', minHeight: '55px', marginTop: '0.25rem', resize: 'vertical' }}
                      placeholder="Good AC, clean projector, spacious seating..."
                      value={notes.pros || ''}
                      onChange={e => updateRoomNotes(room.id, { pros: e.target.value })}
                    />
                  </div>
                  <div className="note-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--danger)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      × Cons
                    </label>
                    <textarea
                      className="input"
                      style={{ width: '100%', minHeight: '55px', marginTop: '0.25rem', resize: 'vertical' }}
                      placeholder="Noisy hallway, dim lighting, weak WiFi..."
                      value={notes.cons || ''}
                      onChange={e => updateRoomNotes(room.id, { cons: e.target.value })}
                    />
                  </div>
                  <div className="note-group">
                    <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--info)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      💡 Tips & Advice
                    </label>
                    <textarea
                      className="input"
                      style={{ width: '100%', minHeight: '55px', marginTop: '0.25rem', resize: 'vertical' }}
                      placeholder="Sit near the front-left for charging outlets, arrive 5 mins early..."
                      value={notes.tips || ''}
                      onChange={e => updateRoomNotes(room.id, { tips: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
