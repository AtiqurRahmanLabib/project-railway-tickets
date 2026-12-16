import type { ObjectId } from "mongodb"

import { db } from "../../config/db.ts"

export interface UserDocument {
  _id: ObjectId
  name: string
  email: string
  emailVerified: boolean
  image?: string | null
  role?: string
  createdAt: Date
  updatedAt: Date
}

export const userCollection = db.collection<UserDocument>("user")
