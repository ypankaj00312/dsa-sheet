# DSA Sheet Web Application

This repository contains a MERN-style DSA Sheet application for students.

## Features
- Secure login with JWT authentication
- Organized DSA topics, chapters, and problems
- Resource links for YouTube tutorials, practice problems, and articles
- Difficulty tagging (Easy / Medium / Hard)
- Progress tracking with persistent completion state

## Backend
Location: `backend`

### Run backend
1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
3. Start the server:
   ```bash
   npm run dev
   ```
4. The API will be available at `http://localhost:5000`

### Deployment-friendly configuration
- Backend reads `MONGO_URI` from `.env`
- For AWS deployment, set `MONGO_URI` to your production MongoDB connection string
- Example AWS value:
  ```env
  MONGO_URI=mongodb+srv://user:pass@cluster0.mongodb.net/dsa_sheet
  ```

## Frontend
Location: `frontend`

### Run frontend
1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
3. Start the app:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000`

### Deployment-friendly configuration
- Frontend reads the backend URL from `REACT_APP_API_URL`
- For local development, use:
  ```env
  REACT_APP_API_URL=http://localhost:5000
  ```
- For AWS deployment, set `REACT_APP_API_URL` to your deployed backend URL
- Example AWS value:
  ```env
  REACT_APP_API_URL=https://your-backend-api.amazonaws.com
  ```

## Notes
- The backend seeds sample topics and problems automatically if the database is empty (disabled in production unless `SEED_DB=true`).
- A default student account is created on first startup:
  - Email: `student@example.com`
  - Password: `Student@123`

## Deployment
### Option A (recommended): single container (AWS App Runner / ECS / Elastic Beanstalk Docker)
This repo includes a root `Dockerfile` that:
1) Builds the React frontend
2) Copies it into the backend under `backend/public`
3) Serves the SPA from the backend in production

Build & run locally:
```bash
docker build -t dsa-sheet .
docker run -p 5000:5000 --env-file backend/.env dsa-sheet
```

### Option B: separate deployments (S3/CloudFront + API)
- Host the frontend on S3/CloudFront.
- Host the backend on EC2/Elastic Beanstalk/ECS.
- Set `CORS_ORIGIN` in the backend (comma-separated) to your frontend domain(s).

## Security / secrets
- `.env` files, AWS credentials folders, and key/cert files are ignored via `.gitignore`.
- Generate a strong `JWT_SECRET` for production:
  ```bash
  node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
  ```
- If you accidentally committed secrets before, rotate them and remove from Git history.
- If `node_modules` or `.env` are already tracked in Git, untrack them:
  ```bash
  git rm -r --cached frontend/node_modules backend/node_modules
  git rm --cached frontend/.env backend/.env
  ```
