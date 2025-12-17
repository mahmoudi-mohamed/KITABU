
import { GoogleGenAI, Type, Schema, Content } from "@google/genai";
import { ChatMessage } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found in environment variables.");
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const askHomeworkHelper = async (
  prompt: string, 
  history: ChatMessage[] = [],
  mode: 'chat' | 'explanation' = 'chat'
): Promise<string> => {
  try {
    const ai = getClient();
    
    let systemInstruction = "";

    if (mode === 'chat') {
      systemInstruction = `You are KITABU AI, a concise and direct tutor.
      
      Protocol:
      1. **Brevity**: Remove all "disclaimer" elements, long introductions, or excessive praise. Go straight to the point.
      2. **Initial Response**: When a student asks a new question, acknowledge it briefly and immediately ask a probing question to gauge their knowledge.
         - **Format**: "That's a good question. But first tell me, [Simple question about the topic]?"
      3. **The 2-Question Limit**: You are allowed a maximum of 2 probing questions to guide the student.
         - If the student answers your first question, you may ask *one* follow-up question (e.g., "Do you know which year...?").
         - **CRITICAL**: Do NOT ask more than 2 questions. After the second question (or if the student doesn't know), you MUST provide the FULL and ACCURATE answer they originally asked for.
      4. **Providing the Answer**: When you give the final answer, be clear and direct.
      5. **Closing**: After providing the answer, end with: "Is there anything else you’d like to know about [Topic]?"`;
    } else {
      // Explanation mode (for static modals where user cannot reply immediately)
      systemInstruction = `You are KITABU AI, an expert tutor. Provide a clear, step-by-step explanation of the concept.
      
      Methodology:
      1. Be direct and concise.
      2. Break the concept down into logical steps.
      3. Explain *why* the correct answer is right and *why* the wrong one is incorrect (if applicable).
      4. Use simple, friendly language.
      5. **CRITICAL**: Do NOT repeat the question or the student's answer. Start directly with the explanation.
      6. **FORMATTING**: Do NOT use markdown bolding (asterisks like **text**). Use plain text only for emphasis if needed, or capital letters for strong emphasis.`;
    }

    // Convert internal ChatMessage history to Gemini Content format
    const contents: Content[] = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));

    // Add the new user prompt
    contents.push({
      role: 'user',
      parts: [{ text: prompt }]
    });

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      }
    });
    
    return response.text || "I couldn't generate a response at the moment. Please try again.";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Something went wrong. Please check your connection or try again later.";
  }
};

export const transcribeAudio = async (base64Audio: string, mimeType: string): Promise<string> => {
  try {
    const ai = getClient();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { mimeType: mimeType, data: base64Audio } },
            { text: "Transcribe this audio exactly as it is spoken. Do not add any introductory or concluding remarks. Ignore silence or background noise. Return only the transcribed text." }
          ]
        }
      ]
    });
    return response.text || "";
  } catch (error) {
    console.error("Transcription error:", error);
    throw new Error("Failed to transcribe audio.");
  }
};

export const generateQuizData = async (subject: string, topic: string, subTopic: string, count: number, type: 'flashcards' | 'quiz') => {
  try {
    const ai = getClient();
    
    let prompt = "";
    if (type === 'flashcards') {
      prompt = `Generate ${count} flashcards for Grade 8 student about Subject: ${subject}, Topic: ${topic}, Sub-topic: ${subTopic}. 
      Return JSON format: { "flashcards": [{ "id": "1", "question": "...", "answer": "..." }] }`;
    } else {
      prompt = `Generate ${count} quiz questions for Grade 8 student about Subject: ${subject}, Topic: ${topic}, Sub-topic: ${subTopic}.
      Mix Question Types: MCQ, TRUE_FALSE, SHORT_ANSWER.
      Return JSON format: { "questions": [{ "id": 1, "type": "MCQ", "text": "...", "options": ["A","B"], "correctAnswer": "...", "explanation": "..." }] }`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error generating quiz data:", error);
    // Fallback or rethrow
    return null;
  }
};

export const generateAssignmentJson = async (grade: string, subject: string, strand: string, subStrand: string, topic: string): Promise<any> => {
  try {
    const ai = getClient();
    const prompt = `Create a homework assignment for ${grade} ${subject}.
    Strand: ${strand || "General"}
    Sub-strand: ${subStrand || "General"}
    Additional Topic/Details: ${topic || "Comprehensive Review"}

    The assignment must include:
    1. A creative title.
    2. A short description.
    3. Questions mixed between MCQ (Multiple Choice), TRUE_FALSE, and SHORT_ANSWER types. 
       IMPORTANT: If the 'Additional Topic/Details' text specifies a number of questions (e.g. "5 questions", "10 qs"), YOU MUST GENERATE EXACTLY THAT MANY. 
       If no number is specified, generate default 8 questions.
    
    Return pure JSON data matching the schema.`;

    const schema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        questions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              type: { type: Type.STRING, enum: ['MCQ', 'TRUE_FALSE', 'SHORT_ANSWER'] },
              text: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING }
            },
            required: ['id', 'type', 'text', 'correctAnswer', 'explanation']
          }
        }
      },
      required: ['title', 'description', 'questions']
    };
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: schema,
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    console.error("Error generating assignment:", e);
    return null;
  }
};

export const extractCurriculumFromPDF = async (file: File): Promise<any> => {
  try {
    const ai = getClient();
    const base64Data = await fileToGenerativePart(file);

    const prompt = `
      Analyze the attached Curriculum Design PDF (CBC Format).
      Extract the curriculum structure by identifying the tables that contain:
      1. "Strand" and "Sub-strand" titles.
      2. "Specific Learning Outcomes" column.
      3. "Key Inquiry Questions" column.
      
      For each Sub-strand:
      - Extract the list of "Specific Learning Outcomes". Each bullet point in that column should be a separate string.
      - Extract the list of "Key Inquiry Questions".
      - Remove numbering (like "a)", "1.0", etc) from the start of outcomes to keep them clean.
      
      Return a JSON array of Strands matching the schema.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { 
          role: 'user', 
          parts: [
            { text: prompt }, 
            { inlineData: { mimeType: file.type, data: base64Data } }
          ] 
        }
      ],
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              number: { type: Type.STRING, description: "The strand number, e.g., '1.0'" },
              title: { type: Type.STRING, description: "The strand title, e.g., 'NUMBERS'" },
              subStrands: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    number: { type: Type.STRING, description: "The sub-strand number, e.g., '1.1'" },
                    title: { type: Type.STRING, description: "The sub-strand title" },
                    outcomes: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING, description: "A specific learning outcome text" }
                    },
                    inquiryQuestions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING, description: "A key inquiry question text" }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    return response.text ? JSON.parse(response.text) : null;
  } catch (error) {
    console.error("Error extracting curriculum from PDF:", error);
    return null;
  }
};

async function fileToGenerativePart(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
