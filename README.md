<div align="center">

<br/>

<img src="https://img.icons8.com/3d-fluency/94/graduation-cap.png" width="80" alt="Logo"/>

# NSU Course Manager

### Your Academic Command Center — Built for NSU Students

[![React 18](https://img.shields.io/badge/React-18-087EA4?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Electron 29](https://img.shields.io/badge/Electron-29-47848F?style=flat-square&logo=electron&logoColor=white)](https://electronjs.org)
[![Vite](https://img.shields.io/badge/Vite-8-BD34FE?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![Zustand](https://img.shields.io/badge/Zustand-4-orange?style=flat-square)](https://zustand-demo.pmnd.rs)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

A modern, high-performance desktop application to manage courses, compute real-time GPA/CGPA,<br/>
simulate exam curves, generate stunning weekly routines, and track faculty insights — all offline.

<br/>

**[Getting Started](#-getting-started)** · **[Features](#-features-at-a-glance)** · **[Grading Scale](#-nsu-grading-scale)** · **[Architecture](#%EF%B8%8F-architecture)** · **[Roadmap](#-roadmap--improvement-ideas)**

<br/>

</div>

---

## ⚡ Features at a Glance

<table>
<tr>
<td width="50%">

### 📊 Live CGPA Dashboard
Real-time CGPA computation using the official NSU 4.0 scale. Tracks **attempted**, **completed**, and **graded** credits across all semesters with a dynamic progress bar.

</td>
<td width="50%">

### 🎚️ Precision Score Modeler
Dual-input controls — smooth sliders **and** direct number fields. Visual tick markers at 0%, 25%, 50%, 75%, 100% anchor your adjustments. Best-of-N drop logic auto-calculates.

</td>
</tr>
<tr>
<td>

### 🎯 Gap Analytics Engine
Calculates the **exact marks** you need on remaining exams to hit each letter grade. Shows safe zones, shortfalls, and unreachable thresholds instantly.

</td>
<td>

### 📈 Curve Simulator
Inject theoretical curve marks and watch your grade cascade in real-time. See how a +3 or +5 curve changes your letter from B+ to A-.

</td>
</tr>
<tr>
<td>

### 🗓️ Visual Routine Maker
Auto-generates a weekly 8 AM – 9 PM grid from your course schedules (ST/MW/RA). Each course gets a **unique color** via code hashing. Background shifts from cool morning blues to sunset oranges.

</td>
<td>

### 🏫 Room & Faculty Tracker
Rate lecture halls with ⭐ half-star precision. Track pros, cons, and seating tips. Maintain a local faculty database with contact info and grading habits.

</td>
</tr>
<tr>
<td>

### 🎨 10 Dark Themes
Obsidian · Midnight Blue · Charcoal · Deep Forest · Slate · Mocha · Nord · Dracula · Solarized · Tokyo Night — switch instantly, zero restart.

</td>
<td>

### 💾 Offline & Secure
All data lives locally in JSON. No cloud, no accounts, no tracking. Automatic backups with full import/export support.

</td>
</tr>
</table>

---

## 🎓 Feature Deep Dive

### The Grading Engine

> Every calculation strictly follows the official **North South University** grading system.

- **Dynamic Grade Glow** — Course cards in the sidebar emit color-coded auras reflecting your live standing:

  | Standing | Glow Color | Meaning |
  |---|---|---|
  | 🟢 `A / A-` | Emerald | You're safe |
  | 🔵 `B+ / B / B-` | Sky Blue | Solid performance |
  | 🟡 `C+ / C / C-` | Amber | Needs attention |
  | 🔴 `D+ / D / F` | Crimson | Critical zone |

- **Semester Isolation** — Filter the entire app view by semester. The routine grid, sidebar, and metrics all adapt.
- **Completed Credits** — Dashboard separately tracks credits where `status = Done`, distinguishing finished work from in-progress courses.

---

### The Routine Maker

```
 8 AM  ┃ ░░░░░░░░░░ Cool Blue (Morning)
       ┃
12 PM  ┃ ░░░░░░░░░░ Warm Yellow (Noon)
       ┃
 6 PM  ┃ ░░░░░░░░░░ Sunset Orange (Evening)
       ┃
 9 PM  ┃ ░░░░░░░░░░ Deep Twilight
```

- **Glassmorphic Course Blocks** — Each block shows course code, title, room, time range, and faculty initials.
- **Hover to Expand** — Blocks smoothly scale up on hover, revealing full details without layout disruption.
- **Color Persistence** — A hash function maps each `courseCode` to a unique HSL color. The same course always gets the same color, across sessions.

---

### Precision Score Controls

```
  0        25        50        75       100
  ├─────────┼─────────┼─────────┼─────────┤   ← Visual tick markers
  ═══════════════════▶ 67.5                     ← Slider position
                                    [ 67.5 ]   ← Direct number input
```

- Sliders and number fields are **bi-directionally synced** — drag the slider or type a number.
- Step precision: **0.5** for scores, **1** for totals.
- Weighted contribution shown inline for every entry.

---

## 🚀 Getting Started

### Prerequisites

| Tool | Version | Purpose |
|---|---|---|
| [Node.js](https://nodejs.org/) | ≥ 18 | Runtime |
| [Git](https://git-scm.com/) | Any | Version control |

### Quick Start

```bash
# 1. Clone
git clone https://github.com/c0pperfi3ld/NSU-Course-Manager.git
cd NSU-Course-Manager

# 2. Install
npm install

# 3. Run (opens both Vite dev server + Electron window)
npm run dev
```

### Other Commands

| Command | Description |
|---|---|
| `npm run dev` | Launch full dev environment (Vite + Electron) |
| `npm run build` | Production build via Vite |
| `npm run preview` | Preview the production build |
| `npm run electron:dev` | Launch Electron only (requires Vite running) |

---

## 🏗️ Architecture

```
NSU-Course-Manager/
├── electron/
│   ├── main.js              # Electron main process, window config
│   ├── preload.js           # Secure bridge between main & renderer
│   └── backup-worker.js     # Background auto-backup worker
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx        # CGPA hero, grade distribution, semester breakdown
│   │   ├── CourseDetail.jsx     # Full course editor (schedule, curve, assessments)
│   │   ├── AssessmentRow.jsx    # Score sliders, number inputs, tick markers
│   │   ├── ProjectedGrade.jsx   # Gap analytics & target grade projections
│   │   ├── RoutineMaker.jsx     # Visual weekly routine grid (8AM–9PM)
│   │   ├── RoomTracker.jsx      # Classroom ratings, pros/cons/tips
│   │   ├── Faculty.jsx          # Faculty directory & ratings
│   │   ├── Sidebar.jsx          # Course list with grade-glow effects
│   │   ├── AttendanceSection.jsx # Per-session attendance tracking
│   │   └── ...                  # 10 more specialized components
│   ├── store/
│   │   └── useAppStore.js       # Zustand store (persistent JSON state)
│   ├── utils/
│   │   ├── scoring.js           # Best-of-N, weighted totals, curve math
│   │   ├── grading.js           # NSU grade mapping, GPA, CGPA, projections
│   │   └── constants.js         # Grading scale, themes, categories
│   ├── index.css                # 4700+ lines: 10 themes, glassmorphism, grid layouts
│   ├── App.jsx                  # Root layout, tab routing, error boundary
│   └── main.jsx                 # React entry point
├── package.json
├── vite.config.mjs
└── README.md
```

**Key Design Decisions:**
- **Zustand over Redux** — Zero boilerplate, direct state mutations, built-in persistence middleware.
- **No React Router** — Single-page app with tab-based navigation via `mainView` state. Simpler, faster.
- **CSS Variables over Styled Components** — All 10 themes are pure CSS variable swaps. No JS overhead for theming.
- **Electron `backgroundThrottling: false`** — Prevents the renderer from freezing when the window loses focus.

---

## 📐 NSU Grading Scale

<table>
<tr><th>Grade</th><th>Points</th><th>Range</th><th>Visual</th></tr>
<tr><td><b>A</b></td><td>4.00</td><td>93 – 100%</td><td>🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩</td></tr>
<tr><td><b>A-</b></td><td>3.70</td><td>90 – 92%</td><td>🟩🟩🟩🟩🟩🟩🟩🟩🟩⬜</td></tr>
<tr><td><b>B+</b></td><td>3.30</td><td>87 – 89%</td><td>🟦🟦🟦🟦🟦🟦🟦🟦⬜⬜</td></tr>
<tr><td><b>B</b></td><td>3.00</td><td>83 – 86%</td><td>🟦🟦🟦🟦🟦🟦🟦⬜⬜⬜</td></tr>
<tr><td><b>B-</b></td><td>2.70</td><td>80 – 82%</td><td>🟦🟦🟦🟦🟦🟦⬜⬜⬜⬜</td></tr>
<tr><td><b>C+</b></td><td>2.30</td><td>77 – 79%</td><td>🟨🟨🟨🟨🟨⬜⬜⬜⬜⬜</td></tr>
<tr><td><b>C</b></td><td>2.00</td><td>73 – 76%</td><td>🟨🟨🟨🟨⬜⬜⬜⬜⬜⬜</td></tr>
<tr><td><b>C-</b></td><td>1.70</td><td>70 – 72%</td><td>🟧🟧🟧⬜⬜⬜⬜⬜⬜⬜</td></tr>
<tr><td><b>D+</b></td><td>1.30</td><td>67 – 69%</td><td>🟥🟥🟥⬜⬜⬜⬜⬜⬜⬜</td></tr>
<tr><td><b>D</b></td><td>1.00</td><td>60 – 66%</td><td>🟥🟥⬜⬜⬜⬜⬜⬜⬜⬜</td></tr>
<tr><td><b>F</b></td><td>0.00</td><td>< 60%</td><td>⬛⬜⬜⬜⬜⬜⬜⬜⬜⬜</td></tr>
</table>

---

## 🗺️ Roadmap & Improvement Ideas

> These are planned enhancements and open improvement areas for future development.

### 🔥 High Priority
- [ ] **Screenshot Gallery** — Add UI screenshots to the README for visual appeal
- [ ] **Export to PDF** — Generate a formatted transcript/grade report as a downloadable PDF
- [ ] **Keyboard Shortcuts** — Power-user navigation (`Ctrl+N` new course, `Ctrl+1-5` switch tabs, etc.)
- [ ] **Search & Filter in Routine** — Filter routine blocks by course code, room, or faculty

### 🧠 Smart Features
- [ ] **"What-If" Mode** — Simulate adding/dropping courses and see the CGPA impact before committing
- [ ] **Grade Trend Charts** — Visualize performance trajectory across semesters with line/bar charts
- [ ] **Study Time Estimator** — Based on credit hours and difficulty rating, suggest weekly study hours per course
- [ ] **Prerequisite Chain Viewer** — Map course prerequisite trees to plan future semesters

### 🎨 UI/UX Polish
- [ ] **Onboarding Tour** — First-launch walkthrough highlighting key features
- [ ] **Animated Transitions** — Page transitions and card animations using Framer Motion
- [ ] **Compact / Expanded View Toggle** — Let users switch between dense data view and spacious layout
- [ ] **Custom Theme Creator** — Let users define their own color palettes beyond the 10 presets

### 🔧 Engineering
- [ ] **Unit Tests** — Jest + React Testing Library coverage for scoring, grading, and projection utils
- [ ] **Auto-Updater** — Electron auto-update via GitHub Releases
- [ ] **Installable Builds** — Distribute `.exe` / `.dmg` / `.AppImage` via electron-builder
- [ ] **Data Migration System** — Versioned schema migrations when store shape changes between updates

---

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source under the [MIT License](LICENSE).

<div align="center">
<br/>

Made with ☕ for NSU students

<br/>
</div>
