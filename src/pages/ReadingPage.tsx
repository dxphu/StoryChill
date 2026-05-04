import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ChevronLeft, List, ChevronRight, Home, Share2 } from 'lucide-react';
import { useReadingHistory } from '../hooks/useReadingHistory';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';

export default function ReadingPage() {
  const { storySlug, chapterNumber } = useParams();
  const currentChapterNum = parseFloat(chapterNumber || '1');
  const [story, setStory] = useState<any>(null);
  const [chapter, setChapter] = useState<any>(null);
  const [allChapters, setAllChapters] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { updateHistory } = useReadingHistory();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);
      // Fetch story
      const { data: storyData } = await supabase
        .from('stories')
        .select('*')
        .eq('slug', storySlug)
        .single();
        
      if (!storyData) return;
      setStory(storyData);

      // Fetch chapter
      const { data: chapterData } = await supabase
        .from('chapters')
        .select('*')
        .eq('story_id', storyData.id)
        .eq('chapter_number', currentChapterNum)
        .single();
      
      setChapter(chapterData);

      // Fetch all chapters for navigation
      const { data: chaptersData } = await supabase
        .from('chapters')
        .select('chapter_number, title')
        .eq('story_id', storyData.id)
        .order('chapter_number', { ascending: true });
      
      setAllChapters(chaptersData || []);
      setIsLoading(false);

      // Auto-save history
      updateHistory({
        storyId: storyData.id,
        storyTitle: storyData.title,
        storySlug: storyData.slug,
        chapterNumber: currentChapterNum,
        chapterTitle: chapterData?.title,
        imageUrl: storyData.image_url
      });

      // SEO
      document.title = `${storyData.title} - Chương ${currentChapterNum} | MISA StoryHub`;
    }
    fetchData();
  }, [storySlug, chapterNumber]);

  if (isLoading) return <div className="p-8 text-center text-text-secondary">Đang tải chương...</div>;
  if (!story || !chapter) return <div className="p-8 text-center text-danger">Không tìm thấy nội dung.</div>;

  const nextChapter = allChapters.find(c => c.chapter_number > currentChapterNum);
  const prevChapter = [...allChapters].reverse().find(c => c.chapter_number < currentChapterNum);

  return (
    <div className="min-h-screen bg-white pb-20 max-w-3xl mx-auto shadow-sm">
      {/* Chapter Reader */}
      <div className="p-4 md:p-8 space-y-6">
        <header className="text-center space-y-2 border-b border-border-neutral-light pb-6">
          <Link to={`/${storySlug}`} className="text-brand hover:underline block mb-1">
            {story.title}
          </Link>
          <h1 className="text-[20px] font-bold text-text-primary">
            Chương {chapter.chapter_number}{chapter.title ? `: ${chapter.title}` : ''}
          </h1>
        </header>

        <main className="prose prose-slate max-w-none">
          {chapter.images_url && chapter.images_url.length > 0 ? (
            /* Manga Mode */
            <div className="flex flex-col gap-1">
              {chapter.images_url.map((url: string, index: number) => (
                <img 
                  key={index} 
                  src={url} 
                  alt={`Trang ${index + 1}`} 
                  className="w-full h-auto select-none" 
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              ))}
            </div>
          ) : (
            /* Novel Mode */
            <div className="text-[17px] leading-relaxed text-[#2c3e50] font-serif px-2">
              <ReactMarkdown>{chapter.content}</ReactMarkdown>
            </div>
          )}
        </main>
      </div>

      {/* Sticky Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 h-14 bg-white border-t border-border-neutral-light flex items-center justify-between px-4 z-50 md:max-w-3xl md:mx-auto">
        <button 
          onClick={() => prevChapter && navigate(`/${storySlug}/${prevChapter.chapter_number}`)}
          disabled={!prevChapter}
          className={cn(
            "flex flex-col items-center gap-0.5 text-[10px]",
            !prevChapter ? "text-text-hint" : "text-text-primary active:scale-95"
          )}
        >
          <ChevronLeft size={20} />
          <span>Trước</span>
        </button>

        <div className="relative group">
          <button className="flex flex-col items-center gap-0.5 text-[10px] text-text-primary active:scale-95 px-4 h-14 justify-center">
            <List size={20} />
            <span>Chương</span>
          </button>
          
          {/* Dropdown (Simplified) */}
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 max-h-80 overflow-auto bg-white border border-border-neutral rounded-lg shadow-xl hidden group-hover:block group-focus-within:block">
            {allChapters.map((c) => (
              <Link 
                key={c.chapter_number}
                to={`/${storySlug}/${c.chapter_number}`}
                className={cn(
                  "block px-4 py-3 text-[13px] border-b border-border-neutral-light last:border-0 hover:bg-brand-light",
                  currentChapterNum === c.chapter_number ? "text-brand font-bold bg-brand-light" : "text-text-primary"
                )}
              >
                Chương {c.chapter_number} {c.title && `- ${c.title}`}
              </Link>
            ))}
          </div>
        </div>

        <button 
          onClick={() => nextChapter && navigate(`/${storySlug}/${nextChapter.chapter_number}`)}
          disabled={!nextChapter}
          className={cn(
            "flex flex-col items-center gap-0.5 text-[10px]",
            !nextChapter ? "text-text-hint" : "text-text-primary active:scale-95"
          )}
        >
          <ChevronRight size={20} />
          <span>Sau</span>
        </button>
      </nav>
    </div>
  );
}
