import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

dotenv.config({ path: path.join(process.cwd(), '.env') });

const optionalString = z.string().optional();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),

  // Prisma reads DATABASE_URL itself; validating it here fails fast on boot.
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters long'),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),

  // Comma separated list, e.g. http://localhost:3000,https://app.example.com
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  // 'true' | 'false' | a number of proxy hops (behind a load balancer / Vercel)
  TRUST_PROXY: optionalString,
  BODY_LIMIT: z.string().default('100kb'),
  RATE_LIMIT_WINDOW_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(15 * 60 * 1000),
  RATE_LIMIT_MAX: z.coerce.number().int().positive().default(300),

  BASE_URL_CLIENT: optionalString,
  BASE_URL_SERVER: optionalString,

  MAIL: optionalString,
  MAIL_PASS: optionalString,
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map(issue => `  - ${issue.path.join('.')}: ${issue.message}`)
    .join('\n');
  // Fail fast: a server must not boot with a missing or weak configuration.
  throw new Error(`Invalid environment configuration:\n${details}`);
}

const env = parsed.data;

const parseTrustProxy = (value?: string): boolean | number => {
  if (!value) return false;
  if (value === 'true') return true;
  if (value === 'false') return false;
  const hops = Number(value);
  return Number.isInteger(hops) && hops >= 0 ? hops : false;
};

export default {
  env: env.NODE_ENV,
  isProduction: env.NODE_ENV === 'production',
  port: env.PORT,
  database_url: env.DATABASE_URL,
  cors_origins: env.CORS_ORIGINS.split(',')
    .map(origin => origin.trim())
    .filter(Boolean),
  trust_proxy: parseTrustProxy(env.TRUST_PROXY),
  body_limit: env.BODY_LIMIT,
  rate_limit: {
    window_ms: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX,
  },
  base_url_server: env.BASE_URL_SERVER,
  base_url_client: env.BASE_URL_CLIENT,
  mail: env.MAIL,
  mail_password: env.MAIL_PASS,
  jwt: {
    access_secret: env.JWT_ACCESS_SECRET,
    access_expires_in: env.JWT_ACCESS_EXPIRES_IN,
  },
};
