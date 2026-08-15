import React, { useState } from 'react';
import useAppStore from '../store/useAppStore';
import { COURSE_CATEGORIES, COURSE_STATUSES, generateSemesters } from '../utils/constants';
import { getLetterGrade } from '../utils/grading';
import { calculateCourseTotal } from '../utils/scoring';
import ScoreSection from './ScoreSection';
import ProjectedGrade from './ProjectedGrade';
import NotesEditor from './NotesEditor';
import SmartFacultyInput from './SmartFacultyInput';
import AttendanceSection from './AttendanceSection';

export default function CourseDetail() {
  const courses = useAppStore(s => s.courses);
  const selectedCourseId = useAppStore(s => s.selectedCourseId);
  const updateCourse = useAppStore(s => s.updateCourse);
  const settings = useAppStore(s => s.settings);
  const addCourse = useAppStore(s => s.addCourse);
  const [scoresOpen, setScoresOpen] = useState(true);
  const [projectionOpen, setProjectionOpen] = useState(true);
  const [notesOpen, setNotesOpen] = useState(true);

  const course = courses.find(c => c.id === selectedCourseId);

  if (!course) {
    return (
      <div className="empty-course-state">
        {courses.length === 0 ? (
          <div className="empty-state" style={{ height: '100%' }}>
            <div className="empty-state-icon">📚</div>
            <div className="empty-state-title">No courses yet</div>
            <div className="empty-state-text">Add your first course to start tracking grades, projections, and notes.</div>
            <button className="btn btn-primary" onClick={() => addCourse()} data-tooltip="Add a new course" style={{ marginTop: '0.5rem' }}>
              + Add Your First Course
            </button>
            <div className="empty-state-hint">or press <kbd>Ctrl</kbd> + <kbd>N</kbd></div>
          </div>
        ) : (
          <div className="empty-state" style={{ height: '100%' }}>
            <div className="empty-state-icon">👈</div>
            <div className="empty-state-title">Select a course</div>
            <div className="empty-state-text">Pick a course from the sidebar to view its details, scores, and projections.</div>
          </div>
        )}
      </div>
    );
  }

  const { totalPercentage, rawTotalPercentage, curveApplied, assessmentResults } = calculateCourseTotal(course.assessments, {
    curve: course.curve || 0,
    curveEnabled: !!course.curveEnabled,
  });
  const countedEntries = (assessmentResults || []).reduce((sum, r) => sum + (r.countedCount || 0), 0);
  const hasScores = countedEntries > 0;
  const showCurve = hasScores && curveApplied > 0;
  const { letter, points } = hasScores
    ? getLetterGrade(totalPercentage, settings.gradingScale)
    : { letter: '—', points: 0 };
  const semesters = generateSemesters();

  return (
    <div className="course-detail">
      <div className="detail-field-group" style={{ marginBottom: '0.75rem' }}>
        <SmartFacultyInput
          value={course.facultyInitials}
          onChange={v => updateCourse(course.id, { facultyInitials: v })}
          onCreateNew={initials => {
            useAppStore.getState().addFaculty({ initials });
            updateCourse(course.id, { facultyInitials: initials });
          }}
        />
        <input
          className="input-inline"
          style={{ width: '120px', fontWeight: 700, fontSize: '0.95rem' }}
          placeholder="Code"
          value={course.courseCode}
          onChange={e => updateCourse(course.id, { courseCode: e.target.value })}
        />
        <input
          className="input-inline"
          style={{ flex: 1, fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em' }}
          placeholder="Course Title"
          value={course.courseTitle}
          onChange={e => updateCourse(course.id, { courseTitle: e.target.value })}
        />
        <input
          className="input-inline"
          style={{ width: '60px' }}
          placeholder="Sec"
          value={course.section}
          onChange={e => updateCourse(course.id, { section: e.target.value })}
        />
      </div>

      <div className="detail-field-group" style={{ marginBottom: '1rem' }}>
        <select
          className="select"
          style={{ flex: 1, minWidth: '110px' }}
          value={course.category}
          onChange={e => updateCourse(course.id, { category: e.target.value })}
        >
          {COURSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <input
          type="number"
          className="input"
          style={{ width: '90px' }}
          min="0" max="6"
          value={course.credits}
          onChange={e => updateCourse(course.id, { credits: parseInt(e.target.value) || 0 })}
        />
        <select
          className="select"
          style={{ flex: 1, minWidth: '110px' }}
          value={course.status}
          onChange={e => updateCourse(course.id, { status: e.target.value })}
        >
          {COURSE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select
          className="select"
          style={{ flex: 1.5, minWidth: '140px' }}
          value={course.semester}
          onChange={e => updateCourse(course.id, { semester: e.target.value })}
        >
          <option value="">Select Semester</option>
          {semesters.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="detail-field-group" style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div className="classroom-field" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '200px' }}>
          <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, whiteSpace: 'nowrap' }}>
            🏫 Classroom
          </label>
          <input
            className="input"
            placeholder="SAC 301"
            value={course.classroom || ''}
            onChange={e => updateCourse(course.id, { classroom: e.target.value.toUpperCase() })}
            data-tooltip="Default room for this course. Auto-applied to new routine sessions."
            style={{ flex: 1 }}
          />
        </div>
        <div className="schedule-field" style={{ flex: 1.5, display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: '350px' }}>
          <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600, whiteSpace: 'nowrap' }}>
            ⏱ Schedule
          </label>
          <select 
            className="select" 
            style={{ minWidth: '100px' }}
            value={course.scheduleDays || ''} 
            onChange={e => updateCourse(course.id, { scheduleDays: e.target.value })}
          >
            <option value="">Days...</option>
            <option value="ST">ST (Sun, Tue)</option>
            <option value="MW">MW (Mon, Wed)</option>
            <option value="RA">RA (Thu, Sat)</option>
          </select>
          <input 
            type="time" 
            className="input" 
            value={course.scheduleTime || ''} 
            list="history-times"
            onChange={e => updateCourse(course.id, { scheduleTime: e.target.value })} 
          />
          <span style={{ color: 'var(--text-muted)' }}>-</span>
          <input 
            type="time" 
            className="input" 
            value={course.scheduleEndTime || ''} 
            list="history-times"
            onChange={e => updateCourse(course.id, { scheduleEndTime: e.target.value })} 
          />
          <datalist id="history-times">
            {Array.from(new Set(courses.flatMap(c => [c.scheduleTime, c.scheduleEndTime]).filter(Boolean))).map(t => (
              <option key={t} value={t} />
            ))}
          </datalist>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1.5, minWidth: '300px' }}>
          <div className="curve-bar">
            <label className="curve-toggle">
              <input
                type="checkbox"
                className="checkbox"
                checked={!!course.curveEnabled}
                onChange={e => updateCourse(course.id, { curveEnabled: e.target.checked })}
              />
              <span className="curve-toggle-label">
                <span className="curve-toggle-title">Curve</span>
                <span className="curve-toggle-desc">Faculty bonus marks added to total</span>
              </span>
            </label>
            <div className="curve-slider-wrap" style={{ opacity: course.curveEnabled ? 1 : 0.4, pointerEvents: course.curveEnabled ? 'auto' : 'none' }}>
              <div className="curve-slider-meta">
                <span className="curve-slider-value">+{(Number(course.curve) || 0).toFixed(1)}</span>
                <span className="curve-slider-unit">marks</span>
              </div>
              <div className="curve-slider">
                <input
                  type="range"
                  min="0"
                  max="50"
                  step="0.5"
                  value={Number(course.curve) || 0}
                  onChange={e => updateCourse(course.id, { curve: parseFloat(e.target.value) })}
                  disabled={!course.curveEnabled}
                  className="curve-range"
                  data-tooltip={`Curve: +${(Number(course.curve) || 0).toFixed(1)} marks added to total`}
                  style={{ '--curve-progress': `${((Number(course.curve) || 0) / 50) * 100}%` }}
                />
                <div className="curve-slider-ticks">
                  {[0, 10, 20, 30, 40, 50].map(t => (
                    <button
                      key={t}
                      type="button"
                      className="curve-tick"
                      onClick={() => course.curveEnabled && updateCourse(course.id, { curve: t })}
                      disabled={!course.curveEnabled}
                      data-tooltip={`Set curve to +${t}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="detail-score-summary">
            {hasScores ? (
              <>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
                  <div className="score-big">{totalPercentage.toFixed(1)}%</div>
                  <div className="score-grade">{letter}</div>
                </div>
                <div className="score-label">
                  {points.toFixed(1)} Grade Points · {countedEntries} scored
                  {showCurve && (
                    <span style={{ color: 'var(--accent-primary)', marginLeft: '0.4rem', fontWeight: 600 }} data-tooltip={`Raw ${rawTotalPercentage.toFixed(1)}% + ${curveApplied} bonus = ${totalPercentage.toFixed(1)}%`}>
                      (incl. +{curveApplied} curve)
                    </span>
                  )}
                </div>
                <div style={{ width: '100%', maxWidth: '400px', marginTop: '0.5rem' }}>
                  <div className="progress-bar" style={{ height: '6px' }}>
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${Math.min(100, totalPercentage)}%` }}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="empty-state" style={{ padding: '1rem 0.5rem', gap: '0.4rem' }}>
                <div style={{ fontSize: '1.6rem' }}>📝</div>
                <div className="empty-state-title" style={{ fontSize: '0.95rem' }}>No scores yet</div>
                <div className="empty-state-text" style={{ fontSize: '0.8rem' }}>
                  Add entries in the Scores section below to see your grade and projections.
                </div>
              </div>
            )}
          </div>

          <section className="detail-section">
            <button
              className="detail-section-header"
              onClick={() => setScoresOpen(!scoresOpen)}
              data-tooltip={scoresOpen ? 'Collapse' : 'Expand'}
            >
              <span className={`chevron ${scoresOpen ? 'open' : ''}`}>▶</span>
              <span className="detail-section-title">Scores</span>
            </button>
            {scoresOpen && (
              <div className="detail-section-body">
                <ScoreSection course={course} />
              </div>
            )}
          </section>

          <section className="detail-section">
            <button
              className="detail-section-header"
              onClick={() => setProjectionOpen(!projectionOpen)}
              data-tooltip={projectionOpen ? 'Collapse' : 'Expand'}
            >
              <span className={`chevron ${projectionOpen ? 'open' : ''}`}>▶</span>
              <span className="detail-section-title">Projections</span>
            </button>
            {projectionOpen && (
              <div className="detail-section-body">
                <ProjectedGrade course={course} />
              </div>
            )}
          </section>

          <section className="detail-section">
            <button
              className="detail-section-header"
              onClick={() => setNotesOpen(!notesOpen)}
              data-tooltip={notesOpen ? 'Collapse' : 'Expand'}
            >
              <span className={`chevron ${notesOpen ? 'open' : ''}`}>▶</span>
              <span className="detail-section-title">Notes</span>
            </button>
            {notesOpen && (
              <div className="detail-section-body">
                <NotesEditor course={course} />
              </div>
            )}
          </section>
        </div>
        
        <div style={{ flex: 1, minWidth: '300px' }}>
          <AttendanceSection course={course} />
        </div>
      </div>
    </div>
  );
}
