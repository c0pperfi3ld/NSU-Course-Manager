import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { DEFAULT_SETTINGS, DEFAULT_ASSESSMENT_TYPES } from '../utils/constants';
import { calculateCourseTotal } from '../utils/scoring';

function createDefaultAssessments() {
  return DEFAULT_ASSESSMENT_TYPES.map(type => ({
    typeName: type,
    enabled: true,
    weight: 20,
    bestOf: null,
    entries: [],
  }));
}

function createNewCourse(overrides = {}) {
  const now = Date.now();
  return {
    id: uuidv4(),
    facultyInitials: '',
    courseCode: '',
    courseTitle: '',
    section: '',
    category: 'Core',
    credits: 3,
    status: 'Doing',
    semester: '',
    classroom: '', // default room for routine sessions of this course (e.g. "SAC 301")
    scheduleDays: '', // 'ST', 'MW', 'RA'
    scheduleTime: '', // e.g. "08:00"
    scheduleEndTime: '', // e.g. "09:30"
    projectedGrade: null,
    notes: '',
    curve: 0,
    curveEnabled: false,
    assessments: createDefaultAssessments(),
    attendance: [{ id: uuidv4(), label: 'Session 1', date: new Date().toISOString().split('T')[0], status: 'Present' }],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function createNewFaculty(overrides = {}) {
  const now = Date.now();
  return {
    id: uuidv4(),
    initials: '',
    fullName: '',
    category: 'Full-time',
    email: '',
    mobile: '',
    office: '',
    image: null,
    rating: 0,
    personalityRating: 0,
    social: {
      linkedin: '',
      twitter: '',
      website: '',
      researchGate: '',
      orcid: '',
      googleScholar: '',
      youtube: '',
      github: '',
    },
    links: [],
    notes: '',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

function createNewRoutineSession(overrides = {}) {
  return {
    id: uuidv4(),
    courseId: null,
    day: 'Sunday',
    startTime: '09:00',
    endTime: '10:30',
    room: 'SAC 301',
    type: 'lecture',
    ...overrides,
  };
}

const useAppStore = create((set, get) => ({
  courses: [],
  faculty: [],
  routines: [], // { semester, sessions: [...] }
  roomNotes: {}, // { "SAC 301": { pros: "", cons: "" } }
  settings: { ...DEFAULT_SETTINGS },
  selectedCourseId: null,
  selectedFacultyId: null,
  sidebarOpen: true,
  settingsOpen: false,
  contextMenu: null,
  batchSelectedIds: [],
  mainView: 'courses', // 'courses' | 'dashboard' | 'faculty' | 'routine' | 'rooms'

  updateRoomNotes: (room, updates) => set(state => ({
    roomNotes: {
      ...state.roomNotes,
      [room]: { ...(state.roomNotes[room] || {}), ...updates }
    }
  })),

  // ── Data persistence ──────────────────────────────────────────
  loadData: (data) => {
    if (data && data.courses) {
      // Auto-select the most recently updated course on load
      // so the user immediately sees their work in the detail panel.
      const sorted = [...data.courses].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      set({
        courses: data.courses,
        faculty: data.faculty || [],
        routines: data.routines || [],
        roomNotes: data.roomNotes || {},
        settings: { ...DEFAULT_SETTINGS, ...data.settings },
        selectedCourseId: sorted.length > 0 ? sorted[0].id : null,
        mainView: 'courses',
      });
    }
  },

  loadSettings: (settings) => {
    if (settings) {
      set({ settings: { ...DEFAULT_SETTINGS, ...settings } });
    }
  },

  getSerializableData: () => {
    const { courses, faculty, routines } = get();
    return { courses, faculty, routines };
  },

  // ── Course CRUD ───────────────────────────────────────────────
  addCourse: (courseData = {}) => {
    const course = createNewCourse(courseData);
    set(state => ({
      courses: [course, ...state.courses],
      selectedCourseId: course.id,
    }));
    return course.id;
  },

  updateCourse: (id, updates) => {
    set(state => {
      let nextRoutines = state.routines;

      // Real-time reflection: sync course timing/room changes instantly to the routine
      if (
        updates.classroom !== undefined ||
        updates.scheduleTime !== undefined ||
        updates.scheduleEndTime !== undefined
      ) {
        nextRoutines = state.routines.map(routine => ({
          ...routine,
          sessions: routine.sessions.map(sess => {
            if (sess.courseId === id) {
              const sessUpdates = {};
              if (updates.classroom !== undefined) sessUpdates.room = updates.classroom;
              if (updates.scheduleTime !== undefined) sessUpdates.startTime = updates.scheduleTime;
              if (updates.scheduleEndTime !== undefined) sessUpdates.endTime = updates.scheduleEndTime;
              return { ...sess, ...sessUpdates };
            }
            return sess;
          })
        }));
      }

      return {
        courses: state.courses.map(c =>
          c.id === id ? { ...c, ...updates, updatedAt: Date.now() } : c
        ),
        routines: nextRoutines
      };
    });
  },

  deleteCourse: (id) => {
    set(state => ({
      courses: state.courses.filter(c => c.id !== id),
      selectedCourseId: state.selectedCourseId === id ? null : state.selectedCourseId,
      batchSelectedIds: state.batchSelectedIds.filter(bid => bid !== id),
    }));
  },

  duplicateCourse: (id) => {
    const state = get();
    const original = state.courses.find(c => c.id === id);
    if (!original) return;
    const clone = createNewCourse({
      ...original,
      id: undefined,
      courseTitle: `${original.courseTitle} (Copy)`,
      createdAt: undefined,
      updatedAt: undefined,
    });
    set(state => ({
      courses: [clone, ...state.courses],
      selectedCourseId: clone.id,
    }));
  },

  selectCourse: (id) => set({ selectedCourseId: id }),

  // ── Attendance CRUD ───────────────────────────────────────────
  addCourseClass: (courseId, classData) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        const newClass = {
          id: uuidv4(),
          date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
          topic: '',
          status: 'upcoming', // upcoming, present, absent
          linkedAssessments: [],
          notes: '',
          ...classData
        };
        return { ...c, attendance: [...(c.attendance || []), newClass], updatedAt: Date.now() };
      }),
    }));
  },

  updateCourseClass: (courseId, classId, updates) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          attendance: (c.attendance || []).map(cls => cls.id === classId ? { ...cls, ...updates } : cls),
          updatedAt: Date.now()
        };
      }),
    }));
  },

  deleteCourseClass: (courseId, classId) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          attendance: (c.attendance || []).filter(cls => cls.id !== classId),
          updatedAt: Date.now()
        };
      }),
    }));
  },

  // ── Assessment CRUD ───────────────────────────────────────────
  addAssessmentType: (courseId, typeName) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        if (c.assessments.some(a => a.typeName === typeName)) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: [...c.assessments, {
            typeName,
            enabled: true,
            weight: 0,
            bestOf: null,
            entries: [],
          }],
        };
      }),
    }));
  },

  removeAssessmentType: (courseId, typeName) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: c.assessments.filter(a => a.typeName !== typeName),
        };
      }),
    }));
  },

  addAssessmentEntry: (courseId, typeName) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: c.assessments.map(a => {
            if (a.typeName !== typeName) return a;
            const entryNum = a.entries.length + 1;
            return {
              ...a,
              entries: [...a.entries, {
                id: uuidv4(),
                label: `${typeName} ${entryNum}`,
                score: null,
                total: 100,
                notes: '',
              }],
            };
          }),
        };
      }),
    }));
  },

  updateAssessmentEntry: (courseId, typeName, entryId, updates) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: c.assessments.map(a => {
            if (a.typeName !== typeName) return a;
            return {
              ...a,
              entries: a.entries.map(e =>
                e.id === entryId ? { ...e, ...updates } : e
              ),
            };
          }),
        };
      }),
    }));
  },

  deleteAssessmentEntry: (courseId, typeName, entryId) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: c.assessments.map(a => {
            if (a.typeName !== typeName) return a;
            return {
              ...a,
              entries: a.entries.filter(e => e.id !== entryId),
            };
          }),
        };
      }),
    }));
  },

  toggleAssessmentType: (courseId, typeName) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: c.assessments.map(a => {
            if (a.typeName !== typeName) return a;
            return { ...a, enabled: !a.enabled };
          }),
        };
      }),
    }));
  },

  setBestOf: (courseId, typeName, bestCount) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: c.assessments.map(a => {
            if (a.typeName !== typeName) return a;
            return { ...a, bestOf: bestCount || null };
          }),
        };
      }),
    }));
  },

  setAssessmentWeight: (courseId, typeName, weight) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        return {
          ...c,
          updatedAt: Date.now(),
          assessments: c.assessments.map(a => {
            if (a.typeName !== typeName) return a;
            return { ...a, weight: Number(weight) || 0 };
          }),
        };
      }),
    }));
  },

  reorderAssessmentTypes: (courseId, oldIndex, newIndex) => {
    set(state => ({
      courses: state.courses.map(c => {
        if (c.id !== courseId) return c;
        const newAssessments = [...c.assessments];
        const [moved] = newAssessments.splice(oldIndex, 1);
        newAssessments.splice(newIndex, 0, moved);
        return { ...c, updatedAt: Date.now(), assessments: newAssessments };
      }),
    }));
  },

  // ── Notes & Projection ────────────────────────────────────────
  updateCourseNotes: (courseId, notes) => {
    set(state => ({
      courses: state.courses.map(c =>
        c.id === courseId ? { ...c, notes, updatedAt: Date.now() } : c
      ),
    }));
  },

  setProjectedGrade: (courseId, grade) => {
    set(state => ({
      courses: state.courses.map(c =>
        c.id === courseId ? { ...c, projectedGrade: grade, updatedAt: Date.now() } : c
      ),
    }));
  },

  // ── Faculty CRUD ─────────────────────────────────────────────
  addFaculty: (facultyData = {}) => {
    const f = createNewFaculty(facultyData);
    set(state => ({
      faculty: [f, ...state.faculty],
      selectedFacultyId: f.id,
    }));
    return f.id;
  },

  updateFaculty: (id, updates) => {
    set(state => ({
      faculty: state.faculty.map(f =>
        f.id === id ? { ...f, ...updates, updatedAt: Date.now() } : f
      ),
    }));
  },

  updateFacultySocial: (id, socialKey, value) => {
    set(state => ({
      faculty: state.faculty.map(f =>
        f.id === id ? { ...f, social: { ...f.social, [socialKey]: value }, updatedAt: Date.now() } : f
      ),
    }));
  },

  addFacultyLink: (id, link) => {
    set(state => ({
      faculty: state.faculty.map(f =>
        f.id === id
          ? { ...f, links: [...(f.links || []), { id: uuidv4(), label: link.label || '', url: link.url || '' }], updatedAt: Date.now() }
          : f
      ),
    }));
  },

  updateFacultyLink: (id, linkId, updates) => {
    set(state => ({
      faculty: state.faculty.map(f =>
        f.id === id
          ? { ...f, links: (f.links || []).map(l => l.id === linkId ? { ...l, ...updates } : l), updatedAt: Date.now() }
          : f
      ),
    }));
  },

  removeFacultyLink: (id, linkId) => {
    set(state => ({
      faculty: state.faculty.map(f =>
        f.id === id
          ? { ...f, links: (f.links || []).filter(l => l.id !== linkId), updatedAt: Date.now() }
          : f
      ),
    }));
  },

  deleteFaculty: (id) => {
    set(state => ({
      faculty: state.faculty.filter(f => f.id !== id),
      selectedFacultyId: state.selectedFacultyId === id ? null : state.selectedFacultyId,
    }));
  },

  selectFaculty: (id) => set({ selectedFacultyId: id }),

  // ── Routine CRUD ─────────────────────────────────────────────
  getOrCreateRoutine: (semester) => {
    const state = get();
    let routine = state.routines.find(r => r.semester === semester);
    if (!routine) {
      routine = { semester, sessions: [] };
      set(state => ({ routines: [...state.routines, routine] }));
    }
    return routine;
  },

  addRoutineSession: (semester, session) => {
    const state = get();
    let routine = state.routines.find(r => r.semester === semester);
    const newSession = createNewRoutineSession(session);
    if (!routine) {
      routine = { semester, sessions: [newSession] };
      set(state => ({ routines: [...state.routines, routine] }));
    } else {
      set(state => ({
        routines: state.routines.map(r =>
          r.semester === semester
            ? { ...r, sessions: [...r.sessions, newSession] }
            : r
        ),
      }));
    }
    return newSession.id;
  },

  updateRoutineSession: (semester, sessionId, updates) => {
    set(state => ({
      routines: state.routines.map(r =>
        r.semester === semester
          ? { ...r, sessions: r.sessions.map(s => s.id === sessionId ? { ...s, ...updates } : s) }
          : r
      ),
    }));
  },

  deleteRoutineSession: (semester, sessionId) => {
    set(state => ({
      routines: state.routines.map(r =>
        r.semester === semester
          ? { ...r, sessions: r.sessions.filter(s => s.id !== sessionId) }
          : r
      ),
    }));
  },

  clearRoutine: (semester) => {
    set(state => ({
      routines: state.routines.map(r =>
        r.semester === semester ? { ...r, sessions: [] } : r
      ),
    }));
  },

  deleteRoutine: (semester) => {
    set(state => ({
      routines: state.routines.filter(r => r.semester !== semester),
    }));
  },

  // ── Settings ──────────────────────────────────────────────────
  updateSettings: (updates) => {
    set(state => ({
      settings: { ...state.settings, ...updates },
    }));
  },

  setTheme: (themeId) => {
    set(state => ({
      settings: { ...state.settings, theme: themeId },
    }));
  },

  toggleSettings: () => set(state => ({ settingsOpen: !state.settingsOpen })),
  toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
  setMainView: (view) => set({ mainView: view }),

  // ── Context Menu ──────────────────────────────────────────────
  showContextMenu: (menu) => set({ contextMenu: menu }),
  hideContextMenu: () => set({ contextMenu: null }),

  // ── Batch Operations ──────────────────────────────────────────
  toggleBatchSelect: (id) => {
    set(state => ({
      batchSelectedIds: state.batchSelectedIds.includes(id)
        ? state.batchSelectedIds.filter(bid => bid !== id)
        : [...state.batchSelectedIds, id],
    }));
  },

  selectAllBatch: () => {
    set(state => ({
      batchSelectedIds: state.courses.map(c => c.id),
    }));
  },

  clearBatchSelection: () => set({ batchSelectedIds: [] }),

  batchDeleteCourses: () => {
    set(state => ({
      courses: state.courses.filter(c => !state.batchSelectedIds.includes(c.id)),
      selectedCourseId: state.batchSelectedIds.includes(state.selectedCourseId)
        ? null : state.selectedCourseId,
      batchSelectedIds: [],
    }));
  },

  batchUpdateCourses: (updates) => {
    set(state => ({
      courses: state.courses.map(c =>
        state.batchSelectedIds.includes(c.id)
          ? { ...c, ...updates, updatedAt: Date.now() }
          : c
      ),
      batchSelectedIds: [],
    }));
  },
}));

export default useAppStore;
