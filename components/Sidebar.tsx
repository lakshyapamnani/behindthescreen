
import React from 'react';
import MockApp from './MockApp';
import Metrics from './Metrics';
import { FlowMode, LatencySpeed, SimulationState } from '../types';

interface SidebarProps {
  state: SimulationState;
  setState: React.Dispatch<React.SetStateAction<SimulationState>>;
  onAction: (flowId: string) => void;
  onToggleFull: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ state, setState, onAction, onToggleFull }) => {
  return (
    <aside className="w-[340px] border-r border-[var(--border-subtle)] bg-[var(--bg-primary)] flex flex-col p-7 pt-6 space-y-8 overflow-y-auto shrink-0 custom-scrollbar transition-colors duration-300">
      <div id="tutorial-perspective">
        <label className="text-[9px] font-semibold text-[var(--text-tertiary)] tracking-wide block mb-4">Choose your perspective</label>
        <div className="grid grid-cols-1 gap-2.5">
          {(Object.values(FlowMode) as FlowMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setState(prev => ({ ...prev, mode }))}
              className={`text-left px-4 py-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between group ${
                state.mode === mode 
                ? 'bg-indigo-600/10 border-indigo-500/30 text-indigo-400' 
                : 'bg-[var(--hover-bg)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-primary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span className="text-[11px] font-medium tracking-wide">{mode.toLowerCase()}</span>
              <div className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${state.mode === mode ? 'bg-indigo-400' : 'bg-[var(--text-tertiary)]'}`} />
            </button>
          ))}
        </div>
      </div>

      <div id="tutorial-stability" className="pt-1">
        <label className="text-[9px] font-semibold text-[var(--text-tertiary)] tracking-wide block mb-4">Simulate what breaks</label>
        <button
          onClick={() => setState(prev => ({ ...prev, simulateFailure: !prev.simulateFailure }))}
          className={`
            relative w-full px-4 py-3.5
            border rounded-xl 
            text-[11px] font-medium tracking-wide
            transition-all duration-300 flex items-center justify-between group
            ${state.simulateFailure 
              ? 'bg-rose-500/[0.08] border-rose-500/30 text-rose-400' 
              : 'bg-[var(--hover-bg)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-primary)]'
            }
          `}
        >
          <span>Inject random failures</span>
          <div className={`
            w-9 h-[18px] rounded-full relative transition-all duration-300 p-0.5
            ${state.simulateFailure ? 'bg-rose-500/60' : 'bg-[var(--text-tertiary)]'}
          `}>
            <div className={`
              w-[14px] h-[14px] bg-white rounded-full transition-all duration-300
              ${state.simulateFailure ? 'translate-x-[18px]' : 'translate-x-0'}
            `} />
          </div>
        </button>
        <p className="mt-2.5 text-[10px] text-[var(--text-tertiary)] leading-relaxed font-normal">
          This is usually where things break. Requests fail at random steps—modeled after real outages.
        </p>
      </div>

      <div className="pt-1">
        <label className="text-[9px] font-semibold text-[var(--text-tertiary)] tracking-wide block mb-4">Network speed</label>
        <div className="flex p-1 bg-[var(--hover-bg)] rounded-xl border border-[var(--border-subtle)]">
          {(Object.entries(LatencySpeed) as [string, number][]).filter(e => typeof e[1] === 'number').map(([label, val]) => (
            <button
              key={label}
              onClick={() => setState(prev => ({ ...prev, speed: val }))}
              className={`flex-1 py-2 text-[10px] font-medium rounded-lg tracking-wide transition-all duration-200 ${
                state.speed === val 
                ? 'bg-indigo-600/80 text-white' 
                : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
              }`}
            >
              {label.toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px bg-[var(--border-subtle)] mt-1" />

      <div id="tutorial-triggers" className="pt-2">
        <label className="text-[9px] font-semibold text-[var(--text-tertiary)] tracking-wide block mb-4">Start a user flow</label>
        <MockApp onAction={onAction} isBusy={state.isAnimating} />
      </div>

      <button 
        onClick={onToggleFull}
        className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-[var(--hover-bg)] hover:bg-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl text-[11px] font-medium tracking-wide text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200 group"
      >
        <svg className="w-3.5 h-3.5 text-indigo-400/70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" /></svg>
        Expand view
      </button>

      <div className="h-px bg-[var(--border-subtle)] mt-2" />

      <div className="flex-1 min-h-0 flex flex-col pt-2">
        <label className="text-[9px] font-semibold text-[var(--text-tertiary)] tracking-wide block mb-4">System metrics</label>
        <Metrics state={state} />
      </div>
    </aside>
  );
};

export default Sidebar;
