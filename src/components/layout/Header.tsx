import React from 'react';
import { 
  Search, 
  Bell, 
  HelpCircle, 
  Settings, 
  Grid3X3,
  MoreVertical,
  ChevronDown
} from 'lucide-react';

export default function Header() {
  return (
    <header className="h-[48px] bg-white border-b border-border-neutral-light flex items-center px-4 sticky top-0 z-50">
      <div className="flex items-center gap-4">
        {/* App Switcher */}
        <button className="w-8 h-8 flex items-center justify-center text-text-secondary hover:bg-brand-light rounded cursor-pointer">
          <Grid3X3 size={20} />
        </button>
        
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-brand rounded-md flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">MS</span>
          </div>
          <h1 className="text-[16px] font-semibold text-brand">MISA StoryHub</h1>
        </div>
      </div>

      {/* Global Search */}
      <div className="flex-1 flex justify-center px-10">
        <div className="max-w-[480px] w-full relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-hint" />
          <input 
            type="text" 
            placeholder="Tìm kiếm truyện, tác giả..." 
            className="w-full h-8 bg-[#F5F5F5] rounded-lg pl-10 pr-4 outline-none focus:ring-1 focus:ring-brand text-[13px]"
          />
        </div>
      </div>

      {/* Action Icons */}
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 flex items-center justify-center text-icon-neutral hover:bg-brand-light rounded">
          <Bell size={20} />
        </button>
        <button className="w-8 h-8 flex items-center justify-center text-icon-neutral hover:bg-brand-light rounded">
          <HelpCircle size={20} />
        </button>
        <button className="w-8 h-8 flex items-center justify-center text-icon-neutral hover:bg-brand-light rounded">
          <Settings size={20} />
        </button>
        <button className="w-8 h-8 flex items-center justify-center text-icon-neutral hover:bg-brand-light rounded">
          <MoreVertical size={20} />
        </button>
        
        {/* User Profile */}
        <div className="flex items-center gap-2 ml-2 pl-2 border-l border-border-neutral-light cursor-pointer hover:bg-brand-light rounded p-1">
          <div className="w-7 h-7 rounded-full bg-brand-light flex items-center justify-center text-brand font-bold text-[11px]">
            TH
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[13px] font-medium text-text-primary">Trịnh Hòa</span>
            <ChevronDown size={14} className="text-icon-neutral" />
          </div>
        </div>
      </div>
    </header>
  );
}
