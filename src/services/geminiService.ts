import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getAdminAlert(data: {
  address: string;
  percentage: number;
}) {
  const prompt = `
    You are an AI assistant for Chanakya A1 Home Tutor.
    Analyse this new enquiry and provide a suggested quote based on these rules:
    - If percentage < 60%: Quote ₹800/hour (Basic Level).
    - If percentage is 60% to 85%: Quote ₹600/hour (Regular Level).
    - If percentage > 85%: Quote ₹400/hour (Advanced Level).

    New enquiry details:
    Address: ${data.address}
    Student Marks Percentage: ${data.percentage}%

    Return a concise alert message for the admin (Dhananjay Jadhav) in English and Marathi.
    Format:
    Admin Alert (Dhananjay Jadhav): > New enquiry from [Location]. Student has [Percentage]% marks.
    Action: Call parent from 9373940672.
    Suggested Quote: ₹[Rate]/hour ([Level]).
  `;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "";
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback logic
    const { rate, level } = calculateRate(data.percentage);
    return `Admin Alert (Dhananjay Jadhav): > New enquiry from ${data.address}. Student has ${data.percentage}% marks. Action: Call parent from 9373940672. Suggested Quote: ₹${rate}/hour (${level}).`;
  }
}

export function calculateRate(percentage: number) {
  if (percentage < 60) return { rate: 800, level: "Basic" };
  if (percentage <= 85) return { rate: 600, level: "Regular" };
  return { rate: 400, level: "Advanced" };
}
