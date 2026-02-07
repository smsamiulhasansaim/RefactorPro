
import { GoogleGenAI, Type } from "@google/genai";
import { AuditResult, IssueSeverity } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const auditLegacyCode = async (
  fileName: string, 
  code: string, 
  language: 'php' | 'javascript'
): Promise<AuditResult> => {
  const model = 'gemini-3-flash-preview';
  
  const systemInstruction = `
    You are a world-class Senior Staff Engineer specializing in refactoring legacy systems.
    Your task is to analyze the provided code snippet (PHP or JS) and identify bugs, dead code, security vulnerabilities, and maintenance issues.
    
    Rules:
    1. Do NOT suggest framework migrations (e.g., don't suggest moving from PHP to Node.js).
    2. Focus on stability, readability, and modernizing syntax while keeping logic compatible.
    3. Identify specific lines where issues occur.
    4. Provide a "refactoredCode" block that implements your suggestions.
    5. Be precise and professional.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: `Analyze this ${language} file named "${fileName}":\n\n${code}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          techDebtScore: { type: Type.NUMBER, description: "A score from 0-100 indicating code health (higher is worse)" },
          issues: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                severity: { type: Type.STRING, enum: Object.values(IssueSeverity) },
                line: { type: Type.NUMBER },
                description: { type: Type.STRING },
                suggestion: { type: Type.STRING },
              },
              required: ["id", "severity", "line", "description", "suggestion"]
            }
          },
          refactoredCode: { type: Type.STRING, description: "The complete refactored version of the input code" }
        },
        required: ["techDebtScore", "issues", "refactoredCode"]
      }
    }
  });

  const result = JSON.parse(response.text);
  return {
    fileName,
    language,
    issues: result.issues,
    techDebtScore: result.techDebtScore,
    refactoredCode: result.refactoredCode
  };
};
