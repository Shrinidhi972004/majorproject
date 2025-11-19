# Legal & Cyber Education - AI-Powered Gamified Learning Platform

An interactive, gamified learning platform that teaches Digital Laws, Cyber Ethics, and Legislation through immersive 3D games. Master cybersecurity and legal concepts through progressive levels, real-time analytics, and engaging gameplay.

![Legal & Cyber Education](public/favicon.svg)

## 🎮 Project Overview

This platform provides an innovative approach to learning legal and cybersecurity concepts through four interactive games:

1. **Phishing Detective** - Identify and avoid phishing attacks (50 progressive levels)
2. **Cyber Judge** - Navigate cyber law cases and make judicial decisions
3. **Legislation Architect** - Build legal frameworks and understand compliance
4. **Legal Loophole** - Find flaws in legal clauses (coming soon)

## ✨ Features

### Core Features
- ✅ **Secure Authentication** - JWT-based login/signup system with SQLite database
- ✅ **User Profiles** - Track XP, levels, badges, and game progress
- ✅ **Pre & Post Assessments** - Measure learning improvement for each game
- ✅ **50+ Progressive Levels** - Phishing Detective includes 50 levels with increasing difficulty
- ✅ **Real-Time Analytics** - Track XP, scores, badges, and progress
- ✅ **Leaderboard System** - Compete with other players globally
- ✅ **3D Interactive Environments** - Built with Three.js and React Three Fiber
- ✅ **Badge System** - Earn achievements as you progress
- ✅ **XP & Leveling** - Gamified progression system

### Phishing Detective Game
- 🎯 **50 Progressive Levels** - From easy to expert difficulty
- 🎨 **3D Interactive Scenarios** - Analyze emails in immersive 3D environment
- 📊 **Score Tracking** - Real-time performance metrics
- 🏆 **Level Unlocking** - Complete levels to unlock new challenges
- 💎 **XP Rewards** - Earn experience points for completed levels
- 📈 **Progress Visualization** - Track your improvement over time

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Three.js** - 3D graphics and animations
- **React Three Fiber** - React renderer for Three.js
- **React Three Drei** - Useful helpers for R3F
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - High-quality React components
- **React Router** - Client-side routing
- **Recharts** - Data visualization and charts

### Backend
- **Node.js & Express** - API server
- **SQLite** - Database for user data and game progress
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

### ML Service (Ready for Integration)
- **Python (Flask/FastAPI)** - ML model serving
- **Models**: Naive Bayes, Logistic Regression, BERT, Random Forest

## 📁 Project Structure

```
pixel-perfect/
├── src/
│   ├── games/                    # Game implementations
│   │   ├── phishing-detective/  # Phishing Detective game
│   │   │   ├── components/      # 3D game components
│   │   │   ├── constants/        # Game data and questions
│   │   │   ├── types/           # TypeScript definitions
│   │   │   ├── utils/           # Level generator and utilities
│   │   │   └── PhishingDetective.tsx
│   │   ├── cyber-judge/          # Cyber Judge game
│   │   └── legislation-architect/ # Legislation Architect game
│   ├── components/               # Shared UI components
│   │   └── ui/                  # shadcn/ui components
│   ├── pages/                   # Main pages
│   │   └── Index.tsx            # Dashboard
│   ├── hooks/                   # Custom React hooks
│   └── lib/                     # Utilities
├── public/                      # Static assets
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and npm (or use [nvm](https://github.com/nvm-sh/nvm#installing-and-updating))
- Git (for cloning)

### Installation

1. **Clone the repository**
   ```bash
   git clone <YOUR_GIT_URL>
   cd pixel-perfect
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   npm install
   cd ..
   ```

4. **Set up environment variables**
   
   Create a `.env` file in the `server` directory:
   ```bash
   cd server
   cp .env.example .env
   ```
   
   Edit `server/.env` and set your JWT secret:
   ```env
   PORT=3000
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRES_IN=7d
   NODE_ENV=development
   DATABASE_PATH=./data/database.db
   ```

5. **Initialize the database**
   ```bash
   cd server
   npm run db:init
   cd ..
   ```

6. **Start the backend server** (in one terminal)
   ```bash
   cd server
   npm run dev
   ```
   
   The backend will run on `http://localhost:3000`

7. **Start the frontend development server** (in another terminal)
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:8080`

8. **Open your browser**
   - Navigate to `http://localhost:8080`
   - Register a new account or login
   - Start playing games!

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Build for development
npm run build:dev

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🎯 Game Flow

### Phishing Detective

1. **Intro** - Welcome screen with 3D animated scene
2. **Pre-Assessment** - Test your knowledge (3 questions)
3. **Level Select** - Choose from 50 progressive levels
4. **Gameplay** - Analyze emails in 3D environment
   - Each level contains multiple emails
   - Identify phishing vs legitimate emails
   - Real-time score tracking
5. **Level Complete** - View results and earn XP
6. **Post-Assessment** - Measure improvement
7. **Complete** - View overall progress

### Level System

- **Levels 1-10**: Easy difficulty
- **Levels 11-25**: Medium difficulty
- **Levels 26-40**: Hard difficulty
- **Levels 41-50**: Expert difficulty

Each level:
- Contains 3+ emails (increases with level)
- Requires minimum score to pass
- Awards XP based on performance
- Unlocks next level upon completion

## 🎨 Features in Detail

### Dashboard
- **Level Progress** - Visual XP and level tracking
- **Stats Cards** - Games played, average score, badges, leaderboard rank
- **Game Selection** - Beautiful 3D cards for each game
- **Analytics** - Progress charts and performance metrics
- **Leaderboard** - Global rankings
- **Badge Collection** - Achievement system

### 3D Game Components
- **IntroScene3D** - Animated shield and floating emails
- **EmailAnalysis3D** - Interactive 3D email analysis
- **Assessment3D** - 3D question cards with progress
- **Completion3D** - Trophy celebration with confetti

## 🔧 Configuration

### Environment Variables

Create a `.env` file for backend integration:

```env
VITE_API_URL=http://localhost:3000
VITE_ML_SERVICE_URL=http://localhost:5000
```

### Tailwind Configuration

Colors and themes are configured in `src/index.css`:
- Game-specific colors (phishing, legislation, cyber-judge)
- Light/dark mode support
- Custom gradients and animations

## 📦 Deployment

### Build for Production

```bash
npm run build
```

The `dist/` folder will contain the production-ready files.

### Deploy to

- **Vercel**: Connect your GitHub repo
- **Netlify**: Drag and drop the `dist` folder
- **GitHub Pages**: Use GitHub Actions
- **Any static host**: Upload the `dist` folder

## 🎓 Learning Objectives

### Digital Laws
- Understanding cybersecurity regulations
- Data protection laws (GDPR, etc.)
- Digital rights and privacy

### Cyber Ethics
- Ethical decision-making in cyberspace
- Professional conduct online
- Responsible technology use

### Legislation
- Legal framework comprehension
- Regulatory compliance
- Policy impact analysis

## 🏗️ Architecture

### Frontend Architecture
- **Component-Based** - Modular React components
- **Type-Safe** - Full TypeScript implementation
- **State Management** - React hooks and context
- **3D Rendering** - React Three Fiber for immersive experiences

### Game Architecture
- **Modular Games** - Each game in its own folder
- **Shared Components** - Reusable UI components
- **Type Definitions** - Centralized TypeScript types
- **Level Generation** - Dynamic level creation system

## 🔐 Authentication

The application now includes full user authentication:

- **Registration** - Create a new account with email, username, and password
- **Login** - Sign in with your credentials
- **Protected Routes** - All game pages require authentication
- **User Profiles** - Track your progress, XP, levels, and badges
- **Leaderboard** - Compete with other players globally

### Database Schema

The SQLite database includes:
- **users** - User accounts with authentication and stats
- **game_progress** - Per-game progress tracking
- **game_sessions** - Individual game play history
- **badges** - Available achievements
- **user_badges** - Badges earned by users

## 🔮 Future Enhancements

- [ ] ML model integration for real-time predictions
- [ ] Real-time multiplayer features
- [ ] Additional games (Legal Loophole)
- [ ] Mobile app version
- [ ] Advanced analytics dashboard
- [ ] Email verification
- [ ] Password reset functionality
- [ ] Custom level creation
- [ ] Social features and sharing

## 📝 License

This project is part of an educational platform for learning legal and cybersecurity concepts.

## 🤝 Contributing

This is a learning platform project. Contributions and improvements are welcome!

## 📧 Support

For questions or issues, please refer to the project documentation or create an issue in the repository.

---

**Built with ❤️ for legal and cybersecurity education**

