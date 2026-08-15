# Record: Schedule & Attendance Refinements

## 1. 3D Campus Accuracy: SAC, NAC, LIB Bridge Fixes
- **Layout Order Updated:** The main building display order in `NSUBuilding3D.jsx` was explicitly set to **SAC**, **NAC**, and then **LIB** per the user's requirement.
- **Bridge Calibration:** Calibrated the Sky Bridge coordinate mapping to lock dynamically onto the 5th floors of both SAC and NAC accurately, regardless of their rendered absolute DOM positions, ensuring realism.

## 2. Course Routine Schedule Tracking
- **Data Model:** Added `scheduleDays`, `scheduleTime`, and `scheduleEndTime` properties to the `useAppStore.js` course schema.
- **UI Integrations:** Added `⏱ Schedule` row in `CourseDetail.jsx` allowing users to bind NSU standard weekly day combinations (**ST** for Sunday-Tuesday, **MW** for Monday-Wednesday, **RA** for Thursday-Saturday) and precise time slots.
- **Auto-Sync:** Modified `RoutineMaker.jsx` so that when a user applies a course to a routine session, its designated custom time slot and default classroom automatically map into the edit form.

## 3. Attendance Section Enhancements
- **Visual Status Indicators:** Appended a color-coded status circle (Green = Present, Red = Absent, Blue = Upcoming) immediately adjacent to the class `#ID` in `AttendanceSection.jsx` for quick glanceability.
- **Smart Calendar Iteration:** Built custom JS temporal math into the `+ Add Class` action. 
  - The feature parses the course's chosen weekly schedule (`ST`, `MW`, `RA`).
  - Depending on the previous class logged, it correctly calculates the gap (e.g., if Sunday, it skips +2 days to Tuesday; if Tuesday, it jumps +5 days to Sunday) to set the exact chronological date for upcoming slots automatically.
