
import { useState, useCallback } from 'react';
import { GoogleGenAI } from '@google/genai';

// The API key is now hardcoded as provided by the user.
const apiKey = "AIzaSyCX3oXZEfLQcvNLegzkPkWn0yCyR86MFWE";
if (!apiKey) {
  throw new Error("API_KEY is not set.");
}
const ai = new GoogleGenAI({ apiKey });

export interface ImageConfig {
    numberOfImages: number;
    aspectRatio: '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
}

export interface InputImage {
    mimeType: string;
    data: string; // base64 encoded string without prefix
}

export const useImageGenerator = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);
    const [generatedImages, setGeneratedImages] = useState<string[]>([]);

    const generateImages = useCallback(async (prompt: string, config: ImageConfig, inputImage: InputImage | null) => {
        if (!prompt && !inputImage) {
            setError("Please enter a prompt or upload an image.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setStatus(null);
        setGeneratedImages([]);

        try {
            let finalPrompt = prompt;

            if (inputImage) {
                setStatus('Analyzing image...');
                const imagePart = {
                    inlineData: {
                        mimeType: inputImage.mimeType,
                        data: inputImage.data,
                    },
                };
                const textPart = {
                    text: `You are an expert prompt engineer for an AI image generator. Describe the following image in vivid detail. The description should be a single, comprehensive paragraph that captures the essence, style, and content of the image, suitable for recreating it or creating a similar one. If the user provides additional text, use it as guidance to refine or add to your description.\n\nUser guidance: "${prompt || 'None'}"`
                };
                
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash',
                    contents: { parts: [imagePart, textPart] },
                });

                finalPrompt = response.text;
                if (!finalPrompt) {
                    throw new Error("Could not generate a description from the image.");
                }
            }
            
            setStatus(`Generating images...`);

            const imageResponse = await ai.models.generateImages({
                model: 'imagen-3.0-generate-002',
                prompt: finalPrompt,
                config: {
                    numberOfImages: config.numberOfImages,
                    outputMimeType: 'image/jpeg',
                    aspectRatio: config.aspectRatio,
                },
            });

            const imageBytesArray = imageResponse.generatedImages.map(img => img.image.imageBytes);
            setGeneratedImages(imageBytesArray);

        } catch (e: any) {
            console.error("Image generation failed:", e);
            setError(e.message || "An unexpected error occurred while generating images.");
            setGeneratedImages([]);
        } finally {
            setIsLoading(false);
            setStatus(null);
        }
    }, []);

    return { isLoading, error, status, generatedImages, generateImages };
};