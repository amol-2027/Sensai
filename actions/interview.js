"use server";

import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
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

export async function generateQuiz() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  try {
    const user = await db.user.findUnique({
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

        // Use default industry for quiz generation
        const industry = "Technology";

        try {
          if (!model) {
            throw new Error("AI model not available");
          }

          const prompt = `
          Generate 10 unique technical interview questions for a ${industry} professional.
          
          Requirements:
          1. Each question must be multiple choice with 4 options
          2. Questions should cover different aspects and difficulty levels
          3. Avoid basic/common questions that are frequently asked
          4. Include both theoretical and practical scenarios
          5. Questions should test different skills: problem-solving, technical knowledge, best practices, etc.
          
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
        } catch (aiError) {
          console.error(
            "AI generation failed, using fallback questions:",
            aiError
          );
          // Return fallback questions
          return [
            {
              question:
                "What is the difference between let, const, and var in JavaScript?",
              options: [
                "let and const are block-scoped, var is function-scoped",
                "All three are function-scoped",
                "let is function-scoped, const and var are block-scoped",
                "All three are block-scoped",
              ],
              correctAnswer:
                "let and const are block-scoped, var is function-scoped",
              explanation:
                "let and const are block-scoped, meaning they are only accessible within the block they are declared in, while var is function-scoped.",
            },
            {
              question: "What is the time complexity of binary search?",
              options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
              correctAnswer: "O(log n)",
              explanation:
                "Binary search has a time complexity of O(log n) because it divides the search space in half with each iteration.",
            },
            {
              question:
                "What is the purpose of the 'use strict' directive in JavaScript?",
              options: [
                "To enable strict type checking",
                "To enable strict mode which catches common coding mistakes",
                "To improve performance",
                "To enable ES6 features",
              ],
              correctAnswer:
                "To enable strict mode which catches common coding mistakes",
              explanation:
                "The 'use strict' directive enables strict mode, which helps catch common coding mistakes and prevents certain unsafe actions.",
            },
          ];
        }
      }

      throw new Error("Failed to create user");
    }

    try {
      if (!model) {
        throw new Error("AI model not available");
      }

      // Extract previous questions to avoid repetition
      const previousQuestions = user.assessments
        .flatMap((assessment) => assessment.questions)
        .map((q) => q.question.toLowerCase().trim());

      const prompt = `
      Generate 10 unique technical interview questions for a ${
        user.industry || "Technology"
      } 
      professional${
        user.skills?.length
          ? ` with expertise in ${user.skills.join(", ")}`
          : ""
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
      // Return fallback questions
      return [
        {
          question:
            "What is the difference between let, const, and var in JavaScript?",
          options: [
            "let and const are block-scoped, var is function-scoped",
            "All three are function-scoped",
            "let is function-scoped, const and var are block-scoped",
            "All three are block-scoped",
          ],
          correctAnswer:
            "let and const are block-scoped, var is function-scoped",
          explanation:
            "let and const are block-scoped, meaning they are only accessible within the block they are declared in, while var is function-scoped.",
        },
        {
          question: "What is the time complexity of binary search?",
          options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
          correctAnswer: "O(log n)",
          explanation:
            "Binary search has a time complexity of O(log n) because it divides the search space in half with each iteration.",
        },
        {
          question:
            "What is the purpose of the 'use strict' directive in JavaScript?",
          options: [
            "To enable strict type checking",
            "To enable strict mode which catches common coding mistakes",
            "To improve performance",
            "To enable ES6 features",
          ],
          correctAnswer:
            "To enable strict mode which catches common coding mistakes",
          explanation:
            "The 'use strict' directive enables strict mode, which helps catch common coding mistakes and prevents certain unsafe actions.",
        },
      ];
    }
  } catch (error) {
    console.error("Error in generateQuiz:", error);
    throw new Error("Failed to generate quiz");
  }
}

export async function saveQuizResult(questions, answers, score) {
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

        // Use the new user for saving quiz result
        const questionResults = questions.map((q, index) => ({
          question: q.question,
          answer: q.correctAnswer,
          userAnswer: answers[index],
          isCorrect: q.correctAnswer === answers[index],
          explanation: q.explanation,
        }));

        const assessment = await db.assessment.create({
          data: {
            userId: newUser.id,
            quizScore: score,
            questions: questionResults,
            category: "Technical",
          },
        });

        return assessment;
      }

      throw new Error("Failed to create user");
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
              user.industry || "Technology"
            } technical interview questions wrong:
            
            ${wrongQuestionsText}
            
            Based on these mistakes, provide a concise, specific improvement tip.
            Focus on the knowledge gaps revealed by these wrong answers.
            Keep the response under 2 sentences and make it encouraging.
            Don't explicitly mention the mistakes, instead focus on what to learn/practice.
            `;

      try {
        if (!model) {
          throw new Error("AI model not available");
        }

        const result = await model.generateContent(improvementPrompt);
        const response = result.response;
        improvementTip = response.text().trim();
      } catch (error) {
        console.error("Error generating improvement tip:", error);
        improvementTip =
          "Focus on practicing the areas where you made mistakes. Review the concepts and try similar questions to improve your understanding.";
      }
    }

    try {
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
  } catch (error) {
    console.error("Error in saveQuizResult:", error);
    throw new Error("Failed to save quiz result");
  }
}
export async function getAssessments() {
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
    // Return empty array instead of throwing error
    return [];
  }
}
