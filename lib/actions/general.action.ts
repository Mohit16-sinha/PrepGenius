"use server";

import { generateObject } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { feedbackSchema } from "@/constants";
import { getRandomInterviewCover } from "@/lib/utils";

// Define types
interface CreateFeedbackParams {
  interviewId: string;
  userId: string;
  transcript: { role: string; content: string }[];
  feedbackId?: string;
}

interface CreateInterviewParams {
  role: string;
  type: string;
  level: string;
  techstack: string[];
  questions: string[];
  userId: string;
  finalized?: boolean;
  coverImage?: string;
}

interface GetFeedbackByInterviewIdParams {
  interviewId: string;
  userId: string;
}

interface GetLatestInterviewsParams {
  userId: string;
  limit?: number;
}

interface Feedback {
  id: string;
  interviewId: string;
  userId: string;
  totalScore: number;
  categoryScores: Record<string, number>;
  strengths: string[];
  areasForImprovement: string[];
  finalAssessment: string;
  createdAt: string;
}

interface Interview {
  id: string;
  userId: string;
  finalized: boolean;
  createdAt: string;
  [key: string]: any;
}

export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript, feedbackId } = params;

  console.log("🔥 createFeedback called with:", {
    interviewId,
    userId,
    transcriptCount: transcript.length,
    feedbackId,
    transcript: transcript.slice(0, 3) // First 3 messages for debugging
  });

  try {
    const formattedTranscript = transcript
      .map((sentence) => `- ${sentence.role}: ${sentence.content}\n`)
      .join("");

    console.log("📝 Formatted transcript length:", formattedTranscript.length);

    const { object } = await generateObject({
      model: google("gemini-2.0-flash-001", {
        structuredOutputs: false,
      }),
      schema: feedbackSchema,
      prompt: `
        You are an AI interviewer analyzing a mock interview. Evaluate the candidate thoroughly.
        Transcript:
        ${formattedTranscript}

        Score the candidate (0-100) in these categories only:
        - Communication Skills
        - Technical Knowledge
        - Problem Solving
        - Cultural Fit
        - Confidence and Clarity
      `,
      system: "You are a professional interviewer analyzing a mock interview",
    });

    console.log("🤖 AI feedback generated:", object);

    const feedbackDoc = {
      interviewId,
      userId,
      totalScore: object.totalScore,
      categoryScores: object.categoryScores,
      strengths: object.strengths,
      areasForImprovement: object.areasForImprovement,
      finalAssessment: object.finalAssessment,
      createdAt: new Date().toISOString(),
    };

    console.log("💾 Saving feedback to Firestore:", feedbackDoc);

    const docRef = feedbackId
      ? db.collection("feedback").doc(feedbackId)
      : db.collection("feedback").doc();

    await docRef.set(feedbackDoc);

    console.log("✅ Feedback saved with ID:", docRef.id);

    return { success: true, feedbackId: docRef.id };
  } catch (error) {
    console.error("❌ Error creating feedback:", error);
    return { success: false };
  }
}

export async function createInterviewRecord(params: CreateInterviewParams) {
  const {
    role,
    type,
    level,
    techstack,
    questions,
    userId,
    finalized = true,
    coverImage,
  } = params;

  try {
    const interviewDoc = {
      role,
      type,
      level,
      techstack,
      questions,
      userId,
      finalized,
      coverImage: coverImage ?? getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection("interviews").add(interviewDoc);

    return { success: true, interviewId: docRef.id };
  } catch (error) {
    console.error("❌ Error creating interview record:", error);
    return { success: false };
  }
}

export async function getInterviewById(id: string): Promise<Interview | null> {
  try {
    const snapshot = await db.collection("interviews").doc(id).get();
    return snapshot.exists ? { id: snapshot.id, ...snapshot.data() } as Interview : null;
  } catch (error) {
    console.error("Error getting interview:", error);
    return null;
  }
}

export async function getFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  try {
    const snapshot = await db.collection("feedback")
      .where("interviewId", "==", interviewId)
      .where("userId", "==", userId)
      .limit(1)
      .get();

    return snapshot.empty 
      ? null 
      : { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as Feedback;
  } catch (error) {
    console.error("Error getting feedback:", error);
    return null;
  }
}

export async function getLatestInterviews(
  params: GetLatestInterviewsParams
): Promise<Interview[]> {
  const { userId, limit = 20 } = params;

  if (!userId) {
    console.error("getLatestInterviews called with undefined userId");
    return [];
  }

  try {
    // Get finalized interviews and sort locally by date to avoid index requirements
    const snapshot = await db.collection("interviews")
      .where("finalized", "==", true)
      .get();

    return snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Interview))
      .filter(interview => interview.userId !== userId)
      .sort((a, b) => {
        const aMillis = typeof a.createdAt?.toMillis === "function"
          ? a.createdAt.toMillis()
          : a.createdAt?.seconds ?? 0;
        const bMillis = typeof b.createdAt?.toMillis === "function"
          ? b.createdAt.toMillis()
          : b.createdAt?.seconds ?? 0;
        return bMillis - aMillis;
      })
      .slice(0, limit);
  } catch (error) {
    console.error("Error getting interviews:", error);
    return [];
  }
}

export async function getInterviewsByUserId(
  userId: string
): Promise<Interview[]> {
  if (!userId) {
    console.error("getInterviewsByUserId called with undefined userId");
    return [];
  }

  try {
    const snapshot = await db.collection("interviews")
      .where("userId", "==", userId)
      .get();

    return snapshot.docs
      .map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      } as Interview))
      .sort((a, b) => {
        const aMillis = typeof a.createdAt?.toMillis === "function"
          ? a.createdAt.toMillis()
          : a.createdAt?.seconds ?? 0;
        const bMillis = typeof b.createdAt?.toMillis === "function"
          ? b.createdAt.toMillis()
          : b.createdAt?.seconds ?? 0;
        return bMillis - aMillis;
      });
  } catch (error) {
    console.error("Error getting user interviews:", error);
    return [];
  }
}
