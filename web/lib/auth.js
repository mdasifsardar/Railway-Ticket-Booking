import { betterAuth } from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

import { db, mongoClient } from "./db"

export const auth = betterAuth({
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
  //...
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
})
