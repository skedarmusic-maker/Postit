-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    nome_empresa TEXT,
    logo_url TEXT,
    inst_access_token TEXT,
    inst_account_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seus próprios profiles"
ON public.profiles FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar seus próprios profiles"
ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem inserir seus próprios profiles"
ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create posts table
CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    imagem_url TEXT NOT NULL,
    legenda TEXT,
    status TEXT DEFAULT 'agendado' CHECK (status IN ('agendado', 'postado', 'falha')),
    data_programada TIMESTAMP WITH TIME ZONE NOT NULL,
    ig_container_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for posts
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seus próprios posts"
ON public.posts FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem gerenciar seus próprios posts"
ON public.posts FOR ALL USING (auth.uid() = user_id);
