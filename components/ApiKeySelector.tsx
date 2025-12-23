import React, { useEffect, useState } from 'react';
import { Key, ExternalLink, AlertTriangle } from 'lucide-react';

interface ApiKeySelectorProps {
  onKeySelected: () => void;
}

export const ApiKeySelector: React.FC<ApiKeySelectorProps> = ({ onKeySelected }) => {
  const [hasKey, setHasKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const checkKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      const selected = await aistudio.hasSelectedApiKey();
      setHasKey(selected);
      if (selected) {
        onKeySelected();
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    checkKey();
  }, [onKeySelected]);

  const handleSelectKey = async () => {
    setError(null);
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      try {
        await aistudio.openSelectKey();
        // Assume success after the dialog flow closes/resolves
        setHasKey(true);
        onKeySelected();
      } catch (e: any) {
        console.error(e);
        if (e.message && e.message.includes("Requested entity was not found")) {
           setError("Project not found. Please select a valid paid GCP project.");
        } else {
           setError("Failed to select API key. Please try again.");
        }
      }
    }
  };

  if (loading) return null; // Or a subtle spinner
  if (hasKey) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl p-8 text-center space-y-6">
        <div className="mx-auto w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center border border-zinc-700">
          <Key className="w-8 h-8 text-purple-400" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white tracking-tight">API Access Required</h2>
          <p className="text-zinc-400 text-sm leading-relaxed">
            MangaForge uses <strong>gemini-3-pro-image-preview</strong> for high-fidelity manga generation. 
            You must select a billing-enabled Google Cloud project to proceed.
          </p>
        </div>

        {error && (
            <div className="bg-red-900/20 border border-red-800 text-red-300 px-4 py-3 rounded text-sm flex items-center gap-2 text-left">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
            </div>
        )}

        <button
          onClick={handleSelectKey}
          className="w-full py-3 px-4 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-md transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20"
        >
          Select Google Cloud Project
        </button>

        <div className="pt-4 border-t border-zinc-800">
            <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noreferrer"
                className="text-xs text-zinc-500 hover:text-purple-400 flex items-center justify-center gap-1 transition-colors"
            >
                View Billing Documentation <ExternalLink className="w-3 h-3" />
            </a>
        </div>
      </div>
    </div>
  );
};