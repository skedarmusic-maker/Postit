import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0"

serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get posts that are scheduled and their time has passed
    const now = new Date().toISOString();
    const { data: posts, error: fetchError } = await supabase
      .from('posts')
      .select('id, user_id, imagem_url, legenda, profiles!inner(inst_access_token, inst_account_id)')
      .eq('status', 'agendado')
      .lte('data_programada', now);

    if (fetchError) throw fetchError;
    
    if (!posts || posts.length === 0) {
      return new Response(JSON.stringify({ message: "Nenhum post agendado para agora" }), { status: 200 });
    }

    const results = [];

    for (const post of posts) {
      const { inst_access_token, inst_account_id } = post.profiles as any;

      if (!inst_access_token || !inst_account_id) {
        await supabase.from('posts').update({ status: 'falha' }).eq('id', post.id);
        results.push({ id: post.id, status: 'falha', reason: 'Missing Instagram credentials' });
        continue;
      }

      // Step 1: Create IG Container
      const imgUrl = encodeURIComponent(post.imagem_url);
      const caption = encodeURIComponent(post.legenda || '');
      
      const createContainerRes = await fetch(
        `https://graph.facebook.com/v19.0/${inst_account_id}/media?image_url=${imgUrl}&caption=${caption}&access_token=${inst_access_token}`,
        { method: 'POST' }
      );
      
      const containerData = await createContainerRes.json();

      if (containerData.error) {
        await supabase.from('posts').update({ status: 'falha' }).eq('id', post.id);
        results.push({ id: post.id, status: 'falha', reason: containerData.error.message });
        continue;
      }

      const containerId = containerData.id;

      // Step 2: Publish Container
      const publishRes = await fetch(
        `https://graph.facebook.com/v19.0/${inst_account_id}/media_publish?creation_id=${containerId}&access_token=${inst_access_token}`,
        { method: 'POST' }
      );

      const publishData = await publishRes.json();

      if (publishData.error) {
        await supabase.from('posts').update({ status: 'falha', ig_container_id: containerId }).eq('id', post.id);
        results.push({ id: post.id, status: 'falha', reason: publishData.error.message });
        continue;
      }

      // Success
      await supabase.from('posts').update({ status: 'postado' }).eq('id', post.id);
      results.push({ id: post.id, status: 'postado' });
    }

    return new Response(JSON.stringify({ results }), { 
      headers: { 'Content-Type': 'application/json' },
      status: 200 
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
})
