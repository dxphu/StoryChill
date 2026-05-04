import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Plus, Edit, Trash2, Book, FilePlus, ChevronLeft, Search, RefreshCw, Settings, SlidersHorizontal, LogIn, MoreVertical } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [stories, setStories] = useState<any[]>([]);
  const [selectedStory, setSelectedStory] = useState<any>(null);
  const [view, setView] = useState<'stories' | 'chapters'>('stories');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  
  // Auth Check
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === (import.meta.env.VITE_ADMIN_PASSWORD || 'admin123')) {
      setIsAuthenticated(true);
    } else {
      alert('Sai mật khẩu!');
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchStories();
  }, [isAuthenticated]);

  async function fetchStories() {
    const { data } = await supabase.from('stories').select('*').order('updated_at', { ascending: false });
    setStories(data || []);
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-48px)] flex items-center justify-center p-4">
        <div className="misa-card w-full max-w-md p-8 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-brand">Quản trị hệ thống</h2>
            <p className="text-text-secondary text-[13px]">Vui lòng nhập mật khẩu để tiếp tục</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="password" 
              className="misa-input w-full h-[40px]" 
              placeholder="Mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            <button className="misa-btn misa-btn-primary w-full h-[40px]">
              <LogIn size={18} /> Đăng nhập
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header or Bulk Action Bar */}
      <div className="h-[56px] px-2 flex items-center justify-between relative overflow-hidden">
        {selectedRows.length > 0 ? (
          /* Bulk Action Bar */
          <div className="absolute inset-0 bg-[#F0F2F4] flex items-center justify-between px-4 animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-4">
              <span className="text-[13px]">Đã chọn <span className="font-semibold">{selectedRows.length}</span> bản ghi</span>
              <button 
                onClick={() => setSelectedRows([])}
                className="text-brand hover:underline font-medium"
              >
                Bỏ chọn
              </button>
              
              <div className="flex items-center gap-2 ml-4">
                <button className="misa-btn misa-btn-secondary h-8 min-w-0">Xóa</button>
                <button className="misa-btn misa-btn-secondary h-8 min-w-0">Gộp</button>
                <button className="misa-btn misa-btn-secondary h-8 min-w-0">Dừng kích hoạt</button>
                <button className="p-1 px-2 hover:bg-brand-light rounded"><MoreVertical size={16} /></button>
              </div>
            </div>
          </div>
        ) : (
          /* Normal Header */
          <>
            <div className="flex items-center gap-4">
              <h2 className="text-text-primary">
                {view === 'stories' ? 'Quản lý truyện' : `Chương của: ${selectedStory?.title}`}
              </h2>
              {view === 'chapters' && (
                <button onClick={() => setView('stories')} className="misa-btn misa-btn-secondary h-8 min-w-0">
                  <ChevronLeft size={16} /> Quay lại
                </button>
              )}
            </div>
            <div className="flex gap-2">
              {view === 'stories' ? (
                <StoryFormModal onSave={fetchStories} />
              ) : (
                <ChapterFormModal storyId={selectedStory?.id} onSave={() => setView('chapters')} />
              )}
            </div>
          </>
        )}
      </div>

      {/* Main Table Area */}
      <div className="misa-card overflow-hidden flex flex-col">
        {/* Table Toolbar */}
        <div className="h-[56px] px-4 flex items-center justify-between border-b border-border-neutral-light bg-white">
          <div className="flex items-center gap-3">
            <button className="misa-btn misa-btn-secondary h-8 min-w-0 gap-1">
              Thực hiện hàng loạt
            </button>
            <button className="misa-btn misa-btn-secondary h-8 min-w-0 gap-1">
              <SlidersHorizontal size={14} /> Lọc
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-hint" />
              <input type="text" placeholder="Tìm kiếm..." className="misa-input w-[250px] pl-9" />
            </div>
            <button className="p-1.5 hover:bg-brand-light rounded"><RefreshCw size={18} className="text-icon-neutral" /></button>
            <button className="p-1.5 hover:bg-brand-light rounded"><Settings size={18} className="text-icon-neutral" /></button>
          </div>
        </div>

        {/* Dynamic Content */}
        {view === 'stories' ? (
          <StoriesTable 
            stories={stories} 
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
            onManageChapters={(s) => { setSelectedStory(s); setView('chapters'); }} 
          />
        ) : (
          <ChaptersTable 
            storyId={selectedStory?.id} 
            selectedRows={selectedRows}
            setSelectedRows={setSelectedRows}
          />
        )}
      </div>
    </div>
  );
}

// Sub-components
function StoriesTable({ stories, selectedRows, setSelectedRows, onManageChapters }: { stories: any[], selectedRows: string[], setSelectedRows: (ids: string[]) => void, onManageChapters: (s: any) => void }) {
  const toggleAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedRows(stories.map(s => s.id));
    else setSelectedRows([]);
  };

  const toggleRow = (id: string) => {
    if (selectedRows.includes(id)) setSelectedRows(selectedRows.filter(rid => rid !== id));
    else setSelectedRows([...selectedRows, id]);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead className="bg-[#FAFAFA] border-b border-border-neutral-light">
          <tr>
            <th className="px-4 py-3 w-10">
              <input type="checkbox" checked={selectedRows.length === stories.length && stories.length > 0} onChange={toggleAll} className="rounded border-border-neutral" />
            </th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase">Ảnh</th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase">Tên truyện</th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase">Slug</th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase">Trạng thái</th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase text-right">Chức năng</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-neutral-light">
          {stories.map((story) => (
            <tr key={story.id} className={cn("hover:bg-brand-light transition-colors group", selectedRows.includes(story.id) && "bg-brand-light")}>
              <td className="px-4 py-2">
                <input type="checkbox" checked={selectedRows.includes(story.id)} onChange={() => toggleRow(story.id)} className="rounded border-border-neutral" />
              </td>
              <td className="px-4 py-2">
                <img src={story.image_url} className="w-10 h-14 object-cover rounded shadow-sm" />
              </td>
              <td className="px-4 py-2 font-medium text-text-primary">{story.title}</td>
              <td className="px-4 py-2 text-text-secondary text-[12px]">{story.slug}</td>
              <td className="px-4 py-2">
                <span className={cn(
                  "px-2 py-0.5 rounded text-[11px] font-medium border",
                  story.status === 'completed' ? "bg-success/10 text-success border-success/20" : "bg-info/10 text-info border-info/20"
                )}>
                  {story.status === 'completed' ? 'Hoàn thành' : 'Đang ra'}
                </span>
              </td>
              <td className="px-4 py-2 text-right">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => onManageChapters(story)} className="p-1.5 hover:bg-white rounded text-brand shadow-sm" title="Quản lý chương">
                    <Book size={16} />
                  </button>
                  <button className="p-1.5 hover:bg-white rounded text-info shadow-sm">
                    <Edit size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ChaptersTable({ storyId, selectedRows, setSelectedRows }: { storyId: string, selectedRows: string[], setSelectedRows: (ids: string[]) => void }) {
  const [chapters, setChapters] = useState<any[]>([]);
  
  useEffect(() => {
    supabase.from('chapters')
      .select('*')
      .eq('story_id', storyId)
      .order('chapter_number', { ascending: false })
      .then(({ data }) => setChapters(data || []));
  }, [storyId]);

  const toggleAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelectedRows(chapters.map(c => c.id));
    else setSelectedRows([]);
  };

  const toggleRow = (id: string) => {
    if (selectedRows.includes(id)) setSelectedRows(selectedRows.filter(rid => rid !== id));
    else setSelectedRows([...selectedRows, id]);
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead className="bg-[#FAFAFA] border-b border-border-neutral-light">
          <tr>
            <th className="px-4 py-3 w-10">
              <input type="checkbox" checked={selectedRows.length === chapters.length && chapters.length > 0} onChange={toggleAll} className="rounded border-border-neutral" />
            </th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase">Số chương</th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase">Tiêu đề</th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase">Ngày tạo</th>
            <th className="px-4 py-3 text-[12px] font-semibold text-text-secondary uppercase text-right">Hành động</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border-neutral-light">
          {chapters.map((chap) => (
            <tr key={chap.id} className={cn("hover:bg-brand-light transition-colors group", selectedRows.includes(chap.id) && "bg-brand-light")}>
              <td className="px-4 py-2">
                <input type="checkbox" checked={selectedRows.includes(chap.id)} onChange={() => toggleRow(chap.id)} className="rounded border-border-neutral" />
              </td>
              <td className="px-4 py-2 font-bold text-brand">Chương {chap.chapter_number}</td>
              <td className="px-4 py-2 text-text-primary">{chap.title || 'Không có tiêu đề'}</td>
              <td className="px-4 py-2 text-text-secondary text-[12px]">{new Date(chap.created_at).toLocaleDateString()}</td>
              <td className="px-4 py-2 text-right">
                <button className="p-1.5 hover:bg-white rounded text-danger shadow-sm opacity-0 group-hover:opacity-100">
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StoryFormModal({ onSave }: { onSave: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ title: '', slug: '', image_url: '', author: '', description: '', status: 'ongoing' });

  const handleSave = async () => {
    const { error } = await supabase.from('stories').insert([form]);
    if (error) alert(error.message);
    else {
      setIsOpen(false);
      onSave();
    }
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="misa-btn misa-btn-primary">
         <Plus size={18} /> Thêm truyện
      </button>
      
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="misa-card w-full max-w-2xl bg-white animate-in zoom-in-95 duration-200">
            <div className="h-[62px] px-6 flex items-center justify-between border-b border-border-neutral-light">
              <h3>Thêm mới truyện</h3>
              <button onClick={() => setIsOpen(false)} className="text-icon-neutral hover:text-danger">×</button>
            </div>
            <div className="p-6 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-text-secondary">Tên truyện</label>
                <input className="misa-input w-full" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-text-secondary">Slug (URL)</label>
                <input className="misa-input w-full" value={form.slug} onChange={e => setForm({...form, slug: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-text-secondary">URL Ảnh bìa</label>
                <input className="misa-input w-full" value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-[12px] font-medium text-text-secondary">Tác giả</label>
                <input className="misa-input w-full" value={form.author} onChange={e => setForm({...form, author: e.target.value})} />
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-[12px] font-medium text-text-secondary">Mô tả</label>
                <textarea className="misa-input w-full h-24 p-2 py-1" value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
              </div>
            </div>
            <div className="h-[56px] px-6 bg-[#FAFAFA] border-t border-border-neutral-light flex items-center justify-end gap-3">
              <button onClick={() => setIsOpen(false)} className="misa-btn misa-btn-secondary">Hủy</button>
              <button onClick={handleSave} className="misa-btn misa-btn-primary">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ChapterFormModal({ storyId, onSave }: { storyId: string, onSave: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ chapter_number: '', title: '', content: '', images_text: '' });

  useEffect(() => {
    if (isOpen) {
      supabase.from('chapters')
        .select('chapter_number')
        .eq('story_id', storyId)
        .order('chapter_number', { ascending: false })
        .limit(1)
        .then(({ data }) => {
          const lastNum = data?.[0]?.chapter_number || 0;
          setForm(f => ({ ...f, chapter_number: (lastNum + 1).toString() }));
        });
    }
  }, [isOpen, storyId]);

  const handleSave = async () => {
    const images_url = form.images_text.split(/[\n,]/).map(s => s.trim()).filter(s => s);
    const { error } = await supabase.from('chapters').insert([{
      story_id: storyId,
      chapter_number: parseFloat(form.chapter_number),
      title: form.title,
      content: form.content,
      images_url: images_url.length > 0 ? images_url : null
    }]);

    if (error) alert(error.message);
    else {
      setIsOpen(false);
      onSave();
    }
  };

  return (
    <>
      <button onClick={() => setIsOpen(true)} className="misa-btn misa-btn-primary">
         <FilePlus size={18} /> Thêm chương
      </button>
      
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="misa-card w-full max-w-3xl bg-white">
            <div className="h-[62px] px-6 flex items-center justify-between border-b border-border-neutral-light">
              <h3>Thêm chương mới</h3>
              <button onClick={() => setIsOpen(false)} className="text-icon-neutral">×</button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-auto">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[12px] font-medium text-text-secondary">Số chương</label>
                  <input type="number" step="0.1" className="misa-input w-full" value={form.chapter_number} onChange={e => setForm({...form, chapter_number: e.target.value})} />
                </div>
                <div className="col-span-2 space-y-1">
                  <label className="text-[12px] font-medium text-text-secondary">Tiêu đề (Tùy chọn)</label>
                  <input className="misa-input w-full" value={form.title} onChange={e => setForm({...form, title: e.target.value})} />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-text-secondary">Ảnh Manga (Mỗi Link 1 dòng hoặc cách nhau dấu phẩy)</label>
                <textarea className="misa-input w-full h-32 p-2" placeholder="https://image1.jpg&#10;https://image2.jpg" value={form.images_text} onChange={e => setForm({...form, images_text: e.target.value})} />
              </div>

              <div className="space-y-1">
                <label className="text-[12px] font-medium text-text-secondary">Nội dung Chữ (Cho tiểu thuyết)</label>
                <textarea className="misa-input w-full h-40 p-2" placeholder="Nội dung truyện..." value={form.content} onChange={e => setForm({...form, content: e.target.value})} />
              </div>
            </div>
            <div className="h-[56px] px-6 bg-[#FAFAFA] border-t border-border-neutral-light flex items-center justify-end gap-3">
              <button onClick={() => setIsOpen(false)} className="misa-btn misa-btn-secondary">Hủy</button>
              <button onClick={handleSave} className="misa-btn misa-btn-primary">Lưu chương</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
