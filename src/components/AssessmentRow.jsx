import React, { useState } from 'react';
import useAppStore from '../store/useAppStore';
import { calculateAssessmentTotal } from '../utils/scoring';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

export default function AssessmentRow({ courseId, assessment }) {
  const {
    addAssessmentEntry, updateAssessmentEntry, deleteAssessmentEntry,
    setAssessmentWeight, setBestOf, toggleAssessmentType, removeAssessmentType
  } = useAppStore();

  const [expanded, setExpanded] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: assessment.typeName });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const { percentage, entryCount, countedCount } = calculateAssessmentTotal(assessment);

  // Weight of this assessment (e.g. 20) = max weighted points the entries can earn
  const maxWeighted = assessment.weight || 0;
  // Convert a raw score/total into weighted equivalent: e.g. 8/10 with weight 20 → 16/20
  const toWeighted = (score, total) => {
    if (score == null || total == null || total <= 0) return null;
    return (score / total) * maxWeighted;
  };

  // Total best-of contribution to course (out of weight)
  const weightedContribution = (percentage / 100) * maxWeighted;

  const totalEntries = assessment.entries.length;
  const bestOfOptions = [{ label: 'All', value: 'all' }];
  for (let i = 1; i < totalEntries; i++) {
    bestOfOptions.push({ label: `Best ${i} of ${totalEntries}`, value: i });
  }

  const currentBestOfValue = assessment.bestOf ? `best-${assessment.bestOf}` : 'all';
  const currentBestOfLabel = assessment.bestOf
    ? `Best ${assessment.bestOf} of ${totalEntries}`
    : 'All';

  const handleBestOfChange = (e) => {
    const val = e.target.value;
    if (val === 'all') {
      setBestOf(courseId, assessment.typeName, null);
    } else {
      const n = parseInt(val.replace('best-', ''), 10);
      setBestOf(courseId, assessment.typeName, Number.isFinite(n) ? n : null);
    }
  };

  return (
    <div className="assessment-type" ref={setNodeRef} style={style}>
      <div className="assessment-type-header" onClick={() => setExpanded(!expanded)}>
        <div className="drag-handle" {...attributes} {...listeners} onClick={e => e.stopPropagation()}>⠿</div>
        <input
          type="checkbox"
          className="checkbox"
          checked={assessment.enabled}
          onChange={() => toggleAssessmentType(courseId, assessment.typeName)}
          onClick={e => e.stopPropagation()}
        />
        <div className="assessment-type-name">{assessment.typeName}</div>
        <div className="assessment-type-meta">
          {entryCount > 0 ? (
            <>
              <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }} data-tooltip="Weighted contribution to course total">
                {weightedContribution.toFixed(1)}/{maxWeighted.toFixed(0)}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>·</span>
              <span data-tooltip="Percentage on this assessment">{percentage.toFixed(1)}%</span>
              <span style={{ color: 'var(--text-muted)' }}>·</span>
              <span>{countedCount}/{entryCount} counted</span>
            </>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>No entries yet</span>
          )}
        </div>
        <div className={`chevron ${expanded ? 'open' : ''}`}>▶</div>
      </div>

      {expanded && (
        <div className="assessment-type-body">
          <div className="assessment-controls">
            <label>Weight</label>
            <div className="weight-slider">
              <input
                type="range"
                min="0"
                max="50"
                step="1"
                value={assessment.weight || 0}
                onChange={e => setAssessmentWeight(courseId, assessment.typeName, parseFloat(e.target.value))}
                className="weight-range"
                data-tooltip={`${assessment.weight || 0}% of total course grade`}
                style={{ '--weight-progress': `${((assessment.weight || 0) / 50) * 100}%` }}
              />
              <span className="weight-slider-value">{assessment.weight || 0}%</span>
            </div>

            <label style={{ marginLeft: '0.5rem' }}>Best of</label>
            <select
              className="select select-sm"
              style={{ width: 'auto', minWidth: '120px' }}
              value={currentBestOfValue}
              onChange={handleBestOfChange}
            >
              {bestOfOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
              {assessment.bestOf && !bestOfOptions.some(o => o.value === `best-${assessment.bestOf}`) && (
                <option value={`best-${assessment.bestOf}`}>{currentBestOfLabel}</option>
              )}
            </select>

            {assessment.bestOf && (
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                Drops lowest {totalEntries - assessment.bestOf}
              </span>
            )}
          </div>

          {assessment.entries.map((entry) => {
            const entryPct = entry.total > 0 && entry.score != null
              ? ((entry.score / entry.total) * 100)
              : null;
            const weightedScore = entry.score != null ? toWeighted(entry.score, entry.total) : null;

            // Slider bounds
            const totalNum = entry.total != null && entry.total > 0 ? entry.total : 100;
            const scoreNum = entry.score != null ? entry.score : 0;
            const totalForSlider = entry.total != null ? entry.total : 0;
            // Cap score slider max at 200 if total is huge / unset
            const scoreMax = Math.max(totalNum, 100);

            return (
              <div key={entry.id} className="entry-row">
                <input
                  type="text"
                  className="entry-label input-sm input-inline"
                  style={{ flex: 1, minWidth: '80px' }}
                  value={entry.label}
                  onChange={e => updateAssessmentEntry(courseId, assessment.typeName, entry.id, { label: e.target.value })}
                  placeholder="Entry name"
                />

                <div className="score-slider" data-tooltip="Adjust score">
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px', marginBottom: '2px' }}>
                      <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>0</span>
                      <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>25</span>
                      <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>50</span>
                      <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>75</span>
                      <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>100</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="0.5"
                      value={Math.min(100, scoreNum)}
                      onChange={e => updateAssessmentEntry(courseId, assessment.typeName, entry.id, { score: parseFloat(e.target.value) })}
                      className="score-range"
                      style={{ '--score-progress': `${Math.min(100, (Math.min(100, scoreNum) / 100) * 100)}%`, width: '100%' }}
                    />
                  </div>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    className="input-sm"
                    style={{ width: '55px', textAlign: 'right', marginLeft: '0.5rem', fontWeight: 600, color: 'var(--accent-primary)' }}
                    value={entry.score != null ? entry.score : ''}
                    placeholder="—"
                    onChange={e => updateAssessmentEntry(courseId, assessment.typeName, entry.id, { score: parseFloat(e.target.value) || 0 })}
                  />
                </div>

                <span className="entry-divider">/</span>

                <div className="total-slider" data-tooltip="Adjust total">
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1, position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px', marginBottom: '2px' }}>
                      <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>0</span>
                      <span style={{ fontSize: '0.45rem', color: 'var(--text-muted)' }}>100</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      step="1"
                      value={Math.min(100, totalForSlider || 1)}
                      onChange={e => updateAssessmentEntry(courseId, assessment.typeName, entry.id, { total: parseFloat(e.target.value) })}
                      className="total-range"
                      style={{ '--total-progress': `${Math.min(100, ((Math.min(100, totalForSlider || 1)) / 100) * 100)}%`, width: '100%' }}
                    />
                  </div>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    className="input-sm"
                    style={{ width: '50px', textAlign: 'right', marginLeft: '0.5rem', fontWeight: 600 }}
                    value={entry.total != null ? entry.total : ''}
                    placeholder="—"
                    onChange={e => updateAssessmentEntry(courseId, assessment.typeName, entry.id, { total: parseFloat(e.target.value) || 1 })}
                  />
                </div>

                <span className="entry-conversion" data-tooltip="Converted to weighted contribution">→</span>
                <div className="entry-weighted" data-tooltip="Weighted contribution to total course">
                  <span className="entry-weighted-value">
                    {weightedScore != null ? weightedScore.toFixed(1) : '—'}
                  </span>
                  <span className="entry-weighted-divider">/</span>
                  <span className="entry-weighted-max">{maxWeighted.toFixed(0)}</span>
                </div>
                <div className="entry-pct" data-tooltip="Raw percentage on this entry">
                  {entryPct != null ? `${entryPct.toFixed(1)}%` : '—'}
                </div>
                <button className="btn-ghost btn-sm btn-icon" data-tooltip="Delete Entry" onClick={() => deleteAssessmentEntry(courseId, assessment.typeName, entry.id)}>×</button>
              </div>
            );
          })}

          {assessment.entries.length === 0 && (
            <div style={{ padding: '0.75rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              No entries yet — click "+ Add Entry" below to add your first score.
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            <button className="btn add-entry-btn btn-sm" onClick={() => addAssessmentEntry(courseId, assessment.typeName)}>+ Add Entry</button>
            <button className="btn btn-danger btn-sm" onClick={() => removeAssessmentType(courseId, assessment.typeName)}>Delete Type</button>
          </div>
        </div>
      )}
    </div>
  );
}
