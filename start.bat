@echo off
echo Starting BrahmaVerse (backend :5000, frontend :3000)
echo First run: copy backend\.env.example to backend\.env and frontend\.env.example to frontend\.env, then run "npm run seed" in backend.
cd backend
start cmd /k "npm install && npm run dev"
cd ../frontend
start cmd /k "npm install && npm start"
