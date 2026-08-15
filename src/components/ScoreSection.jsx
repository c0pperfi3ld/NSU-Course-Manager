import React, { useState } from 'react';
import useAppStore from '../store/useAppStore';
import AssessmentRow from './AssessmentRow';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

export default function ScoreSection({ course }) {
  const { addAssessmentType, reorderAssessmentTypes } = useAppStore();
  const [newTypeName, setNewTypeName] = useState('');

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      const oldIndex = course.assessments.findIndex(a => a.typeName === active.id);
      const newIndex = course.assessments.findIndex(a => a.typeName === over.id);
      reorderAssessmentTypes(course.id, oldIndex, newIndex);
    }
  };

  const handleAddType = () => {
    if (newTypeName.trim()) {
      addAssessmentType(course.id, newTypeName.trim());
      setNewTypeName('');
    }
  };

  // Total weight = sum of ENABLED assessments only. Checked-off (disabled)
  // assessments don't count toward the weight total.
  const totalWeight = course.assessments.reduce((sum, a) => sum + (a.enabled ? (a.weight || 0) : 0), 0);
  const disabledWeight = course.assessments.reduce((sum, a) => sum + (!a.enabled ? (a.weight || 0) : 0), 0);

  // Weight status classification
  const weightStatus = totalWeight > 100
    ? { kind: 'over', label: 'Over 100%', color: 'var(--danger)', bg: 'rgba(248, 113, 113, 0.08)', border: 'rgba(248, 113, 113, 0.35)', icon: '⚠' }
    : totalWeight === 100
    ? { kind: 'exact', label: 'Balanced', color: 'var(--success)', bg: 'rgba(52, 211, 153, 0.08)', border: 'rgba(52, 211, 153, 0.35)', icon: '✓' }
    : { kind: 'under', label: 'Under 100%', color: 'var(--warning)', bg: 'rgba(251, 191, 36, 0.08)', border: 'rgba(251, 191, 36, 0.35)', icon: 'ℹ' };

  return (
    <div className="score-section">
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={course.assessments.map(a => a.typeName)} strategy={verticalListSortingStrategy}>
          {course.assessments.map(assessment => (
            <AssessmentRow key={assessment.typeName} courseId={course.id} assessment={assessment} />
          ))}
        </SortableContext>
      </DndContext>

      <div className="add-assessment-row" style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
        <input
          type="text"
          className="input"
          style={{ flex: 1 }}
          placeholder="New Assessment Type"
          value={newTypeName}
          onChange={e => setNewTypeName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAddType()}
        />
        <button className="btn" data-tooltip="Add Type" onClick={handleAddType}>Add</button>
      </div>

      <div
        className="weight-status"
        data-tooltip={
          weightStatus.kind === 'over'
            ? `Total exceeds 100% by ${(totalWeight - 100).toFixed(1)}%. Adjust the weights so they sum to exactly 100% for accurate calculations.`
            : weightStatus.kind === 'under'
            ? `Total is ${(100 - totalWeight).toFixed(1)}% short of 100%. Uncovered weight is not counted in your final grade.`
            : 'All assessment weights sum to exactly 100%. Calculations are accurate.'
        }
      >
        <div className="weight-status-bar">
          <div
            className="weight-status-bar-fill"
            style={{
              width: `${Math.min(100, totalWeight)}%`,
              background: weightStatus.kind === 'over'
                ? 'linear-gradient(90deg, #f87171 0%, #ef4444 100%)'
                : weightStatus.kind === 'under'
                ? 'linear-gradient(90deg, #fbbf24 0%, #f59e0b 100%)'
                : 'linear-gradient(90deg, #34d399 0%, #10b981 100%)',
            }}
          />
          {weightStatus.kind === 'over' && (
            <div className="weight-status-overflow" />
          )}
        </div>
        <div className="weight-status-info">
          <span className="weight-status-icon" style={{ color: weightStatus.color }}>{weightStatus.icon}</span>
          <span className="weight-status-label" style={{ color: weightStatus.color }}>
            Total Weight: {totalWeight.toFixed(1)}%
          </span>
          {disabledWeight > 0 && (
            <span className="weight-status-disabled" data-tooltip={`${disabledWeight.toFixed(0)}% from disabled (checked-off) assessments, not counted`}>
              ({disabledWeight.toFixed(0)}% disabled)
            </span>
          )}
          <span className="weight-status-tag" style={{ color: weightStatus.color, borderColor: weightStatus.border, background: weightStatus.bg }}>
            {weightStatus.label}
          </span>
        </div>
      </div>
    </div>
  );
}
