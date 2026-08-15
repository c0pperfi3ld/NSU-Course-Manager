# Record: Routine Deduplication & Blackout Fix

## 1. Window Inactive Blackout Fix
- Investigated the Electron `main.js` configuration.
- The blackout anomaly was caused by the frameless window lacking a hardcoded default background. When the window lost focus, it yielded to an undefined transparent/black layer before the DOM could render it over. 
- Implemented `backgroundColor: '#07070a'` on the `BrowserWindow` config to permanently lock the canvas and prevent flash-to-black events during focus loss.

## 2. Routine Display Logic Fix
- Added visual badging inside the Routine cards: When a course is `ST` (Sunday-Tuesday), the system legitimately renders it on *both* Sunday and Tuesday as per physical scheduling needs.
- Injected specific UI badges (`ST`, `MW`, `RA`) directly into the routine cards. This clearly communicates to the user that it is a single unified course mapped across its two active days, rather than an erroneous duplicate block.
- Implemented a strictly tracked `Set` (`seen` keys by ID and Day) to aggressively block any possible ghost duplicates leaking from corrupt legacy data.

## 3. Themes Verification
- Verified all 10 custom dark themes (`obsidian`, `midnight-blue`, `charcoal`, `deep-forest`, `slate`, `mocha`, `nord-dark`, `dracula`, `solarized-dark`, `tokyo-night`) remain structurally intact within `index.css`.
- The Themes are active and can be instantly cycled in the `SettingsPanel`.
