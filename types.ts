export interface VisualTone {
  linework: 'clean' | 'rough' | 'expressive' | 'editorial';
  shading: 'screentone' | 'soft' | 'high-contrast' | 'painterly';
  palette: 'monochrome' | 'limited accent color' | 'pastel';
  aestheticNotes: string;
}

export interface Metadata {
  title: string;
  series: string | null;
  volume: string;
  author: string;
  genre: string[];
  targetAudience: string;
  readingDirection: 'right-to-left' | 'left-to-right';
  visualTone: VisualTone;
  notes: string;
}

export interface Assertion {
  claim: string;
  scope: string;
}

export interface ChapterAssertion {
  claim: string;
  relationshipToMainAssertion: string;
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

export interface Dialogue {
  type: 'spoken' | 'thought' | 'caption' | 'none';
  text: string;
  tone: 'neutral' | 'ironic' | 'flat' | 'tense';
}

export interface SymbolicLayer {
  present: boolean;
  notes: string;
}

export interface Panel {
  panelId: string;
  panelType: 'environmental' | 'action' | 'reaction' | 'silent';
  visualDescription: string;
  camera: 'wide' | 'medium' | 'close-up' | 'extreme';
  focus: 'character' | 'object' | 'environment' | 'absence';
  motion: 'static' | 'implied' | 'dynamic';
  dialogue: Dialogue;
  symbolicLayer: SymbolicLayer;
}

export interface Placement {
  panelId: string;
  x: number;
  y: number;
  w: number; // Equivalent to colSpan
  h: number; // Equivalent to rowSpan
}

export interface PageAssembly {
  mode: 'merge' | 'direct-render';
  canvas: {
    aspectRatio: string;
    bleed: '3mm' | 'full';
  };
  readingOrder: string[];
  layout: {
    grid: {
      columns: number;
      rows: number;
      flow: string;
    };
    placements: Placement[];
  };
}

export interface Page {
  pageNumber: number;
  pageType: 'composite' | 'single-panel' | 'splash';
  pageIntent: 'establish' | 'escalate' | 'pause' | 'reveal' | 'release' | string;
  panels: Panel[];
  pageAssembly: PageAssembly;
  
  // Generation state
  fullPageImageUrl?: string;
  generatedAspectRatio?: string;
  isGeneratingFullPage?: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  chapterAssertion: ChapterAssertion;
  pages: Page[];
}

export interface MangaProject {
  metadata: Metadata;
  assertion: Assertion;
  characters: Character[];
  chapters: Chapter[];
  activeChapterId: string;
  activePageNumber: number;
}