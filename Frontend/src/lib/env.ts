import 'server-only';
import { z } from 'zod';

// Server-only configuration. Nothing here is shipped to the browser.
const envSchema = z.object({
  // Base URL of the backend (no trailing slash), e.g. http://localhost:5000
  API_URL: z.url().default('http://localhost:5000'),
});

const parsed = envSchema.safeParse({ API_URL: process.env.API_URL });

if (!parsed.success) {
  throw new Error(`Invalid frontend environment: ${parsed.error.message}`);
}

export const env = {
  apiUrl: parsed.data.API_URL.replace(/\/+$/, ''),
};
