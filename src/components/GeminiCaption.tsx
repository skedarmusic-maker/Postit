import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function GeminiCaption({ onCaptionGenerated }: { onCaptionGenerated: (caption: string) => void }) {
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('gemini-proxy', {
        body: { prompt }
      });
      
      if (error) throw error;
      
      onCaptionGenerated(data.legenda);
    } catch (err) {
      console.error(err);
      alert("Erro ao gerar legenda");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full bg-slate-800 rounded-xl p-4 border border-slate-700">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-5 h-5 text-purple-400" />
        <h3 className="font-semibold text-slate-200">Cérebro IA</h3>
      </div>
      <div className="flex gap-2">
        <input 
          type="text" 
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: Polimento cristalizado num Civic prata com riscos fundos..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500 transition-colors"
          onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
        />
        <button 
          onClick={handleGenerate}
          disabled={isGenerating || !prompt}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-700 disabled:text-slate-500 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center min-w-[100px]"
        >
          {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : "Gerar"}
        </button>
      </div>
    </div>
  );
}
