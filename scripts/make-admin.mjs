// Usage: npm run make-admin -- you@example.com
// Ported from the old Express server's make-admin script (same users collection).
import { MongoClient } from "mongodb";

const email = process.argv[2]?.toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- you@example.com");
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.MONGODB_DB_NAME || "equipflow");
const result = await db.collection("users").updateOne({ email }, { $set: { role: "admin" } });
console.log(result.matchedCount ? `✅ ${email} is now an admin` : `❓ No user found with ${email}`);
await client.close();
