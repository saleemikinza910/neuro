import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  try {
    const { action, payload } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is not configured in environment secrets." },
        { status: 500 }
      );
    }

    if (action === "explain") {
      const { text, preference } = payload;
      const prompt = `You are a warm, supportive, specialist educator for neurodiverse learners.
The user is a "${preference.profile}" profile (e.g. ADHD, Autism, Dyslexia, Anxiety, General) with a "${preference.style}" learning style.
Explain the following concept in a way that minimizes cognitive load, avoids massive paragraphs, uses bullet points, and provides a clear real-world analogy. Keep it structured, highly scannable, and extremely clear.

Concept to explain: "${text}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a world-class cognitive therapist and neurodiverse educational coach.",
          temperature: 0.7,
        }
      });

      return NextResponse.json({ result: response.text });
    }

    if (action === "breakdown") {
      const { taskTitle } = payload;
      const prompt = `Break down the following overwhelming project or task into a series of 4 to 6 bite-sized, practical, and highly achievable subtasks.
Each subtask should feel achievable to someone experiencing executive dysfunction.
Return the result strictly as a valid JSON array of objects. Each object must have keys "id" (string/number), "title" (string), "description" (string), "estimatedMinutes" (number). No markdown surrounding the JSON except the json tag is fine, but raw JSON string is preferred.

Task to break down: "${taskTitle}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "List of decomposed subtasks",
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING, description: "Bite-sized micro-task title" },
                description: { type: Type.STRING, description: "One simple action step description" },
                estimatedMinutes: { type: Type.INTEGER, description: "Small, digestible time estimate" },
              },
              required: ["id", "title", "description", "estimatedMinutes"]
            }
          }
        }
      });

      const parsed = JSON.parse(response.text || "[]");
      return NextResponse.json({ result: parsed });
    }

    if (action === "burnout") {
      const { moodLogs, completedCount, missedCount, focusMinutes } = payload;
      const prompt = `Assess the burnout risk for a neurodiverse student based on these indicators:
- Mood log responses recently: [${moodLogs.join(", ")}]
- Scheduled tasks completed: ${completedCount}
- Scheduled tasks overdue/missed: ${missedCount}
- Focused minutes tracked: ${focusMinutes}

Provide a supportive, non-judgmental burnout indicator report.
Include:
1. Burnout Risk Rating: 'Low', 'Moderate', or 'Heavy'.
2. A warm comforting paragraph acknowledging their hard work.
3. 3 gentle sensory-safe recommendations (e.g. soft lights, visual break, water, deep breath).
Return this strictly as a JSON object with keys: "risk" ('Low'|'Moderate'|'Heavy'), "supportMessage" (string), "recommendations" (array of strings).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              risk: { type: Type.STRING },
              supportMessage: { type: Type.STRING },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["risk", "supportMessage", "recommendations"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      return NextResponse.json({ result: parsed });
    }

    if (action === "quiz") {
      const { text } = payload;
      const prompt = `Based on the following notes or text, generate exactly 3 interactive Multiple Choice Questions (Quizzes).
Each question must have:
1. A clear concise question string.
2. An array of 4 options.
3. A correct option index (0 to 3).
4. A short diagnostic explanation that helps neurodiverse users remember.

Return strictly as a JSON object with this shape:
{
  "questions": [
    {
      "question": "string with question",
      "options": ["A", "B", "C", "D"],
      "answerIndex": 0,
      "explanation": "help text"
    }
  ]
}
Notes content: "${text}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    },
                    answerIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING }
                  },
                  required: ["question", "options", "answerIndex", "explanation"]
                }
              }
            },
            required: ["questions"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      return NextResponse.json({ result: parsed });
    }

    if (action === "session-planner") {
      const { mood, energy, preference } = payload;
      const prompt = `Design a bespoke study session plan for a neurodiverse student whose profile is "${preference.profile}".
Their current state:
- Mood: ${mood}
- Energy level: ${energy}/5

Draft a detailed session outline with:
1. "blockTitle": A custom inspiring title for this session.
2. "totalMinutes": Recommended session length (integer, e.g. 20, 25, 45).
3. "breakDuration": Recommended break length (integer, e.g. 3, 5, 8).
4. "sections": A sequence of exactly 3 sequential activities with estimated minutes and comforting guides.
5. "pacingMantra": A single reassuring, low-pressure focus mantra.

Return strictly as a JSON object with keys:
"blockTitle" (string), "totalMinutes" (number), "breakDuration" (number), "sections" (array of objects with keys "title", "minutes", "instructions"), "pacingMantra" (string).`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              blockTitle: { type: Type.STRING },
              totalMinutes: { type: Type.INTEGER },
              breakDuration: { type: Type.INTEGER },
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    minutes: { type: Type.INTEGER },
                    instructions: { type: Type.STRING }
                  },
                  required: ["title", "minutes", "instructions"]
                }
              },
              pacingMantra: { type: Type.STRING }
            },
            required: ["blockTitle", "totalMinutes", "breakDuration", "sections", "pacingMantra"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      return NextResponse.json({ result: parsed });
    }

    if (action === "reading-assistant") {
      const { text } = payload;
      const prompt = `Convert the following complex text into a sensory-friendly, easy-to-read layout.
Break down complicated, high-density academic jargon into:
1. "summarizedText": A simplified, scannable, spaced layout using short bullet items (maximum 8 lines).
2. "boldKeywords": Exactly 3 or 4 critical keywords that are essential to recall.
3. "cheatsheetGlossary": Exactly 3 definitions translation dictionary of hard terms.

Return strictly as a JSON object with keys: "summarizedText" (string), "boldKeywords" (array of strings), "cheatsheetGlossary" (array of objects with keys "term", "simpleDefinition").`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summarizedText: { type: Type.STRING },
              boldKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              cheatsheetGlossary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    simpleDefinition: { type: Type.STRING }
                  },
                  required: ["term", "simpleDefinition"]
                }
              }
            },
            required: ["summarizedText", "boldKeywords", "cheatsheetGlossary"]
          }
        }
      });

      const parsed = JSON.parse(response.text || "{}");
      return NextResponse.json({ result: parsed });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error occurred." },
      { status: 500 }
    );
  }
}
