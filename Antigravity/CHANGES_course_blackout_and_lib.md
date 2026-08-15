# Record: Course Click Blackout Fix & LIB Building Enhancements

## Summary of Fixes
1. **Course Selection & View Switching**:
   - Resolved the issue where clicking a course card from the sidebar while on non-course views (Dashboard, Faculty, Routine) caused the main panel to fail to display or blank out.
   - Updated `Sidebar.jsx` so course card selection explicitly sets `mainView` to `'courses'` and clears active faculty selection.

2. **Error Boundary Implementation**:
   - Created `ErrorBoundary.jsx` and wrapped `<div className="main-body">` in `App.jsx`.
   - Any rendering edge-case or unhandled error is trapped gracefully with a recovery action instead of a blank screen.

3. **LIB Building Support & Auto-detection**:
   - `RoutineMaker.jsx` auto-detection for active building key was previously restricted to `SAC` and `NAC`.
   - Updated building detection in `RoutineMaker.jsx` to dynamically support `LIB` (Library Building) and all campus structures defined in `NSU_BUILDINGS`.
   - Confirmed 3D isometric rendering, domes, room mapping, and history popups for `LIB` in `NSUBuilding3D.jsx`.
