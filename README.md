# SonicFlow • Music Mood Sequencer

## Repository Structure

### `CE1/` — First Continuous Evaluation Project
- Complete vanilla **HTML, CSS, and JavaScript** client (`CE1/frontend/`) paired with the **Express + MongoDB backend API** (`CE1/backend/`) used for data storage.
- Run:
  ```bash
  cd CE1/backend
  npm install
  npm start
  ```
  Then open `http://localhost:5000`.

### `CE2/` — Backend Project (MVC Architecture)
- Full **Node.js + Express + Mongoose** backend organized strictly under the **MVC pattern**:
  - `models/` (`User.js`, `Song.js`, `Artist.js`)
  - `controllers/` (`authController.js`, `songController.js`, `artistController.js`, `statsController.js`)
  - `routes/` (`authRoutes.js`, `songRoutes.js`, `artistRoutes.js`, `statsRoutes.js`)
  - `middleware/` (`auth.js`, `upload.js`, `errorHandler.js`)
  - `config/db.js`, `seed/seeder.js`, `postman/`
- Run:
  ```bash
  cd CE2
  npm install
  npm start
  ```
  API runs at `http://localhost:5000`.

### `FinalEvaluation/` — React Frontend Project
- Full conversion of the `CE1` vanilla JavaScript frontend into **React + React Router + Vite**, keeping all Noir Glassmorphic styling, audio playback, 3D Cover Flow, Harmonic Mood Sequencer, Acoustic Flow Trajectory graph, and role-based User & Admin dashboards.
- Run alongside `CE2` backend:
  ```bash
  cd FinalEvaluation
  npm install
  npm run dev
  ```
  Frontend runs at `http://localhost:5173` (proxying `/api` and `/uploads` to `http://localhost:5000`).
