# Backend Server

Express.js backend server with SQLite database for user authentication and game progress tracking.

## Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
DATABASE_PATH=./data/database.db
```

4. Initialize the database:
```bash
npm run db:init
```

5. Start the development server:
```bash
npm run dev
```

The server will run on `http://localhost:3000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  - Body: `{ email, username, password }`
  
- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
  
- `GET /api/auth/verify` - Verify JWT token (requires auth header)

### User Data

- `GET /api/users/profile` - Get user profile (requires auth)
- `GET /api/users/stats` - Get user stats and game progress (requires auth)
- `GET /api/users/leaderboard` - Get leaderboard
- `POST /api/users/game-progress` - Update game progress (requires auth)
  - Body: `{ gameId, level, score, xpEarned, timeSpent?, completed? }`

## Database Schema

- **users** - User accounts with XP and level tracking
- **game_progress** - Per-game progress for each user
- **game_sessions** - Individual game play sessions
- **badges** - Available badges
- **user_badges** - Badges earned by users
- **leaderboard** - View for quick leaderboard access

## Environment Variables

- `PORT` - Server port (default: 3000)
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRES_IN` - Token expiration time (default: 7d)
- `NODE_ENV` - Environment (development/production)
- `DATABASE_PATH` - Path to SQLite database file
- `FRONTEND_URL` - Frontend URL for CORS (default: http://localhost:8080)

