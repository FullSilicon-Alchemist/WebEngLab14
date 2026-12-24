# Pace — Design & MERN Architecture Document

**Course:** CS344 — Web Engineering (Fall 2026)  
**Project:** Lab 14 — Task List Management Website (Open Ended Lab)

---

## 1. Group Members & Individual Contributions

| # | Member | Role & Individual Contributions |
|---|---|---|
| 1 | **Irtaza** | Repository setup, Render deployment configuration (`render.yaml`, root `package.json`), MongoDB/Mongoose schemas (`Task`, `Profile`), Express REST API (`/api/tasks`, `/api/profile`, `/api/health`), and database seed/reset logic. |
| 2 | **Taha** | React + Vite client setup, minimalist dual light/dark CSS architecture (`styles.css`), REST API client (`api.js`), constants, and core task UI components (`Header`, `Composer`, `ControlStrip`, `TaskItem`). |
| 3 | **Haroon** | Full application integration (`App.jsx`), interactive progress strip (`PlayDeck`), minimal Focus Timer (`FocusTimer`), native `<dialog>` modals (`StickerDialog`, `EditDialog`), interactive Wireframes view (`WireframesView`), subtle sound utility, and project documentation. |

---

## 2. Problem Statement

Lab 14 asks for a single functional **Task List Management Website** that reconciles two conflicting design requirement sets:

- **Requirement Set 1:** Minimalist, clean design with a light color scheme, minimal text, few interactive elements, strong mobile responsiveness, and fast loading times.
- **Requirement Set 2:** Visually rich and engaging dark interface with interactive controls, subtle transitions, and rewarding progression/gamification.

---

## 3. Restrained Reconciliation (`Simple` · `Balanced` · `Interactive`)

Instead of relying on flashy neon gradients, loud animations, or crowded dashboards, **Pace** uses calm neutral typography and muted tones across three understated views persisted in MongoDB (`PATCH /api/profile`):

1. **Simple Mode (Default — Req Set 1):** Neutral light canvas (`#FAFAFA`), single input line, hairline task rows, circular checkboxes, and zero extraneous controls. Progress is still tracked silently in MongoDB.
2. **Balanced Mode (Bridge):** Same clean light canvas with click-to-expand inline task drawers (priority, tag, subtasks, timer, edit) so extra controls appear only when needed.
3. **Interactive Mode (Req Set 2):** Calm dark charcoal (`#121316`) paired with desaturated muted steel-blue (`#7C93B5`) and sage (`#659479`) accents. Surfaces one compact inline progress strip (level, thin progress bar, 5 daily dots, streak, and monochrome Milestones `<dialog>`), plus search, filters, sorting, drag-and-drop ordering, subtasks, and a minimal Focus Timer.

---

## 4. MERN Stack & Deployment Architecture (Render + MongoDB Atlas)

| Layer | Technology | Responsibility |
|---|---|---|
| **Database** | MongoDB Atlas Free Tier (`M0`) + Mongoose | Persists `Task` documents (embedded subtasks + manual order) and `Profile` state (mode, points, daily goal, streak, milestones). |
| **Backend API** | Node.js + Express (`server/src/`) | Exposes RESTful `/api/tasks`, `/api/profile`, and `/api/health` endpoints, binds to `0.0.0.0:$PORT`, evaluates level-ups & milestones server-side, and serves the built React app in production on Render. |
| **Frontend UI** | React 18 + Vite (`client/src/`) | Modular component architecture with View Transitions crossfades, built into `client/dist` via `npm run render-build`. |

---

## 5. Conflict Reconciliation Matrix

Interactive SVG wireframes are built directly into the app via the **Wireframes** footer button (`client/src/components/WireframesView.jsx`).

| Dimension | Requirement Set 1 (Simple) | Requirement Set 2 (Interactive) | Pace Resolution |
|---|---|---|---|
| **Color** | Neutral light (`#FAFAFA`) | Calm dark (`#121316`) with muted accents | Restrained token swap with subtle View Transitions crossfade persisted in MongoDB. |
| **Controls** | Single input, minimal chrome | Filters, search, sort, tags, subtasks, timer, drag-and-drop | Progressive disclosure in Balanced mode + full command strip in Interactive mode. |
| **Gamification** | Distraction-free | Levels, daily goal, streaks, milestones | Silent server-side tracking in Simple mode; displayed in one compact inline strip in Interactive mode. |
