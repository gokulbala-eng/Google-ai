import { GoogleGenAI, Chat } from "@google/genai";

// Ensure the API key is available, otherwise throw an error.
const apiKey = process.env.API_KEY;
if (!apiKey) {
  throw new Error("API_KEY environment variable not set");
}

// Initialize the GoogleGenAI client
const ai = new GoogleGenAI({ apiKey });

// Create a persistent chat session
const chat: Chat = ai.chats.create({
  model: 'gemini-2.5-flash',
  config: {
    systemInstruction: 'You are a helpful and creative AI assistant. Provide clear, concise, and friendly responses. You can format your responses with markdown.',
  },
});

/**
 * Sends a message to the Gemini API and returns the response stream.
 * @param {string} message - The user's message.
 * @returns {Promise<AsyncGenerator<GenerateContentResponse>>} A promise that resolves to the streaming response.
 */
export const streamChatResponse = async (message: string) => {
  if (!message.trim()) {
    throw new Error("Message cannot be empty.");
  }
  return chat.sendMessageStream({ message });
};

/**
 * Generates an image based on a prompt using the Imagen model.
 * @param {string} prompt - The text prompt for image generation.
 * @returns {Promise<string>} A promise that resolves to the base64 encoded image data URL.
 */
export const generateImage = async (prompt: string): Promise<string> => {
  if (!prompt.trim()) {
    throw new Error("Prompt cannot be empty.");
  }
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: '1:1',
    },
  });

  if (response.generatedImages && response.generatedImages.length > 0) {
    const base64ImageBytes = response.generatedImages[0].image.imageBytes;
    return `data:image/jpeg;base64,${base64ImageBytes}`;
  } else {
    throw new Error("Image generation failed. No image was returned.");
  }
};
