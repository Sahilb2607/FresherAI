# FresherAI – AI Interview Prep & Career Platform

FresherAI is a MERN application that helps freshers prepare for interviews, improve their resumes and plan their careers. It brings mock interviews, resume scoring, resume building and learning roadmaps into one place.

## Problem

Freshers preparing for jobs need to fix their resume, practise interviews and decide what to learn next. Many tools focus mainly on one of these, so users move between apps and repeat the same details.

## Solution

FresherAI provides all three in one place:

1. **Resume:** Build one, or upload it for analysis.
2. **Interview:** Practise with AI questions, optionally based on that resume.
3. **Roadmap:** Plan what to learn for a target role.

### Why all three together

I think these are stages of one journey, not separate problems. A resume shows where you are, an interview tests what you can explain, and a roadmap guides what to improve. Keeping them on one platform makes it easier to act on feedback.

## Features

- **Google sign-in** with Firebase Authentication and Redis-backed sessions.
- **AI mock interview:** Technical or HR interviews, optionally based on your resume, with a timer, code editor, per-question feedback and a final report.
- **Resume Analyzer:** PDF upload with an overall score, role classification, strengths, weaknesses, missing skills and recommendations.
- **Resume Builder:** Step-by-step form with preview and PDF export.
- **Career Roadmap Builder:** Learning modules with durations and resources for a target role.
- **Interview Coins billing** through Razorpay.
- **Dashboard** with interview history and performance charts.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Redux Toolkit, React Router, Tailwind CSS, Monaco Editor, Recharts |
| Backend | Node.js, Express.js, express-http-proxy |
| Database & Caching | MongoDB, Mongoose, Redis |
| AI | Groq, LangChain, LangGraph |
| Integrations | Firebase Authentication, Razorpay, YouTube Data API |
| DevOps | Docker, Docker Compose |

## Architecture

The application follows a microservices architecture. The Express.js API Gateway acts as the central entry point and coordinates the authentication, billing, interview, resume and roadmap services.

```text
                    +----------------------+
                    |     React Frontend   |
                    +----------+-----------+
                               |
                               v
                    +----------------------+
                    |     API Gateway      |
                    +----------+-----------+
                               |
           +-------------------+-------------------+
           |           |           |       |       |
           v           v           v       v       v
       +------+   +--------+   +---------+ +------+ +--------+
       | Auth |   | Resume |   |Interview| |Roadmap| |Billing |
       |Service|  |Service |   | Service | |Service| |Service |
       +---+--+   +---+----+   +----+----+ +---+--+ +---+----+
           |          |             |          |        |
           +----------+-------------+----------+--------+
                               |
                               v
                       +---------------+
                       |    MongoDB    |
                       +---------------+

       +----------------+       +----------------+
       |     Redis      |<----->|  Auth / Gateway|
       | Session Cache  |       |                |
       +----------------+       +----------------+

       +-------------------------------+
       |           Groq LLM            |
       +-------------------------------+
                 ^       ^       ^
                 |       |       |
              Resume  Interview Roadmap
```

The gateway checks the session stored in Redis and forwards the user ID to the services in an `x-user-id` header.

### Project Structure

```text
FresherAI/
├── backend/
│   ├── gateway/
│   ├── services/
│   │   ├── auth/
│   │   ├── billing/
│   │   ├── interview/
│   │   ├── resume/
│   │   └── roadmap/
│   ├── shared/
│   └── docker-compose.yml
│
└── frontend/
    └── src/
        ├── pages/
        ├── components/
        ├── apis/
        ├── redux/
        └── utils/
```

## Resume Analyzer Workflow

The Resume Analyzer allows users to upload their existing resume in PDF format and receive AI-powered feedback.

The following diagram represents the user-facing analysis workflow and the results displayed in the application.

```text
              +---------------------------+
              |       User Dashboard      |
              +-------------+-------------+
                            |
                            v
              +---------------------------+
              |      Upload Resume PDF    |
              +-------------+-------------+
                            |
                            v
              +---------------------------+
              |      Resume Analysis      |
              |       using AI/LLM        |
              +-------------+-------------+
                            |
                            v
              +---------------------------+
              |      Analysis Results     |
              +-------------+-------------+
                            |
           +----------------+----------------+
           |                |                |
           v                v                v
     +------------+   +------------+   +------------+
     | Resume     |   | Role       |   | Strengths   |
     | Score      |   | Classification|  |            |
     +------------+   +------------+   +------------+
           |
           +----------------+----------------+
                            |
                  +---------+---------+
                  |                   |
                  v                   v
           +-------------+     +-------------+
           | Weaknesses  |     | Missing     |
           |             |     | Skills      |
           +-------------+     +-------------+
                  |                   |
                  +---------+---------+
                            |
                            v
              +---------------------------+
              |      Recommendations      |
              |   Areas for Improvement   |
              +---------------------------+
                            |
                            v
              +---------------------------+
              |   Review Analysis on      |
              |       Dashboard           |
              +---------------------------+
```

### Resume Analyzer Output

| Analysis | Description |
|---|---|
| Overall Resume Score | Gives an overall assessment of the uploaded resume. |
| Role Classification | Identifies the relevant professional role. |
| Strengths | Highlights the strong areas of the resume. |
| Weaknesses | Identifies areas that need improvement. |
| Missing Skills | Highlights skills that may be missing for the identified role. |
| Recommendations | Provides suggestions to improve the resume. |

## Resume Builder Workflow

The Resume Builder provides a step-by-step interface for creating a professional resume.

```text
       +-------------------------+
       |    Start Resume Builder |
       +------------+------------+
                    |
                    v
       +-------------------------+
       |    Personal Information |
       +------------+------------+
                    |
                    v
       +-------------------------+
       |       Education         |
       +------------+------------+
                    |
                    v
       +-------------------------+
       |         Skills          |
       +------------+------------+
                    |
                    v
       +-------------------------+
       |        Projects         |
       +------------+------------+
                    |
                    v
       +-------------------------+
       |       Experience        |
       +------------+------------+
                    |
                    v
       +-------------------------+
       |     Resume Preview      |
       +------------+------------+
                    |
                    v
       +-------------------------+
       |      Download PDF       |
       +-------------------------+
```

## Interview Workflow (LangGraph)

The interview service uses a LangGraph `StateGraph` to route each request to the appropriate agent.

```text
                  +----------------+
                  |     START      |
                  +-------+--------+
                          |
                          v
                  +----------------+
                  |  Check Action  |
                  +-------+--------+
                          |
              +-----------+-----------+
              |                       |
          action=start           action=feedback
              |                       |
              v                       v
      +---------------+       +---------------+
      | Interview     |       | Feedback      |
      | Agent         |       | Agent         |
      +-------+-------+       +-------+-------+
              |                       |
              v                       v
      +---------------+       +---------------+
      | Generate      |       | Evaluate      |
      | Questions     |       | User Answer   |
      +-------+-------+       +-------+-------+
              |                       |
              v                       v
            END               Interview Completed?
                                      |
                            +---------+---------+
                            |                   |
                           No                  Yes
                            |                   |
                            v                   v
                           END          +---------------+
                                        | Summary Agent |
                                        +-------+-------+
                                                |
                                                v
                                        +---------------+
                                        | Final Report  |
                                        +-------+-------+
                                                |
                                                v
                                               END
```

### Node Description

| Node | When it runs | Purpose |
|---|---|---|
| `interviewAgent` | A new interview starts | Generates interview questions. |
| `feedbackAgent` | An answer is submitted | Evaluates the answer. |
| `summaryAgent` | The interview is completed | Creates the final report summary. |

Each request executes the relevant workflow path. Starting an interview and submitting an answer are separate graph executions.

## Setup

### Prerequisites

- Node.js (current LTS) and npm
- Docker and Docker Compose (for Redis)
- MongoDB (local or Atlas)
- Firebase, Groq, Razorpay (test mode) and YouTube Data API credentials

### 1. Clone and Install

```bash
git clone https://github.com/Sahilb2607/FresherAI.git
cd FresherAI/backend
npm install

(cd gateway && npm install)

for s in auth billing interview resume roadmap; do
    (cd services/$s && npm install)
done

cd ../frontend
npm install
```

### 2. Firebase Configuration

- Download a Firebase service account key and save it as `backend/services/auth/serviceAccountKey.json`. **Never commit this file.**
- To use your own Firebase project, update the configuration in `frontend/src/utils/fireBase.js`.

### 3. Environment Variables

Create a `.env` file in each folder.

**`backend/gateway/.env`**

```env
PORT=8000
REDIS_URI=redis://localhost:6379
AUTH_SERVICE_URI=http://localhost:6001
RESUME_SERVICE_URI=http://localhost:6002
INTERVIEW_SERVICE_URI=http://localhost:6003
ROADMAP_SERVICE_URL=http://localhost:6004
BILLING_SERVICE_URL=http://localhost:6005
```

**`backend/services/auth/.env`**

```env
PORT=6001
MONGODB_URI=your_mongodb_connection_string
REDIS_URI=redis://localhost:6379
```

**`backend/services/resume/.env`**

```env
PORT=6002
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_key
```

**`backend/services/interview/.env`**

```env
PORT=6003
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_key
```

**`backend/services/roadmap/.env`**

```env
PORT=6004
MONGODB_URL=your_mongodb_connection_string
GROQ_API_KEY=your_groq_key
YOUTUBE_API_KEY=your_youtube_key
```

**`backend/services/billing/.env`**

```env
PORT=6005
MONGODB_URL=your_mongodb_connection_string
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
```

**`frontend/.env`**

```env
VITE_SERVER_URI=http://localhost:8000
VITE_FIREABSE_APIKEY=your_firebase_api_key
VITE_RAZORPAY_KEY_ID=your_key_id
```

## Running the App

### Start Redis using Docker

```bash
cd backend
docker compose up -d
```

### Start the Services

Run each command in a separate terminal.

**API Gateway**

```bash
cd backend/gateway
npm run dev
```

**Auth Service**

```bash
cd backend/services/auth
npm run dev
```

**Resume Service**

```bash
cd backend/services/resume
npm run dev
```

**Interview Service**

```bash
cd backend/services/interview
npm run dev
```

**Roadmap Service**

```bash
cd backend/services/roadmap
npm run dev
```

**Billing Service**

```bash
cd backend/services/billing
npm run dev
```

**Frontend**

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Screenshots

### Landing Page

![Landing page](docs/screenshots/landing.png)

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Interview Setup

![Interview setup](docs/screenshots/interview-setup.png)

### Live Interview

![Live interview](docs/screenshots/interview.png)

### Code Editor

![Code editor](docs/screenshots/code-editor.png)

### Instant Feedback

![Instant feedback](docs/screenshots/instant-feedback.png)

### Question-wise Feedback

![Question-wise feedback](docs/screenshots/question-feedback.png)

### Interview Report

![Interview report](docs/screenshots/interview-report.png)

### Recommendations

![Recommendations](docs/screenshots/recommendations.png)

### Resume Analysis

![Resume analysis](docs/screenshots/resume-analysis.png)

### Resume Builder

![Resume builder](docs/screenshots/resume-builder.png)

### Resume Preview

![Resume preview](docs/screenshots/resume-preview.png)

### Career Roadmap

![Career roadmap](docs/screenshots/roadmap.png)

### Billing

![Billing](docs/screenshots/billing.png)

## Testing

There are no automated tests yet. Manual test checklist:

| Workflow | Expected Result | Status |
|---|---|---|
| Google login and logout | Session is created, then removed | Pass |
| Protected API without login | 401 response | Pass |
| Resume PDF upload | Analysis is shown and saved | Pass |
| Complete an interview | Feedback and report are generated | Pass |
| Generate a roadmap | Modules are shown and saved | Pass |
| Razorpay test payment | Signature verified and coins added | Pass |

## Known Limitations

- The coin endpoints under `/api/auth` do not verify payment, so a logged-in user can change their own coin balance directly.
- The error handler in payment verification refers to an undefined `Payment` model.
- CORS is fixed to `http://localhost:5173`, and session cookies use `secure: false`.
- No automated tests.
- Dockerfiles and CI/CD configuration are not included in this repository.

## Author

**Sahil Bohara**, Software Engineer, Mumbai

[GitHub](https://github.com/Sahilb2607)

## AI Development Experience (Code0)

I used the Code0 VS Code extension for debugging and improving the application.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| Resume JSON handling | Helped handle JSON responses from the AI, including extracting JSON from replies and retrying once when parsing failed. | Checked JSON extraction and retry handling with AI responses. | Improved handling of AI-generated JSON responses. |
| Upload file cleanup | Suggested checking whether an uploaded file exists before deleting it. | Checked file existence before the deletion operation. | Prevented errors when attempting to delete a missing file. |
| Unique upload filenames | Suggested generating random filenames to avoid overwriting existing uploads. | Checked that uploaded files receive different filenames. | Reduced filename collisions and accidental file overwrites. |
