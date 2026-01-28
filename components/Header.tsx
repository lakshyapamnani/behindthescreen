
import React from 'react';

interface HeaderProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  isVisible?: boolean;
}

const Header: React.FC<HeaderProps> = ({ theme, onToggleTheme, isVisible = true }) => {
  return (
    <header className={`h-[52px] px-6 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-header)]/80 backdrop-blur-xl shrink-0 transition-all duration-300 fixed top-0 left-0 right-0 z-50 ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
      <div className="flex items-center gap-3">
        <span className="text-[15px] font-medium text-[var(--text-primary)] tracking-[-0.01em]">behind the screen</span>
        <span className="text-[10px] text-[var(--text-tertiary)] font-normal hidden sm:inline">— what actually happens when you click</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 opacity-60">
          <div className="w-[5px] h-[5px] rounded-full bg-emerald-400" />
          <span className="text-[10px] text-[var(--text-tertiary)]">sim</span>
        </div>
        <button
          onClick={onToggleTheme}
          className="w-7 h-7 flex items-center justify-center rounded-md text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-colors"
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? (
            <svg className="w-[14px] h-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4 12H2m20 0h-2m-2.93-7.07l-1.41 1.41m-9.32 9.32l-1.41 1.41m0-12.14l1.41 1.41m9.32 9.32l1.41 1.41" />
            </svg>
          ) : (
            <svg className="w-[14px] h-[14px]" fill="currentColor" viewBox="0 0 24 24">
              <path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
