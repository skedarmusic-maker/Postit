import { CalendarClock, Instagram, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';

type Post = {
  id: string;
  imagem_url: string;
  legenda: string;
  data_programada: string;
  status: string;
};

export default function ScheduleList({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-500 bg-slate-800/20 rounded-xl border border-slate-800 border-dashed">
        <CalendarClock className="w-10 h-10 mb-3 opacity-50" />
        <p>Nenhum post agendado no momento</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <div key={post.id} className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden flex flex-col sm:flex-row">
          <div className="h-40 sm:h-auto sm:w-48 bg-slate-900 relative">
            <img src={post.imagem_url} alt="Post preview" className="w-full h-full object-cover" />
            <div className={`absolute top-2 right-2 px-2 py-1 rounded text-xs font-bold shadow-lg
              ${post.status === 'agendado' ? 'bg-indigo-500/90 text-white' : 
                post.status === 'postado' ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
              {post.status.toUpperCase()}
            </div>
          </div>
          <div className="p-4 flex-1 flex flex-col justify-between">
            <p className="text-sm text-slate-300 line-clamp-3 mb-4">{post.legenda}</p>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-400">
              <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-700">
                <CalendarClock className="w-4 h-4 text-slate-300" />
                {format(new Date(post.data_programada), "dd/MM/yyyy • HH:mm")}
              </div>
              {post.status === 'postado' && <Instagram className="w-4 h-4 text-pink-500" />}
              {post.status === 'falha' && <AlertCircle className="w-4 h-4 text-red-500" />}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
