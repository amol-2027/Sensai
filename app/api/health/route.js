import { NextResponse } from "next/server";
import { testDatabaseConnection } from "@/lib/prisma";

export async function GET() {
  try {
    const dbConnected = await testDatabaseConnection();

    const healthCheck = {
      status: "ok",
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      database: {
        connected: dbConnected,
        url: process.env.DATABASE_URL ? "configured" : "missing",
      },
      clerk: {
        publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
          ? "configured"
          : "missing",
        secretKey: process.env.CLERK_SECRET_KEY ? "configured" : "missing",
      },
      gemini: {
        apiKey: process.env.GEMINI_API_KEY ? "configured" : "missing",
      },
    };

    return NextResponse.json(healthCheck);
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      {
        status: "error",
        message: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
