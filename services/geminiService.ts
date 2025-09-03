
import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { SwapMode } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const base64ToGenerativePart = (data: string, mimeType: string) => {
  return {
    inlineData: {
      data,
      mimeType,
    },
  };
};

export const generateSwappedImage = async (
  personImage: { data: string; mimeType: string },
  sourceImage: { data: string; mimeType: string },
  swapMode: SwapMode
): Promise<string> => {
  let promptText = '';
  if (swapMode === SwapMode.Clothes) {
    promptText = "Take the clothing item from the second image and realistically dress the person in the first image with it. Ensure the background from the first image is preserved. The final image should only contain the person from the first image wearing the new clothes.";
  } else {
    promptText = "Take the face from the person in the second image and realistically place it onto the person in the first image. Match skin tone and lighting. The final image should only contain the person from the first image with the new face.";
  }

  const personImagePart = base64ToGenerativePart(personImage.data, personImage.mimeType);
  const sourceImagePart = base64ToGenerativePart(sourceImage.data, sourceImage.mimeType);

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          personImagePart,
          sourceImagePart,
          { text: promptText },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64ImageBytes: string = part.inlineData.data;
        return `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
      }
    }

    throw new Error("No image was generated in the response.");

  } catch (error) {
    console.error("Error generating swapped image:", error);
    throw new Error("Failed to generate image. Please check the console for details.");
  }
};
