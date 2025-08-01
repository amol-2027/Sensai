const { PrismaClient } = require("@prisma/client");

async function testSetup() {
  console.log("🧪 Testing application setup...\n");

  // Test environment variables
  console.log("📋 Environment Variables:");
  console.log(
    `- DATABASE_URL: ${process.env.DATABASE_URL ? "✅ Set" : "❌ Missing"}`
  );
  console.log(
    `- NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: ${
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ? "✅ Set" : "❌ Missing"
    }`
  );
  console.log(
    `- CLERK_SECRET_KEY: ${
      process.env.CLERK_SECRET_KEY ? "✅ Set" : "❌ Missing"
    }`
  );
  console.log(
    `- GEMINI_API_KEY: ${process.env.GEMINI_API_KEY ? "✅ Set" : "❌ Missing"}`
  );
  console.log(`- NODE_ENV: ${process.env.NODE_ENV || "development"}\n`);

  // Test database connection
  console.log("🗄️  Database Connection:");
  const prisma = new PrismaClient();

  try {
    await prisma.$connect();
    console.log("✅ Database connected successfully");

    // Test a simple query
    const userCount = await prisma.user.count();
    console.log(`✅ Database query successful (${userCount} users found)`);
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
  } finally {
    await prisma.$disconnect();
  }

  console.log("\n🎯 Setup Test Complete!");

  // Provide next steps
  console.log("\n📝 Next Steps:");
  console.log(
    "1. If any ❌ are shown above, fix the missing environment variables"
  );
  console.log('2. Run "npm run db:push" to sync your database schema');
  console.log('3. Run "npm run dev" to start the development server');
  console.log("4. Visit http://localhost:3000/api/health to test the API");
}

testSetup().catch(console.error);
