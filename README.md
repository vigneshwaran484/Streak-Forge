# StreakForge 🔥

StreakForge is a modern, high-performance Progressive Web App (PWA) designed to help you build habits, overcome procrastination, and stay consistent by completing a **minimum of 3 tasks every day**.

With a curated dark theme, amber/fire accents, glassmorphic UI elements, and rich micro-animations, StreakForge makes tracking your productivity engaging and rewarding.

---

## ✨ Features

- **Daily Goal Constraint**: Enforces a minimum of 3 tasks to maintain and grow your streak. Add as many additional tasks as you want.
- **LinkedIn-Style Badges**: Earn and unlock 9 unique badges (e.g., *Spark*, *On Fire*, *Supernova*, *Perfect Week*, *Overachiever*) based on your streak milestones and daily performance. Includes a dynamic celebration modal with custom interactive animations.
- **Advanced Reports**:
  - **Metrics Dashboard**: Clear visualization of current streak, longest streak, total tasks completed, and completion rates.
  - **Weekly Performance Chart**: A custom bar chart showing tasks completed each day.
  - **Interactive Heatmap Calendar**: A GitHub-style monthly activity heatmap displaying daily task completion density.
  - **Expandable History Logs**: View past days, tasks completed, and badges unlocked.
- **Smart Notifications**: Integrated with the Web Notifications API to trigger automatic alerts at configurable reminder times (e.g., 8:00 PM and 10:00 PM) if you are at risk of losing your current streak.
- **Fully Offline & Privacy-First**: 100% client-side storage using `localStorage`. No accounts, no servers, no tracking.
- **Import/Export Data**: Easily backup or migrate your task history, streaks, and badges using JSON export/import.
- **Progressive Web App (PWA)**: Installable directly on Android, iOS, Windows, or macOS. Fully responsive and behaves like a native application.

---

## 🛠️ Tech Stack

- **Core**: Vanilla JavaScript (ES Modules), HTML5 Semantic Elements
- **Styling**: Modern CSS3 (CSS Custom Properties, Flexbox, Grid, Glassmorphism, CSS Transitions/Animations)
- **Tooling**: Vite (v8.x) for fast development and optimized asset building
- **PWA Capabilities**: `vite-plugin-pwa` for service worker generation, offline caching, and Web App Manifest compliance

---

## 🚀 Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (version 18 or higher is recommended).

### Installation

1. Clone or copy the repository files.
2. Open a terminal in the project directory:
   ```bash
   cd time-manager
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```

### Development Server

Run the development server locally:
```bash
npm run dev
```
The application will be available at `http://localhost:5173/`.

### Production Build

To build the application into highly optimized, minified static files (HTML, CSS, JS) suitable for deployment:
```bash
npm run build
```
The output will be placed in the `dist/` directory.

### Preview Production Build

To preview the production bundle locally:
```bash
npm run preview
```

---

## 📱 Installing as a PWA

StreakForge can be installed on your device for an app-like experience, offline support, and system integration:

### Mobile (Android/iOS)
- **Safari on iOS**: Tap the **Share** button (box with an up arrow) and select **Add to Home Screen**.
- **Chrome on Android**: Tap the three-dot menu and select **Install App** or tap the install banner at the bottom of the screen.

### Desktop (Chrome/Edge/Safari)
- Click the **Install Icon** (computer screen with a down arrow) at the right side of the address bar, or open the browser menu and click **Install StreakForge**.

---

## 📂 Project Structure

```text
time-manager/
├── public/
│   └── icon.svg          # App icon (gradient fire symbol)
├── src/
│   ├── views/            # Screen views
│   │   ├── home.js       # Streak progress, daily task list, quotes
│   │   ├── reports.js    # Statistics dashboard, weekly chart, monthly heatmap
│   │   ├── badges.js     # Badge grid, details, and unlock replay trigger
│   │   └── settings.js   # Notification config, theme selector, export/import, data reset
│   ├── main.js           # App entry point, navbar, router initialization
│   ├── store.js          # Core database & storage layer (localStorage management)
│   ├── router.js         # Single Page App (SPA) hash-based routing engine
│   ├── notifications.js  # Reminder configurations & push notification triggers
│   ├── ui.js             # Reusable UI elements (toast alerts, badge unlock celebrations)
│   └── style.css         # Typography, design tokens, color system, and UI styles
├── index.html            # Main HTML layout and PWA manifest links
├── vite.config.js        # Vite & PWA configuration
├── package.json          # Node dependencies and scripts
└── README.md             # Project documentation
```

---

## 🏆 Badge Milestones

StreakForge features 9 collectible badges:

1. **Spark** (1-Day Streak)
2. **Kindling** (3-Day Streak)
3. **Campfire** (7-Day Streak)
4. **Wildfire** (14-Day Streak)
5. **Supernova** (30-Day Streak)
6. **Eternal Flame** (100-Day Streak)
7. **Perfect Week** (Completed 3+ tasks every day for 7 consecutive days)
8. **Overachiever** (Completed 5+ tasks in a single day)
9. **Forge Master** (Completed 10+ tasks in a single day)

---

## 🔒 Privacy & Data Policy

StreakForge runs entirely in your browser. All of your tasks, streaks, and settings are saved locally in your browser's storage (`localStorage`). No tracking scripts are used, and no personal data is ever sent over the network. To protect your data, it is recommended to periodically export your backup JSON from the **Settings** panel.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
