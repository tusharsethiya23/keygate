// Connects the app to MongoDB using Mongoose and reuses the connection.
// Next.js can run many API calls and reload code in development, which
// would open a new database connection each time. We store the connection
// on `globalThis` so every call shares a single one.

import mongoose from "mongoose";

// Create the shared cache once.
if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = { conn: null, promise: null };
}
const cache = globalThis.mongooseCache;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in your .env file");
  }

  // Already connected: reuse it.
  if (cache.conn) return cache.conn;

  // Not connected yet: start connecting (only once, even if called twice).
  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  try {
    cache.conn = await cache.promise;
  } catch (error) {
    // Reset so the next request can try connecting again.
    cache.promise = null;
    throw error;
  }

  return cache.conn;
}