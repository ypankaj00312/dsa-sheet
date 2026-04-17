# System Design Overview

## Architecture

- Client: React frontend served separately from the backend.
- Server: Express API handles authentication, topic retrieval, and progress updates.
- Database: MongoDB stores users, topics, problems, and progress.
- Deployment: Backend can run on AWS EC2 / Elastic Beanstalk. Frontend can be hosted on AWS S3 + CloudFront.

## Request Flow

1. Student opens the frontend.
2. Student submits login credentials to `POST /api/auth/login`.
3. Backend validates credentials and returns a JWT.
4. Frontend stores the JWT and uses it for authenticated requests.
5. Student loads the DSA sheet from `GET /api/topics`.
6. Progress state is retrieved from `GET /api/progress`.
7. When a checkbox toggles, frontend sends `POST /api/progress`.

## Authentication Mechanism

- Email/password authentication with bcrypt password hashing.
- JSON Web Tokens (JWT) secure the session.
- Each protected request includes `Authorization: Bearer <token>`.
- Middleware verifies token and attaches `req.user`.

## Data Flow for Progress Tracking

- The frontend loads all topics and completed problem IDs.
- Completed problem IDs are stored in `UserProgress`.
- When the student marks a problem complete, the updated ID list is sent to the backend.
- The backend writes the progress document to MongoDB.
- On next login, the saved progress is reloaded.

## Scalability Considerations

- Stateless backend servers allow horizontal scaling behind a load balancer.
- JWT authentication avoids server-side session storage.
- MongoDB indexing on `email`, `user`, and topic/problem references supports fast queries.
- Caching can be introduced for topic metadata if read-heavy.
- A production deployment should use managed MongoDB (Atlas) and separate frontend hosting.
