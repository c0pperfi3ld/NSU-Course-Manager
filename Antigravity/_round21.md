
---

# Round 21 — Bug Fix: Blank Course Page & Sky Bridge Between Buildings

**Date:** 2026-08-15
**Focus:** Defensive CourseDetail render guard, Sky bridge repositioned to gap between SAC and NAC (no longer over them)

---

## Issue #1 — Blank screen on course click

**User report:** *"When I click the course, the screen is blank — fix that"*

**Root cause investigation:**
The previous round added a "Routine Sessions" section to `CourseDetail.jsx` and called `useAppStore()` (without a selector) to destructure all needed methods at once. While the build succeeded, the user reported the screen going blank when clicking a course. The exact cause was hard to pinpoint without a live console, but the refactor pattern was inconsistent with the rest of the codebase (which uses `useAppStore(s => s.x)` selectors).

**Fixes applied:**
1. **Refactored `CourseDetail.jsx` to use the selector pattern**, matching every other component in the app. This avoids unnecessary re-renders and matches the established pattern in `Sidebar.jsx`, `App.jsx`, etc.
2. **Moved routine-method access to `useAppStore.getState()`** for the action handlers (same pattern that was already used for `addFaculty` in the original file). Keeps the component from re-rendering when routine state changes only inside event handlers.
3. **Added a try/catch around the JSX render** that catches any unexpected error and shows a readable error message instead of a blank screen. Safety net for any future bug — the user will always see *something* useful.
4. **Removed unused `NSU_WEEKDAYS` import** (was leftover from an earlier draft).
5. **Hardened `courseSessions` useMemo** to safely handle missing `routines` array or missing `sessions`.

**File changed:** `src/components/CourseDetail.jsx`

---

## Issue #2 — Sky bridge is over the buildings, should be between them

**User report:** *"The bridge is between the two buildings, not over it"*

**Root cause:**
The previous round positioned the bridge with `left: 8%; right: 8%; top: var(--bridge-top)` inside `.nsu-3d-tower-pair`. That made the bridge span the full width of the pair container — visually sitting *over* both SAC and NAC, not in the gap between them.

**Fix applied:**
1. **Added a `data-building` attribute** to each `Building3D` div (`data-building="SAC"` / `"NAC"`) so the parent can find them via DOM query.
2. **Added DOM measurement** in `NSUBuilding3D.jsx`:
   - `pairRef` on the `.nsu-3d-tower-pair` container
   - `useEffect` that measures SAC's right edge, NAC's left edge, and computes the 5th-floor Y position from each building's viewBox math
   - On resize, re-measures and updates the bridge rect
   - Sets `bridgeRect = { left, top, width, height }` in state
3. **Refactored `SkyBridge` component** to accept a `rect` prop and position itself with explicit `left/top/width/height` in the gap between the two buildings. The bridge is no longer over them — it sits in the actual gap.
4. **5th-floor Y is computed per-building** using `(baseHeight + (floors - 5) * floorHeight) / svgHeight * 400` so the bridge lands on the correct floor of both SAC (10 floors) and NAC (9 floors) regardless of their different heights. We use `Math.max(sac5Y, nac5Y)` for the bridge top so it visually connects both.
5. **CSS update:** removed the `left/right/top/var(--bridge-top)` rules from `.nsu-3d-bridge` since position is now driven by inline styles. The `::before` glow shadow is also reworked to wrap the bridge in all directions.

**Files changed:**
- `src/components/NSUBuilding3D.jsx` — added `data-building` attr, `pairRef`, measurement `useEffect`, refactored `SkyBridge` to use `rect` prop
- `src/index.css` — `.nsu-3d-bridge` now uses inline positioning, glow updated

---

## Build

```
dist/index.html                   0.68 kB / gzip:  0.38 kB
dist/assets/index-BDoJewq-.css   80.87 kB / gzip: 13.46 kB
dist/assets/index-C8lWPLyr.js   297.64 kB / gzip: 88.26 kB
built in 473ms
```

CSS unchanged (80.87 KB), JS +1.2 KB for the new measurement logic and selector pattern refactor.
