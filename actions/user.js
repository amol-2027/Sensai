"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { generateAIInsights } from "@/actions/dashboard";

export async function updateUser(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  // 1. Check if industry exists
  let industryInsight = await db.industryInsight.findUnique({
    where: { industry: data.industry },
  });

  // 2. If not, generate AI insights and create industry insight (outside transaction)
  if (!industryInsight) {
    const insights = await generateAIInsights(data.industry);
    industryInsight = await db.industryInsight.create({
      data: {
        industry: data.industry,
        ...insights,
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
  }

  // 3. Now update the user in a fast, standalone operation
  try {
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
    throw new Error("Failed to update profile" + error.message);
  }
}
export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await db.user.findUnique({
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
        await db.user.create({
          data: {
            clerkUserId: userId,
            name:
              clerkUser.fullName ||
              clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });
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
    // Return default state instead of throwing error
    return {
      isOnboarded: false,
    };
  }
}
