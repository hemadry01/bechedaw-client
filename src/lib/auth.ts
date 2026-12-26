import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const globalForMongo = globalThis as typeof globalThis & {
  __bechedawAuthMongoClient?: MongoClient;
};

const mongoUser = encodeURIComponent(process.env.DATABASE_USER ?? "");
const mongoPassword = encodeURIComponent(process.env.DATABASE_PASSWORD ?? "");

const client =
  globalForMongo.__bechedawAuthMongoClient ??
  new MongoClient(
    `mongodb+srv://${mongoUser}:${mongoPassword}@cluster0.qmg5wu5.mongodb.net/?retryWrites=true&w=majority`,
    {
      // Vercel serverless functions have no outbound IPv6; prefer IPv4.
      family: 4,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
    },
  );
globalForMongo.__bechedawAuthMongoClient = client;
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
