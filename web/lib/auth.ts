import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(
  `mongodb+srv://${encodeURIComponent(process.env.DB_USER ?? "")}:${encodeURIComponent(process.env.DB_PASSWORD ?? "")}@cluster0.6gfue.mongodb.net/`,
);
// Explicit database name so auth collections live alongside the API data
// (`API/src/config/db.ts` uses `railwayDb`) instead of MongoDB's default `test`.
export const db = client.db(process.env.DB_NAME || "railwayDb");

// GitHub OAuth is optional in local development. These two variables must be
// set in `web/.env` to enable "Sign in with GitHub":
//   GITHUB_CLIENT_ID
//   GITHUB_CLIENT_SECRET
const githubClientId = process.env.GITHUB_CLIENT_ID
const githubClientSecret = process.env.GITHUB_CLIENT_SECRET
// Better Auth warns whenever a configured provider has no clientId. Keep the
// provider registered but only enable it once both credentials are present.
const githubEnabled = Boolean(githubClientId && githubClientSecret)

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "passenger",
        // Clients must never be able to assign their own role.
        input: false,
      },
    },
  },
  socialProviders: {
    github: {
      clientId: githubClientId ?? "",
      clientSecret: githubClientSecret ?? "",
      enabled: githubEnabled,
    },
  },
});
