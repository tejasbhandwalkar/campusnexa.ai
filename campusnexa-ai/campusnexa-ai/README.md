# CampusNexa.ai — One Campus. One Platform. Every Student Need.

**CampusNexa.ai** is an AI-powered smart college management ecosystem uniting a **cinematic Single College Building 3D Prototype**, **four role-based operational portals** (Student, Faculty, Maintenance Staff, Administrator), **academic management**, **digital library**, **closed-loop complaint workflow**, **verified faculty feedback**, and **privacy-scoped AI assistants**.

---

## 1. Key Modules & Complete Feature Checklist

- [x] **Single College Building 3D Prototype & 13-Section Homepage:**
  - Built procedurally with **Three.js** (`BoxGeometry`, `PlaneGeometry`, `CylinderGeometry`, `CanvasTexture`, `OrbitControls`) modeled after the supplied architectural reference (**Dr. D. Y. Patil College of Engineering & Innovation, Varale, Talegaon, Pune**) — ONE interconnected C-shaped courtyard college building featuring terracotta-orange walls, light-grey concrete window frames and mullions, 2-floor Left Wing with rooftop concrete column stubs, 3-floor Central/Connector/Right wings with parapet posts, raised stone entrance podium, royal-blue college name boards, and green courtyard lawn (zero extra buildings or bulky 3D assets).
  - Automatic WebGL fallback renders an interactive 2D courtyard architectural blueprint (`CampusFallback2D`).
  - 13 ordered homepage sections: Single Building 3D Hero (`Explore College` & `Login to Dashboard`), Campus Statistics, Student Services, Facilities, Faculty Highlights, Academic Management, Complaint Reporting, Digital Library, AI Assistant, Announcements, Upcoming Events, Interactive Single Building Exploration, and Footer.
- [x] **Four Role-Based Dashboards & RBAC:**
  - **Student (`/student/dashboard`, `/student/academics`, `/student/complaints`, `/student/complaints/new`, `/student/notifications`):** Private marks, attendance (<75% warnings), daily/weekly timetable, upcoming exams, assignments, notifications, study materials, and complaint history.
  - **Faculty (`/faculty-portal/dashboard`, `/faculty-portal/attendance`, `/faculty-portal/marks`, `/faculty-portal/notes`, `/faculty-portal/doubts`, `/faculty-portal/announcements`):** Manage official student marks & attendance, upload study notes, answer student doubts, publish announcements, and inspect verified student feedback.
  - **Maintenance Staff (`/staff/dashboard`, `/staff/tasks`, `/staff/tasks/:id`):** Prioritized assigned task queue, status progression (`Assigned` → `In Progress` → `Resolved`), repair logs & resolution notes.
  - **Administrator (`/admin/dashboard`, `/admin/complaints`, `/admin/campus`, `/admin/users`, `/admin/departments`, `/admin/academics`, `/admin/facilities`, `/admin/events`, `/admin/moderation`, `/admin/grievances`, `/admin/analytics`):** Dynamic KPIs, 3D Single Building Twin telemetry, complaint assignment, department/facility/event/announcement CRUD, feedback moderation, confidential grievance resolution, and Recharts analytics.
- [x] **Campus Facilities Directory (`/facilities`):** Searchable directory across Library, Canteen, Hostel, Sports, Transportation, Laboratories, Computer rooms, Seminar halls, Helpdesk, Admin office, Medical, and Emergency contacts.
- [x] **Campus Complaint Management:** Student submits (title, category, building wing, floor, room, photo upload & priority) → Admin reviews & assigns staff → Staff updates progress → Student notified → Resolved.
- [x] **Faculty Directory & Verified Ratings (`/faculty`):** Search by teacher or subject; verified students submit one moderated rating per teacher+subject across 5 dimensions with student identity hidden publicly.
- [x] **Digital Library (`/library`):** Search & filter across First Year Engineering, CSE, AIML, Electronics, Mathematics, Physics, Programming, plus in-browser PDF preview, download, and faculty upload.
- [x] **AI Campus Assistant (`/ai-assistant`) & Student Doubt Solver (`/doubts`):** Server-side Vercel API (`/api/ai/assistant`) with privacy guard and clearly labeled Demo AI Mode fallback.
- [x] **Additional Portals:** Lost & Found (`/lost-found`), Placement & Career Portal (`/placements`), Confidential Grievance Portal (`/grievances`), Lightweight Wing & Location Directory (`/campus-map`), AI Notes Summarizer (`/ai-summarizer`), and Personalized Notifications (`/student/notifications`).

---

## 2. Technology Stack

- **Frontend:** React 18, TypeScript, Vite 5, Tailwind CSS 3, Framer Motion, Lucide React, Recharts, Three.js (`OrbitControls`)
- **Backend / Serverless APIs (`api/`):** Vercel Serverless Functions:
  - `api/auth/session.ts`
  - `api/complaints/index.ts`
  - `api/students/academics.ts`
  - `api/faculty/academics.ts`
  - `api/admin/overview.ts`
  - `api/notifications/index.ts`
  - `api/ai/assistant.ts`
  - `api/ai/summarize-notes.ts`
- **Database & Auth:** Supabase PostgreSQL, Auth, Storage & Row Level Security (`supabase/migrations/001_initial_schema.sql`, `002_rls_and_storage.sql`, `seed.sql`)
- **Testing:** Vitest + React Testing Library (`jsdom`)

---

## 3. Demo Login Credentials (Local Demo Mode)

When Supabase credentials are not configured (`VITE_DEMO_MODE=true` or omitted), CampusNexa.ai runs in clearly labeled **Local Demo Mode** with sample data persisted in `localStorage`:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student (Primary)** | `aarav.sharma@campusnexa.ai` | `DemoStudent@2026` |
| **Student (Privacy Isolation Check)** | `priya.patel@campusnexa.ai` | `DemoStudent2@2026` |
| **Faculty / Professor** | `ananya.verma@campusnexa.ai` | `DemoFaculty@2026` |
| **Maintenance Staff** | `rohan.staff@campusnexa.ai` | `DemoStaff@2026` |
| **College Administrator** | `admin@campusnexa.ai` | `DemoAdmin@2026` |

---

## 4. Local Setup, Verification & Vercel Deployment

### Run Locally
```bash
npm install
npm run dev
```

### Verify TypeScript, Tests & Production Build
```bash
npm run typecheck
npm test
npm run build
```

### Connect Live Supabase + Server AI on Vercel
1. Run `supabase/migrations/001_initial_schema.sql`, `supabase/migrations/002_rls_and_storage.sql`, and `supabase/seed.sql` in your Supabase SQL Editor.
2. Copy `.env.example` to `.env` for local testing, or configure Environment Variables in **Vercel Project Settings**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_DEMO_MODE=false`
   - `SUPABASE_URL` *(server-side)*
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-side only — never prefix with `VITE_`)*
   - `GEMINI_API_KEY` or `OPENAI_API_KEY` *(server-side only — never prefix with `VITE_`)*
3. Deploy via Vercel (`vercel.json` handles SPA rewrites while keeping `/api/*` active).

### Publish to Single-Branch GitHub Repository (< 10 MB)
```bash
git init -b main
git add .
git commit -m "Initial CampusNexa.ai smart campus ecosystem"
git remote add origin https://github.com/<your-username>/campusnexa-ai.git
git push -u origin main
```
*(Ensure `node_modules/` and `dist/` remain ignored via `.gitignore` so the repository stays well below 10 MB.)*
