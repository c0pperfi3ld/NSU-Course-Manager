import React, { useMemo } from 'react';
import useAppStore from '../store/useAppStore';
import { calculateCourseTotal } from '../utils/scoring';
import { calculateCGPA, calculateSemesterGPA, getLetterGrade } from '../utils/grading';
import { NSU_GRADING_SCALE, COURSE_STATUSES } from '../utils/constants';

const NSU_GRADE_POINTS = NSU_GRADING_SCALE.reduce((acc, t) => {
  acc[t.letter] = t.points;
  return acc;
}, {});

export default function Dashboard({ onSelectCourse }) {
  const courses = useAppStore(s => s.courses);
  const settings = useAppStore(s => s.settings);

  // Enrich each course with calculated percentage + scores flag (uses curve if enabled)
  const enriched = useMemo(() => {
    return courses.map(c => {
      const { totalPercentage, assessmentResults, coveredWeight, totalWeight } = calculateCourseTotal(c.assessments, {
        curve: c.curve || 0,
        curveEnabled: !!c.curveEnabled,
      });
      const countedEntries = (assessmentResults || []).reduce((sum, r) => sum + (r.countedCount || 0), 0);
      const hasScores = countedEntries > 0;
      const grade = hasScores ? getLetterGrade(totalPercentage, settings.gradingScale) : { letter: '—', points: 0 };
      return {
        ...c,
        _percentage: totalPercentage,
        _hasScores: hasScores,
        _letter: grade.letter,
        _points: grade.points,
        _covered: coveredWeight,
        _total: totalWeight,
      };
    });
  }, [courses, settings.gradingScale]);

  // Overall CGPA (NSU scale)
  const cgpa = useMemo(() => calculateCGPA(enriched), [enriched]);

  // Total credits (counted toward CGPA only)
  const totalCredits = useMemo(() => enriched.reduce((acc, c) => acc + ((c.status === 'Done' || c.status === 'Doing') && c._hasScores ? c.credits : 0), 0), [enriched]);

  // Total credits attempted (including Fs)
  const attemptedCredits = useMemo(() => enriched.reduce((acc, c) => acc + ((c.status === 'Done' || c.status === 'Doing') && c.credits > 0 ? c.credits : 0), 0), [enriched]);

  // Unique semesters
  const semesters = useMemo(() => {
    const set = new Set(enriched.filter(c => c.semester).map(c => c.semester));
    return Array.from(set).sort().reverse();
  }, [enriched]);

  // Per-semester GPA
  const semesterGPAs = useMemo(() => {
    return semesters.map(sem => ({
      semester: sem,
      gpa: calculateSemesterGPA(enriched, sem),
      courses: enriched.filter(c => c.semester === sem).length,
    }));
  }, [enriched, semesters]);

  // Grade distribution (count of each letter grade across scored courses)
  const gradeDistribution = useMemo(() => {
    const counts = {};
    for (const tier of NSU_GRADING_SCALE) counts[tier.letter] = 0;
    for (const c of enriched) {
      if (c._hasScores) counts[c._letter] = (counts[c._letter] || 0) + 1;
    }
    return counts;
  }, [enriched]);

  const totalGradedCourses = Object.values(gradeDistribution).reduce((a, b) => a + b, 0);
  const maxGradeCount = Math.max(1, ...Object.values(gradeDistribution));

  // Status breakdown
  const statusCounts = useMemo(() => {
    const counts = { Doing: 0, Projected: 0, Done: 0 };
    for (const c of courses) {
      if (counts[c.status] != null) counts[c.status]++;
    }
    return counts;
  }, [courses]);

  // Top 3 best + bottom 3 worst (by percentage, scored only)
  const ranked = useMemo(() => {
    return enriched
      .filter(c => c._hasScores)
      .sort((a, b) => b._percentage - a._percentage);
  }, [enriched]);

  const topCourses = ranked.slice(0, 3);
  const bottomCourses = ranked.slice(-3).reverse();

  // Grade color helper
  const gradeColor = (letter) => {
    if (['A', 'A-'].includes(letter)) return 'var(--success)';
    if (['B+', 'B', 'B-'].includes(letter)) return 'var(--info)';
    if (['C+', 'C', 'C-'].includes(letter)) return 'var(--warning)';
    if (['D+', 'D'].includes(letter)) return 'var(--accent-primary)';
    return 'var(--danger)';
  };

  const completedCredits = enriched.filter(c => c.status === 'Done').reduce((sum, c) => sum + (c.credits || 0), 0);

  return (
    <div className="dashboard" style={{ padding: '2rem', maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div className="dashboard-hero">
        <div className="dashboard-hero-main">
          <div className="dashboard-hero-title">Cumulative Grade Point Average</div>
          <div className="dashboard-hero-cgpa">
            <span className="dashboard-hero-cgpa-value">{cgpa.toFixed(2)}</span>
            <span className="dashboard-hero-cgpa-max">/ 4.00</span>
          </div>
          <div className="dashboard-hero-bar">
            <div
              className="dashboard-hero-bar-fill"
              style={{ width: `${Math.min(100, (cgpa / 4) * 100)}%` }}
            />
          </div>
          <div className="dashboard-hero-stats">
            <div className="dashboard-hero-stat">
              <span className="dashboard-hero-stat-value">{totalCredits}</span>
              <span className="dashboard-hero-stat-label">Credits counted</span>
            </div>
            <div className="dashboard-hero-stat">
              <span className="dashboard-hero-stat-value">{attemptedCredits}</span>
              <span className="dashboard-hero-stat-label">Attempted</span>
            </div>
            <div className="dashboard-hero-stat">
              <span className="dashboard-hero-stat-value" style={{ color: 'var(--success)' }}>{completedCredits}</span>
              <span className="dashboard-hero-stat-label">Completed</span>
            </div>
            <div className="dashboard-hero-stat">
              <span className="dashboard-hero-stat-value">{totalGradedCourses}</span>
              <span className="dashboard-hero-stat-label">Graded courses</span>
            </div>
            <div className="dashboard-hero-stat">
              <span className="dashboard-hero-stat-value">{semesters.length}</span>
              <span className="dashboard-hero-stat-label">Semesters</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Distribution + Semester breakdown */}
      <div className="dashboard-grid">
        {/* Grade distribution */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Grade Distribution</h3>
            <span className="dashboard-card-meta">{totalGradedCourses} courses</span>
          </div>
          {totalGradedCourses === 0 ? (
            <div className="empty-state" style={{ padding: '1rem 0.5rem', gap: '0.3rem' }}>
              <div style={{ fontSize: '1.2rem' }}>📊</div>
              <div className="empty-state-text" style={{ fontSize: '0.78rem' }}>
                No graded courses yet. Add scores to your courses to see the distribution.
              </div>
            </div>
          ) : (
            <div className="grade-distribution">
              {NSU_GRADING_SCALE.map(tier => {
                const count = gradeDistribution[tier.letter] || 0;
                const pct = (count / maxGradeCount) * 100;
                return (
                  <div key={tier.letter} className="grade-dist-row" data-tooltip={`${tier.letter}: ${tier.min}–${tier.max}% · ${tier.points.toFixed(1)} points`}>
                    <span className="grade-dist-letter" style={{ color: gradeColor(tier.letter) }}>{tier.letter}</span>
                    <div className="grade-dist-bar">
                      <div
                        className="grade-dist-bar-fill"
                        style={{
                          width: count > 0 ? `${Math.max(8, pct)}%` : '0%',
                          background: count > 0 ? `linear-gradient(90deg, ${gradeColor(tier.letter)} 0%, ${gradeColor(tier.letter)}88 100%)` : 'transparent',
                        }}
                      />
                    </div>
                    <span className="grade-dist-count">{count}</span>
                    <span className="grade-dist-points">{tier.points.toFixed(1)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Semester breakdown */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Semester Breakdown</h3>
            <span className="dashboard-card-meta">{semesters.length} semester{semesters.length === 1 ? '' : 's'}</span>
          </div>
          {semesters.length === 0 ? (
            <div className="empty-state" style={{ padding: '1rem 0.5rem', gap: '0.3rem' }}>
              <div style={{ fontSize: '1.2rem' }}>📅</div>
              <div className="empty-state-text" style={{ fontSize: '0.78rem' }}>
                Set a semester on your courses to see per-semester GPA.
              </div>
            </div>
          ) : (
            <div className="semester-list">
              {semesterGPAs.map(({ semester, gpa, courses: count }) => (
                <div key={semester} className="semester-row" data-tooltip={`${count} course${count === 1 ? '' : 's'} in ${semester}`}>
                  <div className="semester-info">
                    <span className="semester-name">{semester}</span>
                    <span className="semester-count">{count} course{count === 1 ? '' : 's'}</span>
                  </div>
                  <div className="semester-gpa">
                    <span
                      className="semester-gpa-value"
                      style={{ color: gpa > 0 ? gradeColor(getLetterGrade((gpa / 4) * 100, settings.gradingScale).letter) : 'var(--text-muted)' }}
                    >
                      {gpa > 0 ? gpa.toFixed(2) : '—'}
                    </span>
                    <span className="semester-gpa-max">/ 4.00</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Grid: Status + Top/Bottom */}
      <div className="dashboard-grid">
        {/* Status breakdown */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Course Status</h3>
            <span className="dashboard-card-meta">{courses.length} total</span>
          </div>
          <div className="status-grid">
            {COURSE_STATUSES.map(status => {
              const count = statusCounts[status] || 0;
              const pct = courses.length > 0 ? (count / courses.length) * 100 : 0;
              return (
                <div key={status} className={`status-tile status-tile-${status.toLowerCase()}`}>
                  <div className="status-tile-value">{count}</div>
                  <div className="status-tile-label">{status}</div>
                  <div className="status-tile-bar">
                    <div className="status-tile-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Top / bottom courses */}
        <section className="dashboard-card">
          <div className="dashboard-card-header">
            <h3 className="dashboard-card-title">Highlights</h3>
            <span className="dashboard-card-meta">By percentage</span>
          </div>
          {ranked.length === 0 ? (
            <div className="empty-state" style={{ padding: '1rem 0.5rem', gap: '0.3rem' }}>
              <div style={{ fontSize: '1.2rem' }}>🏆</div>
              <div className="empty-state-text" style={{ fontSize: '0.78rem' }}>
                No scored courses yet.
              </div>
            </div>
          ) : (
            <div className="highlights">
              {topCourses.length > 0 && (
                <div className="highlights-group">
                  <div className="highlights-group-title">🏆 Top performers</div>
                  {topCourses.map(c => (
                    <div
                      key={c.id}
                      className="highlight-row"
                      onClick={() => onSelectCourse && onSelectCourse(c.id)}
                      data-tooltip="Open this course"
                    >
                      <div className="highlight-info">
                        <span className="highlight-code">{c.courseCode || '—'}</span>
                        <span className="highlight-title">{c.courseTitle || 'Untitled'}</span>
                      </div>
                      <div className="highlight-stats">
                        <span className="highlight-pct" style={{ color: gradeColor(c._letter) }}>{c._percentage.toFixed(1)}%</span>
                        <span className="highlight-letter" style={{ color: gradeColor(c._letter) }}>{c._letter}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {bottomCourses.length > 0 && bottomCourses[0] !== topCourses[0] && (
                <div className="highlights-group">
                  <div className="highlights-group-title">⚠ Needs attention</div>
                  {bottomCourses.map(c => (
                    <div
                      key={c.id}
                      className="highlight-row"
                      onClick={() => onSelectCourse && onSelectCourse(c.id)}
                      data-tooltip="Open this course"
                    >
                      <div className="highlight-info">
                        <span className="highlight-code">{c.courseCode || '—'}</span>
                        <span className="highlight-title">{c.courseTitle || 'Untitled'}</span>
                      </div>
                      <div className="highlight-stats">
                        <span className="highlight-pct" style={{ color: gradeColor(c._letter) }}>{c._percentage.toFixed(1)}%</span>
                        <span className="highlight-letter" style={{ color: gradeColor(c._letter) }}>{c._letter}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
