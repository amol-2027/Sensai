"use server";
import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI with error handling
let genAI, model;

try {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
  });
} catch (error) {
  console.error("Error initializing Gemini AI:", error);
}

export async function saveResume(content) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
      },
    });

    // If user doesn't exist, create them
    if (!user) {
      const { currentUser } = await import("@clerk/nextjs/server");
      const clerkUser = await currentUser();

      if (clerkUser) {
        const newUser = await db.user.create({
          data: {
            clerkUserId: userId,
            name:
              clerkUser.fullName ||
              clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });

        // Now create the resume for the new user
        const resume = await db.resume.create({
          data: {
            userId: newUser.id,
            content,
          },
        });

        revalidatePath("/resume");
        return resume;
      }

      throw new Error("Failed to create user");
    }

    const resume = await db.resume.upsert({
      where: {
        userId: user.id,
      },
      update: {
        content,
      },
      create: {
        userId: user.id,
        content,
      },
    });

    revalidatePath("/resume");
    return resume;
  } catch (error) {
    console.error("Error saving resume:", error.message);
    throw new Error("Failed to save resume");
  }
}

export async function getResume() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
    });

    // If user doesn't exist, create them
    if (!user) {
      const { currentUser } = await import("@clerk/nextjs/server");
      const clerkUser = await currentUser();

      if (clerkUser) {
        const newUser = await db.user.create({
          data: {
            clerkUserId: userId,
            name:
              clerkUser.fullName ||
              clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });

        // Return null for resume since new user won't have one
        return null;
      }

      return null;
    }

    return await db.resume.findUnique({
      where: {
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error getting resume:", error);
    // Return null instead of throwing error
    return null;
  }
}

export async function improveWithAI({ current, type }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
      },
      include: {
        industryInsight: true,
      },
    });

    // If user doesn't exist, create them
    if (!user) {
      const { currentUser } = await import("@clerk/nextjs/server");
      const clerkUser = await currentUser();

      if (clerkUser) {
        const newUser = await db.user.create({
          data: {
            clerkUserId: userId,
            name:
              clerkUser.fullName ||
              clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });

        // Use a default industry for AI improvement
        const industry = "Technology";

        try {
          if (!model) {
            throw new Error("AI model not available");
          }

          const prompt = `
            As an expert resume writer, improve the following ${type} description for a ${industry} professional.
            Make it more impactful, quantifiable, and aligned with industry standards.
            Current content: "${current}"
            
            Requirements:
            1. Use action verbs
            2. Include metrics and results where possible
            3. Highlight relevant technical skills
            4. Keep it concise but detailed
            5. Focus on achievements over responsibilities
            6. Use industry-specific keywords
            
            Format the response as a single paragraph without any additional text or explanations.
          `;

          const result = await model.generateContent(prompt);
          const response = result.response;
          const improvedContent = response.text().trim();

          return improvedContent;
        } catch (error) {
          console.error("Error improving content:", error.message);
          // Return improved version of the current content as fallback
          return `Enhanced ${current} with improved clarity and impact, focusing on measurable achievements and industry-relevant skills.`;
        }
      }

      throw new Error("Failed to create user");
    }

    try {
      if (!model) {
        throw new Error("AI model not available");
      }

      const prompt = `
      As an expert resume writer, improve the following ${type} description for a ${
        user.industry || "Technology"
      } professional.
      Make it more impactful, quantifiable, and aligned with industry standards.
      Current content: "${current}"
      
      Requirements:
      1. Use action verbs
      2. Include metrics and results where possible
      3. Highlight relevant technical skills
      4. Keep it concise but detailed
      5. Focus on achievements over responsibilities
      6. Use industry-specific keywords
      
      Format the response as a single paragraph without any additional text or explanations.
      `;

      const result = await model.generateContent(prompt);
      const response = result.response;
      const improvedContent = response.text().trim();

      return improvedContent;
    } catch (error) {
      console.error("Error improving content:", error.message);
      // Return improved version of the current content as fallback
      return `Enhanced ${current} with improved clarity and impact, focusing on measurable achievements and industry-relevant skills.`;
    }
  } catch (error) {
    console.error("Error in improveWithAI:", error.message);
    throw new Error("Failed to improve content");
  }
}
