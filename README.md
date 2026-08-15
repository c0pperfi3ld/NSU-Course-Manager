<div align="center">
  
# 🎓 NSU Course Manager & Result Tracker
**The Ultimate Academic Command Center for North South University Students**

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Electron](https://img.shields.io/badge/Electron-191970?style=for-the-badge&logo=Electron&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)

*A modern, high-performance desktop application engineered to manage courses, compute real-time GPA/CGPA, simulate exam curves, generate stunning weekly routines, and track faculty insights with clinical precision.*

</div>

---

## ✨ Spectacular Features

### 📊 The Advanced Grading Engine
- **Official NSU Standard**: Strictly adheres to the North South University 4.0 grading system mapping.
- **Dynamic Luminous UI**: Course cards emit a real-time, color-coded aura based on your live standing (🟢 Emerald for A, 🔵 Sky Blue for B, 🟡 Yellow for C, 🔴 Crimson for D/F).
- **Instant Analytics**: Dashboard hero metrics instantly compute Cumulative GPA, Attempted Credits, and Completed Credits across all isolated semesters.

### 🎚️ Precision Assessment & Curve Modeling
- **Dual-Input Precision**: Adjust your scores via smooth visual sliders or exact numerical type-ins. Visual markers (0%, 25%, 50%, 75%, 100%) anchor your workflow.
- **Best-of-N Drops**: Automatically isolates and drops your lowest scores (e.g., Best 3 out of 4 quizzes) based on course-specific rules.
- **Curve Simulator**: Inject theoretical curve marks into your total and instantly see the cascading effects on your letter grade.

### 🎯 Gap Analytics & Target Projections
- **The "Missing Marks" Engine**: Eliminate guesswork. The algorithm bluntly calculates the exact absolute marks required from your remaining assessments to secure the next letter grade.
- **Safe Zones**: Instantly calculates if you have already mathematically secured a specific minimum grade regardless of future exams.

### 🗓️ Cinematic Visual Routine Maker
- **Smart Matrix Generation**: Auto-parses your ST, MW, and RA schedules into a fully interactive 8:00 AM to 9:00 PM weekly grid.
- **Time-of-Day Gradients**: The timeline physically shifts background tones from cool morning blues (8 AM) to warm noon yellows, terminating in evening sunsets (9 PM).
- **Course Color Hashing**: Every unique course code automatically generates and binds to a persistent, mathematically-derived HSL color palette.
- **Glassmorphic Blocks**: Faculty initials, room numbers, and timings are beautifully embedded in floating, hover-reactive blocks.

### 🏫 Room Tracker & Faculty Intelligence
- **5-Star Room Matrix**: Rate lecture halls and labs based on AC quality, seating, and projector visibility. Keep detailed notes on optimal seating.
- **Faculty Directory**: Maintain a secure, local database of your professors, their grading habits, contact info, and teaching styles for strategic future registration.

### 🎨 10 Premium Dark Themes
Ditch the eye strain. Switch seamlessly in real-time between 10 meticulously crafted aesthetics:
> *Obsidian Dark • Midnight Blue • Charcoal • Deep Forest • Slate • Mocha • Nord Dark • Dracula • Solarized Dark • Tokyo Night*

---

## 🛠️ Tech Stack & Architecture

Built with a focus on absolute performance, zero lag, and modern UI/UX principles.
- **Frontend**: React 18 powered by Vite for instant HMR.
- **Desktop Runtime**: Electron JS (Frameless, custom window controls, zero background throttling).
- **State Management**: Zustand (blazing fast, un-opinionated state bound to persistent local JSON storage).
- **Styling**: Pure, optimized CSS with advanced variables, flex-grids, and Anthropic/Inter typography.

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Git](https://git-scm.com/)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/c0pperfi3ld/NSU-Course-Manager.git
   cd NSU-Course-Manager
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run in Development Mode:**
   - Run the React environment:
     ```bash
     npm run dev
     ```
   - Launch the Electron desktop wrapper:
     ```bash
     npm run electron:dev
     ```

4. **Build Production Application:**
   ```bash
   npm run build
   ```

---

## 📐 NSU Grading Scale Reference

| Letter Grade | Grade Points | Percentage Range |
| :--- | :--- | :--- |
| **A**  | 4.00 | 93% – 100% |
| **A-** | 3.70 | 90% – 92% |
| **B+** | 3.30 | 87% – 89% |
| **B**  | 3.00 | 83% – 86% |
| **B-** | 2.70 | 80% – 82% |
| **C+** | 2.30 | 77% – 79% |
| **C**  | 2.00 | 73% – 76% |
| **C-** | 1.70 | 70% – 72% |
| **D+** | 1.30 | 67% – 69% |
| **D**  | 1.00 | 60% – 66% |
| **F**  | 0.00 | Below 60% |

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
