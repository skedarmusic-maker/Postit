import { useState, useEffect } from 'react';
import UploadWatermark from '../components/UploadWatermark';
import GeminiCaption from '../components/GeminiCaption';
import ScheduleList from '../components/ScheduleList';
import { supabase } from '../lib/supabase';

// Helper for UI only
const generateObjectUrl = (file: File) => URL.createObjectURL(file);

export default function Dashboard() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [posts, setPosts] = useState<any[]>([]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchProfile();
    fetchPosts();
  }, []);

  const fetchProfile = async () => {
    // Para simplificar no MVP, buscamos o primeiro profile logado ou fallback
    const { data: { user } } = await supabase.auth.getUser();
    if(user) {
      const { data } = await supabase.from('profiles').select('logo_url').eq('user_id', user.id).single();
      if(data) setLogoUrl(data.logo_url);
    }
  };

  const fetchPosts = async () => {
    const { data } = await supabase.from('posts').select('*').order('data_programada', { ascending: true });
    if(data) setPosts(data);
  };

  const submitPost = async () => {
    if (selectedFiles.length === 0) return alert("Adicione pelo menos 1 imagem");
    if (!caption) return alert("Gere ou escreva uma legenda");
    if (!scheduleDate) return alert("Defina uma data e hora para agendar");

    setIsPublishing(true);
    try {
      // 1. Upload to Storage
      const file = selectedFiles[0]; // Simplified to single image MVP
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { error: uploadErr } = await supabase.storage.from('postit-images').upload(`public/${fileName}`, file);
      
      if (uploadErr) throw uploadErr;

      const { data: publicUrlData } = supabase.storage.from('postit-images').getPublicUrl(`public/${fileName}`);
      const imageUrl = publicUrlData.publicUrl;

      // 2. Insert to DB
      const localDateIso = new Date(scheduleDate).toISOString();
      
      const { error: insertErr } = await supabase.from('posts').insert({
        imagem_url: imageUrl,
        legenda: caption,
        data_programada: localDateIso,
        status: 'agendado'
      });

      if (insertErr) throw insertErr;

      alert("Agendamento criado com sucesso!");
      setSelectedFiles([]);
      setCaption("");
      setScheduleDate("");
      fetchPosts();
    } catch (err) {
      console.error(err);
      alert("Erro ao postar");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100">Postagem Instantânea</h1>
        <p className="text-slate-400">Automatize o Instagram da sua empresa de estética.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Lado Esquerdo - Criação */}
        <div className="space-y-6">
          <UploadWatermark logoUrl={logoUrl} onImagesProcessed={setSelectedFiles} />
          
          {selectedFiles.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {selectedFiles.map((f, i) => (
                <img key={i} src={generateObjectUrl(f)} alt="Preview" className="w-20 h-20 object-cover rounded-md border border-slate-700" />
              ))}
            </div>
          )}

          <GeminiCaption onCaptionGenerated={setCaption} />

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">Legenda Final</label>
            <textarea 
              value={caption}
              onChange={e => setCaption(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-sm text-slate-200 outline-none focus:border-indigo-500 transition-colors h-32 resize-none"
              placeholder="Escreva ou gere com IA..."
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <label className="text-sm font-medium text-slate-300">Agendar para</label>
              <input 
                type="datetime-local" 
                value={scheduleDate}
                onChange={e => setScheduleDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-end">
              <button 
                onClick={submitPost}
                disabled={isPublishing}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 text-white px-8 py-2.5 rounded-lg font-medium transition-all shadow-lg shadow-indigo-500/20"
              >
                {isPublishing ? "Criando post..." : "Agendar Post"}
              </button>
            </div>
          </div>
        </div>

        {/* Lado Direito - Fila */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-200">Fila de Estoque</h2>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">{posts.length} posts</span>
          </div>
          <ScheduleList posts={posts} />
        </div>
      </div>
    </div>
  );
}
