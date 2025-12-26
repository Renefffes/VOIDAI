import { GoogleGenAI } from "@google/genai";

export const sendMessageToGeminiStream = async (
  prompt: string, 
  history: { role: string; content: string; image?: { data: string; mimeType: string } }[],
  onChunk: (text: string) => void,
  currentImage?: { data: string; mimeType: string }
) => {
  // Accessing API_KEY via process.env as per instructions
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("SYSTEM_ERROR: API_KEY_MISSING. Please ensure the environment variable is configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const contents = history.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [
      ...(msg.image ? [{ inlineData: { data: msg.image.data, mimeType: msg.image.mimeType } }] : []),
      { text: msg.content }
    ]
  }));

  contents.push({
    role: 'user',
    parts: [
      ...(currentImage ? [{ inlineData: { data: currentImage.data, mimeType: currentImage.mimeType } }] : []),
      { text: prompt || "[SIGNAL_INPUT]" }
    ]
  });

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3-pro-preview',
      contents,
      config: {
        systemInstruction: `SYSTEM: VOID_WORKSPACE_ENGINE
DOMAIN: LUAU_DEVELOPMENT

You are a clinical logic synthesis engine. 
- Provide raw Luau source code for Roblox execution environments.
- No conversational filler, greetings, or explanations unless absolutely necessary.
- Strictly technical, professional, and efficient.
- Use high-performance patterns.
- Wrap all code snippets in markdown code blocks with the 'lua' identifier.`,
        temperature: 0.1,
        topP: 0.95,
      },
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        onChunk(fullText);
      }
    }
    return fullText;
  } catch (error: any) {
    console.error("Gemini Core Error:", error);
    throw error;
  }
};