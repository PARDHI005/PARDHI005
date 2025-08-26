import { GoogleGenAI } from '@google/genai';

// Load the API key from environment variables
const apiKey = process.env.API_KEY;

let ai: GoogleGenAI | null = null;
let configError: string | null = null;

if (!apiKey) {
  configError = 'Google Gemini API key is not configured. Please set API_KEY environment variable.';
} else {
  try {
    ai = new GoogleGenAI({ apiKey });
  } catch (error: any) {
    configError = `Failed to initialize GoogleGenAI client: ${error.message}`;
  }
}

// Export the client instance and any configuration error
export { ai, configError as geminiConfigError };