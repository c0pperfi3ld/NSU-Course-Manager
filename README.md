# 🎓 NSU Course Manager & Result Tracker

A modern, high-performance desktop application designed specifically for North South University (NSU) students to manage courses, compute real-time GPA/CGPA, simulate exam curves, generate weekly class routines, rate classrooms, and track faculty insights.

---

## ✨ Features Overview

### 📊 1. NSU CGPA & Grade Engine
- **Accurate NSU Grading System**: Strictly maps percentage scores to official NSU letter grades and grade points ($4.00$ scale).
- **Cumulative & Semester CGPA**: Instant updates on CGPA, total attempted credits, and total completed credits.
- **Dynamic Grade Glowing**: Course cards in the sidebar glow with color-coded auras reflecting current standing (Emerald for $A/A-$, Sky Blue for $B$, Yellow for $C$, Red for $D/F$).

### 🎚️ 2. Real-Time Assessment & Curve Modeling
- **Weighted Assessment Categories**: Quizzes, Midterms, Assignments, Projects, Finals, and Labs.
- **Best-of-$N$ Drop System**: Automatically drops lowest scores according to course assessment policies.
- **Precision Controls**: Dual input modes with smooth range sliders and direct numerical inputs. Visual percentage tick markers ($0\%$, $25\%$, $50\%$, $75\%$, $100\%$) guide score sliding.
- **Curve Simulator**: Simulate grade boosts with custom curve values (+marks) to observe target grade shifts.

### 🎯 3. Target Grade Projections & Gap Analytics
- **Deficit & Gap Analysis**: Bluntly calculates exact marks missing to attain higher letter grades ($A$, $A-$, $B+$, etc.).
- **Required Remaining Score Calculator**: Determines the exact percentage needed across upcoming exams to achieve desired grades.

### 🗓️ 4. Visual Routine Maker (8 AM – 9 PM)
- **Automatic Schedule Mapping**: Automatically parses course days (`ST`, `MW`, `RA`) and class time intervals into a weekly grid.
- **Course Color Hashing**: Each course generates a unique, persistent color palette for fast identification.
- **Time-of-Day Gradient**: Background shifts seamlessly from cool morning blues (8 AM) through warm noon yellows to evening sunset tones.
- **Semester Filtering**: Filter and view weekly schedules isolated by semester.
- **Faculty Badges**: Quick view of assigned faculty initials and classrooms right inside each routine block.

### 🏫 5. Classroom & Room Tracker
- **5-Star Room Rating System**: Rate lecture halls and labs with half-star granularity.
- **Pros, Cons & Tips**: Maintain notes on air conditioning, seating, projector quality, power outlets, and optimal seats.
- **Room History**: See every course you have attended in each classroom.

### 👨‍🏫 6. Faculty Directory
- **Faculty Profile Cards**: Track faculty initials, full names, designations, emails, and student feedback.
- **Interactive Ratings & Remarks**: Keep records of teaching styles, grading strictness, and exam patterns.

### 🎨 7. 10 Premium Dark Themes
Switch instantly between 10 hand-crafted themes:
- **Obsidian Dark**
- **Midnight Blue**
- **Charcoal**
- **Deep Forest**
- **Slate**
- **Mocha**
- **Nord Dark**
- **Dracula**
- **Solarized Dark**
- **Tokyo Night**

### 💾 8. Attendance & Data Management
- **Attendance Logging**: Session-by-session attendance tracking with date and status.
- **Automated Local Backups**: Regular auto-backups to local JSON storage.
- **Import / Export**: Full data backup and restore via standard JSON files.

---

## 🛠️ Tech Stack

- **Framework**: React 18 + Vite
- **Desktop Runtime**: Electron
- **State Management**: Zustand with persistent storage
- **Styling**: Modern CSS variables, glassmorphism, responsive grid & flexbox layouts
- **Icons & Typography**: Clean modern system typography (Anthropic-style design)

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
   - Run web preview:
     ```bash
     npm run dev
     ```
   - Run desktop Electron application:
     ```bash
     npm run electron:dev
     ```

4. **Build Production Package:**
   ```bash
   npm run build
   ```

---

## 📐 NSU Grading Scale Reference

| Letter Grade | Grade Points | Percentage Range |
| :--- | :--- | :--- |
| **A** | 4.00 | 93% – 100% |
| **A-** | 3.70 | 90% – 92% |
| **B+** | 3.30 | 87% – 89% |
| **B** | 3.00 | 83% – 86% |
| **B-** | 2.70 | 80% – 82% |
| **C+** | 2.30 | 77% – 79% |
| **C** | 2.00 | 73% – 76% |
| **C-** | 1.70 | 70% – 72% |
| **D+** | 1.30 | 67% – 69% |
| **D** | 1.00 | 60% – 66% |
| **F** | 0.00 | Below 60% |

---

## 📄 License
This project is open source and available under the [MIT License](LICENSE).
