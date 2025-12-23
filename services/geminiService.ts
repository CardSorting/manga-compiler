import { GoogleGenAI } from "@google/genai";
import { Panel, VisualTone, Character } from "../types";

// Helper to construct a rich prompt from the structured data
const constructPanelPrompt = (
  panel: Panel,
  tone: VisualTone,
  characters: Character[]
): string => {
  const charDescriptions = characters
    .map(c => `- ${c.name} (${c.role}): ${c.visualProfile.features}. Style: ${c.visualProfile.styleNotes}`)
    .join('\n');

  return `
    Create a manga panel image.
    
    VISUAL STYLE:
    - Linework: ${tone.linework}
    - Shading: ${tone.shading}
    - Palette: ${tone.palette}
    - Aesthetic: ${tone.aestheticNotes}
    
    CHARACTERS AVAILABLE:
    ${charDescriptions || "None defined."}
    
    PANEL DETAILS:
    - Type: ${panel.panelType}
    - Camera: ${panel.camera}
    - Focus: ${panel.focus}
    - Visual Description: ${panel.visualDescription}
    
    Keep the image black and white manga style unless the palette specifies otherwise. Ensure high contrast and professional composition.
  `;
};

export const generatePanelImage = async (
  panel: Panel,
  tone: VisualTone,
  characters: Character[]
): Promise<string | null> => {
  try {
    // Re-initialize to ensure we have the latest key if selected via the UI
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = constructPanelPrompt(panel, tone, characters);
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: panel.aspectRatio,
          imageSize: "1K" // Defaulting to 1K for speed, could be upgraded
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    return null;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};