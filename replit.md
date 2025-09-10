# SecureAuth - Social Login Application

## Overview

SecureAuth is a modern full-stack web application that demonstrates secure social authentication using Facebook OAuth. The application provides a seamless login experience with a clean, responsive interface built with React and modern UI components. Users can authenticate through Facebook and access a personalized dashboard with their profile information.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Build Tool**: Vite for fast development and optimized production builds
- **Routing**: Wouter for lightweight client-side routing with route protection
- **UI Framework**: Radix UI components with shadcn/ui design system for accessible, customizable components
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms & Validation**: React Hook Form with Zod for type-safe form validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript throughout for consistent type safety
- **Authentication**: Express sessions with Facebook OAuth integration
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **Session Storage**: PostgreSQL-backed session storage using connect-pg-simple

### Data Storage
- **Database**: PostgreSQL as the primary database
- **Connection**: Neon serverless PostgreSQL with connection pooling
- **Schema Management**: Drizzle Kit for database migrations and schema synchronization
- **Data Validation**: Zod schemas for runtime type checking and validation

### Authentication & Authorization
- **OAuth Provider**: Facebook OAuth 2.0 for social login
- **Session Management**: Express sessions with secure cookie configuration
- **Route Protection**: Client-side authentication guards with loading states
- **User Data**: Secure storage of user profiles including Facebook ID, email, and profile information

## External Dependencies

### Third-Party Services
- **Facebook SDK**: Client-side Facebook JavaScript SDK for OAuth authentication
- **Neon Database**: Serverless PostgreSQL hosting with WebSocket support
- **Google Fonts**: Custom font loading for enhanced typography

### Development Tools
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Error Handling**: Runtime error overlay for development debugging
- **Code Quality**: TypeScript strict mode with comprehensive type checking

### UI Component Libraries
- **Radix UI**: Comprehensive accessible component primitives
- **Lucide React**: Modern icon library for consistent iconography
- **Class Variance Authority**: Utility for creating variant-based component APIs
- **Embla Carousel**: Touch-friendly carousel component for interactive elements

The application follows a clean architecture pattern with clear separation between presentation, business logic, and data layers. The authentication flow is designed to be secure and user-friendly, with proper error handling and loading states throughout the user journey.