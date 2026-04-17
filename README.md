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
- The backend seeds sample topics and problems automatically if the database is empty.
- A default student account is created on first startup:
  - Email: `student@example.com`
  - Password: `Student@123`

## Deployment
A deployment process can be implemented on AWS using EC2 / Elastic Beanstalk for the backend and S3 / CloudFront for the frontend.
