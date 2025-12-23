import React, { useState, useMemo } from 'react';
import { Page } from '../types';
import { Plus, Loader2, Sparkles, Layout, Eye, FileText, Download } from 'lucide-react';

interface MangaPageProps {
  page: Page;
  selectedPanelId: string | null;
  onSelectPanel: (panelId: string) => void;
  onAddPanel: () => void;
  onGeneratePage: () => void;
}

export const MangaPage: React.FC<MangaPageProps> = ({ 
  page, 
  selectedPanelId, 
  onSelectPanel,
  onAddPanel,
  onGeneratePage
}) => {
  const [viewMode, setViewMode] = useState<'storyboard' | 'preview'>('storyboard');

  const hasFullPage = !!page.fullPageImageUrl;
  const isGenerating = page.isGeneratingFullPage;
  // Safely access placements
  const placements = page.pageAssembly?.layout?.placements || [];

  // Auto-switch to preview if generation completes
  React.useEffect(() => {
    if (hasFullPage && !isGenerating) {
        setViewMode('preview');
    }
  }, [hasFullPage, isGenerating]);

  // Calculate Aspect Ratio string for CSS
  const aspectRatioStyle = useMemo(() => {
    if (page.generatedAspectRatio) {
        return page.generatedAspectRatio.replace(':', ' / ');
    }
    const totalUnits = placements.reduce((acc, p) => acc + (p.w * p.h), 0);
    const estimatedHeight = Math.max(totalUnits / 2, 2); 
    const ratioVal = 2 / estimatedHeight; 
    
    const supportedRatios = [
        { id: "16 / 9", val: 1.77 },
        { id: "4 / 3", val: 1.33 },
        { id: "1 / 1", val: 1.0 },
        { id: "3 / 4", val: 0.75 },
        { id: "9 / 16", val: 0.56 }
    ];
    const bestFit = supportedRatios.reduce((prev, curr) => 
        Math.abs(curr.val - ratioVal) < Math.abs(prev.val - ratioVal) ? curr : prev
    );
    return bestFit.id;
  }, [placements, page.generatedAspectRatio]);

  const handleDownload = () => {
    if (page.fullPageImageUrl) {
        const link = document.createElement('a');
        link.href = page.fullPageImageUrl;
        link.download = `manga-page-${page.pageNumber}-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  };

  return (
    <div className="flex flex-col items-center py-8 px-4 bg-zinc-900/50 min-h-full overflow-y-auto">
        
        {/* Toolbar */}
        <div className="w-full max-w-[600px] flex justify-between items-center mb-4">
             <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800">
                <button
                    onClick={() => setViewMode('storyboard')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-all ${viewMode === 'storyboard' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                    <Layout className="w-3 h-3" /> Storyboard
                </button>
                <button
                    onClick={() => setViewMode('preview')}
                    disabled={!hasFullPage && !isGenerating}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-all ${viewMode === 'preview' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300 disabled:opacity-30'}`}
                >
                    <Eye className="w-3 h-3" /> Render
                </button>
             </div>

             <div className="flex items-center gap-2">
                {hasFullPage && !isGenerating && (
                    <button
                        onClick={handleDownload}
                        className="flex items-center justify-center w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 hover:bg-zinc-700 text-zinc-300 transition-colors"
                        title="Download Page Image"
                    >
                        <Download className="w-4 h-4" />
                    </button>
                )}

                <button
                    onClick={onGeneratePage}
                    disabled={isGenerating || page.panels.length === 0}
                    className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-lg shadow-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
                >
                    {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    {isGenerating ? 'Rendering Page...' : 'Generate Page'}
                </button>
             </div>
        </div>

        <div 
            className="bg-white text-black shadow-2xl relative transition-all duration-500 ease-in-out"
            style={{
                width: '100%',
                maxWidth: '600px',
                aspectRatio: aspectRatioStyle, 
                padding: viewMode === 'preview' ? 0 : '2rem',
                backgroundColor: 'white'
            }}
        >
            {/* View Mode: PREVIEW (Rendered Image) */}
            {viewMode === 'preview' && (
                 <div className="absolute inset-0 w-full h-full">
                     {hasFullPage && (
                         <img 
                            src={page.fullPageImageUrl} 
                            alt="Full assembled page" 
                            className="w-full h-full object-cover"
                         />
                     )}
                     
                     {/* Overlay Text Bubbles */}
                     <div className="absolute inset-0 p-[2rem] grid grid-cols-2 gap-3 content-start auto-rows-min pointer-events-none">
                        {page.panels.map((panel) => {
                             const placement = placements.find(p => p.panelId === panel.panelId) || { w: 1, h: 1 };
                             return (
                                 <div 
                                    key={`overlay-${panel.panelId}`}
                                    style={{
                                        gridColumn: `span ${placement.w}`,
                                        gridRow: `span ${placement.h}`,
                                        minHeight: '150px'
                                    }}
                                    className="relative"
                                 >
                                    {panel.dialogue && panel.dialogue.text && panel.dialogue.type !== 'none' && (
                                        <div className={`
                                            absolute z-20 bg-white border-2 border-black p-2 text-[10px] font-medium leading-tight text-center shadow-lg max-w-[90%]
                                            ${panel.dialogue.type === 'caption' ? 'bottom-2 left-2 right-2 border-2 bg-white text-left px-3 py-2' : 'rounded-[50%] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-3'}
                                        `}>
                                            {panel.dialogue.text}
                                        </div>
                                    )}
                                 </div>
                             );
                        })}
                     </div>

                     {isGenerating && (
                         <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center text-white z-50">
                             <Loader2 className="w-8 h-8 animate-spin mb-2" />
                             <span className="text-sm font-mono animate-pulse">Generative Model Processing...</span>
                         </div>
                     )}
                 </div>
            )}

            {/* View Mode: STORYBOARD (Wireframes) */}
            <div 
                className={`grid grid-cols-2 gap-3 w-full h-full content-start auto-rows-min ${viewMode === 'preview' ? 'hidden' : ''}`}
            >
                {page.panels.map((panel, idx) => {
                    const placement = placements.find(p => p.panelId === panel.panelId) || { w: 1, h: 1 };
                    return (
                        <div 
                            key={panel.panelId}
                            onClick={() => onSelectPanel(panel.panelId)}
                            className={`
                                relative border-2 transition-all cursor-pointer group overflow-hidden bg-gray-50 flex flex-col p-3
                                ${selectedPanelId === panel.panelId ? 'border-purple-600 ring-2 ring-purple-600/20 z-10' : 'border-black hover:border-gray-600'}
                            `}
                            style={{
                                gridColumn: `span ${placement.w}`,
                                gridRow: `span ${placement.h}`,
                                minHeight: '150px'
                            }}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-mono font-bold uppercase bg-black text-white px-1.5 py-0.5">
                                    Panel {idx + 1}
                                </span>
                                <span className="text-[9px] font-mono text-gray-500 uppercase">
                                    {panel.camera} • {panel.panelType}
                                </span>
                            </div>
                            
                            <div className="flex-1 overflow-hidden relative">
                                {panel.visualDescription ? (
                                    <p className="text-[10px] text-gray-800 leading-snug font-serif italic">
                                        "{panel.visualDescription}"
                                    </p>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-300">
                                        <FileText className="w-6 h-6 mb-1" />
                                        <span className="text-[9px]">Empty Description</span>
                                    </div>
                                )}
                            </div>

                            {/* Dialogue Preview in Wireframe */}
                            {panel.dialogue && panel.dialogue.text && panel.dialogue.type !== 'none' && (
                                <div className={`
                                    mt-2 border border-gray-300 bg-white p-1.5 text-[9px] text-gray-600 leading-tight
                                    ${panel.dialogue.type === 'thought' ? 'border-dashed' : ''}
                                    ${panel.dialogue.type === 'caption' ? 'bg-gray-100 border-none' : ''}
                                `}>
                                    <span className="font-bold text-[8px] uppercase text-gray-400 block mb-0.5">{panel.dialogue.type}</span>
                                    {panel.dialogue.text}
                                </div>
                            )}
                            
                            {/* Selection Indicator Overlay */}
                            <div className={`absolute inset-0 bg-purple-500/5 pointer-events-none transition-opacity ${selectedPanelId === panel.panelId ? 'opacity-100' : 'opacity-0'}`} />
                        </div>
                    );
                })}

                {/* Add Panel Placeholder */}
                <button 
                    onClick={onAddPanel}
                    className="border-2 border-dashed border-gray-300 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-600 text-gray-300 flex flex-col items-center justify-center min-h-[150px] transition-all rounded"
                >
                    <Plus className="w-8 h-8" />
                    <span className="text-[10px] font-mono mt-2 uppercase">Add Panel</span>
                </button>
            </div>
            
            {/* Page Number */}
            <div className="absolute bottom-2 right-4 text-[10px] font-mono text-gray-400 z-50 mix-blend-difference">
                {page.pageNumber}
            </div>
        </div>
        <div className="mt-4 text-xs text-zinc-500 font-mono">
             {viewMode === 'storyboard' ? `Storyboard Editor • ${page.panels.length} Panels` : `Full Page Preview (${aspectRatioStyle.replace(' / ', ':')})`}
        </div>
    </div>
  );
};