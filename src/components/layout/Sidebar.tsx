import React, { useState } from 'react';
import { 
  History, 
  Home, 
  BookOpen, 
  Settings, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight,
  LayoutGrid,
  Menu,
  Library
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'home', label: 'Trang chủ', icon: Home },
    { id: 'latest', label: 'Mới nhất', icon: History },
    { id: 'completed', label: 'Hoàn thành', icon: BookOpen },
    { id: 'library', label: 'Thư viện', icon: Library },
    { id: 'admin', label: 'Quản trị', icon: Settings },
  ];

  return (
    <div 
      className={cn(
        "bg-white h-[calc(100vh-48px)] flex flex-col transition-all duration-300 border-r border-border-neutral-light relative",
        isCollapsed ? "w-[64px]" : "w-[220px]"
      )}
    >
      <div className="flex-1 py-4 px-2 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "misa-sidebar-item w-full",
              activeTab === item.id && "active",
              isCollapsed && "justify-center px-0"
            )}
          >
            <item.icon size={20} />
            {!isCollapsed && <span>{item.label}</span>}
          </button>
        ))}
      </div>

      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className={cn(
          "h-10 bg-[#FAFAFA] border-t border-border-neutral-light flex items-center justify-center transition-all",
          isCollapsed ? "w-full" : "w-10 ml-auto mr-0 rounded-tl-lg border-l"
        )}
        style={{ position: 'absolute', bottom: 0, right: 0 }}
      >
        {isCollapsed ? (
          <div className="flex items-center gap-1">
            <Menu size={16} />
            <ChevronRight size={16} />
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <ChevronLeft size={16} />
            <Menu size={16} />
          </div>
        )}
      </button>
    </div>
  );
}
