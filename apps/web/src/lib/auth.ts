import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { bearer, jwt } from "better-auth/plugins";
import { Pool } from "pg";

const database = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://admin:123456@localhost:5432/next_java",
});

export const auth = betterAuth({
  database: database,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  emailAndPassword: { enabled: true },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60, // Cache duration in seconds
    }
  },
  plugins: [
    bearer(),
    jwt({
      jwks: {
        keyPairConfig: {
          alg: "ES256",
        },
      },
      jwt: {
        issuer: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
        audience: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
      },
    }),
    nextCookies(),
  ],
  socialProviders: {
    google: { 
        clientId: process.env.GOOGLE_CLIENT_ID as string, 
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string, 
    }, 
  },
});
