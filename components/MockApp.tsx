
import React from 'react';

interface MockAppProps {
  onAction: (flowId: string) => void;
  isBusy: boolean;
}

const MockApp: React.FC<MockAppProps> = ({ onAction, isBusy }) => {
  const actions = [
    { id: 'signup', label: 'Create account' },
    { id: 'login', label: 'Sign in' },
    { id: 'payment', label: 'Process payment' },
    { id: 'fetch', label: 'Fetch user data' }
  ];

  return (
    <div className="grid grid-cols-1 gap-2.5">
      {actions.map(action => (
        <button
          key={action.id}
          onClick={() => onAction(action.id)}
          disabled={isBusy}
          className={`
            relative w-full text-left px-4 py-3.5
            bg-[var(--hover-bg)] border border-[var(--border-subtle)] rounded-xl 
            text-[11px] font-medium tracking-wide text-[var(--text-secondary)] 
            transition-all duration-200
            disabled:opacity-20 disabled:cursor-not-allowed
            flex items-center justify-between group
            hover:text-[var(--text-primary)] hover:bg-[var(--border-subtle)] hover:border-[var(--border-primary)]
          `}
        >
          <span className="relative z-10">{action.label}</span>
          
          <div className="relative z-10 flex items-center gap-2">
            <svg className="w-3.5 h-3.5 opacity-30 group-hover:opacity-60 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </div>
        </button>
      ))}
    </div>
  );
};

export default MockApp;
