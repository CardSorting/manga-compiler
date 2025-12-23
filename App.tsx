import React, { useState } from 'react';
import { ProjectSidebar } from './components/ProjectSidebar';
import { PanelCard } from './components/PanelCard';
import { MangaPage } from './components/MangaPage';
import { ApiKeySelector } from './components/ApiKeySelector';
import { INITIAL_PROJECT } from './constants';
import { MangaProject, Page, Panel } from './types';
import { generateMangaPage } from './services/geminiService';
import { ChevronLeft, ChevronRight, Upload, X } from 'lucide-react';

const App = () => {
  const [project, setProject] = useState<MangaProject>(INITIAL_PROJECT);
  const [authorized, setAuthorized] = useState(false);
  const [selectedPanelId, setSelectedPanelId] = useState<string | null>(null);
  
  // Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState<string | null>(null);

  // Derived state helpers
  const currentChapterIndex = project.chapters.findIndex(c => c.id === project.activeChapterId);
  const safeChapterIndex = currentChapterIndex === -1 ? 0 : currentChapterIndex;
  const currentChapter = project.chapters[safeChapterIndex] || INITIAL_PROJECT.chapters[0];
  
  const currentPageIndex = currentChapter.pages.findIndex(p => p.pageNumber === project.activePageNumber);
  const safePageIndex = currentPageIndex === -1 ? 0 : currentPageIndex;
  const currentPage = currentChapter.pages[safePageIndex] || currentChapter.pages[0];

  const activePanel = currentPage.panels.find(p => p.panelId === selectedPanelId);
  // Defensive access to placements
  const activePlacement = currentPage.pageAssembly?.layout?.placements?.find(p => p.panelId === selectedPanelId);

  // Handlers
  const handlePanelUpdate = (updatedPanel: Panel) => {
    const updatedPages = currentChapter.pages.map(p => {
      if (p.pageNumber !== currentPage.pageNumber) return p;
      return {
        ...p,
        panels: p.panels.map(pan => pan.panelId === updatedPanel.panelId ? updatedPanel : pan)
      };
    });
    updateChapterPages(updatedPages);
  };

  const handlePlacementUpdate = (w: number, h: number) => {
    if (!selectedPanelId) return;
    const updatedPages = currentChapter.pages.map(p => {
      if (p.pageNumber !== currentPage.pageNumber) return p;
      
      const currentAssembly = p.pageAssembly || { layout: { placements: [] } };
      const currentLayout = currentAssembly.layout || { placements: [] };
      const currentPlacements = currentLayout.placements || [];

      return {
        ...p,
        pageAssembly: {
            ...currentAssembly,
            layout: {
                ...currentLayout,
                placements: currentPlacements.map(pl => 
                    pl.panelId === selectedPanelId ? { ...pl, w, h } : pl
                )
            }
        }
      };
    });
    updateChapterPages(updatedPages);
  };

  const addPanel = () => {
    const newId = `p-${Date.now()}`;
    const newPanel: Panel = {
      panelId: newId,
      panelType: 'action',
      visualDescription: "",
      camera: "medium",
      focus: "character",
      motion: "static",
      dialogue: { type: "none", text: "", tone: "neutral" },
      symbolicLayer: { present: false, notes: "" }
    };

    const newPlacement = {
        panelId: newId,
        x: 1, // Logic to find next available slot could go here
        y: 1,
        w: 1,
        h: 1
    };
    
    const updatedPages = currentChapter.pages.map(p => {
      if (p.pageNumber !== currentPage.pageNumber) return p;
      
      const currentAssembly = p.pageAssembly || { readingOrder: [], layout: { placements: [] } };
      const currentLayout = currentAssembly.layout || { placements: [] };

      return { 
          ...p, 
          panels: [...p.panels, newPanel],
          pageAssembly: {
              ...currentAssembly,
              readingOrder: [...(currentAssembly.readingOrder || []), newId],
              layout: {
                  ...currentLayout,
                  placements: [...(currentLayout.placements || []), newPlacement]
              }
          }
      };
    });
    
    updateChapterPages(updatedPages);
    setSelectedPanelId(newPanel.panelId);
  };

  const deletePanel = (panelId: string) => {
    const updatedPages = currentChapter.pages.map(p => {
        if (p.pageNumber !== currentPage.pageNumber) return p;
        
        const currentAssembly = p.pageAssembly || { readingOrder: [], layout: { placements: [] } };
        const currentLayout = currentAssembly.layout || { placements: [] };

        return { 
            ...p, 
            panels: p.panels.filter(pan => pan.panelId !== panelId),
            pageAssembly: {
                ...currentAssembly,
                readingOrder: (currentAssembly.readingOrder || []).filter(id => id !== panelId),
                layout: {
                    ...currentLayout,
                    placements: (currentLayout.placements || []).filter(pl => pl.panelId !== panelId)
                }
            }
        };
      });
      updateChapterPages(updatedPages);
      if (selectedPanelId === panelId) setSelectedPanelId(null);
  };

  const updateChapterPages = (pages: Page[]) => {
    const updatedChapters = [...project.chapters];
    updatedChapters[safeChapterIndex] = { ...currentChapter, pages };
    setProject(prev => ({ ...prev, chapters: updatedChapters }));
  };

  // Full Page Generation Handler
  const handleGeneratePage = async () => {
    const loadingPages = currentChapter.pages.map(p => 
        p.pageNumber === currentPage.pageNumber ? { ...p, isGeneratingFullPage: true } : p
    );
    updateChapterPages(loadingPages);

    try {
        const result = await generateMangaPage(
            currentPage, 
            project.metadata.visualTone, 
            project.characters,
            project.assertion
        );

        if (result) {
            const successPages = currentChapter.pages.map(p => 
                p.pageNumber === currentPage.pageNumber ? { 
                    ...p, 
                    isGeneratingFullPage: false, 
                    fullPageImageUrl: result.imageUrl,
                    generatedAspectRatio: result.aspectRatio 
                } : p
            );
            updateChapterPages(successPages);
        } else {
             const failPages = currentChapter.pages.map(p => 
                p.pageNumber === currentPage.pageNumber ? { ...p, isGeneratingFullPage: false } : p
            );
            updateChapterPages(failPages);
            alert("Failed to generate page image.");
        }
    } catch (e) {
        console.error(e);
        const failPages = currentChapter.pages.map(p => 
            p.pageNumber === currentPage.pageNumber ? { ...p, isGeneratingFullPage: false } : p
        );
        updateChapterPages(failPages);
        alert("Error during page generation.");
    }
  };

  const nextPage = () => {
      if (safePageIndex < currentChapter.pages.length - 1) {
          setProject(prev => ({...prev, activePageNumber: currentChapter.pages[safePageIndex + 1].pageNumber}));
          setSelectedPanelId(null);
      } else {
          const newPageNum = currentChapter.pages.length + 1;
          const newPage: Page = {
              pageNumber: newPageNum,
              pageType: 'composite',
              pageIntent: "Continuation",
              panels: [],
              pageAssembly: {
                  mode: 'merge',
                  canvas: { aspectRatio: "B5_manga", bleed: '3mm' },
                  readingOrder: [],
                  layout: { grid: { columns: 2, rows: 3, flow: 'RTL' }, placements: [] }
              }
          };
          const updatedPages = [...currentChapter.pages, newPage];
          updateChapterPages(updatedPages);
          setProject(prev => ({...prev, activePageNumber: newPageNum}));
          setSelectedPanelId(null);
      }
  };

  const prevPage = () => {
      if (safePageIndex > 0) {
        setProject(prev => ({...prev, activePageNumber: currentChapter.pages[safePageIndex - 1].pageNumber}));
        setSelectedPanelId(null);
      }
  };

  const handleImportSubmit = () => {
      setImportError(null);
      try {
          const importedData = JSON.parse(importText);
          
          // Robust normalization to ensure PageAssembly structure always exists
          const safeProject: MangaProject = {
              ...INITIAL_PROJECT,
              ...importedData,
              metadata: { ...INITIAL_PROJECT.metadata, ...(importedData.metadata || {}) },
              chapters: (importedData.chapters || []).map((c: any) => ({
                  ...c,
                  pages: (c.pages || []).map((p: any) => {
                      const panels = p.panels || [];
                      // Create a default assembly based on panel data if missing
                      const defaultAssembly = {
                          mode: 'merge',
                          canvas: { aspectRatio: 'B5_manga', bleed: '3mm' },
                          readingOrder: panels.map((pan: any) => pan.panelId),
                          layout: {
                              grid: { columns: 2, rows: 3, flow: 'RTL' },
                              placements: panels.map((pan: any) => ({
                                  panelId: pan.panelId,
                                  w: pan.colSpan || 1,
                                  h: pan.rowSpan || 1,
                                  x: 1, y: 1
                              }))
                          }
                      };

                      return {
                          ...p,
                          // Deep merge to ensure layout structure exists even if empty object passed
                          pageAssembly: {
                              ...defaultAssembly,
                              ...(p.pageAssembly || {}),
                              layout: {
                                  ...defaultAssembly.layout,
                                  ...(p.pageAssembly?.layout || {}),
                                  placements: p.pageAssembly?.layout?.placements || defaultAssembly.layout.placements
                              }
                          }
                      };
                  })
              }))
          };

          if (safeProject.chapters.length > 0) {
             safeProject.activeChapterId = safeProject.chapters[0].id;
             safeProject.activePageNumber = safeProject.chapters[0].pages[0]?.pageNumber || 1;
          }
          
          setProject(safeProject);
          setShowImportModal(false);
          setImportText("");
          setSelectedPanelId(null);
      } catch (err: any) {
          console.error(err);
          setImportError(err.message || "Invalid JSON structure.");
      }
  };

  return (
    <div className="flex h-screen bg-black text-zinc-100 overflow-hidden">
      <ApiKeySelector onKeySelected={() => setAuthorized(true)} />
      
      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl w-full max-w-2xl flex flex-col h-[80vh] md:h-[600px]">
                <div className="p-4 border-b border-zinc-800 flex justify-between items-center">
                    <h3 className="font-bold text-white flex items-center gap-2">
                        <Upload className="w-4 h-4" /> Import Project JSON
                    </h3>
                    <button onClick={() => setShowImportModal(false)} className="text-zinc-500 hover:text-white transition-colors">
                        <X className="w-5 h-5"/>
                    </button>
                </div>
                <div className="p-4 flex-1 overflow-hidden flex flex-col">
                     <p className="text-sm text-zinc-400 mb-2">Paste JSON below:</p>
                     <textarea 
                        className="flex-1 w-full bg-zinc-950 border border-zinc-800 rounded p-4 font-mono text-xs text-zinc-300 focus:border-purple-500 outline-none resize-none"
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder='{ ... }'
                        spellCheck={false}
                     />
                     {importError && (
                         <div className="text-red-400 text-xs mt-2 font-mono bg-red-900/20 p-2 rounded border border-red-900/50">
                             {importError}
                         </div>
                     )}
                </div>
                <div className="p-4 border-t border-zinc-800 flex justify-end gap-2 bg-zinc-900/50">
                    <button onClick={() => setShowImportModal(false)} className="px-4 py-2 text-zinc-400 hover:text-white text-sm">Cancel</button>
                    <button onClick={handleImportSubmit} className="px-4 py-2 bg-purple-600 text-white rounded text-sm font-semibold">Import</button>
                </div>
            </div>
        </div>
      )}

      {/* Left Sidebar */}
      <ProjectSidebar project={project} setProject={setProject} />
      
      {/* Center Canvas Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative bg-zinc-950">
        <header className="h-14 shrink-0 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-900">
            <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-zinc-500 uppercase tracking-wider">
                    {currentChapter.title} / P.{currentPage.pageNumber}
                </span>
            </div>
            
            <div className="flex items-center gap-2">
                <button 
                    onClick={prevPage}
                    disabled={safePageIndex === 0}
                    className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 disabled:opacity-30"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="font-mono text-xs text-zinc-400 w-12 text-center">
                    {safePageIndex + 1}/{currentChapter.pages.length}
                </span>
                <button 
                    onClick={nextPage}
                    className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
                <div className="h-4 w-px bg-zinc-700 mx-2" />
                <button onClick={() => setShowImportModal(true)} className="text-zinc-400 hover:text-white"><Upload className="w-4 h-4"/></button>
            </div>
        </header>

        <MangaPage 
            page={currentPage} 
            selectedPanelId={selectedPanelId}
            onSelectPanel={setSelectedPanelId}
            onAddPanel={addPanel}
            onGeneratePage={handleGeneratePage}
        />
      </main>

      {/* Right Sidebar Inspector */}
      <div className="w-80 border-l border-zinc-800 bg-zinc-950 h-full overflow-hidden flex flex-col">
          {activePanel ? (
              <PanelCard 
                  panel={activePanel}
                  placement={activePlacement}
                  index={currentPage.panels.findIndex(p => p.panelId === activePanel.panelId)}
                  visualTone={project.metadata.visualTone}
                  characters={project.characters}
                  onUpdate={handlePanelUpdate}
                  onUpdatePlacement={handlePlacementUpdate}
                  onDelete={() => deletePanel(activePanel.panelId)}
              />
          ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 p-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center mb-4">
                      <Upload className="w-6 h-6 rotate-180" /> {/* Just using an icon */}
                  </div>
                  <p className="text-sm font-medium text-zinc-500">No Panel Selected</p>
                  <p className="text-xs text-zinc-700 mt-2">Select a panel on the canvas to edit properties, layout, or generate images.</p>
              </div>
          )}
      </div>
    </div>
  );
};

export default App;