
import React from 'react';
import { SimulationState, FlowMode } from '../types';
import { FLOWS } from '../constants';

interface InspectorProps {
  state: SimulationState;
}

const Inspector: React.FC<InspectorProps> = ({ state }) => {
  const currentFlow = state.activeFlow ? FLOWS[state.activeFlow] : null;
  const currentStep = currentFlow?.steps[state.currentStepIndex];

  return (
    <div className="h-full bg-[var(--hover-bg)] backdrop-blur-3xl border border-[var(--border-subtle)] rounded-2xl overflow-hidden flex flex-col transition-colors duration-300">
      <div className="px-6 py-3.5 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-canvas)]">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500/20 border border-rose-500/30" />
            <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/30" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/30" />
          </div>
          <span className="text-[10px] font-medium text-[var(--text-tertiary)] tracking-wide ml-3">Request inspector</span>
        </div>
        {currentStep && (
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-indigo-400/80 font-medium">{currentStep.devDetails?.method || 'GET'}</span>
              <span className="text-[10px] font-mono text-[var(--text-tertiary)] bg-[var(--hover-bg)] px-2 py-0.5 rounded">{currentStep.devDetails?.endpoint || '/api/v1/internal'}</span>
            </div>
            <div className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-medium ${currentStep.devDetails?.status === 200 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>
              {currentStep.devDetails?.status || 200}
            </div>
          </div>
        )}
      </div>
      
      <div className="flex-1 overflow-hidden flex divide-x divide-[var(--border-subtle)]">
        {!currentStep ? (
          <div className="flex-1 flex flex-col items-center justify-center opacity-25">
            <svg className="w-8 h-8 mb-3 text-[var(--text-tertiary)]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            <p className="text-[10px] font-normal text-[var(--text-tertiary)] tracking-wide">Waiting for a flow to start</p>
          </div>
        ) : (
          <>
            <div className="flex-[1.1] p-7 overflow-y-auto custom-scrollbar font-mono text-[12px]">
               <span className="text-[9px] font-semibold text-[var(--text-tertiary)] tracking-wide block mb-3.5 flex items-center gap-2">
                 Request
               </span>
               <pre className="text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed bg-[var(--bg-canvas)] p-4 rounded-xl border border-[var(--border-subtle)]">
                 {JSON.stringify(currentStep.devDetails?.payload || { id: "req_9921", timestamp: Date.now() }, null, 2)}
               </pre>
            </div>
            <div className="flex-1 p-7 overflow-y-auto custom-scrollbar font-mono text-[12px] bg-[var(--hover-bg)]">
               <span className="text-[9px] font-semibold text-[var(--text-tertiary)] tracking-wide block mb-3.5 flex items-center gap-2">
                 Response
               </span>
               <pre className="text-emerald-500/60 whitespace-pre-wrap leading-relaxed bg-[var(--bg-canvas)] p-4 rounded-xl border border-[var(--border-subtle)]">
                 {JSON.stringify(currentStep.devDetails?.response || { success: true }, null, 2)}
               </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Inspector;
