import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useReadingHistory } from '../hooks/useReadingHistory';
import { cn } from '../lib/utils';
import { History, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

export default function Home() {
  const { history } = useReadingHistory();
  const [latestStories, setLatestStories] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStories() {
      const { data, error } = await supabase
        .from('stories')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(10);
      
      if (!error && data) {
        setLatestStories(data);
      }
      setIsLoading(false);
    }
    fetchStories();
  }, []);

  return (
    <div className="p-4 space-y-8">
      {/* Continue Reading Section */}
      {history.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <History className="text-brand" size={20} />
            <h2 className="text-text-primary">Đang đọc dở</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {history.map((item) => (
              <Link 
                key={item.storyId} 
                to={`/${item.storySlug}/${item.chapterNumber}`}
                className="misa-card overflow-hidden group cursor-pointer hover:translate-y-[-4px] transition-transform"
              >
                <div className="aspect-[3/4] bg-gray-100 relative">
                  {item.imageUrl && (
                    <img src={item.imageUrl} alt={item.storyTitle} className="w-full h-full object-cover" />
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 p-2 text-white text-[11px]">
                    Đang xem Chương {item.chapterNumber}
                  </div>
                </div>
                <div className="p-3">
                  <h4 className="font-semibold text-text-primary line-clamp-1 group-hover:text-brand">
                    {item.storyTitle}
                  </h4>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Latest Updates Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Zap className="text-warning" size={20} />
          <h2 className="text-text-primary">Mới cập nhật</h2>
        </div>
        
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className="misa-card h-[300px] animate-pulse bg-white/50" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {latestStories.map((story) => (
              <Link 
                key={story.id} 
                to={`/${story.slug}`}
                className="misa-card overflow-hidden group cursor-pointer"
              >
                <div className="aspect-[3/4] bg-gray-100 overflow-hidden">
                  {story.image_url && (
                    <img 
                      src={story.image_url} 
                      alt={story.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                    />
                  )}
                </div>
                <div className="p-3 space-y-1">
                  <h4 className="font-semibold text-text-primary line-clamp-1 group-hover:text-brand">
                    {story.title}
                  </h4>
                  <div className="flex items-center justify-between text-text-secondary text-[11px]">
                    <span>{story.author}</span>
                    <span>{formatDistanceToNow(new Date(story.updated_at), { addSuffix: true, locale: vi })}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
