// src/app/api/auth/[...betterAuth]/route.ts
import { auth } from '@/lib/better-auth';

export const { GET, POST } = auth;

export const dynamic = 'force-dynamic';