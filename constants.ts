import { MangaProject } from './types';

export const INITIAL_PROJECT: MangaProject = {
  metadata: {
    title: "Untitled Project",
    author: "Anonymous",
    readingDirection: "right-to-left",
    visualTone: {
      linework: "clean",
      shading: "screentone",
      palette: "monochrome",
      aestheticNotes: "High contrast, sharp angles"
    },
    notes: ""
  },
  characters: [],
  chapters: [
    {
      id: "chap-01",
      title: "Chapter 1",
      pages: [
        {
          pageNumber: 1,
          pageIntent: "Introduction",
          layout: {
            panelCount: 1,
            composition: "grid"
          },
          panels: [
            {
              panelId: "p1-1",
              panelType: "establishing",
              visualDescription: "A futuristic city skyline under heavy rain.",
              camera: "wide",
              focus: "environment",
              aspectRatio: "16:9",
              colSpan: 2,
              rowSpan: 1,
              dialogue: {
                type: "caption",
                text: "The year is 20XX."
              }
            }
          ]
        }
      ]
    }
  ],
  activeChapterId: "chap-01",
  activePageNumber: 1
};