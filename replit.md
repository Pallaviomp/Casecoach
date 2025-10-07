# CaseStudy Pro - MBA Case Study Platform

## Overview
An interactive MBA case study platform with AI-powered consulting interview simulation. Built to help MBA students practice business case analysis on-the-go without heavy textbooks.

## Core Features
✅ **Comprehensive Case Library** - 40+ business cases across 4 departments (Finance, Marketing, Operations, Strategy) covering 12+ industries
✅ **AI-Powered Guidance** - Real-time hints and feedback during case solving using OpenAI GPT-5
✅ **Interactive Case Solver** - Chat-like interface simulating real consulting interviews
✅ **Performance Analytics** - Detailed post-case feedback with strengths, weaknesses, and recommendations
✅ **Progress Dashboard** - Track completed cases, scores, time spent, and department performance

## Tech Stack
- **Frontend**: React + TypeScript, Wouter (routing), TailwindCSS, Shadcn UI
- **Backend**: Express.js + TypeScript
- **AI**: OpenAI GPT-5 for guidance, hints, and performance analysis
- **Storage**: In-memory storage (MemStorage)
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

### Cases
- `GET /api/cases` - Get all cases
- `GET /api/cases/:id` - Get specific case

### Sessions
- `POST /api/sessions/start` - Start new case session
  - Body: `{ caseId }`
  - Returns: `{ sessionId }`
- `GET /api/sessions/:id` - Get session details
- `POST /api/sessions/message` - Send message and get AI feedback
  - Body: `{ sessionId, message }`
- `POST /api/sessions/hint` - Request hint from AI
  - Body: `{ sessionId }`
- `POST /api/sessions/complete` - Complete session and get performance analysis
  - Body: `{ sessionId }`

### Progress
- `GET /api/progress` - Get user progress stats

## Environment Variables
- `OPENAI_API_KEY` - OpenAI API key for AI-powered features (required)
- `SESSION_SECRET` - Session secret for Express (auto-generated)

## Key User Journeys

### 1. Browsing Cases
Home → Library → Filter by department/difficulty → Search cases → View case details

### 2. Solving a Case
Library → Start Case → Read context/objectives → Interact with AI → Request hints → Complete case → View performance summary

### 3. Tracking Progress
Dashboard → View stats (completed cases, avg score, time spent) → See department performance → Review progress chart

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
- Fixed React Query keys to use full endpoint URLs with IDs
- Implemented comprehensive 40-case library across all departments
- Added proper session state management and refetching
- Configured design tokens for specified color palette
- Generated hero and category thumbnail images

## Future Enhancements
- User authentication and persistent storage
- Case bookmarking and note-taking
- Collaborative case solving features
- Video explanations for completed cases
- User-contributed case library
- Advanced analytics and skill tracking
