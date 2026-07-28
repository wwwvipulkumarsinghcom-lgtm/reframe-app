// Only validate env vars at runtime, not during build
// Vercel build phase doesn't have access to runtime env vars
export function validateEnv() {
  const requiredEnvVars = ["DATABASE_URL", "NEXTAUTH_SECRET", "GEMINI_API_KEY"] as const;
  for (const key of requiredEnvVars) {
    if (!process.env[key]) {
      throw new Error(
        `Missing required environment variable: ${key}. Check your .env file against .env.example.`
      );
    }
  }
}