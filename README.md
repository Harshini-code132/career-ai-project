# 🚀 CareerAI — Intelligent Career Guidance & Resume Builder

> A full-stack AI-powered web application built as a 4th Year Engineering Project.
> Features an AI career chatbot, smart resume builder with PDF export, career roadmap generator, and interview preparation tool — all powered by AI.

---

## 📸 Project Overview

| Feature | Description |
|---|---|
| 🤖 AI Career Chatbot | Real-time streaming chat real-time AI chat for career advice |
| 📄 Resume Builder | Multi-template resume builder with AI feedback and PDF export |
| 🗺️ Career Roadmap | Personalized step-by-step career path generator with timeline |
| 🎤 Interview Prep | Role-specific interview questions with sample answers |

---

## 🛠️ Tech Stack

**Frontend:** React 18, React Router, Framer Motion, React Markdown, Axios  
**Backend:** Node.js, Express.js, Helmet, CORS, Rate Limiting  
**AI:** Groq API with Llama 3.3 70B (Free tier)  
**PDF Generation:** pdf-lib  
**Styling:** Custom CSS with CSS Variables (Dark Theme)

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v18 or higher → Download from https://nodejs.org
- A Groq API key → Get one free at https://console.groq.com

---

### Step 1: Get Your FREE Groq API Key (No credit card needed!)

1. Go to https://console.groq.com
2. Sign up with Google or email (completely free)
3. Click **"API Keys"** in the left sidebar
4. Click **"Create API Key"**, give it a name like "career-ai"
5. Copy the key (starts with `gsk_...`)

---

### Step 2: Configure the Backend

1. Open the `backend/` folder
2. Find the file named `.env.example`
3. **Make a copy** of it and rename the copy to `.env`
4. Open `.env` and replace `your_groq_api_key_here` with your actual key:
   ```
   GROQ_API_KEY=gsk_your_actual_key_here
   ```
5. Save the file

---

### Step 3: Install Dependencies

Open a terminal in the project root folder and run:

```bash
# Install root dependencies
npm install

# Install backend + frontend dependencies
npm run install-all
```

---

### Step 4: Run the Project

**Option A — Run both together (recommended):**
```bash
npm run dev
```

**Option B — Run separately (in two terminals):**
```bash
# Terminal 1 — Backend
npm run start-backend

# Terminal 2 — Frontend
npm run start-frontend
```

The app will open at: **http://localhost:3000**  
Backend API runs at: **http://localhost:5000**

---

## 📁 Project Structure

```
career-ai-project/
├── backend/
│   ├── server.js              # Express server entry point
│   ├── routes/
│   │   ├── chat.js            # AI chat endpoints
│   │   ├── resume.js          # Resume analysis & PDF endpoints
│   │   └── career.js          # Roadmap & interview endpoints
│   ├── utils/
│   │   ├── aiService.js       # AI Service integration
│   │   └── pdfGenerator.js    # PDF generation with pdf-lib
│   ├── .env.example           # Environment variables template
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js             # Main app with routing
│   │   ├── components/
│   │   │   ├── Layout.js      # Navbar & footer
│   │   │   └── Layout.css
│   │   ├── pages/
│   │   │   ├── HomePage.js    # Landing page
│   │   │   ├── ChatPage.js    # AI chatbot interface
│   │   │   ├── ResumeBuilderPage.js  # Resume builder
│   │   │   ├── CareerRoadmapPage.js  # Roadmap generator
│   │   │   └── InterviewPrepPage.js  # Interview prep
│   │   ├── utils/
│   │   │   └── api.js         # API utility functions
│   │   └── styles/
│   │       └── index.css      # Global styles
│   └── package.json
│
├── package.json               # Root — run both with `npm run dev`
├── .gitignore
└── README.md
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat/message` | Stream AI chat response |
| POST | `/api/chat/quick` | Quick non-streamed chat |
| POST | `/api/resume/analyze` | Analyze resume with AI |
| POST | `/api/resume/enhance` | Enhance resume section with AI |
| POST | `/api/resume/generate-pdf` | Generate PDF from resume data |
| GET | `/api/resume/templates` | Get available resume templates |
| POST | `/api/career/roadmap` | Generate career roadmap |
| POST | `/api/career/interview-questions` | Generate interview questions |
| GET | `/api/career/roles` | List popular job roles |
| GET | `/api/health` | Backend health check |

---

## 🚀 Uploading to GitHub

### First Time Setup

```bash
# 1. Initialize git (in project root)
git init

# 2. Add all files
git add .

# 3. First commit
git commit -m "Initial commit: CareerAI full-stack project"

# 4. Connect to your GitHub repo
#    (Replace YOUR_USERNAME and YOUR_REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 5. Push to GitHub
git branch -M main
git push -u origin main
```

### Creating a GitHub Repository
1. Go to https://github.com
2. Click the **"+"** icon → **"New repository"**
3. Name it: `career-ai-project`
4. Set to **Public** (for project submission)
5. Do NOT add README or .gitignore (we have those)
6. Click **"Create repository"**
7. Copy the repository URL shown on screen
8. Use that URL in step 4 above

### After Making Changes
```bash
git add .
git commit -m "Your message describing the change"
git push
```

---

## 🔑 Important Notes

- **Never commit your `.env` file** — it's in `.gitignore` automatically
- The `.env.example` file IS committed (it has no real keys, just a template)
- Anyone cloning your repo needs their own Groq API key
- For the project reviewer: they need to add `ANTHROPIC_API_KEY` to `backend/.env`

---

## 👨‍💻 Developer

Built as a 4th Year Engineering Final Year Project

