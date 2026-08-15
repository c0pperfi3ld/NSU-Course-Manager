import React, { useState, useMemo } from 'react';
import useAppStore from '../store/useAppStore';
import CourseCard from './CourseCard';
import { calculateCGPA } from '../utils/grading';
import { calculateCourseTotal } from '../utils/scoring';
import { COURSE_STATUSES, COURSE_CATEGORIES, generateSemesters } from '../utils/constants';

export default function Sidebar() {
  const {
    courses,
    sidebarOpen,
    addCourse,
    batchSelectedIds,
    selectAllBatch,
    clearBatchSelection,
    batchDeleteCourses,
    toggleBatchSelect,
    selectedCourseId,
    selectCourse,
    setMainView,
    selectFaculty,
    showContextMenu
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const semesters = useMemo(() => generateSemesters(), []);

  const coursesWithPercentages = useMemo(() => {
    return courses.map(course => {
      const { totalPercentage, assessmentResults } = calculateCourseTotal(course.assessments, {
        curve: course.curve || 0,
        curveEnabled: !!course.curveEnabled,
      });
      const countedEntries = (assessmentResults || []).reduce((sum, r) => sum + (r.countedCount || 0), 0);
      return {
        ...course,
        _calculatedPercentage: totalPercentage,
        _hasScores: countedEntries > 0,
      };
    });
  }, [courses]);

  const cgpa = useMemo(() => {
    return calculateCGPA(coursesWithPercentages);
  }, [coursesWithPercentages]);

  const totalCredits = useMemo(() => {
    return coursesWithPercentages.reduce((acc, c) => acc + ((c.status === 'Done' || c.status === 'Doing') && c._hasScores ? c.credits : 0), 0);
  }, [coursesWithPercentages]);

  const filteredCourses = useMemo(() => {
    let filtered = [...coursesWithPercentages];
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(c => 
        (c.courseCode && c.courseCode.toLowerCase().includes(s)) || 
        (c.courseTitle && c.courseTitle.toLowerCase().includes(s))
      );
    }
    if (semesterFilter) filtered = filtered.filter(c => c.semester === semesterFilter);
    if (statusFilter) filtered = filtered.filter(c => c.status === statusFilter);
    if (categoryFilter) filtered = filtered.filter(c => c.category === categoryFilter);
    
    return filtered.sort((a, b) => b.updatedAt - a.updatedAt);
  }, [coursesWithPercentages, search, semesterFilter, statusFilter, categoryFilter]);

  return (
    <div className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
      <div className="sidebar-header">
        <div className="sidebar-header-logo">R</div>
        <h1>Result Tracker</h1>
      </div>
      
      <div className="metrics-bar">
        <div className="metric-item">
          <span className="metric-value">{cgpa.toFixed(2)}</span>
          <span className="metric-label">CGPA</span>
        </div>
        <div className="metric-item">
          <span className="metric-value">{totalCredits}</span>
          <span className="metric-label">Credits</span>
        </div>
        <div className="metric-item">
          <span className="metric-value">{courses.length}</span>
          <span className="metric-label">Courses</span>
        </div>
      </div>

      <div className="sidebar-filters">
        <input 
          type="text" 
          className="search-input" 
          placeholder="Search..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-row">
          <select className="select" value={semesterFilter} onChange={e => setSemesterFilter(e.target.value)}>
            <option value="">All Semesters</option>
            {semesters.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="filter-row">
          <select className="select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {COURSE_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="select" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="">All Categories</option>
            {COURSE_CATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {batchSelectedIds.length > 0 && (
        <div className="batch-bar">
          <span className="batch-count">{batchSelectedIds.length} selected</span>
          <button className="btn btn-sm" onClick={selectAllBatch} data-tooltip="Select All">All</button>
          <button className="btn btn-sm" onClick={clearBatchSelection} data-tooltip="Clear Selection">Clear</button>
          <button className="btn btn-danger btn-sm" onClick={batchDeleteCourses} data-tooltip="Delete Selected">Delete</button>
        </div>
      )}

      <div className="course-list">
        {filteredCourses.map(course => (
          <CourseCard 
            key={course.id}
            course={course}
            isSelected={selectedCourseId === course.id}
            isBatchSelected={batchSelectedIds.includes(course.id)}
            onSelect={() => { selectCourse(course.id); setMainView('courses'); selectFaculty(null); }}
            onBatchToggle={() => toggleBatchSelect(course.id)}
            onContextMenu={(e) => {
              e.preventDefault();
              showContextMenu({ x: e.clientX, y: e.clientY, courseId: course.id });
            }}
          />
        ))}
      </div>

      <div className="sidebar-footer">
        <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => addCourse()} data-tooltip="Add New Course">
          Add Course
        </button>
      </div>
    </div>
  );
}
