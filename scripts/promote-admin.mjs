import { MongoClient } from "mongodb";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error("Usage: npm run promote-admin -- <email>");
  process.exit(1);
}

const uri = `mongodb+srv://${process.env.DATABASE_USER}:${process.env.DATABASE_PASSWORD}@cluster0.qmg5wu5.mongodb.net/`;
const client = new MongoClient(uri);

try {
  await client.connect();

  const result = await client
    .db("bechedawDB")
    .collection("user")
    .updateOne({ email }, { $set: { role: "ADMIN" } });

  if (result.matchedCount === 0) {
    console.error(`No user found with the email ${email}.`);
    process.exitCode = 1;
  } else {
    console.log(`Promoted ${email} to the ADMIN role.`);
  }
} finally {
  await client.close();
}
