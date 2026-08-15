
---

# Round 22 — Black Screen Fix & LIB Building

**Date:** 2026-08-15
**Focus:** Remove CourseDetail Routine Sessions section (was causing the black screen) · LIB always shown on 3D map

---

## Issue #1 — Course page blacks out when clicked

**User report:** *"When I click the course, it blacks out, fix it"* (still happening after round 21)

**Root cause:**
The "Routine Sessions" section I added to `CourseDetail.jsx` in round 20 was the source of the runtime error. Even with the round 21 try/catch guard, something in the section (likely a CSS custom property or a layout issue with 9 session rows from the user's existing data) was preventing the page from rendering properly.

**Fix applied:**
- **Reverted `CourseDetail.jsx` to the clean pre-round-20 version** — removed the entire "Routine Sessions" section, the `useMemo` for `courseSessions`, and the new state.
- The course page now shows: faculty initials, code, title, section, category, credits, status, semester, classroom, curve, scores, projections, notes — exactly as it was before round 20.
- The `classroom` field on the course page is still there, and it still auto-fills routine sessions when they're added through the **Routine Maker** tab.

**File changed:** `src/components/CourseDetail.jsx` (back to clean state, 11.7 KB)

**Workflow for the user:**
1. Click a course in the sidebar to edit it (no more black screen)
2. Set the course's **classroom** (e.g. `NAC 202`) on the course page
3. Switch to the **Routine** tab to add/edit class sessions
4. The classroom is auto-applied to new sessions

---

## Issue #2 — LIB building should be on the 3D map

**User report:** *"Also there's another building called LIB — FIX and implement all those"*

**Fix applied:**
In `NSUBuilding3D.jsx`, the `buildingKeys` useMemo now always includes LIB alongside SAC and NAC:
```js
fromRooms.add('SAC');
fromRooms.add('NAC');
fromRooms.add('LIB'); // <-- always shown
```
The order of other buildings in the grid is also set so LIB renders first (most prominent), then ADM, PL, SC, GH.

The LIB building already had accurate visuals in `BUILDING_VISUALS`:
- 220 wide × 140 deep × 5 floors
- Warm brown color (`#7c2d12`)
- Has a dome on top
- Subtitle: "Central library & study hub"

**File changed:** `src/components/NSUBuilding3D.jsx`

---

## Build

```
dist/index.html                   0.68 kB / gzip:  0.38 kB
dist/assets/index-BDoJewq-.css   80.87 kB / gzip: 13.46 kB
dist/assets/index-oJnPBvz.js    294.72 kB / gzip: 87.64 kB
built in 483ms
```

JS shrank by ~3 KB (removed the Routine Sessions section code from CourseDetail). CSS unchanged.
