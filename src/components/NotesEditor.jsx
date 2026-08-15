import React, { useState, useEffect } from 'react';
import useAppStore from '../store/useAppStore';

export default function NotesEditor({ course }) {
  const updateCourseNotes = useAppStore(state => state.updateCourseNotes);
  const [notes, setNotes] = useState(course.notes || '');

  useEffect(() => {
    setNotes(course.notes || '');
  }, [course.id, course.notes]);

  useEffect(() => {
    const handler = setTimeout(() => {
      if (notes !== course.notes) {
        updateCourseNotes(course.id, notes);
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [notes, course.id, course.notes, updateCourseNotes]);

  return (
    <div className="notes-editor">
      <textarea
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Type your notes for this course..."
        style={{ height: '100%', minHeight: '200px', resize: 'vertical' }}
      />
      <div className="notes-footer" style={{ marginTop: '5px', fontSize: '0.8em', color: 'var(--text-muted)' }}>
        {notes.length} characters
      </div>
    </div>
  );
}
