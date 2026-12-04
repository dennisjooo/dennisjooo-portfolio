# Dennis's Portfolio

A personal portfolio website built with Next.js, React, and Tailwind CSS.

## Description

This project is a responsive and interactive portfolio website showcasing Dennis Jonathan's skills, work experience, projects, and certifications. It features a modern design with smooth animations and a dynamic layout.

## Features

- Responsive design for various screen sizes
- Dark mode support
- Interactive components like a skill cloud and project cards
- Smooth scrolling and animations
- Dynamic content loading for projects and certifications
- Photo gallery at `/shots`, managed from the same admin at `/admin/shots`

## Technologies Used

- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- Framer Motion for animations
- GSAP + Lenis for scroll-driven effects
- Clerk for authentication (every Clerk user is an admin, so keep sign-ups Restricted)
- Drizzle ORM + Neon PostgreSQL (`public`), plus the shot tables in the `shot_log` schema
- tRPC for the shot and admin APIs
- Turborepo + pnpm monorepo, with the app in `apps/web`
- Cloudflare R2 for media storage
- KaTeX, Mermaid, and react-markdown for rich blog content

## Getting Started

### Installation

1. Clone the repository:

   ```
   git clone https://github.com/dennisjooo/portfolio-page.git
   cd portfolio-page
   ```

2. Copy `apps/web/.env.example` to `apps/web/.env.local` and fill in Clerk, Neon, and R2 values.

3. Install dependencies:

   ```
   pnpm install
   ```

4. Run the development server:

   ```
   pnpm dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser to view the website.

## Deployment

- Set the Vercel project's Root Directory to `apps/web`.
- Copy the variables in `apps/web/.env.example` into the project.
- Add a CORS rule on the R2 bucket allowing `PUT` with the `content-type` header from the site's origin.
- Restrict sign-ups in Clerk.
