import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Save, Upload, Instagram } from 'lucide-react';

export default function Settings() {
  const [logoUrl, setLogoUrl] = useState("");
  const [token, setToken] = useState("");
  const [accountId, setAccountId] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if(user) {
      const { data } = await supabase.from('profiles').select('*').eq('user_id', user.id).single();
      if(data) {
        setLogoUrl(data.logo_url || "");
        setToken(data.inst_access_token || "");
        setAccountId(data.inst_account_id || "");
      }
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if(!file) return;

    setUploadingLogo(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `logo_${Math.random()}.${fileExt}`;
      const { error } = await supabase.storage.from('postit-images').upload(`public/${fileName}`, file);
      if(error) throw error;

      const { data } = supabase.storage.from('postit-images').getPublicUrl(`public/${fileName}`);
      setLogoUrl(data.publicUrl);
    } catch(err) {
      alert("Erro ao subir logo");
    } finally {
      setUploadingLogo(false);
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if(!user) return alert("Usuário não logado");

    const { error } = await supabase.from('profiles').upsert({
      user_id: user.id,
      logo_url: logoUrl,
      inst_access_token: token,
      inst_account_id: accountId
    }, { onConflict: 'user_id' });

    if(error) alert("Erro ao salvar");
    else alert("Configurações salvas!");
    
    setIsSaving(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 md:p-10">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-slate-100">Configurações (Whitelabel)</h1>
        <p className="text-slate-400">Gerencie a marca e as conexões da sua empresa.</p>
      </header>

      <div className="space-y-8">
        {/* Marca d'agua */}
        <section className="bg-slate-800 border border-slate-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-slate-200 mb-4">Sua Marca D'água</h2>
          
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-slate-900 border border-slate-700 rounded-lg flex items-center justify-center overflow-hidden">
              {logoUrl ? <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" /> : <span className="text-sm text-slate-500">Sem Logo</span>}
            </div>
            
            <div>
              <label className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-slate-200 px-4 py-2 rounded-lg cursor-pointer transition-colors w-fit">
                {uploadingLogo ? <div className="animate-spin h-4 w-4 border-2 border-slate-300 border-t-transparent rounded-full" /> : <Upload className="w-4 h-4" />}
                {uploadingLogo ? "Enviando..." : "Alterar Logo"}
                <input type="file" className="hidden" accept="image/png, image/jpeg" onChange={handleLogoUpload} disabled={uploadingLogo} />
              </label>
              <p className="text-xs text-slate-400 mt-2">Recomendado: PNG com fundo transparente.</p>
            </div>
          </div>
        </section>

        {/* Instagam API */}
        <section className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Instagram className="w-5 h-5 text-pink-500" />
            <h2 className="text-lg font-semibold text-slate-200">Instagram Graph API</h2>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Instagram Account ID</label>
            <input 
              type="text" 
              value={accountId}
              onChange={e => setAccountId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
              placeholder="Ex: 17841400000000000"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Access Token (Longo Prazo)</label>
            <textarea 
              value={token}
              onChange={e => setToken(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 outline-none focus:border-indigo-500 h-24"
              placeholder="Cole seu token do Meta Developers..."
            />
          </div>
        </section>

        <button 
          onClick={saveSettings}
          disabled={isSaving}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium transition-colors ml-auto"
        >
          <Save className="w-5 h-5" />
          {isSaving ? "Salvando..." : "Salvar Configurações"}
        </button>
      </div>
    </div>
  );
}
