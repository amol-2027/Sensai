"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

export async function generateQuiz() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    let user = await db.user.findUnique({
      where: { clerkUserId: userId },
      include: {
        assessments: {
          select: {
            questions: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take: 3, // Get last 3 assessments
        },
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
            include: {
              assessments: {
                select: {
                  questions: true,
                  createdAt: true,
                },
                orderBy: {
                  createdAt: "desc",
                },
                take: 3,
              },
            },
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
              include: {
                assessments: {
                  select: {
                    questions: true,
                    createdAt: true,
                  },
                  orderBy: {
                    createdAt: "desc",
                  },
                  take: 3,
                },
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
              include: {
                assessments: {
                  select: {
                    questions: true,
                    createdAt: true,
                  },
                  orderBy: {
                    createdAt: "desc",
                  },
                  take: 3,
                },
              },
            });
          }
        } catch (createError) {
          console.error("Error creating user in generateQuiz:", createError);
          throw new Error("Failed to create user profile. Please try again.");
        }
      } else {
        throw new Error("User not found");
      }
    }

    // Extract previous questions to avoid repetition
    const previousQuestions = user.assessments
      .flatMap((assessment) => assessment.questions)
      .map((q) => q.question.toLowerCase().trim());

    const prompt = `
    Generate 10 unique technical interview questions for a ${
      user.industry || "software development"
    } 
    professional${
      user.skills?.length ? ` with expertise in ${user.skills.join(", ")}` : ""
    }.
    
    Requirements:
    1. Each question must be multiple choice with 4 options
    2. Questions should cover different aspects and difficulty levels
    3. Avoid basic/common questions that are frequently asked
    4. Include both theoretical and practical scenarios
    5. Questions should test different skills: problem-solving, technical knowledge, best practices, etc.
    ${
      previousQuestions.length > 0
        ? `
    6. DO NOT generate questions similar to these previous questions:
    ${previousQuestions
      .slice(0, 5)
      .map((q) => `   - "${q}"`)
      .join("\n")}`
        : ""
    }
    
    Return the response in this JSON format only, no additional text:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
    `;
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    const cleanedText = text.replace(/```json\n|```/g, "").trim();
    const quiz = JSON.parse(cleanedText);
    return quiz.questions;
  } catch (error) {
    console.error("Error generating quiz:", error);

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

    throw new Error("Failed to generate quiz");
  }
}

export async function saveQuizResult(questions, answers, score) {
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
          console.error("Error creating user in saveQuizResult:", createError);
          throw new Error("Failed to create user profile. Please try again.");
        }
      } else {
        throw new Error("User not found");
      }
    }

    const questionResults = questions.map((q, index) => ({
      question: q.question,
      answer: q.correctAnswer,
      userAnswer: answers[index],
      isCorrect: q.correctAnswer === answers[index],
      explanation: q.explanation,
    }));

    const wrongAnswers = questionResults.filter((q) => !q.isCorrect);
    let improvementTip = null;

    if (wrongAnswers.length > 0) {
      const wrongQuestionsText = wrongAnswers
        .map(
          (q) =>
            `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
        )
        .join("\n\n");

      const improvementPrompt = `
            The user got the following ${
              user.industry || "software development"
            } technical interview questions wrong:
            
            ${wrongQuestionsText}
            
            Based on these mistakes, provide a concise, specific improvement tip.
            Focus on the knowledge gaps revealed by these wrong answers.
            Keep the response under 2 sentences and make it encouraging.
            Don't explicitly mention the mistakes, instead focus on what to learn/practice.
            `;

      try {
        const result = await model.generateContent(improvementPrompt);
        const response = result.response;
        improvementTip = response.text().trim();
      } catch (error) {
        console.error("Error generating improvement tip:", error);
      }
    }

    const assessment = await db.assessment.create({
      data: {
        userId: user.id,
        quizScore: score,
        questions: questionResults,
        category: "Technical",
        improvementTip,
      },
    });

    return assessment;
  } catch (error) {
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}
export async function getAssessments() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    let user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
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
          console.error("Error creating user in getAssessments:", createError);
          // If user creation fails, return empty array instead of crashing
          return [];
        }
      } else {
        throw new Error("User not found");
      }
    }

    const assessments = await db.assessment.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
    return assessments;
  } catch (error) {
    console.error("Error fetching assessments:", error);

    // Handle database connection errors gracefully
    if (
      error.code === "P1001" ||
      error.message.includes("Can't reach database server")
    ) {
      console.error(
        "Database connection failed. Please check your DATABASE_URL in .env.local"
      );
      return []; // Return empty array instead of crashing
    }

    throw new Error("Failed to fetch assessments");
  }
}
