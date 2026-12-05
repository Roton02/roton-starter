import { z } from 'zod';

// Only NEXT_PUBLIC_* values may be read here, because they are inlined into the browser bundle.
// Keep the process.env access as a literal so Next.js can inline it.
const schema = z.object({
  NEXT_PUBLIC_API_URL: z.url().default('http://localhost:5000'),
});

const parsed = schema.safeParse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});

if (!parsed.success) {
  throw new Error(`Invalid public environment: ${parsed.error.message}`);
}

export const publicEnv = {
  apiUrl: parsed.data.NEXT_PUBLIC_API_URL.replace(/\/+$/, ''),
};
