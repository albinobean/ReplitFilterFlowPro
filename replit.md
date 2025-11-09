# Gmail Filter Manager

## Overview

Gmail Filter Manager is a web application that helps users manage and organize Gmail filters across multiple accounts. The application provides a visual interface for creating, editing, and organizing filter rules with support for complex conditions, hierarchical rule structures, and bulk import/export via XML. Users can preview matching messages, apply labels, and manage filters with a productivity-focused interface inspired by Material Design and Linear patterns.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state caching and synchronization
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens aligned to Material Design principles
- **Forms**: React Hook Form with Zod validation for type-safe form handling

**Design System**:
- Material Design-inspired with Google ecosystem alignment for familiarity
- Inter font for typography, JetBrains Mono for code/query display
- Custom Tailwind configuration with CSS variables for theming (light/dark mode support)
- Elevation system using subtle shadows and opacity-based overlays
- Component library emphasizes information density without clutter

**Key UI Patterns**:
- Drag-and-drop rule reordering using @dnd-kit
- Expandable/collapsible rule cards with message previews
- Parent-child rule hierarchy with visual indentation
- Email pill input for multi-email selection
- Visual and query-based rule builders with tab switching

### Backend Architecture

**Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **Build Tool**: Vite for frontend bundling, esbuild for server bundling
- **Development**: tsx for TypeScript execution in development

**API Design**:
- RESTful endpoints under `/api` namespace
- Session-based authentication with connect-pg-simple for session storage
- Request/response logging middleware for debugging
- CRUD operations for accounts, rules, conditions, and actions

**Data Layer**:
- Repository pattern via `storage.ts` abstracting database operations
- Separation between insert schemas (validation) and select schemas (runtime types)
- Support for complex queries including hierarchical rule structures

### Data Storage

**Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM with type-safe query builder
- **Migration**: Drizzle Kit for schema migrations
- **Connection**: Neon serverless driver with WebSocket support for edge compatibility

**Schema Design**:
- `users`: User accounts with username/password authentication
- `gmail_accounts`: Multiple Gmail accounts per user with OAuth tokens
- `filter_rules`: Hierarchical filter rules with parent-child relationships, position-based ordering, and AND/OR combinators
- `filter_conditions`: Rule conditions stored as JSONB for flexibility (from, to, subject, keywords, attachments, size)
- `filter_actions`: Rule actions stored as JSONB (apply labels, mark read, archive, delete, forward)

**Data Model Rationale**:
- JSONB for conditions/actions allows schema flexibility for diverse Gmail filter types without frequent migrations
- Position integers enable drag-and-drop reordering without complex sorting logic
- Parent-child relationships via self-referencing foreign keys support nested rule groups
- Cascade deletes ensure referential integrity when removing accounts or rules

### External Dependencies

**Gmail Integration**:
- Google APIs client library (`googleapis`) for Gmail API access
- Replit Connectors system for OAuth token management and refresh
- Access token caching with expiration checking to minimize API calls
- Endpoints for: listing labels, searching messages, counting matches, creating/updating/deleting filters

**Authentication Flow**:
- Replit-managed OAuth flow via environment-based connector settings
- Token retrieval from Replit's connector API with automatic refresh
- Multiple account support with account switching UI

**XML Import/Export**:
- `fast-xml-parser` for parsing and building Gmail filter XML format
- Bidirectional conversion between internal filter format and Gmail's XML schema
- Supports bulk filter migration across accounts

**Third-Party Services**:
- Neon Database (PostgreSQL hosting with serverless driver)
- Replit Connectors (OAuth token management for Gmail API)
- Google Gmail API (mail operations, label management, filter CRUD)
- Google Fonts CDN (Inter and JetBrains Mono web fonts)

**Development Tools**:
- Replit-specific plugins: runtime error overlay, cartographer, dev banner
- TypeScript for type safety across shared schemas
- Path aliases for clean imports (`@/`, `@shared/`, `@assets/`)