import React, { useState } from 'react';
import { Page, Panel } from '../types';
import { Plus, Image as ImageIcon, Loader2, Sparkles, Layout, Eye } from 'lucide-react';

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
  const [viewMode, setViewMode] = useState<'grid' | 'full'>('grid');

  // If we have a full page image, default to showing it unless user explicitly wants grid
  const hasFullPage = !!page.fullPageImageUrl;
  const isGenerating = page.isGeneratingFullPage;

  return (
    <div className="flex flex-col items-center py-8 px-4 bg-zinc-900/50 min-h-full overflow-y-auto">
        
        {/* Toolbar */}
        <div className="w-full max-w-[600px] flex justify-between items-center mb-4">
             <div className="flex bg-zinc-900 rounded-lg p-1 border border-zinc-800">
                <button
                    onClick={() => setViewMode('grid')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-all ${viewMode === 'grid' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                >
                    <Layout className="w-3 h-3" /> Layout
                </button>
                <button
                    onClick={() => setViewMode('full')}
                    disabled={!hasFullPage && !isGenerating}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-all ${viewMode === 'full' ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300 disabled:opacity-30'}`}
                >
                    <Eye className="w-3 h-3" /> Preview
                </button>
             </div>

             <button
                onClick={onGeneratePage}
                disabled={isGenerating || page.panels.length === 0}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-lg shadow-purple-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95"
             >
                {isGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                {isGenerating ? 'Assembling Page...' : 'Generate Full Page'}
             </button>
        </div>

        <div 
            className="bg-white text-black shadow-2xl relative transition-transform duration-300"
            style={{
                width: '100%',
                maxWidth: '600px',
                aspectRatio: '3 / 4', // Standard manga page ratio (closer to B4/A4)
                padding: viewMode === 'full' ? 0 : '2rem',
                backgroundColor: 'white'
            }}
        >
            {/* View Mode: FULL GENERATED IMAGE */}
            {viewMode === 'full' && (hasFullPage || isGenerating) && (
                 <div className="absolute inset-0 w-full h-full">
                     {hasFullPage && (
                         <img 
                            src={page.fullPageImageUrl} 
                            alt="Full assembled page" 
                            className="w-full h-full object-cover"
                         />
                     )}
                     
                     {/* Overlay Text Bubbles on top of the generated image */}
                     {/* We use the same grid structure but invisible panels to position text correctly */}
                     <div className="absolute inset-0 p-[2rem] grid grid-cols-2 gap-3 content-start auto-rows-min pointer-events-none">
                        {page.panels.map((panel) => (
                             <div 
                                key={`overlay-${panel.panelId}`}
                                style={{
                                    gridColumn: `span ${panel.colSpan || 1}`,
                                    gridRow: `span ${panel.rowSpan || 1}`,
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
                        ))}
                     </div>

                     {isGenerating && (
                         <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center text-white z-50">
                             <Loader2 className="w-8 h-8 animate-spin mb-2" />
                             <span className="text-sm font-mono animate-pulse">Consulting the artist...</span>
                         </div>
                     )}
                 </div>
            )}

            {/* View Mode: GRID EDITOR */}
            <div 
                className={`grid grid-cols-2 gap-3 w-full h-full content-start auto-rows-min ${viewMode === 'full' ? 'hidden' : ''}`}
            >
                {page.panels.map((panel, idx) => (
                    <div 
                        key={panel.panelId}
                        onClick={() => onSelectPanel(panel.panelId)}
                        className={`
                            relative border-2 transition-all cursor-pointer group overflow-hidden bg-gray-50
                            ${selectedPanelId === panel.panelId ? 'border-purple-600 ring-2 ring-purple-600/20 z-10' : 'border-black hover:border-gray-600'}
                        `}
                        style={{
                            gridColumn: `span ${panel.colSpan || 1}`,
                            gridRow: `span ${panel.rowSpan || 1}`,
                            minHeight: '150px'
                        }}
                    >
                        {panel.generatedImageUrl ? (
                            <img 
                                src={panel.generatedImageUrl} 
                                alt={panel.visualDescription}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-gray-400 gap-2">
                                {panel.isGenerating ? (
                                    <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                                ) : (
                                    <>
                                        <ImageIcon className="w-6 h-6" />
                                        <span className="text-[10px] font-mono text-center uppercase leading-tight">
                                            Panel {idx + 1}<br/>
                                            {panel.panelType}
                                        </span>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Dialogue Overlay Preview */}
                        {panel.dialogue && panel.dialogue.text && panel.dialogue.type !== 'none' && (
                            <div className={`
                                absolute z-20 bg-white border border-black p-2 text-[10px] font-medium leading-tight text-center shadow-sm max-w-[80%]
                                ${panel.dialogue.type === 'caption' ? 'bottom-0 left-0 right-0 border-x-0 border-b-0 bg-white/90 rounded-none text-left px-2' : 'rounded-[50%] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'}
                            `}>
                                {panel.dialogue.text}
                            </div>
                        )}
                        
                        {/* Selection Indicator Overlay */}
                        <div className={`absolute inset-0 bg-purple-500/10 pointer-events-none transition-opacity ${selectedPanelId === panel.panelId ? 'opacity-100' : 'opacity-0'}`} />
                    </div>
                ))}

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
             {viewMode === 'grid' ? `Canvas Editor • ${page.panels.length} Panels` : 'Full Page Preview (Gemini 3 Pro)'}
        </div>
    </div>
  );
};