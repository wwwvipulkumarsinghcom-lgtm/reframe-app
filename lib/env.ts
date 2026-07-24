// Fails fast with a clear message if a critical env var is missing,
// instead of letting Prisma or NextAuth fail later with a confusing error.

const requiredEnvVars = ["DATABASE_URL", "NEXTAUTH_SECRET", "GEMINI_API_KEY"] as const;

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    throw new Error(
      `Missing required environment variable: ${key}. Check your .env file against .env.example.`
    );
  }
}
