import { MongoClient, type Db } from "mongodb";
import { env } from "./env";

// One shared client per process (cached on globalThis so dev/HMR and serverless
// invocations reuse the same connection pool instead of reconnecting).
const globalForMongo = globalThis as unknown as {
  __mongoClient?: MongoClient;
  __mongoIndexes?: Promise<void>;
};

export function getDb(): Db {
  globalForMongo.__mongoClient ??= new MongoClient(env.MONGODB_URI);
  return globalForMongo.__mongoClient.db(env.MONGODB_DB_NAME);
}

// Same collection names / document shapes as the old Express server — the
// existing MongoDB database is reused as-is.
export const collections = {
  users: () => getDb().collection("users"),
  equipment: () => getDb().collection("equipment"),
  bookings: () => getDb().collection("bookings"),
  favorites: () => getDb().collection("favorites"),
  payments: () => getDb().collection("payments"),
};

// Ported from the old server's connectDB(): created once per process.
export function ensureIndexes(): Promise<void> {
  globalForMongo.__mongoIndexes ??= (async () => {
    await Promise.all([
      collections.equipment().createIndex({ category: 1 }),
      collections.equipment().createIndex({ status: 1 }),
      collections.equipment().createIndex({ ownerId: 1 }),
      collections.equipment().createIndex({ location: 1 }),
      collections.bookings().createIndex({ customerId: 1 }),
      collections.bookings().createIndex({ ownerId: 1 }),
      collections.bookings().createIndex({ equipmentId: 1, startDate: 1, endDate: 1 }),
      collections.payments().createIndex({ bookingId: 1 }),
      // Prevents duplicate payment processing
      collections.payments().createIndex({ stripeSessionId: 1 }, { unique: true }),
      // One customer can favorite a given equipment only once
      collections.favorites().createIndex({ customerId: 1, equipmentId: 1 }, { unique: true }),
    ]);
  })().catch((err) => {
    globalForMongo.__mongoIndexes = undefined; // allow a retry on the next request
    throw err;
  });
  return globalForMongo.__mongoIndexes;
}
