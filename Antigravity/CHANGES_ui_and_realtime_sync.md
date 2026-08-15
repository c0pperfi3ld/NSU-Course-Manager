# Record: UI Expansion & Real-Time Syncing

## 1. App Layout & Width
- Increased `max-width` bounds across primary app components (`index.css`). The application now flexibly utilizes extra screen real estate on wide monitors rather than being aggressively centered and bounded.

## 2. Assessment Sliders Overlap Fix
- Implemented robust `z-index` stacking and forced `overflow: visible` on the `.score-slider` and `.total-slider` wrappers to ensure the custom range thumbs don't get clipped or overlap improperly with surrounding structural elements.

## 3. Attendance Visual Overhaul
- Removed the `<select>` dropdown inside `AttendanceSection.jsx`.
- Replaced with three natively styled clickable status circles (Green = Present, Red = Absent, Blue = Upcoming). The active selection dynamically scales up with an active glow shadow for clear visual hierarchy.

## 4. 3D Hover Popup Enhancements
- Removed popup height restrictions and scrollbars (`max-height: none; overflow: visible`) from `.nsu-room-info-popup`.
- The hover popup for buildings now immediately reveals granular, unique course statistics per room—including grades, percentages, and timeframe data natively. 

## 5. Real-Time Routine Synchronization
- Subscribed the Routine module directly to the Course module's global state stream in `useAppStore.js`.
- Mutating a course's `classroom` or `scheduleTime` instantly cascades updates to any corresponding routine sessions globally, enabling true real-time reflection on the routine page without manual edits.
