# ZoomIn — Full-Stack MERN AI Career Platform

[![Live Application](https://img.shields.io/badge/Live_App-Vercel-000000?logo=vercel&logoColor=white)](https://zoom-in-byziad.vercel.app)
[![Swagger UI](https://img.shields.io/badge/Swagger_UI-Live_Interactive_Docs-blue?logo=swagger&logoColor=white)](https://zoom-in-byziad.vercel.app/api/v1/docs)
[![CI Pipeline](https://github.com/ziad7000/zoom-in/actions/workflows/ci.yml/badge.svg)](https://github.com/ziad7000/zoom-in/actions/workflows/ci.yml)
[![Stack](https://img.shields.io/badge/Stack-MERN-F05A28?logo=mongodb&logoColor=white)](https://www.mongodb.com/mern-stack)
[![AI](https://img.shields.io/badge/AI-Hugging_Face-FFD21E?logo=huggingface&logoColor=black)](https://huggingface.co/)
[![Node.js](https://img.shields.io/badge/Node.js-22_LTS-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Docker](https://img.shields.io/badge/Docker-Multi--Stage-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**ZoomIn** is a production-grade **MERN** career and hiring platform integrated with **Hugging Face AI** for intelligent candidate-job matching, automated skill extraction from developer bios, and zero-shot taxonomy classification.

Built for high concurrency and cloud-native reliability, ZoomIn implements **atomic database concurrency controls** to guarantee zero-oversubscription during high-velocity application bursts, stateless JWT authentication with role-based access control, multi-stage Docker containerization, and continuous deployment to **Vercel** (unified Vite SPA + Express 5 serverless API).

---

## Live Deployments & Quick Links
- **Live Web Application:** [https://zoom-in-byziad.vercel.app](https://zoom-in-byziad.vercel.app)
- **Interactive Swagger UI (Cloud):** [https://zoom-in-byziad.vercel.app/api/v1/docs](https://zoom-in-byziad.vercel.app/api/v1/docs)
- **Live Cloud Health Telemetry:** [https://zoom-in-byziad.vercel.app/health](https://zoom-in-byziad.vercel.app/health)
- **Architecture Decision Records:** [docs/DECISIONS.md](docs/DECISIONS.md)
- **REST Client Collection:** [requests/](requests/)

---

## Screenshots

| Home Page & Live Search | Job Discovery Directory |
| --- | --- |
| ![ZoomIn home page with hero, magnifying glass emblem, search console, and domain filter tabs](docs/screenshots/home.png) | ![ZoomIn job directory showing verified openings across Cairo, Berlin, and Amsterdam with live slot capacity](docs/screenshots/jobs.png) |

| Role Detail & Atomic Slot View | Recruiter Dashboard |
| --- | --- |
| ![Role detail view showing overview, required skills, annual compensation, and live slot capacity](docs/screenshots/job-detail.png) | ![Authenticated recruiter dashboard with published roles summary strip and live slot management](docs/screenshots/recruiter-dashboard.png) |

<details>
<summary>Mobile responsive view (375px)</summary>

![Mobile home layout at 375px width](docs/screenshots/mobile.png)

</details>

---

## System Architecture

```mermaid
flowchart TD
    subgraph Client Layer
        SPA["React 19 / Vite SPA\n(ZoomIn Editorial Career UI)"]
    end

    subgraph Ingress & Web Server
        Nginx["Nginx Alpine\n(Gzip, Security Headers, SPA Rewrites)"]
    end

    subgraph API Application Layer
        Express["Express 5 REST API\n(Node.js 22 LTS)"]
        Zod["Zod Validation Layer\n(Request Input Validation)"]
        Auth["JWT & Role-Based Guard\n(Job Seeker, Recruiter, Admin)"]
        Concurrency["Atomic Concurrency Engine\n(Condition-Based Slot Allocation)"]
    end

    subgraph Data & External AI Services
        MongoDB[("MongoDB Atlas\n(Mongoose 9, Indexes, Migrations)")]
        HF["Hugging Face Inference API\n(Zero-Shot BART-MNLI & Skill NER)"]
    end

    SPA -->|HTTPS / REST| Nginx
    Nginx -->|Reverse Proxy / Forward| Express
    Express --> Zod
    Zod --> Auth
    Auth --> Concurrency
    Concurrency -->|Mongoose 9 Driver| MongoDB
    Express -->|HTTPS Inference| HF
```

---

## Key Technical Highlights

### 1. Hugging Face AI Integration & Skill Matching
- **Zero-Shot Job Classification (`facebook/bart-large-mnli`):** Analyzes job descriptions in real-time to tag them into engineering domains (Backend, Frontend, AI/ML, DevOps, Data Engineering) with automated keyword fallback heuristics.
- **NLP Bio Skill Extraction:** Parses unstructured candidate bios to automatically extract technical competencies (React, Node.js, Docker, Kubernetes, PyTorch, MongoDB, Redis, etc.).
- **Cosine Similarity Recommendation Engine:** Calculates vector overlap between candidate skills and job requirements to generate real-time AI-recommended opportunities.
- **Cover Letter Generation:** Leverages AI text generation to draft tailored, role-specific cover letters directly from candidate profiles.

### 2. Atomic Concurrency Control (Zero Oversubscription)
- **The Challenge:** When an in-demand job post has limited vacancies (e.g. 5 open positions), concurrent submissions by dozens of candidates cause race conditions, resulting in oversubscription.
- **The Solution:** Rather than relying on naive read-modify-write patterns, ZoomIn leverages condition-based atomic decrements directly in the database engine:
  ```javascript
  const updatedJob = await JobPost.findOneAndUpdate(
    { _id: jobId, status: 'open', remainingSlots: { $gt: 0 } },
    { $inc: { remainingSlots: -1 } },
    { returnDocument: 'after' }
  );
  ```
  If application processing fails downstream, an automated compensation rollback restores the slot.
- **Multi-Threaded Proof Test:** Verified via an automated concurrent stress test ([applicationSlotRace.test.js](backend/tests/concurrency/applicationSlotRace.test.js)). When 25 candidates submit parallel applications for 5 slots:
  - Exactly **5 requests succeed** (`HTTP 201 Created`).
  - Exactly **20 requests are safely rejected** (`HTTP 409 Conflict: SLOT_EXHAUSTED`).
  - Database `remainingSlots` ends up at exactly `0`.

### 3. Production MERN Stack Hardening
- **Decoupled Architecture:** Express `app.js` is completely decoupled from `server.js`, enabling sub-second in-memory integration testing via Supertest without binding network ports.
- **Automated Database Migrations (`migrate-mongo`):** Version-controlled schema migrations (`backend/migrations/`) executed automatically in CI and production before server boot, provisioning unique compound indexes (e.g. `user + job` uniqueness).
- **Stateless JWT & Role-Based Access Control:** Secure authentication with distinct privilege tiers for Job Seekers, Recruiters, and System Administrators.

### 4. Production Containerization & CI/CD
- **Multi-Stage Dockerfiles:** Built on `node:22-alpine` and `nginx:1.27-alpine` with minimal attack surface, dropping root privileges to execute as unprivileged `USER node`.
- **One-Command Orchestration:** `docker compose up --build` launches MongoDB with healthchecks, the hardened API, and the production frontend web server.
- **GitHub Actions CI:** Complete automation pipeline running full builds, database migrations, unit tests, and the multi-threaded race condition proof test against a live MongoDB container.

---

## Quickstart Guide

### Option A: 1-Command Startup (Docker Compose)
Prerequisite: Docker & Docker Compose installed.

```bash
# Clone the repository
git clone https://github.com/ziad7000/zoom-in.git
cd zoom-in

# Copy environment template
cp .env.example .env

# Launch all services
docker compose up --build
```
- Frontend Web App: `http://localhost:3000`
- REST API Server: `http://localhost:5000`
- Swagger UI Documentation: `http://localhost:5000/api/v1/docs`
- Healthcheck Endpoint: `http://localhost:5000/health`

---

### Option B: Local Development Workflow

#### 1. Backend Setup
```bash
cd backend
cp .env.example .env
npm install

# Run database migrations
npm run migrate:up

# Execute test suite (including concurrency proof test)
npm test

# Start API in dev mode with live reload
npm run dev
```

#### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```
Visit `http://localhost:5173` in your browser.

---

## Automated Test Verification

Execute all automated unit, integration, and concurrency stress tests:
```bash
cd backend
npm test
```

Execute specifically the concurrency race condition test:
```bash
cd backend
npm run test:concurrency
```

---

## Cloud Deployment (Vercel)

The repository includes a unified [`vercel.json`](vercel.json) configuration and serverless bridge ([`api/index.js`](api/index.js)):
1. Import `ziad7000/zoom-in` in [Vercel](https://vercel.com/new) (leave Root Directory at repo root).
2. Add environment variables in **Project Settings → Environment Variables**:
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET` (random 32+ char secret)
   - `HF_TOKEN` (Hugging Face Inference API token)
3. Deploy: Vercel builds `client/dist` as static edge assets and routes `/api/*` and `/health` to the Express 5 serverless function (`api/index.js`) on the same origin with cached MongoDB connections.

---

## Author & License

- **Author:** [Ziad Islam](https://github.com/ziad7000)
- **License:** [MIT License](LICENSE)
