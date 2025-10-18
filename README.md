# CaseStudy Pro

An interactive MBA case study platform with AI-powered consulting interview simulation, designed to help business students master case analysis through structured practice and real-time feedback.

## Overview

CaseStudy Pro provides a comprehensive learning experience that simulates real-world consulting scenarios to prepare students for interviews and practical business challenges. The platform uses the **CASE methodology framework** (Clarify 15%, Analyze 40%, Solve 30%, Explain 15%) to guide students through structured case analysis.

## Key Features

### 🎯 Interactive Case Solving
- **Comprehensive Case Library**: Cases spanning Finance, Marketing, Operations, and Strategy across various industries
- **AI-Powered Guidance**: Real-time hints and feedback powered by OpenAI GPT-4
- **Structured Frameworks**: Pre-defined frameworks including Porter's Five Forces, SWOT, BCG Matrix, and more
- **Chat-Based Interface**: Interactive conversation with AI assistant during case analysis

### 📊 Performance Analytics
- **Detailed Performance Metrics**: Track scores across CASE methodology phases (Clarify, Analyze, Solve, Explain)
- **Framework Usage Analysis**: Monitor effectiveness of different analytical frameworks
- **Progress Dashboard**: Visual analytics showing improvement over time
- **Session History**: Complete record of all solved cases with detailed breakdowns

### 🏆 Gamification System
- **Streak Tracking**: Build daily practice habits with current and longest streak monitoring
- **Points System**: Earn points based on case scores, speed bonuses, and framework usage
- **Achievement Badges**: Unlock 12 different achievements including:
  - First Case, Perfect Score, Speed Demon, Framework Expert
  - Department Masters (Finance, Marketing, Operations, Strategy)
  - Streak milestones (3, 7, 30 days)
  - Analytical Excellence and Perseverance
- **Competitive Leaderboard**: See how you rank against other users
- **Visual Celebrations**: Confetti animations when unlocking achievements

### 🔐 Authentication & Data Persistence
- **Replit Auth Integration**: Secure login via Google, GitHub, or email
- **PostgreSQL Database**: Persistent storage for all user data and progress
- **Session Management**: Auto-save case sessions to continue later
- **Bookmarking**: Save favorite cases for quick access

### 🎨 Modern User Experience
- **Responsive Design**: Optimized for desktop and mobile devices
- **Dark Mode Support**: Toggle between light and dark themes
- **Card-Based Layouts**: Clean, intuitive interface inspired by Medium and Khan Academy
- **Progress Indicators**: Visual feedback throughout the case-solving journey

## Tech Stack

### Frontend
- **React** with TypeScript
- **Wouter** for routing
- **TailwindCSS** for styling
- **Shadcn UI** component library
- **TanStack Query** for state management
- **Framer Motion** for animations
- **Recharts** for data visualization

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** (Neon-backed) database
- **Drizzle ORM** for database operations
- **OpenAI GPT-4** for AI capabilities
- **Replit Auth** (OIDC) for authentication

## Getting Started

### Prerequisites
- Node.js (managed by Replit)
- PostgreSQL database (provided by Replit)
- OpenAI API key

### Installation

1. **Clone the repository** (or fork on Replit)

2. **Install dependencies**:
   Dependencies are automatically managed by Replit's package system.

3. **Set up environment variables**:
   - `OPENAI_API_KEY`: Your OpenAI API key for AI-powered features
   - `DATABASE_URL`: PostgreSQL connection string (auto-configured on Replit)

4. **Initialize the database**:
   ```bash
   npm run db:push
   ```

5. **Start the application**:
   ```bash
   npm run dev
   ```

6. **Access the application**:
   The app will be available at `http://localhost:5000` or your Replit URL.

## Usage

### For Students

1. **Sign Up/Login**: Use Google, GitHub, or email to create an account
2. **Browse Cases**: Explore the case library filtered by category, difficulty, and industry
3. **Solve a Case**: 
   - Read the case context and objectives
   - Chat with the AI assistant to work through the problem
   - Use predefined frameworks to structure your analysis
   - Complete the case to receive performance feedback
4. **Track Progress**: View your dashboard to see streaks, achievements, and performance analytics
5. **Build Streaks**: Solve cases daily to maintain your practice streak
6. **Compete**: Check the leaderboard to see how you rank against peers

### For Administrators

Access the admin console to:
- Add new cases to the library
- Edit existing case content
- Monitor platform usage
- Review user performance data

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components (Home, Library, Case Solver, etc.)
│   │   └── lib/           # Utilities and helpers
├── server/                # Backend Express application
│   ├── routes.ts          # API route definitions
│   ├── storage.ts         # Database operations
│   ├── gamification.ts    # Gamification logic
│   └── auth.ts            # Authentication middleware
├── shared/                # Shared types and schemas
│   └── schema.ts          # Database schema definitions
└── db/                    # Database configuration
```

## Core Functionalities

### Case Solving Flow
1. User selects a case from the library
2. System creates a new case session
3. User interacts with AI assistant via chat interface
4. AI provides hints, feedback, and framework suggestions
5. User completes the case
6. AI analyzes responses based on CASE methodology
7. System generates performance report with detailed scores
8. Achievements are unlocked and points awarded
9. User progress and streaks are updated

### Points Calculation
- **Base Points**: Direct conversion from case score (0-100)
- **Speed Bonus**: 25-50 points for completing under estimated time
- **Framework Bonus**: 25 points for proper framework application
- **Achievement Bonuses**: 10-20 points per achievement unlocked

### Streak Mechanics
- Increments by 1 for each consecutive day with at least one case completed
- Resets to 0 if more than 24 hours pass without activity
- Tracks both current streak and longest streak ever achieved

## Color Scheme

- **Primary**: Deep Blue (#1B365D) - Trust and professionalism
- **Secondary**: Warm Orange (#F39C12) - Energy and engagement
- **Success**: Green (#27AE60) - Achievement and progress
- **Typography**: Merriweather (headings), Open Sans (body)

## Database Schema

### Key Tables
- `users`: User profiles and metadata
- `cases`: Case study library content
- `caseSessions`: Individual case-solving sessions
- `userProgress`: Streaks, points, and overall statistics
- `achievements`: Unlocked achievement records
- `bookmarks`: Saved cases for quick access
- `notes`: User notes for specific cases

## Contributing

We welcome contributions! Please follow these guidelines:
1. Fork the repository
2. Create a feature branch
3. Make your changes with clear commit messages
4. Test thoroughly
5. Submit a pull request

## Support

For issues, questions, or feature requests, please contact the development team or open an issue in the repository.

## License

This project is proprietary software developed for MBA case study education.

---

**Built with ❤️ for aspiring business consultants and MBA students**
