# CaseStudy Pro - MBA Case Study Platform

## Overview
CaseStudy Pro is an interactive MBA case study platform designed to help business students practice case analysis through AI-powered consulting interview simulations. It aims to provide a comprehensive, engaging, and accessible learning experience, simulating real-world consulting scenarios to prepare students for interviews and practical business challenges. The platform includes a rich library of cases, real-time AI guidance, performance analytics, and gamification to motivate consistent practice.

## User Preferences
I want iterative development. Ask before making major changes. I prefer detailed explanations. Do not make changes to the folder `Z`. Do not make changes to the file `Y`.

## System Architecture
The platform follows a client-server architecture. The frontend is built with React + TypeScript, utilizing Wouter for routing, TailwindCSS for styling, and Shadcn UI for componentry. TanStack Query manages state. The backend uses Express.js + TypeScript, integrating with a PostgreSQL database via Drizzle ORM. User authentication is handled by Replit Auth, supporting Google, GitHub, and email logins. AI functionalities, including real-time feedback, hints, and performance analysis, are powered by OpenAI GPT-5.

Key UI/UX decisions include a primary deep blue (`#1B365D`), secondary warm orange (`#F39C12`) for accents, and green (`#27AE60`) for success states. Typography uses Merriweather for headings and Open Sans for body text, inspired by Medium's reading experience and Khan Academy's learning platform. The design emphasizes clean, card-based layouts, a chat-like interface for case solving, progress indicators, performance visualizations, and mobile responsiveness.

Core features include:
- A comprehensive case library spanning Finance, Marketing, Operations, and Strategy across various industries.
- AI-powered guidance and interactive case solver with predefined frameworks.
- Detailed performance analytics and a progress dashboard.
- Secure user authentication and persistent storage for user data.
- Case bookmarking, session notes, and an admin console for content management.
- A gamification system featuring streak tracking, points, achievements, and a competitive leaderboard.

The system supports key user journeys like browsing cases, solving cases with AI interaction, and tracking progress through an overview and detailed analytics dashboard.

## External Dependencies
- **OpenAI GPT-5**: Used for AI-powered guidance, hints, performance analysis, and personalized feedback.
- **PostgreSQL (Neon)**: The primary database for storing all user data, cases, sessions, progress, bookmarks, and notes.
- **Replit Auth**: Provides secure user authentication with OIDC support for Google, GitHub, and email login.