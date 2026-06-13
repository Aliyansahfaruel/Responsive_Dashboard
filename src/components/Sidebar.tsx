import React from 'react';
import { 
  LayoutDashboard, 
  Wallet, 
  CheckSquare, 
  Sun, 
  Moon, 
  Database,
  CloudLightning,
  CloudOff,
  Menu,
  X,
  User,
  Heart
} from 'lucide-react';
import { motion } from 'motion/react';

interface SidebarProps {
  currentTab: 'dashboard' | 'finance' | 'tasks';
  setCurrentTab: (tab: 'dashboard' | 'finance' | 'tasks') => void;
  isDarkMode: boolean;
  setIsDarkMode: (mode: boolean) => void;
  isFirebaseActive: boolean;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
  userEmail: string;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  isDarkMode,
  setIsDarkMode,
  isFirebaseActive,
  isOpenMobile,
  setIsOpenMobile,
  userEmail
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard' as const, label: 'Overview', icon: LayoutDashboard, color: 'text-indigo-500' },
    { id: 'finance' as const, label: 'Aktivitas Keuangan', icon: Wallet, color: 'text-emerald-500' },
    { id: 'tasks' as const, label: 'Papan Tugas Tim', icon: CheckSquare, color: 'text-amber-500' },
  ];

  const handleTabClick = (tabId: 'dashboard' | 'finance' | 'tasks') => {
    setCurrentTab(tabId);
    setIsOpenMobile(false); // Otomatis tutup sidebar di mobile setelah diklik
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white/80 dark:bg-slate-950/70 glass rounded-3xl border-r border-gray-200/50 dark:border-white/5 p-6 shadow-2xl">
      {/* Logo & Platform Name */}
      <div className="flex items-center justify-between pb-6 border-b border-gray-100 dark:border-white/5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-500 rounded-xl flex items-center justify-center shadow-lg shadow-sky-500/20 text-white font-bold text-xl italic transform -rotate-6 hover:rotate-r transition-transform select-none">
            P
          </div>
          <div>
            <h1 className="text-slate-800 dark:text-white font-bold tracking-tight leading-none text-base">PHP-CORE</h1>
            <span className="text-sky-500 dark:text-sky-400 text-[10px] font-semibold uppercase tracking-widest font-mono">Admin 3D Engine</span>
          </div>
        </div>
        
        {/* Tombol Close Mobile */}
        <button 
          onClick={() => setIsOpenMobile(false)}
          className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Menu Navigasi */}
      <div className="flex-1 space-y-2">
        <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3 block mb-2">Main Menu</span>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-300 relative border ${
                isActive 
                  ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white border-transparent'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-sky-500 dark:text-sky-400 scale-110' : item.color} transition-transform`} />
              <span>{item.label}</span>
              {isActive && (
                <span className="absolute right-3 w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse shadow-[0_0_8px_rgba(56,189,248,0.7)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* User Session Profile */}
      {userEmail && (
        <div className="p-3 bg-slate-50/50 dark:bg-slate-900/50 rounded-2xl border border-gray-100 dark:border-white/5 mb-4 flex items-center gap-3 shadow-inner">
          <div className="w-8 h-8 rounded-full bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
            <User className="w-4 h-4 text-sky-450 dark:text-sky-400" />
          </div>
          <div className="overflow-hidden">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono font-bold">ACTIVE ROLE</p>
            <p className="text-xs font-bold font-mono text-slate-700 dark:text-slate-300 truncate">{userEmail}</p>
          </div>
        </div>
      )}

      {/* Status Sinkronisasi Database */}
      <div className="mb-4">
        <div className="p-4 bg-slate-850/50 dark:bg-slate-900/50 rounded-2xl border border-white/5 shadow-inner">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="status-pulse w-2 h-2 rounded-full relative" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Server Live status</span>
          </div>
          <p className="text-[10px] leading-relaxed text-slate-500 dark:text-slate-450 font-medium">
            {isFirebaseActive 
              ? 'Real-time synchronized with PHP-CORE live database.' 
              : 'Local persistent client storage engine active.'}
          </p>
        </div>
      </div>

      {/* Kontrol Siang / Malam (Theme Toggle) */}
      <div className="pt-4 border-t border-gray-100 dark:border-white/5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Night Mode</span>
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className={`relative w-10 h-5 rounded-full transition-colors flex items-center px-1 cursor-pointer ${
              isDarkMode ? 'bg-sky-500 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <motion.div 
              layout 
              className="w-3 h-3 bg-white rounded-full shadow-sm"
            />
          </button>
        </div>

        {/* Footer info pembuat */}
        <div className="text-center pt-2">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> for Farul
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-70 h-screen sticky top-0 shrink-0">
        <SidebarContent />
      </aside>

      {/* Sidebar Mobile Overlay Slide Drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-300 ${
        isOpenMobile ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>
        {/* Backdrop glass */}
        <div 
          onClick={() => setIsOpenMobile(false)}
          className="absolute inset-0 bg-black/40 backdrop-blur-xs" 
        />
        
        {/* Drawer slide */}
        <div className={`absolute top-0 left-0 bottom-0 w-72 max-w-[80vw] h-full transform transition-transform duration-300 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <SidebarContent />
        </div>
      </div>
    </>
  );
}
