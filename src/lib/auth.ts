import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(
  `mongodb+srv://${process.env.DATABASE_USER}:${process.env.DATABASE_PASSWORD}@cluster0.qmg5wu5.mongodb.net/`,
);
const db = client.db("bechedawDB");

export { db };

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: true,
        defaultValue: "BUY",
        input: true,
      },

      sellerStatus: {
        type: "string",
        required: true,
        defaultValue: "NOT_APPLIED",
        input: false,
      },
    },
  },
});
