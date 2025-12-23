import React, { useState, useMemo, useRef } from 'react';
import { ProjectSidebar } from './components/ProjectSidebar';
import { PanelCard } from './components/PanelCard';
import { ApiKeySelector } from './components/ApiKeySelector';
import { INITIAL_PROJECT } from './constants';
import { MangaProject, Page, Panel } from './types';
import { Layers, Plus, ChevronLeft, ChevronRight, Save, Upload } from 'lucide-react';

const App = () => {
  const [project, setProject] = useState<MangaProject>(INITIAL_PROJECT);
  const [authorized, setAuthorized] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Derived state helper for easy access to current structures
  // We use fallbacks to ensure the app doesn't crash if state is temporarily inconsistent
  const currentChapterIndex = project.chapters.findIndex(c => c.id === project.activeChapterId);
  const safeChapterIndex = currentChapterIndex === -1 ? 0 : currentChapterIndex;
  const currentChapter = project.chapters[safeChapterIndex] || INITIAL_PROJECT.chapters[0];
  
  const currentPageIndex = currentChapter.pages.findIndex(p => p.pageNumber === project.activePageNumber);
  const safePageIndex = currentPageIndex === -1 ? 0 : currentPageIndex;
  const currentPage = currentChapter.pages[safePageIndex] || currentChapter.pages[0];

  // Handlers for Page Manipulation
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

  const addPanel = () => {
    const newPanel: Panel = {
      panelId: `p-${Date.now()}`,
      panelType: 'action',
      visualDescription: "",
      camera: "medium",
      focus: "character",
      aspectRatio: "1:1"
    };
    
    const updatedPages = currentChapter.pages.map(p => {
      if (p.pageNumber !== currentPage.pageNumber) return p;
      return { ...p, panels: [...p.panels, newPanel] };
    });
    
    updateChapterPages(updatedPages);
  };

  const deletePanel = (panelId: string) => {
    const updatedPages = currentChapter.pages.map(p => {
        if (p.pageNumber !== currentPage.pageNumber) return p;
        return { ...p, panels: p.panels.filter(pan => pan.panelId !== panelId) };
      });
      updateChapterPages(updatedPages);
  };

  const updateChapterPages = (pages: Page[]) => {
    const updatedChapters = [...project.chapters];
    updatedChapters[safeChapterIndex] = { ...currentChapter, pages };
    setProject(prev => ({ ...prev, chapters: updatedChapters }));
  };

  const nextPage = () => {
      if (safePageIndex < currentChapter.pages.length - 1) {
          setProject(prev => ({...prev, activePageNumber: currentChapter.pages[safePageIndex + 1].pageNumber}));
      } else {
          // Add new page
          const newPageNum = currentChapter.pages.length + 1;
          const newPage: Page = {
              pageNumber: newPageNum,
              pageIntent: "Continuation",
              layout: { panelCount: 1, composition: "asymmetrical" },
              panels: []
          };
          const updatedPages = [...currentChapter.pages, newPage];
          updateChapterPages(updatedPages);
          setProject(prev => ({...prev, activePageNumber: newPageNum}));
      }
  };

  const prevPage = () => {
      if (safePageIndex > 0) {
        setProject(prev => ({...prev, activePageNumber: currentChapter.pages[safePageIndex - 1].pageNumber}));
      }
  };

  const exportJSON = () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href",     dataStr);
      downloadAnchorNode.setAttribute("download", project.metadata.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + ".json");
      document.body.appendChild(downloadAnchorNode); // required for firefox
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  };

  const handleImportClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
          try {
              const content = e.target?.result as string;
              const importedData = JSON.parse(content);
              
              // Basic sanitization and default filling
              const safeProject: MangaProject = {
                  ...INITIAL_PROJECT,
                  ...importedData,
                  metadata: {
                      ...INITIAL_PROJECT.metadata,
                      ...(importedData.metadata || {}),
                      visualTone: {
                          ...INITIAL_PROJECT.metadata.visualTone,
                          ...(importedData.metadata?.visualTone || {})
                      }
                  },
                  // Ensure arrays exist
                  characters: Array.isArray(importedData.characters) ? importedData.characters : [],
                  chapters: Array.isArray(importedData.chapters) ? importedData.chapters.map((c: any) => ({
                      ...c,
                      pages: Array.isArray(c.pages) ? c.pages.map((p: any) => ({
                          ...p,
                          panels: Array.isArray(p.panels) ? p.panels.map((pan: any) => ({
                              // Apply defaults for potentially missing UI-specific fields
                              aspectRatio: "1:1",
                              camera: "medium",
                              focus: "character",
                              panelType: "action",
                              visualDescription: "",
                              ...pan
                          })) : []
                      })) : []
                  })) : INITIAL_PROJECT.chapters
              };

              // Validate active pointers
              if (!safeProject.chapters.find(c => c.id === safeProject.activeChapterId)) {
                  safeProject.activeChapterId = safeProject.chapters[0]?.id || "chap-01";
              }
              const activeChap = safeProject.chapters.find(c => c.id === safeProject.activeChapterId);
              if (activeChap) {
                  if (!activeChap.pages.find(p => p.pageNumber === safeProject.activePageNumber)) {
                      safeProject.activePageNumber = activeChap.pages[0]?.pageNumber || 1;
                  }
              }

              setProject(safeProject);
          } catch (err) {
              console.error("Import failed:", err);
              alert("Failed to import project file. Invalid JSON structure.");
          }
      };
      reader.readAsText(file);
      // Reset input
      if (event.target) event.target.value = '';
  };

  return (
    <div className="flex h-screen bg-black text-zinc-100 overflow-hidden">
      <ApiKeySelector onKeySelected={() => setAuthorized(true)} />
      
      <ProjectSidebar project={project} setProject={setProject} />
      
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Bar */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-zinc-950/50 backdrop-blur">
          <div className="flex items-center gap-4">
            <h2 className="font-mono text-sm text-zinc-400">
               {currentChapter.title} <span className="text-zinc-600">/</span> Page {currentPage.pageNumber}
            </h2>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
                onClick={prevPage}
                disabled={safePageIndex === 0}
                className="p-2 text-zinc-400 hover:text-white disabled:opacity-30 disabled:hover:text-zinc-400"
            >
                <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-mono text-xs text-zinc-500 w-16 text-center">
                {safePageIndex + 1} / {currentChapter.pages.length}
            </span>
            <button 
                 onClick={nextPage}
                 className="p-2 text-zinc-400 hover:text-white"
            >
                <ChevronRight className="w-5 h-5" />
            </button>

            <div className="h-4 w-px bg-zinc-800 mx-2" />
            
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".json"
                onChange={handleFileImport}
            />
            
            <button 
                onClick={handleImportClick}
                className="flex items-center gap-2 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded transition-colors"
            >
                <Upload className="w-4 h-4" />
                Import
            </button>

            <button 
                onClick={exportJSON}
                className="flex items-center gap-2 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded transition-colors"
            >
                <Save className="w-4 h-4" />
                Export
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-12 scroll-smooth">
          <div className="max-w-5xl mx-auto space-y-8 pb-20">
            {currentPage.panels.length === 0 ? (
                <div className="text-center py-20 border-2 border-dashed border-zinc-800 rounded-lg">
                    <Layers className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                    <h3 className="text-zinc-400 font-medium">No panels on this page</h3>
                    <p className="text-zinc-600 text-sm mt-2 mb-6">Start composing your page layout.</p>
                    <button 
                        onClick={addPanel}
                        className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-2 rounded-full font-semibold transition-all"
                    >
                        Create First Panel
                    </button>
                </div>
            ) : (
                currentPage.panels.map((panel, idx) => (
                    <PanelCard 
                        key={panel.panelId}
                        index={idx}
                        panel={panel}
                        visualTone={project.metadata.visualTone}
                        characters={project.characters}
                        onUpdate={handlePanelUpdate}
                        onDelete={() => deletePanel(panel.panelId)}
                    />
                ))
            )}

            {/* Add Panel Button at bottom */}
            {currentPage.panels.length > 0 && (
                <button 
                    onClick={addPanel}
                    className="w-full py-4 border-2 border-dashed border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 rounded-lg flex items-center justify-center gap-2 text-zinc-500 hover:text-zinc-300 transition-all group"
                >
                    <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    Add Panel to Page {currentPage.pageNumber}
                </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;