import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { client, db } from "../config/db.ts"

/**
 * Session verification for the Express API.
 *
 * Better Auth is currently mounted in the Next.js app, but both tiers share
 * the same MongoDB database and BETTER_AUTH_SECRET. The API validates the
 * session cookie independently and then re-reads the role from the user
 * document, so authorization never trusts a client-supplied role.
 */
export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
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
        input: false,
      },
    },
  },
})
