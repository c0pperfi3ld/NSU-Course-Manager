import React, { useEffect } from 'react';
import useAppStore from '../store/useAppStore';

export default function ContextMenu() {
  const { contextMenu, hideContextMenu, selectCourse, duplicateCourse, deleteCourse, updateCourse } = useAppStore();

  useEffect(() => {
    if (!contextMenu) return;

    const handleClickOutside = () => hideContextMenu();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') hideContextMenu();
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenu, hideContextMenu]);

  if (!contextMenu) return null;

  const handleEdit = () => {
    selectCourse(contextMenu.courseId);
    hideContextMenu();
  };

  const handleDuplicate = () => {
    duplicateCourse(contextMenu.courseId);
    hideContextMenu();
  };

  const handleDelete = () => {
    deleteCourse(contextMenu.courseId);
    hideContextMenu();
  };

  const handleCopy = () => {
    const course = useAppStore.getState().courses.find(c => c.id === contextMenu.courseId);
    if (course && course.courseCode) {
      navigator.clipboard.writeText(course.courseCode);
    }
    hideContextMenu();
  };

  const handleStatusChange = (status) => {
    updateCourse(contextMenu.courseId, { status });
    hideContextMenu();
  };

  return (
    <div 
      className="context-menu" 
      style={{ position: 'fixed', top: contextMenu.y, left: contextMenu.x, zIndex: 1000, background: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', borderRadius: '4px', boxShadow: 'var(--shadow-md)', minWidth: '150px' }}
    >
      <div className="context-menu-item" onClick={handleEdit} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>Edit</div>
      <div className="context-menu-item" onClick={handleDuplicate} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>Duplicate</div>
      <div className="context-menu-item" onClick={handleCopy} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>Copy Course Code</div>
      
      <div className="context-menu-divider" style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>
      
      <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); handleStatusChange('Doing'); }} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>Set Status: Doing</div>
      <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); handleStatusChange('Projected'); }} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>Set Status: Projected</div>
      <div className="context-menu-item" onClick={(e) => { e.stopPropagation(); handleStatusChange('Done'); }} style={{ padding: '0.5rem 1rem', cursor: 'pointer' }}>Set Status: Done</div>
      
      <div className="context-menu-divider" style={{ height: '1px', background: 'var(--border-color)', margin: '0.25rem 0' }}></div>
      
      <div className="context-menu-item" style={{ color: 'var(--danger)', padding: '0.5rem 1rem', cursor: 'pointer' }} onClick={handleDelete}>Delete</div>
    </div>
  );
}
