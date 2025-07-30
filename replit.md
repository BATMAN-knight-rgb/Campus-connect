# CampusCollab - Digital Campus Life Platform

## Overview

CampusCollab is a comprehensive digital platform for campus life management, designed to facilitate student collaboration, event organization, study sessions, and tutoring services. The application provides role-based dashboards for students, organizers, and administrators with real-time features for virtual study rooms and communication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

This is a full-stack web application built with a modern TypeScript stack featuring:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for development and bundling
- **UI Framework**: Tailwind CSS with shadcn/ui component library
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **Authentication**: Firebase Authentication with role-based access control

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **Real-time Communication**: WebSocket server for study rooms and live features
- **Authentication**: Firebase Admin SDK integration
- **API Design**: RESTful endpoints with WebSocket support

### Database Strategy
- **ORM**: Drizzle with PostgreSQL dialect
- **Schema Location**: `shared/schema.ts` for type safety across frontend and backend
- **Migration System**: Drizzle Kit for schema migrations
- **Connection**: Neon Database serverless PostgreSQL

## Key Components

### Authentication & Authorization
- Firebase Authentication handles user login/registration
- Role-based access control (student, organizer, admin)
- Firebase Realtime Database for user profiles and session data
- Automatic role-based dashboard routing

### Study Management System
- **Virtual Study Rooms**: WebRTC-powered video chat rooms with screen sharing
- **Study Groups**: Long-term study partnerships with scheduling
- **Subject-based Organization**: Filtering and categorization by academic subjects

### Event Management
- **Event Creation**: Organizers can create campus events and workshops
- **Registration System**: Students can register for events with capacity limits
- **Category Organization**: Events organized by type and subject matter

### Tutoring Platform
- **Tutor Profiles**: Students can register as tutors with subject expertise
- **Session Booking**: Real-time tutoring session scheduling
- **Rating System**: Feedback and rating system for tutor quality

### Real-time Features
- **WebSocket Integration**: Live communication for study rooms
- **WebRTC Support**: Peer-to-peer video/audio communication
- **Live Updates**: Real-time participant tracking and notifications

## Data Flow

### Authentication Flow
1. User authenticates via Firebase Auth
2. User profile stored in Firebase Realtime Database
3. Role-based dashboard rendering based on user type
4. Session management through Firebase Auth state

### Study Room Flow
1. User creates or joins study room
2. WebSocket connection established for signaling
3. WebRTC peer connections for media streams
4. Real-time participant management and room state updates

### Event Management Flow
1. Organizers create events through form submission
2. Events stored in Firebase Realtime Database
3. Students browse and register for events
4. Real-time capacity tracking and registration management

## External Dependencies

### Core Dependencies
- **Firebase**: Authentication, Realtime Database, and hosting
- **Neon Database**: Serverless PostgreSQL hosting
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **React Hook Form**: Form management with validation

### Development Tools
- **Drizzle Kit**: Database schema management and migrations
- **TypeScript**: Type safety across the entire stack
- **ESBuild**: Fast bundling for production builds
- **Replit Integration**: Development environment optimization

### Real-time Communication
- **WebSocket**: Native WebSocket for signaling
- **WebRTC**: Browser-native peer-to-peer communication
- **Media Streams**: Camera and microphone access for study rooms

## Deployment Strategy

### Development Environment
- Vite dev server with HMR for frontend development
- Express server with live reload for backend development
- Replit-optimized configuration with cartographer integration

### Production Build
- Frontend: Vite build process generating optimized static assets
- Backend: ESBuild bundling Express server for Node.js deployment
- Database: Drizzle migrations applied to production PostgreSQL instance

### Environment Configuration
- Firebase configuration through environment variables
- Database connection via `DATABASE_URL` environment variable
- Production-ready error handling and logging middleware

### Hosting Strategy
- Static frontend assets served from `/dist/public`
- Express server handles API routes and WebSocket connections
- PostgreSQL database hosted on Neon for scalability
- Firebase services for authentication and real-time features

The application follows a monorepo structure with shared TypeScript types between frontend and backend, ensuring type safety and code reuse across the entire stack.