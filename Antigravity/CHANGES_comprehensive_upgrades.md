# Record: Comprehensive App Upgrades (Routine, UX, Grading)

## Routine Upgrades
- The routine grid has been extended to 9 PM, fully eliminating the 6 PM cutoff issue.
- Integrated a time-based vertical gradient (Morning/Cold to Evening/Sunset).
- Integrated a hashing function `getCourseHue` to calculate unique, persistent color blocks per course.
- Added a Semester Filter Dropdown in the header.
- Injected faculty initials into the block rendering.

## Course & Input Upgrades
- Added `<datalist>` to Schedule Time inputs to automatically store and suggest previously typed times.
- Embedded a manual numerical `<input type="number">` seamlessly next to all assessment range sliders.
- Attached visual percentage tick-marks (0, 25, 50, 75, 100) exactly above the score ranges to guide sliding behavior.
- Added a default Session 1 array injection for `attendance` on new course creation to initialize the UI immediately.

## Visual Feedback & Dashboard
- Created a dynamic evaluation pipeline in `CourseCard` that reads the `totalPercentage`, checks the grading tier, and emits a glowing bounding box (Green for A, Teal for B, Yellow for C, Red for D/F).
- Modified the Dashboard to compute and render `completedCredits` isolated strictly to courses marked 'Done'.
- Upgraded the Projection Logic to calculate and display the literal number of absolute marks remaining rather than a flat percentage gap.
