import { betterAuth } from "better-auth";
import { MongoClient, type Db } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const DB_NAME = "bechedawDB";

const mongoUser = encodeURIComponent(process.env.DATABASE_USER ?? "");
const mongoPassword = encodeURIComponent(process.env.DATABASE_PASSWORD ?? "");
const mongoUri = `mongodb+srv://${mongoUser}:${mongoPassword}@cluster0.qmg5wu5.mongodb.net/?retryWrites=true&w=majority`;

type MongoState = {
  client: MongoClient | null;
  db: Db | null;
};

const globalForMongo = globalThis as typeof globalThis & {
  __bechedawMongoState?: MongoState;
};

const state: MongoState = (globalForMongo.__bechedawMongoState ??= {
  client: null,
  db: null,
});

function createClient(): MongoClient {
  const client = new MongoClient(mongoUri, {
    // Vercel serverless functions have no outbound IPv6; prefer IPv4.
    family: 4,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });

  // The driver closes its topology when the initial connection fails. Clear
  // the cached client so the next request creates a fresh connection instead
  // of reusing a permanently closed one.
  const reset = () => {
    if (state.client === client) {
      state.client = null;
      state.db = null;
    }
  };

  client.on("topologyClosed", reset);
  client.on("close", reset);

  return client;
}

function getClient(): MongoClient {
  if (!state.client) {
    state.client = createClient();
  }

  return state.client;
}

function getDb(): Db {
  if (!state.db) {
    state.db = getClient().db(DB_NAME);
  }

  return state.db;
}

/** Always delegates to the current MongoClient/database connection. */
const client = new Proxy({} as MongoClient, {
  get(_target, property) {
    const activeClient = getClient();
    const value = Reflect.get(activeClient, property, activeClient);
    return typeof value === "function" ? value.bind(activeClient) : value;
  },
});

const db = new Proxy({} as Db, {
  get(_target, property) {
    const activeDb = getDb();
    const value = Reflect.get(activeDb, property, activeDb);
    return typeof value === "function" ? value.bind(activeDb) : value;
  },
});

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
