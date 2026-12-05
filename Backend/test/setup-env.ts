// Imported first by test files that load the app. Provides safe test defaults without overriding
// values already set in the environment.
const defaults: Record<string, string> = {
  NODE_ENV: 'test',
  DATABASE_URL: 'mongodb://localhost:27017/test',
  JWT_ACCESS_SECRET: '0123456789abcdef0123456789abcdef0123',
};

for (const [key, value] of Object.entries(defaults)) {
  process.env[key] ??= value;
}
