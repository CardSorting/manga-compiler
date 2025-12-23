import React, { useState } from 'react';
import { Panel, VisualTone, Character } from '../types';
import { generatePanelImage } from '../services/geminiService';
import { Wand2, RefreshCw, Image as ImageIcon, Trash2, Maximize2, Download } from 'lucide-react';

interface PanelCardProps {
  panel: Panel;
  index: number;
  visualTone: VisualTone;
  characters: Character[];
  onUpdate: (updatedPanel: Panel) => void;
  onDelete: () => void;
}

export const PanelCard: React.FC<PanelCardProps> = ({ 
  panel, 
  index, 
  visualTone, 
  characters, 
  onUpdate,
  onDelete
}) => {
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    onUpdate({ ...panel, isGenerating: true });
    setError(null);
    try {
      const imageUrl = await generatePanelImage(panel, visualTone, characters);
      if (imageUrl) {
        onUpdate({ ...panel, generatedImageUrl: imageUrl, isGenerating: false });
      } else {
        setError("No image generated. Try adjusting the description.");
        onUpdate({ ...panel, isGenerating: false });
      }
    } catch (e) {
        console.error(e);
      setError("Generation failed. Check API limits or key.");
      onUpdate({ ...panel, isGenerating: false });
    }
  };

  const handleChange = (field: keyof Panel, value: any) => {
    onUpdate({ ...panel, [field]: value });
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden flex flex-col md:flex-row shadow-sm hover:border-zinc-700 transition-colors group">
      {/* Visual Preview Side */}
      <div className={`
        relative bg-zinc-950 flex items-center justify-center border-b md:border-b-0 md:border-r border-zinc-800
        ${panel.aspectRatio === '1:1' ? 'w-full md:w-80 h-80' : ''}
        ${panel.aspectRatio === '16:9' ? 'w-full md:w-96 h-64' : ''}
        ${panel.aspectRatio === '9:16' ? 'w-full md:w-64 h-96' : ''}
        ${panel.aspectRatio === '3:4' ? 'w-full md:w-72 h-96' : ''}
        ${panel.aspectRatio === '4:3' ? 'w-full md:w-80 h-60' : ''}
        shrink-0 transition-all duration-300
      `}>
        {panel.generatedImageUrl ? (
          <div className="relative w-full h-full group/image">
            <img 
              src={panel.generatedImageUrl} 
              alt="Manga Panel" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <a 
                    href={panel.generatedImageUrl} 
                    download={`panel-${index + 1}.png`}
                    className="p-2 bg-zinc-800 rounded-full hover:bg-zinc-700 text-white"
                    title="Download Image"
                >
                    <Download className="w-5 h-5" />
                </a>
                 <button
                    onClick={() => {
                        // Open in new tab
                        const w = window.open("");
                        w?.document.write(`<img src="${panel.generatedImageUrl}" />`);
                    }} 
                    className="p-2 bg-zinc-800 rounded-full hover:bg-zinc-700 text-white"
                    title="View Full Size"
                >
                    <Maximize2 className="w-5 h-5" />
                </button>
            </div>
          </div>
        ) : (
          <div className="text-zinc-700 flex flex-col items-center gap-2 px-4 text-center">
            {panel.isGenerating ? (
              <RefreshCw className="w-8 h-8 animate-spin text-purple-500" />
            ) : (
              <>
                <ImageIcon className="w-8 h-8" />
                <span className="text-xs font-mono uppercase tracking-wider">Empty Panel {index + 1}</span>
              </>
            )}
          </div>
        )}
        
        {/* Panel Number Badge */}
        <div className="absolute top-2 left-2 bg-black/80 backdrop-blur text-xs font-bold px-2 py-1 rounded border border-zinc-800 font-mono text-zinc-300">
          P{index + 1}
        </div>
      </div>

      {/* Controls Side */}
      <div className="flex-1 p-4 md:p-6 flex flex-col gap-4">
        <div className="flex justify-between items-start">
            <div className="flex gap-2">
                <select 
                    value={panel.panelType}
                    onChange={(e) => handleChange('panelType', e.target.value)}
                    className="bg-zinc-800 border-none text-xs rounded px-2 py-1 text-zinc-300 focus:ring-1 focus:ring-purple-500"
                >
                    <option value="establishing">Establishing</option>
                    <option value="action">Action</option>
                    <option value="reaction">Reaction</option>
                    <option value="environmental">Environmental</option>
                    <option value="silent">Silent</option>
                </select>
                 <select 
                    value={panel.aspectRatio}
                    onChange={(e) => handleChange('aspectRatio', e.target.value)}
                    className="bg-zinc-800 border-none text-xs rounded px-2 py-1 text-zinc-300 focus:ring-1 focus:ring-purple-500"
                >
                    <option value="1:1">1:1 Square</option>
                    <option value="3:4">3:4 Portrait</option>
                    <option value="4:3">4:3 Landscape</option>
                    <option value="9:16">9:16 Tall</option>
                    <option value="16:9">16:9 Wide</option>
                </select>
            </div>
            <button 
                onClick={onDelete}
                className="text-zinc-600 hover:text-red-400 transition-colors"
                title="Delete Panel"
            >
                <Trash2 className="w-4 h-4" />
            </button>
        </div>

        <div className="space-y-1">
            <label className="text-xs font-mono text-zinc-500 uppercase">Visual Description</label>
            <textarea 
                className="w-full bg-zinc-950 border border-zinc-800 rounded p-3 text-sm text-zinc-200 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none resize-none h-24 font-sans"
                placeholder="Describe the visual content of the panel..."
                value={panel.visualDescription}
                onChange={(e) => handleChange('visualDescription', e.target.value)}
            />
        </div>

        <div className="grid grid-cols-2 gap-4">
             <div className="space-y-1">
                <label className="text-xs font-mono text-zinc-500 uppercase">Camera</label>
                <select 
                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-300 outline-none"
                    value={panel.camera}
                    onChange={(e) => handleChange('camera', e.target.value)}
                >
                    <option value="wide">Wide</option>
                    <option value="medium">Medium</option>
                    <option value="close-up">Close-up</option>
                    <option value="extreme close-up">Extreme Close-up</option>
                </select>
            </div>
             <div className="space-y-1">
                <label className="text-xs font-mono text-zinc-500 uppercase">Focus</label>
                <select 
                    className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-zinc-300 outline-none"
                    value={panel.focus}
                    onChange={(e) => handleChange('focus', e.target.value)}
                >
                    <option value="character">Character</option>
                    <option value="object">Object</option>
                    <option value="environment">Environment</option>
                    <option value="absence">Absence</option>
                </select>
            </div>
        </div>
        
        {error && <div className="text-xs text-red-400 mt-2">{error}</div>}

        <div className="mt-auto pt-2 flex justify-end">
            <button 
                onClick={handleGenerate}
                disabled={panel.isGenerating}
                className={`
                    flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold transition-all
                    ${panel.isGenerating 
                        ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                        : 'bg-zinc-100 text-black hover:bg-white hover:shadow-[0_0_15px_rgba(255,255,255,0.3)]'}
                `}
            >
                {panel.isGenerating ? 'Rendering...' : (
                    <>
                        <Wand2 className="w-4 h-4" />
                        Generate Panel
                    </>
                )}
            </button>
        </div>
      </div>
    </div>
  );
};