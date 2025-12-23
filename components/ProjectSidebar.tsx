import React from 'react';
import { MangaProject, Character, Chapter } from '../types';
import { Settings, Users, PenTool, BookOpen, Plus, X, Layers } from 'lucide-react';

interface ProjectSidebarProps {
  project: MangaProject;
  setProject: React.Dispatch<React.SetStateAction<MangaProject>>;
}

export const ProjectSidebar: React.FC<ProjectSidebarProps> = ({ project, setProject }) => {
  const handleMetadataChange = (key: string, value: any) => {
    setProject(prev => ({
      ...prev,
      metadata: { ...prev.metadata, [key]: value }
    }));
  };

  const handleToneChange = (key: string, value: string) => {
    setProject(prev => ({
        ...prev,
        metadata: {
            ...prev.metadata,
            visualTone: {
                ...prev.metadata.visualTone,
                [key]: value
            }
        }
    }));
  };

  const addCharacter = () => {
    const newChar: Character = {
        id: `char-${Date.now()}`,
        name: "New Character",
        role: "protagonist",
        visualProfile: {
            ageAppearance: "20s",
            features: "Distinctive hair, sharp eyes",
            styleNotes: "Always detailed eyes"
        }
    };
    setProject(prev => ({...prev, characters: [...prev.characters, newChar]}));
  };

  const updateCharacter = (id: string, field: string, value: any) => {
      setProject(prev => ({
          ...prev,
          characters: prev.characters.map(c => c.id === id ? { ...c, [field]: value } : c)
      }));
  };
  
  const updateCharacterProfile = (id: string, field: string, value: any) => {
      setProject(prev => ({
          ...prev,
          characters: prev.characters.map(c => c.id === id ? { 
              ...c, 
              visualProfile: { ...c.visualProfile, [field]: value }
          } : c)
      }));
  };

  const deleteCharacter = (id: string) => {
      setProject(prev => ({
          ...prev,
          characters: prev.characters.filter(c => c.id !== id)
      }));
  };

  const addChapter = () => {
      const newChapter: Chapter = {
          id: `chap-${Date.now()}`,
          title: "New Chapter",
          chapterAssertion: {
            claim: "New chapter claim",
            relationshipToMainAssertion: "Supporting"
          },
          pages: [
            {
                pageNumber: 1,
                pageType: 'composite',
                pageIntent: "Start",
                panels: [],
                pageAssembly: {
                    mode: 'merge',
                    canvas: {
                        aspectRatio: 'B5_manga',
                        bleed: '3mm'
                    },
                    readingOrder: [],
                    layout: {
                        grid: {
                            columns: 2,
                            rows: 3,
                            flow: 'right-to-left, top-to-bottom'
                        },
                        placements: []
                    }
                }
            }
          ]
      };
      setProject(prev => ({
          ...prev,
          chapters: [...prev.chapters, newChapter],
          activeChapterId: newChapter.id,
          activePageNumber: 1
      }));
  };

  const handleChapterSwitch = (chapterId: string) => {
      setProject(prev => {
          const chapter = prev.chapters.find(c => c.id === chapterId);
          return {
              ...prev,
              activeChapterId: chapterId,
              activePageNumber: chapter?.pages[0]?.pageNumber || 1
          };
      });
  };

  return (
    <div className="w-80 border-r border-zinc-800 h-screen overflow-y-auto bg-zinc-950 flex flex-col">
      <div className="p-6 border-b border-zinc-800">
        <h1 className="text-xl font-bold font-mono tracking-tighter text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-500" />
            MANGA<span className="text-zinc-600">FORGE</span>
        </h1>
      </div>

      <div className="p-4 space-y-8">
        {/* Global Settings */}
        <section>
            <div className="flex items-center gap-2 text-zinc-400 mb-4 text-xs font-mono uppercase tracking-wider">
                <Settings className="w-4 h-4" />
                Metadata
            </div>
            <div className="space-y-4">
                <div>
                    <label className="text-xs text-zinc-500 block mb-1">Title</label>
                    <input 
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-sm text-zinc-200 focus:border-purple-500 outline-none"
                        value={project.metadata.title}
                        onChange={(e) => handleMetadataChange('title', e.target.value)}
                    />
                </div>
                <div>
                    <label className="text-xs text-zinc-500 block mb-1">Author</label>
                    <input 
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-sm text-zinc-200 focus:border-purple-500 outline-none"
                        value={project.metadata.author}
                        onChange={(e) => handleMetadataChange('author', e.target.value)}
                    />
                </div>
                <div>
                    <label className="text-xs text-zinc-500 block mb-1">Notes / Synopsis</label>
                    <textarea 
                        className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-sm text-zinc-200 focus:border-purple-500 outline-none resize-none h-16"
                        value={project.metadata.notes}
                        onChange={(e) => handleMetadataChange('notes', e.target.value)}
                    />
                </div>
            </div>
        </section>

        {/* Chapters */}
        <section>
            <div className="flex items-center justify-between text-zinc-400 mb-4">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider">
                    <Layers className="w-4 h-4" />
                    Chapters
                </div>
                <button onClick={addChapter} className="text-zinc-500 hover:text-white transition-colors">
                    <Plus className="w-4 h-4" />
                </button>
            </div>
            
            <div className="space-y-2 mb-2">
                 {project.chapters.map(c => (
                     <div 
                        key={c.id}
                        onClick={() => handleChapterSwitch(c.id)}
                        className={`p-3 rounded border cursor-pointer transition-colors ${project.activeChapterId === c.id ? 'bg-purple-900/20 border-purple-500/50 text-purple-200' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800'}`}
                     >
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold truncate max-w-[140px]">{c.title}</span>
                            <span className="text-[9px] font-mono bg-black/30 text-zinc-500 px-1.5 py-0.5 rounded">{c.pages.length} Pgs</span>
                        </div>
                     </div>
                 ))}
            </div>
        </section>

        {/* Visual Tone */}
        <section>
            <div className="flex items-center gap-2 text-zinc-400 mb-4 text-xs font-mono uppercase tracking-wider">
                <PenTool className="w-4 h-4" />
                Visual Tone
            </div>
            <div className="space-y-3">
                 <select 
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 outline-none"
                    value={project.metadata.visualTone.linework}
                    onChange={(e) => handleToneChange('linework', e.target.value)}
                >
                    <option value="clean">Linework: Clean</option>
                    <option value="rough">Linework: Rough</option>
                    <option value="expressive">Linework: Expressive</option>
                    <option value="editorial">Linework: Editorial</option>
                </select>
                <select 
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 outline-none"
                    value={project.metadata.visualTone.shading}
                    onChange={(e) => handleToneChange('shading', e.target.value)}
                >
                    <option value="screentone">Shading: Screentone</option>
                    <option value="high-contrast">Shading: High Contrast</option>
                    <option value="soft">Shading: Soft</option>
                    <option value="painterly">Shading: Painterly</option>
                </select>
                 <textarea
                    className="w-full bg-zinc-900 border border-zinc-800 rounded px-2 py-1.5 text-xs text-zinc-300 outline-none resize-none h-20"
                    placeholder="Aesthetic notes (e.g. Gritty, rain-soaked, neon accents)"
                    value={project.metadata.visualTone.aestheticNotes}
                    onChange={(e) => handleToneChange('aestheticNotes', e.target.value)}
                />
            </div>
        </section>

        {/* Characters */}
        <section>
            <div className="flex items-center justify-between text-zinc-400 mb-4">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider">
                    <Users className="w-4 h-4" />
                    Characters
                </div>
                <button onClick={addCharacter} className="text-zinc-500 hover:text-white transition-colors">
                    <Plus className="w-4 h-4" />
                </button>
            </div>
            
            <div className="space-y-4">
                {project.characters.map((char) => (
                    <div key={char.id} className="bg-zinc-900/50 border border-zinc-800 rounded p-3 relative group">
                        <button 
                            onClick={() => deleteCharacter(char.id)}
                            className="absolute top-2 right-2 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <X className="w-3 h-3" />
                        </button>
                        <input 
                            className="bg-transparent text-sm font-bold text-zinc-200 w-full mb-2 outline-none border-b border-transparent focus:border-zinc-700"
                            value={char.name}
                            onChange={(e) => updateCharacter(char.id, 'name', e.target.value)}
                        />
                        <div className="space-y-2">
                            <input 
                                className="w-full bg-black/20 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-400 outline-none"
                                placeholder="Features..."
                                value={char.visualProfile.features}
                                onChange={(e) => updateCharacterProfile(char.id, 'features', e.target.value)}
                            />
                             <input 
                                className="w-full bg-black/20 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-400 outline-none"
                                placeholder="Style Notes..."
                                value={char.visualProfile.styleNotes}
                                onChange={(e) => updateCharacterProfile(char.id, 'styleNotes', e.target.value)}
                            />
                        </div>
                    </div>
                ))}
                {project.characters.length === 0 && (
                    <div className="text-xs text-zinc-600 italic text-center py-4 border border-zinc-800 border-dashed rounded">
                        No characters defined.
                    </div>
                )}
            </div>
        </section>
      </div>
    </div>
  );
};