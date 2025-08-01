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

export const generateAIInsights = async (industry) => {
  // Handle null or undefined industry
  if (!industry) {
    throw new Error("Industry is required to generate insights");
  }

  try {
    if (!model) {
      throw new Error("AI model not available");
    }

    const prompt = `
 Analyze the current state of the ${industry} industry and provide insights
 in ONLY the following JSON format without any additional notes or explanations:
{
  "salaryRanges": [
    { "role": "string", "min": number, "median": number, "max": number, "location": "string" }
  ],
  "growthRate": number,
  "demandLevel": "HIGH" | "MEDIUM" | "LOW",
  "topSkills": ["skill1", "skill2"],
  "marketOutlook": "POSITIVE" | "NEUTRAL" | "NEGATIVE",
  "keyTrends": ["trend1", "trend2"],
  "recommendedSkills": ["skill1", "skill2"]
}
IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
Include at least 5 common roles for salary ranges.
Growth rate should be a percentage.
Include at least 5 skills and trends.
`;

    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    // Remove all code block markers and 'json' labels
    const cleanedText = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();
    // Fix up the key if the AI returns 'salaryRange' instead of 'salaryRanges'
    let parsed = JSON.parse(cleanedText);
    if (parsed.salaryRange && !parsed.salaryRanges) {
      parsed.salaryRanges = parsed.salaryRange;
      delete parsed.salaryRange;
    }
    return parsed;
  } catch (error) {
    console.error("Error generating AI insights:", error);
    // Return default insights as fallback
    return {
      salaryRanges: [
        {
          role: "Entry Level",
          min: 50000,
          median: 70000,
          max: 90000,
          location: "USA",
        },
        {
          role: "Mid Level",
          min: 70000,
          median: 95000,
          max: 120000,
          location: "USA",
        },
        {
          role: "Senior Level",
          min: 90000,
          median: 130000,
          max: 170000,
          location: "USA",
        },
        {
          role: "Lead",
          min: 120000,
          median: 160000,
          max: 200000,
          location: "USA",
        },
        {
          role: "Manager",
          min: 140000,
          median: 180000,
          max: 250000,
          location: "USA",
        },
      ],
      growthRate: 8,
      demandLevel: "MEDIUM",
      topSkills: [
        "Communication",
        "Problem Solving",
        "Leadership",
        "Adaptability",
        "Technical Skills",
      ],
      marketOutlook: "POSITIVE",
      keyTrends: [
        "Digital Transformation",
        "Remote Work",
        "AI Integration",
        "Sustainability",
        "Data-Driven Decisions",
      ],
      recommendedSkills: [
        "Digital Literacy",
        "Data Analysis",
        "Project Management",
        "Collaboration Tools",
        "Continuous Learning",
      ],
    };
  }
};

export async function getIndustryInsights() {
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

      // Return default insights for new users
      return {
        id: "default",
        industry: "General",
        salaryRanges: [
          {
            role: "Entry Level",
            min: 50000,
            median: 70000,
            max: 90000,
            location: "USA",
          },
          {
            role: "Mid Level",
            min: 70000,
            median: 95000,
            max: 120000,
            location: "USA",
          },
          {
            role: "Senior Level",
            min: 90000,
            median: 130000,
            max: 170000,
            location: "USA",
          },
        ],
        growthRate: 8,
        demandLevel: "MEDIUM",
        topSkills: [
          "Communication",
          "Problem Solving",
          "Leadership",
          "Adaptability",
          "Technical Skills",
        ],
        marketOutlook: "POSITIVE",
        keyTrends: [
          "Digital Transformation",
          "Remote Work",
          "AI Integration",
          "Sustainability",
          "Data-Driven Decisions",
        ],
        recommendedSkills: [
          "Digital Literacy",
          "Data Analysis",
          "Project Management",
          "Collaboration Tools",
          "Continuous Learning",
        ],
        lastUpdated: new Date(),
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      };
    }

    // Check if user has completed onboarding and has an industry
    if (!user.industry) {
      // Return default insights if user hasn't set their industry yet
      return {
        id: "default",
        industry: "General",
        salaryRanges: [
          {
            role: "Entry Level",
            min: 50000,
            median: 70000,
            max: 90000,
            location: "USA",
          },
          {
            role: "Mid Level",
            min: 70000,
            median: 95000,
            max: 120000,
            location: "USA",
          },
          {
            role: "Senior Level",
            min: 90000,
            median: 130000,
            max: 170000,
            location: "USA",
          },
        ],
        growthRate: 8,
        demandLevel: "MEDIUM",
        topSkills: [
          "Communication",
          "Problem Solving",
          "Leadership",
          "Adaptability",
          "Technical Skills",
        ],
        marketOutlook: "POSITIVE",
        keyTrends: [
          "Digital Transformation",
          "Remote Work",
          "AI Integration",
          "Sustainability",
          "Data-Driven Decisions",
        ],
        recommendedSkills: [
          "Digital Literacy",
          "Data Analysis",
          "Project Management",
          "Collaboration Tools",
          "Continuous Learning",
        ],
        lastUpdated: new Date(),
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      };
    }

    // Check if user has completed onboarding and has an industry
    if (!user.industry) {
      // Return default insights if user hasn't set their industry yet
      return {
        id: "default",
        industry: "General",
        salaryRanges: [
          {
            role: "Entry Level",
            min: 50000,
            median: 70000,
            max: 90000,
            location: "USA",
          },
          {
            role: "Mid Level",
            min: 70000,
            median: 95000,
            max: 120000,
            location: "USA",
          },
          {
            role: "Senior Level",
            min: 90000,
            median: 130000,
            max: 170000,
            location: "USA",
          },
        ],
        growthRate: 8,
        demandLevel: "MEDIUM",
        topSkills: [
          "Communication",
          "Problem Solving",
          "Leadership",
          "Adaptability",
          "Technical Skills",
        ],
        marketOutlook: "POSITIVE",
        keyTrends: [
          "Digital Transformation",
          "Remote Work",
          "AI Integration",
          "Sustainability",
          "Data-Driven Decisions",
        ],
        recommendedSkills: [
          "Digital Literacy",
          "Data Analysis",
          "Project Management",
          "Collaboration Tools",
          "Continuous Learning",
        ],
        lastUpdated: new Date(),
        nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      };
    }

    if (!user.industryInsight) {
      const insights = await generateAIInsights(user.industry);
      const industryInsight = await db.industryInsight.create({
        data: {
          industry: user.industry,
          ...insights,
          nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
      return industryInsight;
    }

    return user.industryInsight;
  } catch (error) {
    console.error("Error getting industry insights:", error);
    // Return default insights on error
    return {
      id: "default",
      industry: "General",
      salaryRanges: [
        {
          role: "Entry Level",
          min: 50000,
          median: 70000,
          max: 90000,
          location: "USA",
        },
        {
          role: "Mid Level",
          min: 70000,
          median: 95000,
          max: 120000,
          location: "USA",
        },
        {
          role: "Senior Level",
          min: 90000,
          median: 130000,
          max: 170000,
          location: "USA",
        },
      ],
      growthRate: 8,
      demandLevel: "MEDIUM",
      topSkills: [
        "Communication",
        "Problem Solving",
        "Leadership",
        "Adaptability",
        "Technical Skills",
      ],
      marketOutlook: "POSITIVE",
      keyTrends: [
        "Digital Transformation",
        "Remote Work",
        "AI Integration",
        "Sustainability",
        "Data-Driven Decisions",
      ],
      recommendedSkills: [
        "Digital Literacy",
        "Data Analysis",
        "Project Management",
        "Collaboration Tools",
        "Continuous Learning",
      ],
      lastUpdated: new Date(),
      nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    };
  }
}
