import "dotenv/config"

import { client, db } from "../config/db.ts"
import { isRole, ROLES, type Role } from "../lib/roles.ts"

/**
 * Development / bootstrap helper for assigning a dashboard role to an existing
 * account. Role assignment is intentionally not exposed as a public endpoint.
 *
 * Usage: npm run set-role -- user@example.com admin
 */
async function main() {
  const [emailArg, roleArg] = process.argv.slice(2)
  const email = emailArg?.trim().toLowerCase()
  const role = roleArg?.trim()

  if (!email || !isRole(role)) {
    console.error(`Usage: npm run set-role -- <email> <${ROLES.join("|")}>`)
    process.exitCode = 1
    return
  }

  await client.connect()
  try {
    const result = await db
      .collection<{ email: string; role?: Role }>("user")
      .updateOne({ email }, { $set: { role, updatedAt: new Date() } })

    if (result.matchedCount === 0) {
      console.error(`No user found with email ${email}`)
      process.exitCode = 1
      return
    }

    console.log(`Updated ${email} to role ${role}`)
  } finally {
    await client.close()
  }
}

await main()
