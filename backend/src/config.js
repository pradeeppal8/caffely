import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI?.trim() || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@caffely.com').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  /** Shared key the mobile app sends in X-App-Key when it submits orders. */
  appApiKey: process.env.APP_API_KEY || '',
  /** App prices are in USD; the admin shows ₹. */
  usdToInr: Number(process.env.USD_TO_INR) || 83,
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5180')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean),
};

if (!config.jwtSecret || config.jwtSecret.length < 16) {
  console.error('JWT_SECRET is missing or too short. Set it in backend/.env');
  process.exit(1);
}
