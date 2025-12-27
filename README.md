# GuAIde - AI-Powered Career Coaching Platform

GuAIde is a comprehensive career coaching application that leverages AI to help users achieve their career goals. It features resume analysis, mock interviews, and personalized career roadmaps.

## Features

- **AI Resume Analyzer**: Upload PDF/TXT resumes and get instant feedback, scores, and ATS compatibility checks.
- **Mock Interview Engine**: Practice with AI-generated questions tailored to your target role and experience level.
- **Career Guidance**: Get a personalized learning roadmap, salary insights, and market outlook.
- **Progress Tracking**: Dashboard with analytics to track your improvement over time.
- **Modern UI**: Built with React, Tailwind CSS, and Shadcn UI for a professional SaaS experience.

## Tech Stack

- **Frontend**: React (Vite), Tailwind CSS, Shadcn UI, Lucide React, Recharts
- **Authentication**: Clerk
- **Backend/Database**: Supabase (PostgreSQL)
- **AI Integration**: Google Gemini API via `@google/generative-ai`

## Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd GuAIde
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   VITE_CLERK_PUBLISHABLE_KEY=your_clerk_key
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_key
   VITE_GEMINI_API_KEY=your_gemini_key
   ```

4. **Database Setup**
   Run the SQL script located in `schema.sql` in your Supabase SQL Editor to create the necessary tables.

5. **Run Locally**
   ```bash
   npm run dev
   ```

## Folder Structure

- `src/features`: core feature modules (auth, onboarding, resume, mock-interview, dashboard, guidance)
- `src/components`: shared UI components
- `src/lib`: utility functions and API clients (supabase, ai, pdf)
- `src/hooks`: custom React hooks

## License
MIT
