import { GoogleGenAI } from "@google/genai";
import { Panel, VisualTone, Character, Page } from "../types";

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

export const generateMangaPage = async (
  page: Page,
  tone: VisualTone,
  characters: Character[]
): Promise<string | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // 1. Construct the Character Context (Crucial for consistency)
    const characterContext = characters
      .map(c => `CHARACTER "${c.name}" (${c.visualProfile.ageAppearance}): ${c.visualProfile.features}. ${c.visualProfile.styleNotes}`)
      .join('\n\n');

    // 2. Construct the Layout Description
    // We describe the grid to the model so it draws the borders correctly.
    let layoutDescription = `A manga page with ${page.panels.length} panels.\n`;
    page.panels.forEach((p, i) => {
       layoutDescription += `PANEL ${i + 1} (Size: ${p.colSpan === 2 ? 'Full Width' : 'Half Width'}, Height: ${p.rowSpan} units): ${p.visualDescription}. Camera: ${p.camera}.\n`;
    });

    // 3. Final Prompt Assembly
    const fullPrompt = `
      Draw a complete, professional manga page.
      
      ART STYLE:
      - Technique: ${tone.linework} linework with ${tone.shading} shading.
      - Palette: ${tone.palette}.
      - Vibe: ${tone.aestheticNotes}
      
      CHARACTERS (Must remain consistent across all panels):
      ${characterContext}
      
      PAGE LAYOUT & NARRATIVE:
      ${layoutDescription}
      
      INSTRUCTIONS:
      - Draw the panel borders explicitly.
      - Ensure characters look identical in every panel they appear in.
      - Do NOT add text bubbles or sound effects. Leave space for them.
      - Create a high-quality, print-ready composition.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: fullPrompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4", // Standard page ratio
          imageSize: "2K" // Higher res for full page details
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
    console.error("Gemini Full Page Error:", error);
    throw error;
  }
};