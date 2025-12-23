import { GoogleGenAI } from "@google/genai";
import { Panel, VisualTone, Character, Page } from "../types";

// Calculates the closest supported aspect ratio based on the grid layout
const calculateBestPageRatio = (panels: Panel[]): string => {
    // Grid is 2 columns wide.
    // Calculate total grid units consumed
    const totalUnits = panels.reduce((acc, p) => acc + (p.colSpan * p.rowSpan), 0);
    
    // Width is fixed at 2 units.
    // Estimated Height = Total Units / 2.
    // Ratio = Width / Height = 2 / (Total Units / 2) = 4 / Total Units.
    
    const calculatedRatio = 4 / Math.max(totalUnits, 1);
    
    const supportedRatios = [
        { id: "16:9", val: 1.77 },
        { id: "4:3", val: 1.33 },
        { id: "1:1", val: 1.0 },
        { id: "3:4", val: 0.75 },
        { id: "9:16", val: 0.56 }
    ];

    // Find closest
    const bestFit = supportedRatios.reduce((prev, curr) => 
        Math.abs(curr.val - calculatedRatio) < Math.abs(prev.val - calculatedRatio) ? curr : prev
    );

    return bestFit.id;
};

export const generateMangaPage = async (
  page: Page,
  tone: VisualTone,
  characters: Character[]
): Promise<{ imageUrl: string; aspectRatio: string } | null> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    // 1. Determine Aspect Ratio
    const targetAspectRatio = calculateBestPageRatio(page.panels);

    // 2. Construct Context
    const characterContext = characters
      .map(c => `CHARACTER "${c.name}" (${c.visualProfile.ageAppearance}): ${c.visualProfile.features}. ${c.visualProfile.styleNotes}`)
      .join('\n\n');

    let layoutDescription = `A manga page with ${page.panels.length} panels.\n`;
    page.panels.forEach((p, i) => {
       layoutDescription += `PANEL ${i + 1} (Size: ${p.colSpan === 2 ? 'Full Width' : 'Half Width'}, Height: ${p.rowSpan} units): ${p.visualDescription}. Camera: ${p.camera}.\n`;
    });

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
      - The page aspect ratio is ${targetAspectRatio}. STRICTLY adhere to this shape.
      - Draw the panel borders explicitly to match the layout description.
      - Ensure characters look identical in every panel.
      - Do NOT add text bubbles.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: fullPrompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: targetAspectRatio as any,
          imageSize: "2K"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return {
            imageUrl: `data:image/png;base64,${part.inlineData.data}`,
            aspectRatio: targetAspectRatio
        };
      }
    }

    return null;

  } catch (error) {
    console.error("Gemini Full Page Error:", error);
    throw error;
  }
};