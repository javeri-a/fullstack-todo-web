# Todo Web Application - Frontend

This is the frontend component of the Todo Web Application - Phase II, built with Next.js and TypeScript.

## Features

- Modern, responsive UI with Tailwind CSS
- Authentication flow (login/register)
- Task management with CRUD operations
- Animated transitions and micro-interactions
- Dark/light mode support
- Protected routes and user session management

## Tech Stack

- Next.js 16+
- TypeScript
- Tailwind CSS
- Framer Motion for animations
- Lucide icons
- Zustand for state management
- Axios for API requests

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

- `NEXT_PUBLIC_API_URL`: Base URL for the backend API (default: http://localhost:8000/api)

## Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run linter

## Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── app/               # Next.js 13+ app directory
│   │   ├── login/         # Login page
│   │   ├── register/      # Registration page
│   │   └── dashboard/     # Dashboard pages
│   ├── components/        # Reusable UI components
│   ├── contexts/          # React contexts
│   ├── services/          # API services
│   ├── types/             # TypeScript type definitions
│   └── lib/               # Utility functions
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── next.config.js
```

## API Integration

The frontend communicates with the backend API at `/api` endpoints. All API calls include JWT authentication tokens in the Authorization header.

## UI/UX Features

- Animated page transitions
- Staggered animations for task lists
- Loading skeletons for async states
- Form validation and error handling
- Responsive design for all screen sizes
- Dark/light mode support