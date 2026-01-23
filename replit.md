# CaseBrief AI

## Overview

CaseBrief AI is a SaaS web application designed for attorneys to automatically summarize legal case files with citations. The platform targets litigation-heavy practices (Family Law, Civil Litigation, Personal Injury, Employment) and transforms raw legal documents into structured, attorney-ready outputs including executive summaries, timelines, entity extraction, contradiction detection, and evidence mapping. Every generated statement includes citations linking back to source documents with page references and excerpt highlights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with Vite as the build tool
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **State Management**: TanStack React Query for server state
- **Real-time Updates**: WebSocket connection for document processing progress
- **Typography**: Inter (sans-serif) and Libre Baskerville (serif) fonts for premium legal aesthetic

### Backend Architecture
- **Runtime**: Node.js with Express
- **API Design**: RESTful endpoints under `/api/*` prefix
- **Authentication**: Replit Auth with OpenID Connect, session-based with PostgreSQL session store
- **Real-time**: WebSocket server for streaming processing progress to clients
- **Background Processing**: Custom job queue system for document processing tasks

### Data Layer
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Management**: Drizzle Kit for migrations (`db:push` command)
- **Multi-tenancy**: Organization-based isolation with user roles (Owner, Attorney, Paralegal, Viewer)

### Document Processing Pipeline
- **Job Queue**: Async processing with status tracking, retry logic, and dead letter queue
- **Job Types**: Text extraction, summary generation, timeline extraction, contradiction detection, embeddings generation
- **Caching**: Two-tier caching (in-memory + database) for API results
- **Cost Controls**: Document size limits, chunk size limits, token budgets per request

### AI Features
- **Brief Generation**: AI-powered legal document drafting (7 brief types) with streaming responses
- **Citation Verification**: Fact-check legal citations using CourtListener API to detect hallucinated, misquoted, or misleading case references
  - Extracts citations using GPT-4o
  - Verifies against CourtListener (free legal database API)
  - Flags issues: verified, not_found, misquoted, misleading, hallucinated
  - Real-time progress via SSE streaming
  - Export verification reports

### File Storage
- **Provider**: Google Cloud Storage (S3-compatible)
- **Upload Flow**: Presigned URL pattern - client requests URL, uploads directly to storage
- **Integration**: Uppy file uploader component on frontend

### Key Design Patterns
- **Path Aliases**: `@/*` maps to client/src, `@shared/*` maps to shared directory
- **Shared Schema**: Database types and Zod validation schemas in `shared/schema.ts`
- **Authentication Guard**: `isAuthenticated` middleware for protected routes
- **Progress Streaming**: WebSocket broadcasts progress updates by organization

## External Dependencies

### Core Services
- **Database**: PostgreSQL (required, connection via `DATABASE_URL` environment variable)
- **Object Storage**: Google Cloud Storage via Replit's sidecar service (endpoint: `http://127.0.0.1:1106`)
- **Authentication**: Replit Auth (OpenID Connect with `ISSUER_URL` and `REPL_ID`)

### Required Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Secret for session encryption
- `REPL_ID` - Replit deployment identifier (auto-set in Replit)
- `ISSUER_URL` - OIDC issuer URL (defaults to `https://replit.com/oidc`)

### Billing Environment Variables (Optional - for Stripe integration)
- `STRIPE_SECRET_KEY` - Stripe secret API key (starts with sk_)
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook signing secret (starts with whsec_)

### Email Environment Variables (Optional - for email automation)
- `EMAIL_PROVIDER` - Email provider: "sendgrid" or "resend"
- `SENDGRID_API_KEY` - SendGrid API key (if using SendGrid)
- `RESEND_API_KEY` - Resend API key (if using Resend)

### Renewal Reminder Environment Variables (Optional - for white-label branding)
- `PRODUCT_NAME` - Product name for emails (defaults to "CaseBrief AI")
- `SUPPORT_URL` - Support URL for emails (defaults to "https://casebriefai.com/support")

### Key NPM Dependencies
- **AI/ML**: OpenAI SDK, Google Generative AI
- **Database**: `drizzle-orm`, `pg`, `connect-pg-simple`
- **File Processing**: `xlsx` for spreadsheets, PDF/DOCX parsing libraries
- **UI Components**: Full Radix UI primitive suite via shadcn/ui
- **File Upload**: Uppy with AWS S3 plugin
- **Payments**: Stripe SDK (for billing integration)