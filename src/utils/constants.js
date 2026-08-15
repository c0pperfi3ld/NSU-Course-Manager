// NSU Grading Scale (North South University, Bangladesh)
export const NSU_GRADING_SCALE = [
  { min: 93, max: 100, letter: 'A',  points: 4.0 },
  { min: 90, max: 92,  letter: 'A-', points: 3.7 },
  { min: 87, max: 89,  letter: 'B+', points: 3.3 },
  { min: 83, max: 86,  letter: 'B',  points: 3.0 },
  { min: 80, max: 82,  letter: 'B-', points: 2.7 },
  { min: 77, max: 79,  letter: 'C+', points: 2.3 },
  { min: 73, max: 76,  letter: 'C',  points: 2.0 },
  { min: 70, max: 72,  letter: 'C-', points: 1.7 },
  { min: 67, max: 69,  letter: 'D+', points: 1.3 },
  { min: 60, max: 66,  letter: 'D',  points: 1.0 },
  { min: 0,  max: 59,  letter: 'F',  points: 0.0 },
];

export const GRADE_OPTIONS = NSU_GRADING_SCALE.map(g => g.letter);

export const THEME_LIST = [
  { id: 'obsidian', name: 'Obsidian' },
  { id: 'midnight-blue', name: 'Midnight Blue' },
  { id: 'charcoal', name: 'Charcoal' },
  { id: 'deep-forest', name: 'Deep Forest' },
  { id: 'slate', name: 'Slate' },
  { id: 'mocha', name: 'Mocha' },
  { id: 'nord-dark', name: 'Nord Dark' },
  { id: 'dracula', name: 'Dracula' },
  { id: 'solarized-dark', name: 'Solarized Dark' },
  { id: 'tokyo-night', name: 'Tokyo Night' },
];

export const DEFAULT_ASSESSMENT_TYPES = [
  'Quiz', 'Midterm', 'Final', 'Assignment', 'Project'
];

export const COURSE_CATEGORIES = ['Core', 'Non-Core'];
export const COURSE_STATUSES = ['Doing', 'Projected', 'Done'];

export const FACULTY_CATEGORIES = [
  'Full-time',
  'Part-time',
  'Adjunct',
  'Visiting',
  'Emeritus',
  'TA',
  'Lecturer',
];

export const SOCIAL_PLATFORMS = [
  { key: 'linkedin', label: 'LinkedIn', icon: 'in', placeholder: 'https://linkedin.com/in/...' },
  { key: 'twitter', label: 'Twitter / X', icon: '𝕏', placeholder: 'https://twitter.com/...' },
  { key: 'website', label: 'Website', icon: '🌐', placeholder: 'https://...' },
  { key: 'researchGate', label: 'ResearchGate', icon: 'RG', placeholder: 'https://researchgate.net/...' },
  { key: 'orcid', label: 'ORCID', icon: 'iD', placeholder: 'https://orcid.org/...' },
  { key: 'googleScholar', label: 'Google Scholar', icon: 'GS', placeholder: 'https://scholar.google.com/...' },
  { key: 'youtube', label: 'YouTube', icon: '▶', placeholder: 'https://youtube.com/...' },
  { key: 'github', label: 'GitHub', icon: 'GH', placeholder: 'https://github.com/...' },
];

// NSU (North South University, Bangladesh) — class routine
export const NSU_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const CLASS_TYPES = [
  { key: 'lecture', label: 'Lecture', color: 'var(--accent-primary)', icon: '📖' },
  { key: 'lab', label: 'Lab', color: 'var(--info)', icon: '🔬' },
  { key: 'tutorial', label: 'Tutorial', color: 'var(--success)', icon: '💡' },
  { key: 'seminar', label: 'Seminar', color: 'var(--warning)', icon: '🎤' },
];

// NSU building codes (with full name and total floors)
export const NSU_BUILDINGS = {
  SAC: { name: 'South Academic Complex', floors: 10, color: '#a78bfa' },
  NAC: { name: 'North Academic Complex', floors: 9, color: '#60a5fa' },
  LIB: { name: 'Library Building', floors: 5, color: '#34d399' },
  ADM: { name: 'Administrative Building', floors: 4, color: '#fbbf24' },
  PL:  { name: 'Plaza', floors: 2, color: '#f472b6' },
  SC:  { name: 'Student Center', floors: 3, color: '#22d3ee' },
  GH:  { name: 'Gymnasium Hall', floors: 2, color: '#a3e635' },
};

// Time slots (NSU classes typically 1.5h blocks, but allow any range)
export const ROUTINE_TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
];

/**
 * Parse a room string like "SAC 301" into { building: 'SAC', floor: 3, roomNumber: 1, display: 'SAC 301' }
 */
export function parseRoom(room) {
  if (!room) return null;
  const match = String(room).trim().toUpperCase().match(/^([A-Z]+)\s*(\d+)$/);
  if (!match) return { building: null, floor: null, roomNumber: null, display: room, raw: room };
  const building = match[1];
  const num = parseInt(match[2], 10);
  const floor = Math.floor(num / 100);
  const roomNumber = num % 100;
  return { building, floor, roomNumber, display: `${building} ${match[2]}`, raw: room };
}

export const DEFAULT_SETTINGS = {
  theme: 'obsidian',
  backupIntervalSeconds: 60,
  gradingScale: NSU_GRADING_SCALE,
};

export function generateSemesters() {
  const semesters = [];
  const currentYear = new Date().getFullYear();
  for (let year = currentYear - 2; year <= currentYear + 4; year++) {
    semesters.push(`Spring ${year}`, `Summer ${year}`, `Fall ${year}`);
  }
  return semesters;
}
