import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const mongoUser = encodeURIComponent(process.env.DATABASE_USER ?? "");
const mongoPassword = encodeURIComponent(process.env.DATABASE_PASSWORD ?? "");

const client = new MongoClient(
  `mongodb+srv://${mongoUser}:${mongoPassword}@cluster0.qmg5wu5.mongodb.net/?retryWrites=true&w=majority&serverSelectionTimeoutMS=10000&connectTimeoutMS=10000`,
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
