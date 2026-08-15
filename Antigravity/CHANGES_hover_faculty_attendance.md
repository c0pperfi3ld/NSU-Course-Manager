# Record: Hover Details, Faculty Sorting & Attendance Tracking

## 1. 3D Campus Accuracy & Details
- **Order & Layout**: Updated `NSUBuilding3D.jsx` to render the major campus buildings sequentially on a single row from left to right as `NAC`, `LIB`, `SAC` to match the user's architectural requirement. Adjusted the Sky Bridge calculation to connect dynamically based on physical layout without overlapping bugs.
- **Hover Popups**: Enriched the `roomHistory` store lookup in `RoutineMaker.jsx` by utilizing `calculateCourseTotal()` and `getLetterGrade()`. Hovering over any building room now parses and displays the course name, scheduled time, and the exact grading percentage & letter grade obtained in that room.

## 2. Faculty Directory
- **Sorting & UI**: Introduced state mechanisms in `Faculty.jsx` for sorting. Added a toolbar dropdown to switch between "Sort by Name" and "Sort by Rating".
- **Dynamic Sizing**: Added native range sliders to customize Thumbnail Size (40-120px) and Card Size (200-400px), actively modifying the grid template columns.

## 3. Course Attendance & Planning
- **Data Structure**: Patched `useAppStore.js` to initialize an `attendance` array for all new courses, supplemented by `addCourseClass`, `updateCourseClass`, and `deleteCourseClass` actions.
- **Component**: Created `AttendanceSection.jsx` to render the tracking grid.
  - Features real-time status switching (Upcoming/Present/Absent), chronological numbering, and total present/absent summary percentages.
  - Each class allows calendar date assignment, topic mapping, linkage to existing course modules (Quiz, Mid, Final), and a rich notes section for planning.
- **Layout Adjustments**: Refactored `CourseDetail.jsx` into a two-column responsive flex grid. Kept scores, projections, and general notes on the expansive left column while injecting the newly created `AttendanceSection` natively on the right column.
