import React from 'react';
import { Panel, VisualTone, Character } from '../types';
import { Trash2, LayoutGrid, Type, FileText } from 'lucide-react';

interface PanelEditorProps {
  panel: Panel;
  index: number;
  visualTone: VisualTone;
  characters: Character[];
  onUpdate: (updatedPanel: Panel) => void;
  onDelete: () => void;
}

export const PanelCard: React.FC<PanelEditorProps> = ({ 
  panel, 
  index, 
  onUpdate,
  onDelete
}) => {

  const handleChange = (field: keyof Panel, value: any) => {
    onUpdate({ ...panel, [field]: value });
  };
  
  const handleDialogueChange = (field: string, value: any) => {
      onUpdate({ ...panel, dialogue: { ...panel.dialogue, [field]: value } as any });
  };

  return (
    <div className="h-full flex flex-col bg-zinc-950 border-l border-zinc-800">
      <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
        <h3 className="font-mono text-sm font-bold text-zinc-200">
            Panel {index + 1} Definition
        </h3>
        <button 
            onClick={onDelete}
            className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-900/20 rounded transition-colors"
            title="Delete Panel"
        >
            <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* Definition Section */}
        <div className="space-y-3">
             <label className="text-xs font-mono text-purple-400 uppercase flex items-center gap-2">
                 <FileText className="w-3 h-3" />
                 Visual Description
             </label>
             <textarea 
                className="w-full bg-zinc-900 border border-zinc-800 rounded p-3 text-sm text-zinc-200 focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none resize-none h-32"
                placeholder="Describe what is happening in this panel..."
                value={panel.visualDescription}
                onChange={(e) => handleChange('visualDescription', e.target.value)}
            />
            
            <div className="grid grid-cols-2 gap-3">
                <div>
                     <label className="text-[10px] text-zinc-500 uppercase block mb-1">Type</label>
                     <select 
                        value={panel.panelType}
                        onChange={(e) => handleChange('panelType', e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300"
                    >
                        <option value="action">Action</option>
                        <option value="reaction">Reaction</option>
                        <option value="establishing">Establishing</option>
                        <option value="detail">Detail</option>
                    </select>
                </div>
                <div>
                     <label className="text-[10px] text-zinc-500 uppercase block mb-1">Camera</label>
                     <select 
                        value={panel.camera}
                        onChange={(e) => handleChange('camera', e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300"
                    >
                        <option value="medium">Medium</option>
                        <option value="wide">Wide</option>
                        <option value="close-up">Close Up</option>
                        <option value="extreme close-up">X-Close Up</option>
                    </select>
                </div>
            </div>
        </div>

        <hr className="border-zinc-800" />

        {/* Layout Section */}
        <div className="space-y-3">
             <label className="text-xs font-mono text-zinc-400 uppercase flex items-center gap-2">
                 <LayoutGrid className="w-3 h-3" />
                 Layout Size
             </label>
             <div className="grid grid-cols-2 gap-3">
                <div>
                    <label className="text-[10px] text-zinc-500 uppercase block mb-1">Width (Cols)</label>
                    <div className="flex gap-1 bg-zinc-900 rounded p-1 border border-zinc-800">
                        {[1, 2].map(span => (
                            <button
                                key={span}
                                onClick={() => handleChange('colSpan', span)}
                                className={`flex-1 text-xs py-1 rounded ${panel.colSpan === span ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                {span}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="text-[10px] text-zinc-500 uppercase block mb-1">Height (Rows)</label>
                    <div className="flex gap-1 bg-zinc-900 rounded p-1 border border-zinc-800">
                        {[1, 2, 3].map(span => (
                            <button
                                key={span}
                                onClick={() => handleChange('rowSpan', span)}
                                className={`flex-1 text-xs py-1 rounded ${panel.rowSpan === span ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                {span}
                            </button>
                        ))}
                    </div>
                </div>
             </div>
        </div>

        <hr className="border-zinc-800" />

        {/* Dialogue Section */}
        <div className="space-y-3">
             <label className="text-xs font-mono text-zinc-400 uppercase flex items-center gap-2">
                 <Type className="w-3 h-3" />
                 Lettering
             </label>
             <select 
                value={panel.dialogue?.type || 'none'}
                onChange={(e) => handleDialogueChange('type', e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 mb-2"
            >
                <option value="none">No Text</option>
                <option value="spoken">Speech Bubble</option>
                <option value="thought">Thought Bubble</option>
                <option value="caption">Caption Box</option>
            </select>
            
            {(!panel.dialogue || panel.dialogue.type !== 'none') && (
                <textarea 
                    className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-xs text-zinc-200 outline-none resize-none h-20"
                    placeholder="Enter dialogue..."
                    value={panel.dialogue?.text || ''}
                    onChange={(e) => handleDialogueChange('text', e.target.value)}
                />
            )}
        </div>

      </div>
    </div>
  );
};