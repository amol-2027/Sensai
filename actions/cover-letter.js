"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini AI with error handling
let genAI, model;

try {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
} catch (error) {
  console.error("Error initializing Gemini AI:", error);
}

// Fallback cover letter template
function generateFallbackCoverLetter(data, userInfo = {}) {
  const { jobTitle, companyName, jobDescription } = data;
  const { industry = "Technology", experience = 0, skills = [], bio = "" } = userInfo;
  
  return `# Cover Letter

Dear Hiring Manager,

I am writing to express my strong interest in the ${jobTitle} position at ${companyName}. With my background in ${industry} and ${experience} years of experience, I am excited about the opportunity to contribute to your team.

## Why I'm a Great Fit

Based on the job description for the ${jobTitle} role, I believe my skills and experience align well with your requirements. My expertise includes ${skills.length > 0 ? skills.join(", ") : "problem-solving, teamwork, and technical skills"}.

${bio ? `## My Background\n\n${bio}` : ""}

## What I Can Bring to ${companyName}

- Strong analytical and problem-solving abilities
- Excellent communication and collaboration skills
- Proven track record of delivering results
- Adaptability and eagerness to learn new technologies

I am particularly drawn to ${companyName} because of its reputation for innovation and commitment to excellence. I am excited about the opportunity to contribute to your team and help drive the company's continued success.

Thank you for considering my application. I look forward to discussing how my skills and experience can benefit ${companyName}.

Sincerely,
[Your Name]`;
}

export async function generateCoverLetter(data) {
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

        // Use default values for cover letter generation
        const industry = "Technology";
        const experience = 0;
        const skills = [];
        const bio = "";

        let content;
        
        // Try to generate with AI, fallback to template if it fails
        try {
          if (!model) {
            throw new Error("AI model not available");
          }
          
          const prompt = `
            Write a professional cover letter for a ${
              data.jobTitle
            } position at ${data.companyName}.
            
            About the candidate:
            - Industry: ${industry}
            - Years of Experience: ${experience}
            - Skills: ${skills.join(", ") || "General skills"}
            - Professional Background: ${
              bio || "Recent graduate or career changer"
            }
            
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
          content = result.response.text().trim();
        } catch (aiError) {
          console.error("AI generation failed, using fallback:", aiError);
          content = generateFallbackCoverLetter(data, { industry, experience, skills, bio });
        }

        const coverLetter = await db.coverLetter.create({
          data: {
            content,
            jobDescription: data.jobDescription,
            companyName: data.companyName,
            jobTitle: data.jobTitle,
            status: "completed",
            userId: newUser.id,
          },
        });

        return coverLetter;
      }

      throw new Error("Failed to create user");
    }

    let content;
    
    // Try to generate with AI, fallback to template if it fails
    try {
      if (!model) {
        throw new Error("AI model not available");
      }
      
      const prompt = `
        Write a professional cover letter for a ${data.jobTitle} position at ${
        data.companyName
      }.
        
        About the candidate:
        - Industry: ${user.industry || "Technology"}
        - Years of Experience: ${user.experience || 0}
        - Skills: ${user.skills?.join(", ") || "General skills"}
        - Professional Background: ${
          user.bio || "Professional with relevant experience"
        }
        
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
      content = result.response.text().trim();
    } catch (aiError) {
      console.error("AI generation failed, using fallback:", aiError);
      content = generateFallbackCoverLetter(data, {
        industry: user.industry || "Technology",
        experience: user.experience || 0,
        skills: user.skills || [],
        bio: user.bio || ""
      });
    }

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
  } catch (error) {
    console.error("Error in generateCoverLetter:", error.message);
    throw new Error("Failed to generate cover letter");
  }
}

export async function getCoverLetters() {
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

      // Return empty array for new users
      return [];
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
    console.error("Error getting cover letters:", error);
    // Return empty array instead of throwing error
    return [];
  }
}

export async function getCoverLetter(id) {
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

      // Return null for new users
      return null;
    }

    return await db.coverLetter.findUnique({
      where: {
        id,
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error getting cover letter:", error);
    // Return null instead of throwing error
    return null;
  }
}

export async function deleteCoverLetter(id) {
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

      // Return null for new users (they won't have cover letters to delete)
      return null;
    }

    return await db.coverLetter.delete({
      where: {
        id,
        userId: user.id,
      },
    });
  } catch (error) {
    console.error("Error deleting cover letter:", error);
    throw new Error("Failed to delete cover letter");
  }
}
