
import { GoogleGenAI } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY environment variable not set. AI features will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const getAIDesignSuggestion = async (furnitureList: string[]): Promise<string> => {
    if (!API_KEY) {
        return "Try adding a rug to tie the room together!";
    }
    
    try {
        const furnitureString = furnitureList.length > 0 ? furnitureList.join(', ') : 'an empty room';
        const prompt = `I am designing a room that currently contains: ${furnitureString}. Suggest one simple, creative improvement. Keep the response to a single, short sentence.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                temperature: 0.8,
                topP: 1,
                topK: 32,
            },
        });
        
        const text = response.text.trim();
        // Remove potential quotes from the AI response
        return text.replace(/^"|"$/g, '');

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to get suggestion from AI assistant.");
    }
};
