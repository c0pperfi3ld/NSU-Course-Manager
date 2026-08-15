# Record: Inactive Blackout Resolution & Advanced Time Parsing

## 1. Electron Inactive Blackout Fix
- The previous implementation added `backgroundColor` to `BrowserWindow`. However, because the WebContents suspends visual rendering while inactive (yielding back to the transparent frame), the glitch persisted.
- **Solution:** Patched `electron/main.js` webPreferences with `backgroundThrottling: false`. This strictly forces the WebContents process to maintain a 100% active rendering pipeline even when focus is lost, fully eradicating the blackout issue.

## 2. Advanced Routine Time Parsing & Fixes
- Identified a catastrophic failure in `timeToMinutes` logic handling legacy formatting (e.g., `"11:00 AM"` or `"1:30 PM"`). The `.map(Number)` implementation yielded `NaN`, structurally failing the rendering logic and hiding active courses from the schedule array.
- **Solution:** Implemented a robust Regex matching group `^(\d{1,2}):(\d{2})(?:\s*(AM|PM|am|pm))?$` inside `RoutineMaker.jsx`. This cleanly intercepts 12-hour AM/PM and 24-hour unformatted blocks, safely converting everything precisely into minutes for the rendering engine.
- Stripped the restrictive `status !== 'Done'` rule out, guaranteeing every course you have scheduled natively generates a block inside your routine grid.

## 3. Routine UI Padding & Presentation
- Re-architected `.routine-block` padding matrices (`0.5rem` core spacing) and gap adjustments. 
- Integrated fluid `z-index` and scaling transitions on hover, preventing UI overlap anomalies. Taller texts (like full course names) now utilize flex wrapping naturally rather than ugly single-line truncation.
