# Record: Application Blackout Patch & Quiz Slider Crash

## 1. Window Blackout / Application Crash Patch
- Investigated the total application "blackout" phenomenon when sliding the Quiz controls.
- **Root Cause:** A critical structural flaw existed in `App.jsx` where the `<ErrorBoundary>` only wrapped the `main-body` component but left the `Sidebar` and core Application layout completely exposed. When a child component inside the view threw an unhandled React TypeError, it cascaded upwards. Because no error boundary intercepted it at the root, React executed a catastrophic unmount of the entire DOM tree, leaving the user staring at a black, empty Electron window frame.
- **Solution:** Surgically moved `<ErrorBoundary>` to the highest architectural level in `App.jsx`, immediately inside the return block. The application is now fully immune to catastrophic DOM unmounts. If a renderer crash happens, it will smoothly yield to a "Something went wrong" interface rather than a blackout.

## 2. Quiz Slider Crash (String TypeError)
- Diagnosed the specific crash occurring during the Quiz slider manipulation.
- **Root Cause:** The `CourseDetail.jsx` component evaluates `(course.curve ?? 0).toFixed(1)` for its UI tooltips and metadata. If `course.curve` was injected into the state via old corrupted data or text inputs as a `String` (e.g. `"5.0"`), JavaScript natively throws `TypeError: "5.0".toFixed is not a function`. Because sliding the Quiz slider triggers a state update and forces a re-render of `CourseDetail.jsx`, the component instantly crashed during evaluation.
- **Solution:** Enforced strict numerical casting `(Number(course.curve) || 0).toFixed(1)` across the `CourseDetail` component. This sanitizes all corrupted string data before it hits the `.toFixed()` function, completely eliminating the crash trigger when interacting with the assessments.
