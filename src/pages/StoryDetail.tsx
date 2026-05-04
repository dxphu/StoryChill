import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { BookOpen, User, Calendar, Share2, Star } from 'lucide-react';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function StoryDetail() {
  const { storySlug } = useParams();
  const [story, setStory] = useState<any>(null);
  const [chapters, setChapters] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStory() {
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .eq('slug', storySlug)
        .single();
      
      if (!error && data) {
        setStory(data);
        
        const { data: chapData } = await supabase
          .from('chapters')
          .select('id, chapter_number, title, created_at')
          .eq('story_id', data.id)
          .order('chapter_number', { ascending: false });
        
        setChapters(chapData || []);
      }
      setIsLoading(false);

      if (data) {
        document.title = `${data.title} | MISA StoryHub`;
      }
    }
    fetchStory();
  }, [storySlug]);

  if (isLoading) return <div className="p-8 text-center">Đang tải...</div>;
  if (!story) return <div className="p-8 text-center">Không tìm thấy truyện.</div>;

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Story Profile */}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-[240px] shrink-0 mx-auto md:mx-0">
          <div className="misa-card aspect-[3/4] overflow-hidden">
            <img src={story.image_url} alt={story.title} className="w-full h-full object-cover" />
          </div>
        </div>
        
        <div className="flex-1 space-y-4">
          <h1 className="text-[28px] font-bold text-text-primary leading-tight">{story.title}</h1>
          
          <div className="flex flex-wrap gap-4 text-text-secondary">
            <div className="flex items-center gap-1.5">
              <User size={16} />
              <span>Tác giả: <span className="text-text-primary font-medium">{story.author}</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <BookOpen size={16} />
              <span>Trạng thái: <span className={story.status === 'completed' ? 'text-success' : 'text-info'}>
                {story.status === 'completed' ? 'Hoàn thành' : 'Đang ra'}
              </span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={16} />
              <span>Cập nhật: {format(new Date(story.updated_at), 'dd/MM/yyyy', { locale: vi })}</span>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Link 
              to={`/${storySlug}/${chapters[chapters.length - 1]?.chapter_number || 1}`}
              className="misa-btn misa-btn-primary w-[140px]"
            >
              Đọc từ đầu
            </Link>
            <button className="misa-btn misa-btn-secondary w-[140px]">
              <Star size={16} /> Theo dõi
            </button>
            <button className="misa-btn misa-border border-border-neutral text-text-secondary h-8 w-8 rounded-lg flex items-center justify-center hover:bg-brand-light">
              <Share2 size={16} />
            </button>
          </div>

          <div className="misa-card p-4 bg-white/50 border-none shadow-none text-[14px] leading-relaxed text-text-secondary italic">
            {story.description || "Chưa có mô tả cho truyện này."}
          </div>
        </div>
      </div>

      {/* Chapters List */}
      <section className="space-y-4">
        <h3 className="flex items-center gap-2 text-text-primary border-b border-border-neutral-light pb-2">
          <List size={20} className="text-brand" /> 
          Danh sách chương ({chapters.length})
        </h3>
        
        <div className="misa-card overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border-neutral-light">
            <div className="divide-y divide-border-neutral-light">
              {chapters.slice(0, Math.ceil(chapters.length / 2)).map((chap) => (
                <Link 
                  key={chap.id}
                  to={`/${storySlug}/${chap.chapter_number}`}
                  className="flex items-center justify-between p-3 hover:bg-brand-light transition-colors group"
                >
                  <span className="text-[13px] text-text-primary group-hover:text-brand">
                    Chương {chap.chapter_number}{chap.title ? `: ${chap.title}` : ''}
                  </span>
                  <span className="text-[11px] text-text-hint">
                    {format(new Date(chap.created_at), 'dd/MM/yy')}
                  </span>
                </Link>
              ))}
            </div>
            <div className="divide-y divide-border-neutral-light">
              {chapters.slice(Math.ceil(chapters.length / 2)).map((chap) => (
                <Link 
                  key={chap.id}
                  to={`/${storySlug}/${chap.chapter_number}`}
                  className="flex items-center justify-between p-3 hover:bg-brand-light transition-colors group"
                >
                  <span className="text-[13px] text-text-primary group-hover:text-brand">
                    Chương {chap.chapter_number}{chap.title ? `: ${chap.title}` : ''}
                  </span>
                  <span className="text-[11px] text-text-hint">
                    {format(new Date(chap.created_at), 'dd/MM/yy')}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
