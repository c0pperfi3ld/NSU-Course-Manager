# Record: React Backup Object Crash & Routine Block Cutoff Patch

## 1. Object Rendering Crash Fix (App.jsx)
- **Error:** `Objects are not valid as a React child (found: object with keys {success, timestamp}).`
- **Root Cause:** A critical anomaly existed in `App.jsx` where the `backupStatus` state (which is a raw JavaScript Object) was directly injected into the JSX render tree in the top header. React universally rejects raw objects as DOM text children, immediately throwing a fatal unmount exception.
- **Solution:** Surgically removed the redundant header render block for `backupStatus`. The application now securely renders the backup status exclusively in the correct toast component at the bottom of the screen (`.backup-status`) by safely accessing its primitive properties.

## 2. Routine UI Block Cutoff Mitigation
- **Error:** Due to fixed structural heights derived from scheduled course duration (e.g., a 50-minute block being physically restricted to 58.3 pixels), internal text elements (Course Title, Classroom, Days) were overflowing the box padding and getting aggressively truncated by the `overflow: hidden` constraint.
- **Solution:** 
  - Restructured the internal padding matrix down to `0.3rem 0.4rem` and tightened the flex gap to `0.2rem`, allowing the elements to rest naturally inside smaller duration blocks.
  - Deployed `-webkit-line-clamp: 2` on the course title to gracefully append ellipses if it spans beyond 2 lines.
  - Intercepted the mouse interaction lifecycle: hovering over any routine block now forcefully triggers an absolute height expansion (`height: auto` and `minHeight`), allowing the block to effortlessly break out of its container and reveal 100% of its content completely un-cropped while being inspected.
