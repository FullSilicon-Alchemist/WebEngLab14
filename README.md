# Pace — Minimalist Adaptive Task Manager (MERN Stack)

**Pace** is a restrained, minimalist **MERN** (MongoDB, Express, React, Node.js) task manager built for **CS344: Web Engineering (Lab 14 — Open Ended Lab)** that reconciles two conflicting design requirement sets without flashy colors or cluttered widgets:

- **Simple Mode (Default — Req Set 1):** Clean neutral light UI (`#FAFAFA`), single input line, hairline task rows, zero gamification clutter, and mobile-first layout.
- **Balanced Mode (Progressive Disclosure Bridge):** Keeps the calm light layout while letting you click any task to expand inline priority, tags, subtasks, and timer controls on demand.
- **Interactive Mode (Req Set 2):** Calm dark charcoal theme (`#121316`) with muted accents, a single compact inline progress strip (levels, daily 5-dot goal, streak, milestones dialog), search/filter/sort, subtasks, drag-and-drop reordering, and a minimal Focus Timer.

## Team Contributions
- **Irtaza:** Project setup, MongoDB/Mongoose schemas (`Task`, `Profile`), Express REST API routes, database seeding, and Render/Atlas deployment configuration.
- **Taha:** React frontend setup, minimalist dual light/dark CSS system, API client, and core task management UI (`Header`, `Composer`, `ControlStrip`, `TaskItem`).
- **Haroon:** Application state orchestration (`App.jsx`), interactive progress strip, Focus Timer, native `<dialog>` modals (Milestones & Edit), Wireframes view, and documentation.

## Running Locally

### Prerequisites
- Node.js 20+
- MongoDB Atlas Free Tier (`M0`) URI or local MongoDB (`mongodb://127.0.0.1:27017/pace_lab14`)

### Setup & Development
```bash
npm run install:all

# Copy env template and add your MongoDB URI:
cp server/.env.example server/.env

# Development (two terminals):
npm run dev:server   # Express + MongoDB API on http://localhost:5000
npm run dev:client   # React Vite dev server on http://localhost:5173

# Production build on a single port:
npm run build && npm start
```

## Deploying on Render + MongoDB Atlas (Free Tier)

### 1. MongoDB Atlas (`M0` Free Tier)
1. Create a free **M0** cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a database user with **Read and write to any database** permissions.
3. Under **Network Access**, click **Add IP Address** → **Allow Access from Anywhere (`0.0.0.0/0`)** (required for Render's dynamic outbound IPs).
4. Click **Connect** → **Drivers** and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pace_lab14?retryWrites=true&w=majority
   ```

### 2. Render Web Service (Free Tier)
Deploy as a single Web Service (Express serves both `/api/*` and the built React `client/dist` bundle):
- **Blueprint option:** Connect your GitHub repo on Render and apply [`render.yaml`](render.yaml), then set `MONGODB_URI`.
- **Manual option:**
  - **Runtime:** `Node`
  - **Build Command:** `npm run render-build`
  - **Start Command:** `npm start`
  - **Health Check Path:** `/api/health`
  - **Environment Variables:**
    - `NODE_ENV` = `production`
    - `MONGODB_URI` = your MongoDB Atlas `mongodb+srv://...` connection string

## Project Structure
```text
.
├── package.json
├── render.yaml
├── README.md
├── docs/
│   └── DESCRIPTION_DOCUMENT.md
├── server/                  # Node.js + Express + Mongoose API
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── index.js
│       ├── config/db.js
│       ├── models/{Task,Profile}.js
│       └── routes/{tasks,profile}.js
└── client/                  # React 18 + Vite Frontend
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── api.js
        ├── components/
        ├── data/constants.js
        ├── utils/sound.js
        └── styles/styles.css
```
