export interface VisualTone {
  linework: 'clean' | 'rough' | 'expressive' | 'editorial';
  shading: 'screentone' | 'soft' | 'high-contrast' | 'painterly';
  palette: 'monochrome' | 'limited accent color' | 'pastel';
  aestheticNotes: string;
}

export interface Metadata {
  title: string;
  series?: string;
  volume?: string;
  author: string;
  genre?: string[];
  targetAudience?: string;
  readingDirection: 'right-to-left' | 'left-to-right';
  visualTone: VisualTone;
  notes: string;
}

export interface CharacterVisualProfile {
  ageAppearance: string;
  features: string;
  styleNotes: string;
}

export interface Character {
  id: string;
  name: string;
  role: 'protagonist' | 'observer' | 'antagonist' | 'ambient presence';
  visualProfile: CharacterVisualProfile;
}

export interface PanelLayout {
  panelCount: number;
  composition: 'asymmetrical' | 'full-bleed' | 'grid' | 'fragmented';
}

export interface PanelDialogue {
  type: 'spoken' | 'thought' | 'caption' | 'none';
  text: string;
  tone?: string;
}

export interface Panel {
  panelId: string;
  panelType: 'establishing' | 'action' | 'reaction' | 'environmental' | 'silent';
  visualDescription: string;
  camera: 'wide' | 'medium' | 'close-up' | 'extreme close-up';
  focus: 'character' | 'object' | 'environment' | 'absence';
  dialogue?: PanelDialogue;
  
  // Layout Properties
  colSpan: 1 | 2; // Assuming a 2-column grid base
  rowSpan: 1 | 2 | 3;
  
  // Layout Aspect Ratio hint (for the model context)
  aspectRatio: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
}

export interface Page {
  pageNumber: number;
  pageIntent: string;
  layout: PanelLayout;
  panels: Panel[];
  
  // Full Page Generation State
  fullPageImageUrl?: string;
  generatedAspectRatio?: string;
  isGeneratingFullPage?: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  pages: Page[];
}

export interface MangaProject {
  metadata: Metadata;
  characters: Character[];
  chapters: Chapter[];
  // Tracks current selection for UI
  activeChapterId: string;
  activePageNumber: number;
}