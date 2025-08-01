"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function generateCoverLetter(data) {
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
        user = await db.user.create({
          data: {
            clerkUserId: userId,
            name: clerkUser.fullName || clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });
      } else {
        throw new Error("User not found");
      }
    }

    const prompt = `
      Write a professional cover letter for a ${data.jobTitle} position at ${
      data.companyName
    }.
      
      About the candidate:
      - Industry: ${user.industry || 'software development'}
      - Years of Experience: ${user.experience || 'entry level'}
      - Skills: ${user.skills?.join(", ") || 'general skills'}
      - Professional Background: ${user.bio || 'motivated professional'}
      
      Job Description:
      ${data.jobDescription}
      
      Requirements:
      1. Use a professional, enthusiastic tone
      2. Highlight relevant skills and experience
      3. Show understanding of the company's needs
      4. Keep it concise (max 400 words)
      5. Use proper business letter formatting in markdown
      6. Include specific examples of achievements
      7. Relate candidate's background to job requirements
      
      Format the letter in markdown.
    `;

    const result = await model.generateContent(prompt);
    const content = result.response.text().trim();

    const coverLetter = await db.coverLetter.create({
      data: {
        content,
        jobDescription: data.jobDescription,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        status: "completed",
        userId: user.id,
      },
    });

    return coverLetter;
  } catch (error) {
    console.error("Error generating cover letter:", error.message);
    throw new Error("Failed to generate cover letter");
  }
}

export async function getCoverLetters() {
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
        user = await db.user.create({
          data: {
            clerkUserId: userId,
            name: clerkUser.fullName || clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });
      } else {
        throw new Error("User not found");
      }
    }

    return await db.coverLetter.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
  } catch (error) {
    console.error("Error getting cover letters:", error.message);
    throw new Error("Failed to get cover letters");
  }
}

export async function getCoverLetter(id) {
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
        user = await db.user.create({
          data: {
            clerkUserId: userId,
            name: clerkUser.fullName || clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });
      } else {
        throw new Error("User not found");
      }
    }

    return await db.coverLetter.findUnique({
      where: {
        id,
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error getting cover letter:", error.message);
    throw new Error("Failed to get cover letter");
  }
}

export async function deleteCoverLetter(id) {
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
        user = await db.user.create({
          data: {
            clerkUserId: userId,
            name: clerkUser.fullName || clerkUser.firstName + " " + clerkUser.lastName,
            imageUrl: clerkUser.imageUrl,
            email: clerkUser.emailAddresses[0]?.emailAddress || "",
          },
        });
      } else {
        throw new Error("User not found");
      }
    }

    return await db.coverLetter.delete({
      where: {
        id,
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error deleting cover letter:", error.message);
    throw new Error("Failed to delete cover letter");
  }
}
