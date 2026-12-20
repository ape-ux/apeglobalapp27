
import React from 'react';

interface Props {
  toggleDarkMode: () => void;
  isDarkMode: boolean;
}

const TopNav: React.FC<Props> = ({ toggleDarkMode, isDarkMode }) => {
  return (
    <header className="h-16 flex items-center justify-between px-6 bg-surface-light dark:bg-surface-dark border-b border-slate-200 dark:border-slate-800 shrink-0 z-10 transition-colors duration-300">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-full max-w-xl group">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors text-[20px]">
            search
          </span>
          <input
            className="w-full h-10 pl-10 pr-4 py-2 border-none rounded-lg bg-background-light dark:bg-background-dark text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-primary/50 transition-all"
            placeholder="Search shipments, quotes, docs..."
            type="text"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button 
          onClick={toggleDarkMode}
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          className="p-2 text-slate-500 dark:text-slate-400 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-all active:scale-90"
        >
          <span className="material-symbols-outlined">
            {isDarkMode ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
        <button className="relative p-2 text-slate-500 dark:text-slate-400 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute top-2.5 right-2.5 size-2 bg-red-500 rounded-full border-2 border-surface-light dark:border-surface-dark"></span>
        </button>
        <button className="p-2 text-slate-500 dark:text-slate-400 hover:bg-background-light dark:hover:bg-background-dark rounded-lg transition-colors">
          <span className="material-symbols-outlined">help</span>
        </button>
      </div>
    </header>
  );
};

export default TopNav;
