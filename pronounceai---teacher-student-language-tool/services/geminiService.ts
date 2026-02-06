
import { GoogleGenAI, Type } from "@google/genai";
import { Language, FeedbackResult } from "../types";

export const gradePronunciation = async (
  audioBase64: string,
  targetSentence: string,
  language: Language
): Promise<FeedbackResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

  const prompt = `
    You are a world-class language tutor specializing in phonetics.
    Your task is to grade a student's pronunciation of this specific ${language} sentence: "${targetSentence}".

    CRITICAL EVALUATION STEPS:
    1. DETECTION: First, determine if the audio contains actual human speech matching the target language.
    2. SILENCE/NOISE: If the audio is silent, contains only background noise, or the speaker is not attempting the sentence, you MUST return an accuracyScore of 0 and feedback saying "No clear speech detected. Please try recording again."
    3. RELEVANCE: If the speaker is saying something completely different from the target sentence, provide a score below 10.
    4. GRADING: If speech is detected, compare it to the target. Grade based on:
       - Phonetic accuracy (vowels, consonants)
       - Word stress and rhythm
       - Clarity and flow
    
    OUTPUT REQUIREMENTS:
    - accuracyScore: A number from 0 to 100.
    - feedback: Concise, constructive tips in English. If they did well, tell them why. If they failed, be specific about which sound or word needs work.
    
    Tone: Encouraging, professional, and educational.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "audio/webm",
              data: audioBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            accuracyScore: {
              type: Type.NUMBER,
              description: "Accuracy score from 0 to 100. Use 0 for silence or non-speech.",
            },
            feedback: {
              type: Type.STRING,
              description: "Specific phonetic feedback in English.",
            },
          },
          required: ["accuracyScore", "feedback"],
        },
      },
    });

    const resultText = response.text || "";
    return JSON.parse(resultText) as FeedbackResult;
  } catch (error) {
    console.error("Gemini Grading Error:", error);
    throw new Error("Failed to analyze pronunciation. Please ensure your microphone is working and try again.");
  }
};
