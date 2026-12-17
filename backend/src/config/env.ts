export interface AppEnvironment extends Record<string, unknown> {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  JWT_KEY: string;
  JWT_ISSUER: string;
  JWT_AUDIENCE: string;
  JWT_EXPIRY_MINUTES: number;
  CORS_ORIGINS: string;
  UPLOAD_DIRECTORY: string;
  INITIAL_ADMIN_PASSWORD: string;
}

export function validateEnvironment(input: Record<string, unknown>): AppEnvironment {
  const required = ['DATABASE_URL', 'JWT_KEY', 'JWT_ISSUER', 'JWT_AUDIENCE', 'INITIAL_ADMIN_PASSWORD'];
  const missing = required.filter((key) => !String(input[key] ?? '').trim());
  if (missing.length) throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  if (String(input.JWT_KEY).length < 32) throw new Error('JWT_KEY must be at least 32 characters.');
  if (String(input.INITIAL_ADMIN_PASSWORD).length < 12) throw new Error('INITIAL_ADMIN_PASSWORD must be at least 12 characters.');
  const port = Number(input.PORT ?? 3000);
  const expiry = Number(input.JWT_EXPIRY_MINUTES ?? 60);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be a valid TCP port.');
  if (!Number.isFinite(expiry) || expiry <= 0) throw new Error('JWT_EXPIRY_MINUTES must be positive.');
  return {
    ...input,
    NODE_ENV: String(input.NODE_ENV ?? 'development'), PORT: port,
    DATABASE_URL: String(input.DATABASE_URL), JWT_KEY: String(input.JWT_KEY), JWT_ISSUER: String(input.JWT_ISSUER), JWT_AUDIENCE: String(input.JWT_AUDIENCE),
    JWT_EXPIRY_MINUTES: expiry, CORS_ORIGINS: String(input.CORS_ORIGINS ?? 'http://localhost:5173'), UPLOAD_DIRECTORY: String(input.UPLOAD_DIRECTORY ?? 'storage/uploads'), INITIAL_ADMIN_PASSWORD: String(input.INITIAL_ADMIN_PASSWORD),
  };
}
