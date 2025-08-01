"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { generateAIInsights } from "@/actions/dashboard";

export async function updateUser(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    let user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    // If user doesn't exist, create them
    if (!user) {
      const { currentUser } = await import("@clerk/nextjs/server");
      const clerkUser = await currentUser();

      if (clerkUser) {
        try {
          const userEmail = clerkUser.emailAddresses[0]?.emailAddress || "";

          // First check if a user with this email already exists
          const existingUser = await db.user.findUnique({
            where: { email: userEmail },
          });

          if (existingUser) {
            // Update existing user with new clerkUserId
            user = await db.user.update({
              where: { email: userEmail },
              data: {
                clerkUserId: userId,
                name:
                  clerkUser.fullName ||
                  clerkUser.firstName + " " + clerkUser.lastName,
                imageUrl: clerkUser.imageUrl,
              },
            });
          } else {
            // Create new user
            user = await db.user.create({
              data: {
                clerkUserId: userId,
                name:
                  clerkUser.fullName ||
                  clerkUser.firstName + " " + clerkUser.lastName,
                imageUrl: clerkUser.imageUrl,
                email: userEmail,
              },
            });
          }
        } catch (createError) {
          console.error("Error creating user during update:", createError);
          throw new Error("Failed to create user profile. Please try again.");
        }
      } else {
        throw new Error("User not found");
      }
    }

    // 1. Check if industry exists
    let industryInsight = await db.industryInsight.findUnique({
      where: { industry: data.industry },
    });

    // 2. If not, generate AI insights and create industry insight (outside transaction)
    if (!industryInsight) {
      try {
        const insights = await generateAIInsights(data.industry);
        industryInsight = await db.industryInsight.create({
          data: {
            industry: data.industry,
            ...insights,
            nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          },
        });
      } catch (insightError) {
        console.error("Error creating industry insight:", insightError);
        // Continue without industry insight if it fails
      }
    }

    // 3. Now update the user in a fast, standalone operation
    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        industry: data.industry,
        experience: data.experience,
        bio: data.bio,
        skills: data.skills,
      },
    });

    return { success: true, updatedUser, industryInsight };
  } catch (error) {
    console.error("Error updating user and industry:", error.message);

    // Handle database connection errors gracefully
    if (
      error.code === "P1001" ||
      error.message.includes("Can't reach database server")
    ) {
      console.error(
        "Database connection failed. Please check your DATABASE_URL in .env.local"
      );
      throw new Error("Database connection failed. Please try again later.");
    }

    throw new Error("Failed to update profile: " + error.message);
  }
}
export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    let user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
      },
      select: {
        industry: true,
      },
    });

    // If user doesn't exist, create them
    if (!user) {
      const { currentUser } = await import("@clerk/nextjs/server");
      const clerkUser = await currentUser();

      if (clerkUser) {
        try {
          const userEmail = clerkUser.emailAddresses[0]?.emailAddress || "";

          // First check if a user with this email already exists
          const existingUser = await db.user.findUnique({
            where: { email: userEmail },
          });

          if (existingUser) {
            // Update existing user with new clerkUserId
            await db.user.update({
              where: { email: userEmail },
              data: {
                clerkUserId: userId,
                name:
                  clerkUser.fullName ||
                  clerkUser.firstName + " " + clerkUser.lastName,
                imageUrl: clerkUser.imageUrl,
              },
            });
          } else {
            // Create new user
            await db.user.create({
              data: {
                clerkUserId: userId,
                name:
                  clerkUser.fullName ||
                  clerkUser.firstName + " " + clerkUser.lastName,
                imageUrl: clerkUser.imageUrl,
                email: userEmail,
              },
            });
          }
        } catch (createError) {
          console.error("Error creating user:", createError);
          // If user creation fails, return not onboarded instead of crashing
          return {
            isOnboarded: false,
          };
        }
      }

      return {
        isOnboarded: false,
      };
    }

    return {
      isOnboarded: !!user?.industry,
    };
  } catch (error) {
    console.error("Error getting user onboarding status:", error.message);

    // Handle database connection errors gracefully
    if (
      error.code === "P1001" ||
      error.message.includes("Can't reach database server")
    ) {
      console.error(
        "Database connection failed. Please check your DATABASE_URL in .env.local"
      );
      // Return default state instead of throwing error
      return {
        isOnboarded: false,
      };
    }

    // Return default state instead of throwing error
    return {
      isOnboarded: false,
    };
  }
}
