import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";
export const checkUser = async () => {
  try {
    const user = await currentUser();
    if (!user) {
      return null;
    }

    console.log("🔍 Checking user:", user.id);

    const loggedInUser = await db.user.findUnique({
      where: {
        clerkUserId: user.id,
      },
    });

    if (loggedInUser) {
      console.log("✅ User found:", loggedInUser.id);
      return loggedInUser;
    }

    console.log("🆕 Creating new user...");

    // Create new user if doesn't exist
    const newUser = await db.user.create({
      data: {
        clerkUserId: user.id,
        name: user.fullName || user.firstName + " " + user.lastName,
        imageUrl: user.imageUrl,
        email: user.emailAddresses[0]?.emailAddress || "",
      },
    });

    console.log("✅ New user created:", newUser.id);
    return newUser;
  } catch (error) {
    console.error("❌ Error in checkUser:", error);

    // Log specific database errors
    if (error.code === "P2002") {
      console.error("Duplicate user entry detected");
    } else if (error.code === "P2024") {
      console.error("Database connection timeout");
    } else if (error.code === "P2025") {
      console.error("Record not found");
    }

    // Return null instead of undefined to prevent crashes
    return null;
  }
};
