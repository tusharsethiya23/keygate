// Health check endpoint: GET /api/health
// Connects to MongoDB and pings it to confirm the database is reachable.
// Useful now for testing, and later for deployment monitoring.

import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  try {
    await connectDB();
    await mongoose.connection.db.admin().ping();
    return NextResponse.json({ status: "ok", database: "up" });
  } catch {
    return NextResponse.json(
      { status: "error", database: "down" },
      { status: 503 }
    );
  }
}