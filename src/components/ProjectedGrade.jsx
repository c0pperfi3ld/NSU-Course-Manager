import React from 'react';
import useAppStore from '../store/useAppStore';
import { NSU_GRADING_SCALE } from '../utils/constants';
import { getRequiredScore } from '../utils/grading';
import { calculateCourseTotal } from '../utils/scoring';

export default function ProjectedGrade({ course }) {
  const setProjectedGrade = useAppStore(state => state.setProjectedGrade);
  const { totalPercentage, rawTotalPercentage, coveredWeight, totalWeight, curveApplied, assessmentResults } = calculateCourseTotal(course.assessments, {
    curve: course.curve || 0,
    curveEnabled: !!course.curveEnabled,
  });
  const countedEntries = (assessmentResults || []).reduce((sum, r) => sum + (r.countedCount || 0), 0);
  const hasScores = countedEntries > 0;
  const hasWeight = totalWeight > 0;
  // Use raw percentage (before curve) for projection so the user knows
  // what they need to earn on remaining assessments to hit each grade.
  // The curve is a free boost applied on top.
  const projectionPercentage = rawTotalPercentage;

  const targetGrade = course.projectedGrade || 'A';
  const remainingWeight = totalWeight - coveredWeight;

  // Build status for every grade in the scale
  // For each: compute the gap = currentPercentage - targetMin
  //   gap >= 0  → already achieved, show "extra +X%"
  //   gap < 0 && possible → show "Short Y%" and "Need Z% on remaining"
  //   gap < 0 && !possible → "Out of reach"
  const allGrades = NSU_GRADING_SCALE.map(tier => {
    const result = getRequiredScore(projectionPercentage, coveredWeight, tier.letter, totalWeight);
    const gap = projectionPercentage - tier.min;
    const absGap = Math.abs(gap);

    let status = 'possible';
    let primaryLabel = '';
    let subLabel = '';
    let needed = null;

    if (result?.alreadyAchieved || gap >= 0) {
      status = 'achieved';
      primaryLabel = `+${absGap.toFixed(1)} marks`;
      subLabel = 'safe';
    } else if (result?.possible) {
      status = 'possible';
      needed = result.needed;
      primaryLabel = `${absGap.toFixed(1)} marks short`;
      subLabel = `need ${result.needed.toFixed(1)}% on rest`;
    } else {
      status = 'impossible';
      needed = result?.needed;
      primaryLabel = '—';
      subLabel = result?.needed ? `need ${result.needed.toFixed(1)}%` : 'unreachable';
    }

    return { ...tier, status, primaryLabel, subLabel, needed, gap };
  });

  // Bar fill %:
  // - achieved = 100% (fully covered)
  // - possible = inverse of needed (how much of the work is "done" already)
  // - impossible = full bar in red
  const barFillFor = (g) => {
    if (g.status === 'achieved') return 100;
    if (g.status === 'impossible') return 100;
    if (g.status === 'possible' && g.needed != null) {
      return Math.max(8, Math.min(100, 100 - g.needed));
    }
    return 0;
  };

  return (
    <div className="projection-panel">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>Target</span>
          <select
            className="select select-sm"
            style={{ width: '90px' }}
            value={targetGrade}
            onChange={(e) => setProjectedGrade(course.id, e.target.value)}
            data-tooltip="Choose a target grade to highlight"
          >
            {NSU_GRADING_SCALE.map(t => <option key={t.letter} value={t.letter}>{t.letter}</option>)}
          </select>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            ({NSU_GRADING_SCALE.find(t => t.letter === targetGrade)?.min}%+)
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          <span>Raw: <strong style={{ color: 'var(--text-primary)' }}>{projectionPercentage.toFixed(1)}%</strong></span>
          {curveApplied > 0 && (
            <span style={{ color: 'var(--accent-primary)', fontWeight: 600 }} data-tooltip="Faculty bonus marks applied to total">+{curveApplied} curve</span>
          )}
          <span>Covered: <strong style={{ color: hasScores ? 'var(--text-primary)' : 'var(--text-muted)' }}>{coveredWeight.toFixed(0)}%</strong></span>
          <span>Remaining: <strong style={{ color: 'var(--text-primary)' }}>{Math.max(0, remainingWeight).toFixed(0)}%</strong></span>
        </div>
      </div>

      {!hasWeight ? (
        <div className="empty-state" style={{ padding: '1.25rem 0.5rem', gap: '0.4rem' }}>
          <div style={{ fontSize: '1.4rem' }}>⚖️</div>
          <div className="empty-state-title" style={{ fontSize: '0.9rem' }}>No assessment weights set</div>
          <div className="empty-state-text" style={{ fontSize: '0.78rem' }}>
            Add assessment types and set their weights to enable projections.
          </div>
        </div>
      ) : !hasScores ? (
        <div className="empty-state" style={{ padding: '1.25rem 0.5rem', gap: '0.4rem' }}>
          <div style={{ fontSize: '1.4rem' }}>🎯</div>
          <div className="empty-state-title" style={{ fontSize: '0.9rem' }}>Enter scores to see projections</div>
          <div className="empty-state-text" style={{ fontSize: '0.78rem' }}>
            Add scored entries in the Scores section above — the grid below will show what's needed for every possible grade.
          </div>
        </div>
      ) : (
        <>
          <div className="projection-grid">
            {allGrades.map(g => {
              const isTarget = g.letter === targetGrade;
              const tooltipText = g.status === 'achieved'
                ? `You're ${Math.abs(g.gap).toFixed(1)}% above the ${g.letter} threshold (${g.min}%)`
                : g.status === 'possible'
                ? `Short by ${Math.abs(g.gap).toFixed(1)}% — need ${g.needed.toFixed(1)}% on remaining ${(totalWeight - coveredWeight).toFixed(0)}% weight`
                : `Out of reach — would need ${g.needed?.toFixed(1) || '∞'}% on remaining work`;

              return (
                <div
                  key={g.letter}
                  className={`projection-card projection-${g.status} ${isTarget ? 'is-target' : ''}`}
                  onClick={() => setProjectedGrade(course.id, g.letter)}
                  data-tooltip={tooltipText}
                >
                  <div className="projection-card-grade">{g.letter}</div>
                  <div className="projection-card-range">{g.min}+</div>
                  <div className="projection-card-label">{g.primaryLabel}</div>
                  <div className="projection-card-sublabel">{g.subLabel}</div>
                  <div className="projection-card-bar">
                    <div
                      className={`projection-card-bar-fill ${g.status === 'impossible' ? 'danger' : ''}`}
                      style={{ width: `${barFillFor(g)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="projection-legend">
            <span className="legend-item"><span className="legend-dot dot-achieved" /> Above threshold</span>
            <span className="legend-item"><span className="legend-dot dot-possible" /> Achievable</span>
            <span className="legend-item"><span className="legend-dot dot-impossible" /> Out of reach</span>
            <span className="legend-item" style={{ marginLeft: 'auto', color: 'var(--text-muted)' }}>
              <span style={{ color: 'var(--success)', fontWeight: 600 }}>+X%</span> extra ·
              <span style={{ color: 'var(--accent-primary)', fontWeight: 600, marginLeft: '0.3rem' }}>−Y%</span> short
            </span>
          </div>
        </>
      )}
    </div>
  );
}
