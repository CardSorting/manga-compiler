import { MangaProject } from './types';

export const INITIAL_PROJECT: MangaProject = {
  metadata: {
    title: "Untitled Project",
    series: null,
    volume: "One-Shot",
    author: "Anonymous",
    genre: ["Seinen", "Slice of Life"],
    targetAudience: "Seinen",
    readingDirection: "right-to-left",
    visualTone: {
      linework: "clean",
      shading: "screentone",
      palette: "monochrome",
      aestheticNotes: "High contrast, sharp angles"
    },
    notes: "This work prioritizes visual sequencing over exposition."
  },
  assertion: {
    claim: "A single falsifiable statement this manga exists to express.",
    scope: "What the manga explores and what it explicitly avoids."
  },
  characters: [],
  chapters: [
    {
      id: "chap-01",
      title: "Chapter 1",
      chapterAssertion: {
        claim: "What this chapter proves or reveals",
        relationshipToMainAssertion: "Advances the core claim"
      },
      pages: [
        {
          pageNumber: 1,
          pageType: "composite",
          pageIntent: "establish",
          panels: [
            {
              panelId: "p1-1",
              panelType: "environmental",
              visualDescription: "A futuristic city skyline under heavy rain.",
              camera: "wide",
              focus: "environment",
              motion: "static",
              dialogue: {
                type: "caption",
                text: "The year is 20XX.",
                tone: "neutral"
              },
              symbolicLayer: {
                present: false,
                notes: ""
              }
            }
          ],
          pageAssembly: {
            mode: "merge",
            canvas: {
              aspectRatio: "B5_manga",
              bleed: "3mm"
            },
            readingOrder: ["p1-1"],
            layout: {
              grid: {
                columns: 2,
                rows: 3,
                flow: "right-to-left, top-to-bottom"
              },
              placements: [
                {
                  panelId: "p1-1",
                  x: 1,
                  y: 1,
                  w: 2,
                  h: 1
                }
              ]
            }
          }
        }
      ]
    }
  ],
  activeChapterId: "chap-01",
  activePageNumber: 1
};