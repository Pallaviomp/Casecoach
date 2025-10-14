# CaseStudy Pro - MBA Case Study Platform

## Overview
An interactive MBA case study platform with AI-powered consulting interview simulation. Built to help MBA students practice business case analysis on-the-go without heavy textbooks.

## Core Features
✅ **Comprehensive Case Library** - 40+ business cases across 4 departments (Finance, Marketing, Operations, Strategy) covering 12+ industries
✅ **AI-Powered Guidance** - Real-time hints and feedback during case solving using OpenAI GPT-5
✅ **Interactive Case Solver** - Chat-like interface simulating real consulting interviews
✅ **Predefined Frameworks** - Each case includes recommended frameworks (MECE, Profitability Tree, Porter's Five Forces, 4Ps, etc.) to guide structured analysis
✅ **Performance Analytics** - Detailed post-case feedback with strengths, weaknesses, and recommendations
✅ **Progress Dashboard** - Track completed cases, scores, time spent, and department performance with real historical trends
✅ **User Authentication** - Secure login with Replit Auth (Google, GitHub, email) and session management
✅ **Persistent Storage** - All user data, progress, and sessions saved to PostgreSQL database
✅ **Case Bookmarking** - Save interesting cases for later with bookmark toggle and dedicated "Bookmarked" tab
✅ **Session Notes** - Take and save notes while solving cases, auto-loaded on return to session
✅ **Admin Console** - Full CRUD case management interface for adding, editing, and deleting cases

## Tech Stack
- **Frontend**: React + TypeScript, Wouter (routing), TailwindCSS, Shadcn UI
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon) with Drizzle ORM
- **Authentication**: Replit Auth with OIDC (Google, GitHub, email login)
- **AI**: OpenAI GPT-5 for guidance, hints, and performance analysis
- **State Management**: TanStack Query (React Query)

## Design System
- **Primary Color**: #1B365D (deep blue) - headers, CTAs, key elements
- **Secondary Color**: #F39C12 (warm orange) - accents, progress, active states
- **Success Color**: #27AE60 (green) - completion, positive feedback
- **Typography**: Merriweather (serif, headings), Open Sans (sans-serif, body)
- **Inspiration**: Medium's reading experience + Khan Academy's learning platform

## Project Structure
```
├── client/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── home-hero.tsx
│   │   │   ├── home-features.tsx
│   │   │   ├── home-how-it-works.tsx
│   │   │   ├── case-card.tsx
│   │   │   ├── case-filters.tsx
│   │   │   ├── chat-message.tsx
│   │   │   ├── performance-summary.tsx
│   │   │   └── navbar.tsx
│   │   ├── pages/               # Route pages
│   │   │   ├── home.tsx
│   │   │   ├── library.tsx
│   │   │   ├── case-solver.tsx
│   │   │   └── dashboard.tsx
│   │   ├── index.css            # Design tokens & Tailwind config
│   │   └── App.tsx              # Main app with routing
│   └── index.html
├── server/
│   ├── openai.ts               # OpenAI integration for AI features
│   ├── storage.ts              # In-memory storage with case library
│   └── routes.ts               # API endpoints
├── shared/
│   └── schema.ts               # Type-safe schemas for cases, sessions, progress
└── design_guidelines.md        # Complete design specifications
```

## API Endpoints

### Authentication
- `GET /api/login` - Redirect to Replit Auth login
- `POST /api/logout` - Logout and end session
- `GET /api/auth/user` - Get current authenticated user

### Cases (Public)
- `GET /api/cases` - Get all cases
- `GET /api/cases/:id` - Get specific case

### Sessions (Protected)
- `POST /api/sessions/start` - Start new case session (requires auth)
  - Body: `{ caseId }`
  - Returns: `{ sessionId }`
- `GET /api/sessions/:id` - Get session details (requires auth, ownership verified)
- `POST /api/sessions/message` - Send message and get AI feedback (requires auth)
  - Body: `{ sessionId, message }`
- `POST /api/sessions/hint` - Request hint from AI (requires auth)
  - Body: `{ sessionId }`
- `POST /api/sessions/complete` - Complete session and get performance analysis (requires auth)
  - Body: `{ sessionId }`
  - Uses atomic transaction to update session and progress together

### Progress (Protected)
- `GET /api/progress` - Get user progress stats with completed sessions history (requires auth)

### Bookmarks (Protected)
- `GET /api/bookmarks` - Get user's bookmarked cases (requires auth)
- `POST /api/bookmarks` - Bookmark a case (requires auth)
  - Body: `{ caseId }`
- `DELETE /api/bookmarks/:caseId` - Remove bookmark (requires auth)

### Notes (Protected)
- `GET /api/notes/:sessionId` - Get notes for a session (requires auth)
- `POST /api/notes` - Create or update note (requires auth)
  - Body: `{ sessionId, content }`

### Personalized Feedback (Protected)
- `GET /api/feedback-summary` - Get AI-generated personalized feedback summary (requires auth)
  - Returns: `{ overallInsight, keyStrengths[], focusAreas[], nextSteps }`
  - Analyzes all completed sessions to identify patterns and provide actionable insights

## Environment Variables
- `OPENAI_API_KEY` - OpenAI API key for AI-powered features (required)
- `SESSION_SECRET` - Session secret for Express sessions
- `DATABASE_URL` - PostgreSQL connection string (auto-configured)
- `REPL_ID`, `REPLIT_DEPLOYMENT` - Replit Auth configuration (auto-configured)

## Key User Journeys

### 1. Landing & Home (Authenticated Users)
**Authenticated users** see a focused home page with:
- Quick CTA to start solving cases
- Performance metrics (cases completed, average score, total time, current streak)
- Personalized AI feedback with overall insight and next steps
- "How This Application Works" section explaining the 3-step process

**Non-authenticated users** see the marketing landing page with:
- Hero section with product overview
- Features showcase
- How it works section
- Call-to-action to browse case library

### 2. Browsing Cases
Library → Filter by department/difficulty → Search cases → View case details → Bookmark interesting cases

### 3. Solving a Case
Library → Start Case → Read context/objectives → Interact with AI → Request hints → Take notes → Complete case → View performance summary

### 4. Tracking Progress
Home (overview) → Dashboard (detailed analytics) → View performance trends → Review department performance → Explore recommended cases

## Design Guidelines
All UI implementations follow `design_guidelines.md`:
- Clean card-based layouts for case listings
- Medium-inspired typography for reading experience
- Chat-like interface for case solving (iMessage/WhatsApp style)
- Progress indicators and performance visualizations
- Mobile-responsive design with easy navigation
- Accessibility with proper contrast and test IDs

## Case Library Content
The platform includes 40 comprehensive business cases:

**Finance (10 cases)**
- Tech Startup Valuation, M&A Synergy Analysis, PE Portfolio Optimization
- Bond Issuance Strategy, Capital Structure, Working Capital Management
- Dividend Policy, Forex Hedging, IPO Readiness, Distressed Debt

**Marketing (10 cases)**
- D2C Brand Launch, Brand Repositioning, Product Launch
- Customer Segmentation, Marketing Mix Modeling, Influencer Marketing
- Pricing Strategy, Content Marketing, Loyalty Program, Crisis Communication

**Operations (10 cases)**
- Supply Chain Resilience, Manufacturing Footprint, Warehouse Automation
- Quality Management, Lean Manufacturing, Capacity Planning
- Procurement Transformation, Production Scheduling, Sustainability, Last-Mile Delivery

**Strategy (10 cases)**
- Digital Transformation, Market Entry, Portfolio Strategy
- Competitive Response, Innovation Strategy, Turnaround Strategy
- Platform Business Model, Merger Integration, Ecosystem Strategy, Sustainability Strategy

## AI Integration
The platform uses OpenAI GPT-5 for:
1. **Real-time Feedback** - Analyzes user responses and provides constructive guidance
2. **Contextual Hints** - Generates hints based on case context and conversation history
3. **Performance Analysis** - Evaluates overall performance with specific strengths/weaknesses
4. **Personalized Recommendations** - Suggests relevant cases for skill development

## Recent Changes

### 2025-10-14
- **Predefined Frameworks Feature** - Added framework recommendations to guide case analysis
  - **Admin Console**: Frameworks input field in create/edit case forms (one per line, e.g., MECE, Profitability Tree, Porter's Five Forces, 4Ps Marketing)
  - **Case Solver UI**: "Recommended Frameworks" card displays frameworks as badges when present
  - **AI Integration**: AI hints and feedback now reference recommended frameworks to guide structured analysis
  - **Schema Updates**: Added frameworks array field to cases table with proper validation
  - **Smart Display**: Framework section conditionally shown only when frameworks exist
  - Helps MBA students learn standard consulting frameworks while solving cases

### 2025-10-09
- **Page Structure Reorganization** - Separated home page from analytics dashboard
  - **Home Page**: Shows stats grid, personalized feedback, and "How This Application Works" section
  - **Dashboard Page**: Dedicated analytics page with performance trends, department breakdown, and recommended cases
  - Better information architecture with clear separation of overview vs. deep-dive analytics
  - Navbar includes Dashboard link for authenticated users

- **Personalized Feedback Summary** - AI-powered feedback on home page
  - Concise insights: overall progress summary + specific next step recommendation
  - Analyzes completed case sessions to provide actionable guidance
  - Simplified UI to reduce text-heavy content
  - Features robust error handling and validation for reliability
  - Optimized performance with batch data fetching

### 2025-10-07

#### ✅ Completed Features
1. **Database Migration** - Migrated from in-memory to PostgreSQL with complete schema (users, cases, sessions, progress, bookmarks, notes)
2. **User Authentication** - Implemented Replit Auth with OIDC supporting Google, GitHub, and email login
   - Secure session management with httpOnly cookies
   - Protected routes with ownership verification
   - Graceful 401 handling for unauthenticated users
3. **Persistent Progress Tracking** - All user data now persists across sessions
   - Atomic transaction for session completion (prevents data inconsistency)
   - Real performance trends from completed sessions (no mock data)
   - Dashboard shows historical performance with proper user-scoped queries
4. **Case Bookmarking & Notes** - Full bookmarking and note-taking functionality
   - Bookmark toggle buttons on case cards (authenticated users only)
   - "Bookmarked" tab in library with count and filters
   - Notes panel in case solver with auto-load and save
   - All mutations properly invalidate cache for instant UI updates

### 🔧 Technical Improvements
- Session completion uses Drizzle transactions with rollback protection
- Prevents double-completion with status checks in atomic operations
- Dashboard performance chart now uses real completed session data
- All protected endpoints verify user ownership before data access
- Bookmark and notes features hidden for unauthenticated users

## Future Enhancements
- ✅ ~~User authentication~~ (Completed)
- ✅ ~~Persistent storage~~ (Completed)
- ✅ ~~Case bookmarking~~ (Completed)
- ✅ ~~Session note-taking~~ (Completed)
- ✅ ~~Admin Console~~ (Completed)
- ✅ ~~Predefined Frameworks~~ (Completed)
- 📋 Collaborative case solving features
- 📋 Video explanations for completed cases
- 📋 User-contributed case library
- 📋 Peer comparison and leaderboards
- 📋 Advanced analytics and skill tracking
