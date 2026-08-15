import React from 'react';
import { calculateCourseTotal } from '../utils/scoring';
import { getLetterGrade } from '../utils/grading';

export default function CourseCard({ course, isSelected, isBatchSelected, onSelect, onBatchToggle, onContextMenu }) {
  const getStatusClass = (status) => {
    switch (status) {
      case 'Doing': return 'badge-doing';
      case 'Projected': return 'badge-projected';
      case 'Done': return 'badge-done';
      default: return '';
    }
  };

  // Calculate percentage + count of graded entries to know if we have data
  const { totalPercentage, rawTotalPercentage, curveApplied, assessmentResults } = calculateCourseTotal(course.assessments || [], {
    curve: course.curve || 0,
    curveEnabled: !!course.curveEnabled,
  });
  const totalEntries = (assessmentResults || []).reduce((sum, r) => sum + (r.entryCount || 0), 0);
  const countedEntries = (assessmentResults || []).reduce((sum, r) => sum + (r.countedCount || 0), 0);
  const hasScores = countedEntries > 0;
  const showCurve = hasScores && curveApplied > 0;

  const currentGrade = hasScores ? getLetterGrade(totalPercentage) : null;
  let glowColor = 'transparent';
  if (currentGrade) {
    if (currentGrade.letter.startsWith('A')) glowColor = 'rgba(16, 185, 129, 0.4)'; // Emerald
    else if (currentGrade.letter.startsWith('B')) glowColor = 'rgba(56, 189, 248, 0.4)'; // Sky blue
    else if (currentGrade.letter.startsWith('C')) glowColor = 'rgba(250, 204, 21, 0.4)'; // Yellow
    else glowColor = 'rgba(239, 68, 68, 0.4)'; // Red
  }

  return (
    <div
      className={`course-card ${isSelected ? 'selected' : ''}`}
      style={{
        boxShadow: hasScores ? `0 0 14px ${glowColor}, inset 2px 0 0 ${glowColor.replace('0.4', '0.8')}` : undefined,
        borderColor: hasScores ? glowColor.replace('0.4', '0.6') : undefined
      }}
      onClick={onSelect}
      onContextMenu={onContextMenu}
    >
      <input
        type="checkbox"
        className="checkbox card-checkbox"
        checked={isBatchSelected}
        onChange={() => onBatchToggle()}
        onClick={(e) => e.stopPropagation()}
      />
      <div className="course-card-info">
        <div className="course-card-top">
          <span className="course-card-code">{course.courseCode || 'New Course'}</span>
          <span className="course-card-title" title={course.courseTitle}>{course.courseTitle || 'Untitled'}</span>
          {hasScores ? (
            <span className="badge badge-credits" style={{ marginLeft: 'auto', color: 'var(--accent-primary)' }}>
              {totalPercentage.toFixed(1)}%
            </span>
          ) : (
            <span className="badge badge-credits" style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>
              —
            </span>
          )}
        </div>
        <div className="course-card-bottom">
          <span className="badge badge-credits">{course.credits} Cr</span>
          <span className={`badge badge-status ${getStatusClass(course.status)}`}>{course.status}</span>
          <span className="badge badge-credits">{course.category}</span>
          {showCurve && (
            <span className="badge" style={{ background: 'rgba(167,139,250,0.12)', color: 'var(--accent-primary)', borderColor: 'rgba(167,139,250,0.2)' }} data-tooltip={`Raw ${rawTotalPercentage.toFixed(1)}% + ${curveApplied} curve`}>
              +{curveApplied}
            </span>
          )}
          {hasScores && (
            <span style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginLeft: 'auto', fontFeatureSettings: '"tnum"' }}>
              {countedEntries} scored
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
