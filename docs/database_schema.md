# Database Schema

## Collections

### Users
- `_id`
- `name`
- `email` (unique, indexed)
- `password` (hashed)
- `createdAt`

### Topics
- `_id`
- `chapter`
- `title`
- `description`
- `problems` (array of Problem references)

### Problems
- `_id`
- `title`
- `description`
- `difficulty` (`Easy`, `Medium`, `Hard`)
- `youtubeLink`
- `practiceLink`
- `articleLink`
- `topic` (reference to Topic)

### Progress
- `_id`
- `user` (reference to Users, unique, indexed)
- `completedProblems` (array of Problem references)
- `updatedAt`

## Relationships
- One `Topic` has many `Problems`.
- One `Problem` belongs to one `Topic`.
- One `User` has one `Progress` record.
- `Progress.completedProblems` links to many `Problem` documents.

## Indexing Strategy
- `Users.email` indexed for fast authentication.
- `Progress.user` indexed for quick lookup of user state.
- `Topic.chapter` and `Problem.title` are indexed for query efficiency.
