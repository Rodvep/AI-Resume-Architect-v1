import { GoogleGenAI, Type } from "@google/genai";
import { Question, CVData, GeneratedQuestionsResponse } from "../types";

// Helper to get AI instance with specific API key
const getAI = (apiKey: string) => new GoogleGenAI({ apiKey });

const MODEL_FAST = "gemini-3-flash-preview";
const MODEL_PRO = "gemini-3.1-pro-preview";

// Shared Schema Definition
const cvSchema = {
  type: Type.OBJECT,
  properties: {
    contact: {
      type: Type.OBJECT,
      properties: {
        fullName: { type: Type.STRING },
        email: { type: Type.STRING },
        phone: { type: Type.STRING },
        location: { type: Type.STRING },
        linkedin: { type: Type.STRING },
        portfolio: { type: Type.STRING },
      },
      required: ["fullName", "email", "phone", "location"],
    },
    summary: { type: Type.STRING },
    experience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          company: { type: Type.STRING },
          role: { type: Type.STRING },
          startDate: { type: Type.STRING },
          endDate: { type: Type.STRING },
          description: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["company", "role", "startDate", "endDate", "description"],
      },
    },
    education: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          institution: { type: Type.STRING },
          degree: { type: Type.STRING },
          year: { type: Type.STRING },
        },
        required: ["institution", "degree", "year"],
      },
    },
    skills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["category", "items"],
      },
    },
    languages: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    certifications: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of professional certifications, licenses, or courses."
    },
    suggestedLayout: {
      type: Type.STRING,
      enum: ["modern", "classic", "bold"],
      description: "The most appropriate CV layout style ('modern', 'classic', or 'bold') based on the industry standards for this role."
    }
  },
  required: ["contact", "summary", "experience", "education", "skills", "suggestedLayout"],
};

// Retry Helper
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  maxRetries: number = 5,
  initialDelay: number = 2000
): Promise<T> {
  let retries = 0;
  let delay = initialDelay;

  while (true) {
    try {
      return await operation();
    } catch (error: any) {
      console.error("Gemini API Error details:", {
        message: error?.message,
        status: error?.status,
        code: error?.code,
        details: error?.details
      });
      // Check for 429 Too Many Requests, 503 Service Unavailable, 500 Internal Error, or specific "high demand" messages
      const isTransientError = 
        error?.status === 429 ||
        error?.code === 429 ||
        error?.status === 503 || 
        error?.code === 503 || 
        error?.status === 'UNAVAILABLE' ||
        error?.status === 500 ||
        error?.code === 500 ||
        (error?.message && (error.message.includes('high demand') || error.message.includes('overloaded') || error.message.includes('rate limit')));
      
      if (isTransientError && retries < maxRetries) {
        retries++;
        console.warn(`Gemini API Transient Error (${error?.status || error?.code}). Retrying in ${delay}ms... (Attempt ${retries}/${maxRetries})`);
        await wait(delay);
        delay *= 1.5; // Exponential backoff
        continue;
      }
      
      throw error;
    }
  }
}

export const generateInterviewQuestions = async (targetRole: string, apiKey: string): Promise<Question[]> => {
  const ai = getAI(apiKey);
  return retryWithBackoff(async () => {
    try {
      const prompt = `
        I am a user applying for the position of "${targetRole}". 
        Act as a professional career coach and resume writer. 
        Generate 5 strategic interview-style questions that will help you gather the necessary information to write a perfect, ATS-optimized CV for me.
        
        Focus on extracting:
        1. Specific achievements (metrics).
        2. Technical skills relevant to ${targetRole}.
        3. Soft skills and leadership examples.
        4. Work history highlights.
        
        Do not ask for basic contact info (Name, email), I will fill that separately. 
        Ask deep questions to uncover value.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_FAST,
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
                    id: { type: Type.STRING },
                    text: { type: Type.STRING },
                    placeholder: { type: Type.STRING },
                    category: { type: Type.STRING },
                  },
                  required: ["id", "text", "placeholder", "category"],
                },
              },
            },
          },
        },
      });

      const result = JSON.parse(response.text || '{"questions": []}') as GeneratedQuestionsResponse;
      return result.questions;
    } catch (error) {
      console.error("Error generating questions:", error);
      throw error;
    }
  });
};

export const generateStructuredCV = async (
  targetRole: string,
  answers: { question: string; answer: string }[],
  contactInfo: any,
  apiKey: string
): Promise<CVData> => {
  const ai = getAI(apiKey);
  return retryWithBackoff(async () => {
    try {
      const answersText = answers.map(a => `Q: ${a.question}\nA: ${a.answer}`).join("\n\n");
      const contactText = JSON.stringify(contactInfo);

      const prompt = `
        Create a professional, ATS-friendly Curriculum Vitae (Resume) JSON structure for a "${targetRole}" position.
        
        User Contact Info: ${contactText}
        
        User Interview Answers:
        ${answersText}
        
        Instructions:
        1. Synthesize the user's answers into professional, action-oriented bullet points.
        2. Use strong action verbs.
        3. Create a compelling Professional Summary.
        4. Structure the Experience section chronologically.
        5. Group skills logically.
        6. Include any certifications mentioned in the answers.
        
        CRITICAL: LAYOUT SELECTION
        Determine the layout with the highest probability of acceptance for this specific industry ("${targetRole}"):
        - 'modern': Best for Tech, Design, Startups, Creative roles. (Two columns, sidebar, graphical).
        - 'classic': Best for Law, Finance, Academia, Government, Traditional Corporate. (Single column, serif fonts, conservative).
        - 'bold': Best for Sales, Marketing, Executive Management. (Strong header, clear hierarchy).
        Set the 'suggestedLayout' field accordingly.
        
        Return ONLY the JSON matching the schema provided.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_PRO,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: cvSchema,
        },
      });

      return JSON.parse(response.text || '{}') as CVData;
    } catch (error) {
      console.error("Error generating CV:", error);
      throw error;
    }
  });
};

export const generateCVFromPDF = async (
  targetRole: string,
  pdfFiles: { mimeType: string; data: string }[],
  apiKey: string
): Promise<CVData> => {
  const ai = getAI(apiKey);
  return retryWithBackoff(async () => {
    try {
      const prompt = `
        Analyze the attached resume document(s). 
        You are an expert CV Architect. Your task is to MERGE and SYNTHESIZE all professional information from the provided files into a single, high-impact, ATS-optimized CV for the target role of: "${targetRole}".
        
        Instructions:
        1. COMPREHENSIVE EXTRACTION: Do NOT omit details. Extract every valid piece of information found across all files:
           - Work Experience (Merge timelines if duplicate, prioritize detailed descriptions).
           - Education.
           - Skills (Technical & Soft).
           - **CERTIFICATIONS & COURSES**: You MUST extract all certifications, licenses, and relevant courses found in the documents. Do not skip this.
           - Languages.
           - Projects.
           - Contact Info.
        
        2. IMPROVEMENT:
           - Improve the descriptions of roles to be result-oriented (add metrics if inferred, use strong verbs).
           - Fix any typos or grammatical errors found in the source.
           - Ensure the Professional Summary is tailored to the "${targetRole}" position.

        3. LAYOUT SELECTION:
           Analyze the target role ("${targetRole}") and choose the layout with the highest acceptance probability:
           - 'modern': Tech/Creative (Sidebar).
           - 'classic': Legal/Finance/Academic (Traditional).
           - 'bold': Sales/Management (Strong Header).
           Set 'suggestedLayout' in the response.
        
        4. OUTPUT:
           - Return the data strictly in the requested JSON format.
           - If multiple files contain conflicting info (e.g. contact details), use the most complete or recent one.
      `;

      // Construct the parts array with all PDF files + the text prompt
      const parts: any[] = pdfFiles.map(file => ({
        inlineData: { mimeType: file.mimeType, data: file.data }
      }));
      
      parts.push({ text: prompt });

      const response = await ai.models.generateContent({
        model: MODEL_PRO,
        contents: {
          parts: parts
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: cvSchema,
        },
      });

      return JSON.parse(response.text || '{}') as CVData;
    } catch (error) {
      console.error("Error generating CV from PDF:", error);
      throw error;
    }
  });
};

export const refineCV = async (
  currentCV: CVData,
  userInstruction: string,
  apiKey: string
): Promise<CVData> => {
  const ai = getAI(apiKey);
  return retryWithBackoff(async () => {
    try {
      const prompt = `
        You are editing an existing CV data structure based on user feedback.
        
        Current CV Data (JSON):
        ${JSON.stringify(currentCV)}
        
        User Instruction/Feedback:
        "${userInstruction}"
        
        CRITICAL TASK:
        1. You MUST MODIFY the JSON data to satisfy the user's request. Do not ignore the instruction.
        2. If the user says "Add [X]", you must find the logical place (Skills, Experience, Certifications) and add it.
        3. If the user says "Change [X] to [Y]", make that specific change.
        4. If the user's instruction is vague (e.g., "Add more skills"), infer relevant skills for the role and add them.
        5. Maintain the strict JSON schema structure.
        6. Do NOT change the 'suggestedLayout' unless the user explicitly asks to change the design/format.
        
        Return ONLY the updated JSON.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_PRO,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: cvSchema,
        },
      });

      return JSON.parse(response.text || '{}') as CVData;
    } catch (error) {
      console.error("Error refining CV:", error);
      throw error;
    }
  });
};

export const translateCV = async (
  currentCV: CVData,
  language: string,
  apiKey: string
): Promise<CVData> => {
  const ai = getAI(apiKey);
  return retryWithBackoff(async () => {
    try {
      const prompt = `
        Translate the following CV data into ${language}.
        
        Input Data (JSON):
        ${JSON.stringify(currentCV)}
        
        Instructions:
        1. Translate ONLY the content values (summary, descriptions, roles, skills, certifications, etc.).
        2. DO NOT translate keys of the JSON object.
        3. DO NOT translate proper names (Company names, Institution names) unless they have a standard translation.
        4. Ensure the professional tone is maintained in the target language.
        5. Keep 'suggestedLayout' unchanged.
        
        Return ONLY the translated JSON matching the same schema.
      `;

      const response = await ai.models.generateContent({
        model: MODEL_PRO,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: cvSchema,
        },
      });

      return JSON.parse(response.text || '{}') as CVData;
    } catch (error) {
      console.error("Error translating CV:", error);
      throw error;
    }
  });
};