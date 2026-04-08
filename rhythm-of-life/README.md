# Rhythm of Life — Medical Platform

## Features
- Role-based login: Admin, Doctor, Patient
- 24/7 AI Medical Chatbot (OpenAI)
- Doctor Appointments (book, confirm, complete, cancel)
- Health Reports with Comparative Analysis
- Real-time Emergency SOS with live alerts via Socket.io
- Doctor Credit Score System based on consultancy reviews
- Admin Panel: Add doctors, manage users, view credit leaderboard
- Personalized Dashboard with health metrics chart

---

## Local Development

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Backend
```bash
cd backend
npm install
copy .env.example .env   # Windows
# Fill in MONGO_URI, JWT_SECRET, OPENAI_API_KEY, CLIENT_URL
npm run dev
```

### Frontend
```bash
cd frontend
npm install
# Create .env from .env.example and set REACT_APP_API_URL
npm start
```

### Seed Admin Account (run once)
```bash
cd backend
node seed.js
# Login: admin@rhythmoflife.com / Admin@123
```

---

## Deployment Guide

### Step 1 — MongoDB Atlas (Database)
1. Go to https://cloud.mongodb.com and create a free account
2. Create a free M0 cluster
3. Under "Database Access" → Add a user with password
4. Under "Network Access" → Allow access from anywhere (0.0.0.0/0)
5. Click "Connect" → "Drivers" → copy the connection string
6. Replace `<password>` in the string with your DB user password

### Step 2 — Render (Backend)
1. Push your code to GitHub (see Git Setup below)
2. Go to https://render.com and sign up
3. Click "New" → "Web Service"
4. Connect your GitHub repo, set root directory to `backend`
5. Build command: `npm install`
6. Start command: `node server.js`
7. Add these Environment Variables:
   - `MONGO_URI` → your Atlas connection string
   - `JWT_SECRET` → any long random string
   - `OPENAI_API_KEY` → your OpenAI key (optional)
   - `CLIENT_URL` → your Vercel frontend URL (add after step 3)
8. Deploy — copy the service URL (e.g. https://rhythm-of-life-backend.onrender.com)

### Step 3 — Vercel (Frontend)
1. Go to https://vercel.com and sign up
2. Click "Add New Project" → import your GitHub repo
3. Set root directory to `frontend`
4. Add Environment Variables:
   - `REACT_APP_API_URL` → https://your-render-url.onrender.com/api
   - `REACT_APP_SOCKET_URL` → https://your-render-url.onrender.com
5. Deploy — copy the Vercel URL
6. Go back to Render → update `CLIENT_URL` with your Vercel URL → redeploy

### Git Setup (push to GitHub)
```bash
cd rhythm-of-life
git init
git add .
git commit -m "Initial commit - Rhythm of Life"
# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/rhythm-of-life.git
git push -u origin main
```

---

## Default Ports (local)
- Backend: http://localhost:5000
- Frontend: http://localhost:3000
