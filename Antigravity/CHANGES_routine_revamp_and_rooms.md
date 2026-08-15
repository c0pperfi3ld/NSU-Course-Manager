# Record: Routine Grid Revamp & Room Tracking System

## 1. Map Removal & Grid Routine Shift
- Dropped the `NSUBuilding3D` legacy map renderer from the Routine section.
- Rebuilt `RoutineMaker.jsx` as a dynamic, stateless calendar grid that auto-draws from 8 AM to 6 PM.
- The routine system is now purely a visual reflection of the Course parameters. If a course is updated (e.g. `ST` days, `09:40-11:10`), the time blocks instantly calculate their height and top-offsets on the grid autonomously.

## 2. Room Tracker Integration
- Initialized `roomNotes` object inside global `useAppStore.js`.
- Generated `RoomTracker.jsx`, accessible via a new primary navigation tab.
- It scans all user courses and intelligently groups them by classroom ID.
- Provided dedicated text tracking grids for documenting specific Pros and Cons corresponding uniquely to each room instance.

## 3. UI Styling Maintenance
- Continued leveraging the Anthropic-like `Inter`/`JetBrains Mono` type stack.
- Modernized layout components with glassmorphism logic, floating borders, and structural backdrop-blur filtering matching the primary 10 dark-theme array natively provided in the `index.css`.
