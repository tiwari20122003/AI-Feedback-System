# AI Feedback System

A production-style two-dashboard AI-powered customer feedback management system.

The application allows users to submit ratings and reviews, generates intelligent AI responses using server-side LLM processing and provides administrators with analytics and actionable insights through a dedicated dashboard.

## Tech Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL Database

## Application Structure

### User Dashboard

**Route:** `/`

**Features:**
- Select rating from 1 to 5 stars
- Submit customer reviews
- Receive AI-generated responses instantly
- Server-side validation
- Success and error handling states

### Admin Dashboard

**Route:** `/admin`

**Features:**
- View all customer submissions
- Monitor ratings and reviews
- View AI-generated summaries
- View recommended actions
- Track LLM success and failure status
- Rating distribution analytics
- Auto-refreshing feedback feed

## Core Features

- Shared persistent PostgreSQL database
- Server-side LLM integration only
- No client-side API exposure
- Structured JSON request and response contracts
- Prisma-based database operations
- AI-generated:
  - Customer-facing responses
  - Review summaries
  - Recommended admin actions
- Automatic fallback handling when LLM services fail
- Empty review validation
- Long review length protection
- Secure admin access using environment key

## API Design

### Create Submission

**Endpoint:** `POST /api/submissions`

**Request**
```json
{
  "rating": 5,
  "review": "Great service and experience"
}
```

**Response**
```json
{
  "ok": true,
  "data": {
    "ai_user_response": "...",
    "ai_summary": "...",
    "ai_recommended_action": "..."
  }
}
```

### Fetch Admin Data

**Endpoint:** `GET /api/submissions?admin_key=your_admin_access_key`

**Returns:**
- Feedback records
- Rating metrics
- Average rating
- LLM success count
- Low-rating count
- Rating breakdown

## Local Setup

Clone the repository and run:

```bash
cd frontend
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run dev
```

Application runs at:

```bash
http://localhost:3000
```

## Environment Variables

Create a `.env` file:

```bash
DATABASE_URL=
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
ADMIN_ACCESS_KEY=aryatiwari_2012
MAX_REVIEW_LENGTH=3000
NEXT_PUBLIC_APP_NAME=aryafynd
```

## Database Setup

The project uses Prisma ORM with PostgreSQL.

Generate Prisma Client:

```bash
npx prisma generate
```

Sync database schema:

```bash
npx prisma db push
```

View database records:

```bash
npx prisma studio
```

## AI Processing Flow

1. User submits rating and review.
2. Server validates the request.
3. Review is sent to Groq LLM securely from the backend.
4. AI generates:
   - User response
   - Admin summary
   - Recommended action
5. Submission and AI output are stored in PostgreSQL.
6. Admin dashboard displays updated feedback data.

## Error Handling

The system handles:
- Empty reviews
- Invalid ratings
- Excessively long reviews
- LLM API failures
- Database errors

If the LLM service fails, the application automatically uses fallback responses while preserving the user submission.

## Deployment

**Recommended deployment:**
- Frontend: Vercel
- Database: PostgreSQL

**Deployment steps:**
1. Create a PostgreSQL database.
2. Add environment variables in Vercel.
3. Deploy the `frontend` directory as the project root.
4. Run Prisma database setup.
5. Access dashboards:
   - User: `/`
   - Admin: `/admin?key=aryatiwari_2012`

## Project Author

**Made by:** Arya Tiwari

## End Goal

Build an AI-powered feedback platform that transforms customer reviews into actionable insights, helping businesses understand sentiment, respond effectively and improve customer experience.