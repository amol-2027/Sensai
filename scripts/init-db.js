const { PrismaClient } = require("@prisma/client");

async function initDatabase() {
  const prisma = new PrismaClient({
    log: ["query", "info", "warn", "error"],
  });

  try {
    console.log("🔍 Testing database connection...");

    // Test connection
    await prisma.$connect();
    console.log("✅ Database connected successfully!");

    // Test a simple query
    const userCount = await prisma.user.count();
    console.log(`📊 Current user count: ${userCount}`);

    // Test creating a test record
    console.log("🧪 Testing database write...");
    const testUser = await prisma.user.create({
      data: {
        clerkUserId: "test-user-" + Date.now(),
        name: "Test User",
        email: "test@example.com",
      },
    });
    console.log("✅ Test user created:", testUser.id);

    // Clean up test user
    await prisma.user.delete({
      where: { id: testUser.id },
    });
    console.log("🧹 Test user cleaned up");

    console.log("🎉 Database initialization completed successfully!");
  } catch (error) {
    console.error("❌ Database initialization failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

initDatabase();
