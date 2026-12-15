// Vercel serverless entry (project "caffely-api"): every request is routed here by vercel.json.
// MONGODB_URI, JWT_SECRET, ADMIN_* , APP_API_KEY… come from the Vercel project's environment.
import { app } from '../src/app.js';

export default app;
