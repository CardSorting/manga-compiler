import React, { useState, useMemo } from 'react';
import { ProjectSidebar } from './components/ProjectSidebar';
import { PanelCard } from './components/PanelCard';
import { ApiKeySelector } from './components/ApiKeySelector';
import { INITIAL_PROJECT } from './constants';
import { MangaProject, Page, Panel } from './types';
import { Layers, Plus, ChevronLeft, ChevronRight, Save } from 'lucide-react';

const App = () => {
  const [project, setProject] = useState<MangaProject>(INITIAL_PROJECT);
  const [authorized, setAuthorized] = useState(false);

  // Derived state helper for easy access to current structures
  const currentChapterIndex = project.chapters.findIndex(c => c.id === project.activeChapterId);
  const currentChapter = project.chapters[currentChapterIndex];
  
  const currentPageIndex = currentChapter.pages.findIndex(p => p.pageNumber === project.activePageNumber);
  const currentPage = currentChapter.pages[currentPageIndex];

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
    updatedChapters[currentChapterIndex] = { ...currentChapter, pages };
    setProject(prev => ({ ...prev, chapters: updatedChapters }));
  };

  const nextPage = () => {
      if (currentPageIndex < currentChapter.pages.length - 1) {
          setProject(prev => ({...prev, activePageNumber: currentChapter.pages[currentPageIndex + 1].pageNumber}));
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
      if (currentPageIndex > 0) {
        setProject(prev => ({...prev, activePageNumber: currentChapter.pages[currentPageIndex - 1].pageNumber}));
      }
  };

  const exportJSON = () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href",     dataStr);
      downloadAnchorNode.setAttribute("download", project.metadata.title + ".json");
      document.body.appendChild(downloadAnchorNode); // required for firefox
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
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
                disabled={currentPageIndex === 0}
                className="p-2 text-zinc-400 hover:text-white disabled:opacity-30 disabled:hover:text-zinc-400"
            >
                <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-mono text-xs text-zinc-500 w-16 text-center">
                {currentPageIndex + 1} / {currentChapter.pages.length}
            </span>
            <button 
                 onClick={nextPage}
                 className="p-2 text-zinc-400 hover:text-white"
            >
                <ChevronRight className="w-5 h-5" />
            </button>

            <div className="h-4 w-px bg-zinc-800 mx-2" />
            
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