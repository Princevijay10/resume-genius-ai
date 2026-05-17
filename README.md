# ResumGeniusAI

AI-powered career assistant — MCA project (VGU). Build resumes, ATS scoring, job matching, interview prep, and admin analytics.

## Quick start

### Prerequisites
- Node.js 18+
- MongoDB running locally **or** MongoDB Atlas URI

### 1. Backend
```powershell
cd backend
copy .env.example .env
```
Edit `.env`:
| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | Yes | e.g. `mongodb://127.0.0.1:27017/resumeDB` |
| `JWT_SECRET` | Yes | Any long random string |
| `GEMINI_API_KEY` | For AI | [Google AI Studio](https://aistudio.google.com/) |
| `ADMIN_EMAILS` | For admin | Your login email (comma-separated) |

```powershell
npm install
npm run seed
npm start
```
API: http://localhost:5000

### 2. Frontend
```powershell
cd frontend
npm install
npm start
```
App: http://localhost:3000

## Feature checklist (project requirements)

| Feature | Status | Route |
|---------|--------|-------|
| Signup / Login | Done | `/`, `/login` |
| Profile | Done | `/profile` |
| Resume builder (form) | Done | `/resume-builder` |
| Upload PDF/DOCX/Image | Done | Resume builder upload |
| ATS score + feedback | Done | ATS button on builder |
| Download PDF / Word | Done | Builder buttons |
| AI career suggestions | Done | `/career` |
| Job recommendations | Done | `/jobs` |
| Interview questions | Done | `/interview-prep` |
| AI chatbot | Done | Floating chat (logged in) |
| Admin: users, resumes, usage | Done | `/admin` |

## Demo flow (5 minutes)

1. **Signup** → Login  
2. **Resume Builder** → fill skills → **ATS Score** → **Save**  
3. **Job Matches** → pick a job → **Interview Prep**  
4. **Career AI** → view paths & skills to learn  
5. **Admin Panel** (use email in `ADMIN_EMAILS`) → show stats  

## Admin access

Add your email to `ADMIN_EMAILS` in `backend/.env`, restart server, login with that account.

Or run:
```powershell
npm run seed
```
Default: `admin@resumgenius.ai` / `admin123` (change `ADMIN_PASSWORD` in `.env` first).

## Tech stack

- **Frontend:** React, React Router  
- **Backend:** Node.js, Express, JWT  
- **Database:** MongoDB, Mongoose  
- **AI:** Google Gemini (with offline fallbacks if API fails)  
- **Parsing:** pdf-parse, mammoth, Tesseract.js  

## Project structure

```
resume-genius-ai/
├── backend/
│   ├── data/mockJobs.js
│   ├── models/          User, Resume, UsageLog
│   ├── routes/          auth, resume, ats, upload, ai, jobs, admin, user
│   ├── services/        aiService, atsService, jobService
│   └── server.js
└── frontend/
    └── src/
        ├── components/  Sidebar, JobCard, ATSScoreCard, ChatBot...
        ├── pages/       Dashboard, ResumeBuilder, Jobs, Admin...
        └── services/api.js
```

## Troubleshooting

| Issue | Fix |
|-------|-----|
| MongoDB connection failed | Start MongoDB service or fix `MONGO_URI` |
| AI features show fallback text | Check `GEMINI_API_KEY` in `.env` |
| Admin panel 403 | Add your email to `ADMIN_EMAILS` |
| Upload fails | Login first; max file size 10MB |
| Google login fails | Set `GOOGLE_CLIENT_ID` in backend + `REACT_APP_GOOGLE_CLIENT_ID` in frontend |

## Author

Prince Vijayvargiy — VGU MCA (VGU24ODS3MCA0035)
