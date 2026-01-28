
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import FlowVisualizer from './components/FlowVisualizer';
import Inspector from './components/Inspector';
import { SimulationState, FlowMode, LatencySpeed } from './types';
import { FLOWS } from './constants';

const App: React.FC = () => {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [sideBySideMode, setSideBySideMode] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [headerVisible, setHeaderVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [state, setState] = useState<SimulationState>({
    activeFlow: null,
    currentStepIndex: -1,
    isAnimating: false,
    mode: FlowMode.BEGINNER,
    speed: LatencySpeed.NORMAL,
    simulateFailure: false,
    metrics: {
      startTime: 0,
      currentTime: 0,
      payloadSize: 0,
      cost: 0
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      const mainEl = document.querySelector('main');
      if (!mainEl) return;
      const currentScrollY = mainEl.scrollTop;
      if (currentScrollY > lastScrollY && currentScrollY > 60) {
        setHeaderVisible(false);
      } else {
        setHeaderVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    const mainEl = document.querySelector('main');
    mainEl?.addEventListener('scroll', handleScroll, { passive: true });
    return () => mainEl?.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const startFlow = (flowId: string) => {
    const flow = FLOWS[flowId];
    if (!flow) return;

    setState(prev => ({
      ...prev,
      activeFlow: flowId,
      currentStepIndex: 0,
      isAnimating: true,
      errorAt: prev.simulateFailure ? Math.floor(Math.random() * (flow.steps.length - 1)) + 1 : undefined,
      metrics: {
        startTime: Date.now(),
        currentTime: 0,
        payloadSize: Math.random() * 2 + 0.5,
        cost: Math.random() * 0.0005 + 0.0001
      }
    }));
  };

  useEffect(() => {
    if (!state.isAnimating || !state.activeFlow) return;

    const flow = FLOWS[state.activeFlow];
    const currentStep = flow.steps[state.currentStepIndex];

    if (state.simulateFailure && state.errorAt === state.currentStepIndex) {
      setTimeout(() => {
        setState(prev => ({
          ...prev,
          isAnimating: false,
          metrics: {
            ...prev.metrics,
            currentTime: Date.now() - prev.metrics.startTime
          }
        }));
      }, state.speed);
      return;
    }

    const duration = currentStep.duration * state.speed;

    const timeoutId = window.setTimeout(() => {
      if (state.currentStepIndex < flow.steps.length - 1) {
        setState(prev => ({
          ...prev,
          currentStepIndex: prev.currentStepIndex + 1,
          metrics: {
            ...prev.metrics,
            payloadSize: prev.metrics.payloadSize + Math.random() * 0.5,
            cost: prev.metrics.cost + 0.00005
          }
        }));
      } else {
        setState(prev => ({
          ...prev,
          isAnimating: false,
          metrics: {
            ...prev.metrics,
            currentTime: Date.now() - prev.metrics.startTime
          }
        }));
      }
    }, duration);

    return () => clearTimeout(timeoutId);
  }, [state.isAnimating, state.currentStepIndex, state.activeFlow, state.speed, state.simulateFailure, state.errorAt]);

  const liveDuration = state.isAnimating ? Date.now() - state.metrics.startTime : state.metrics.currentTime;

  return (
    <div className={`h-screen flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans transition-all duration-500`}>
      {!isFullScreen && <Header theme={theme} onToggleTheme={toggleTheme} isVisible={headerVisible} />}
      {!isFullScreen && <div className="h-[52px] shrink-0" />}
      
      <div className="flex-1 flex overflow-hidden relative">
        {!isFullScreen && (
          <Sidebar 
            state={state} 
            setState={setState} 
            onAction={startFlow} 
            onToggleFull={() => setIsFullScreen(true)}
          />
        )}

        <main className={`flex-1 flex ${isFullScreen && sideBySideMode ? 'flex-row' : 'flex-col'} overflow-y-auto transition-all duration-500 ${isFullScreen ? 'p-0' : 'p-5 pl-4 space-y-4'}`}>
          <div className={`${isFullScreen && sideBySideMode ? 'flex-1' : 'min-h-[600px]'} bg-[var(--bg-canvas)] shadow-inner relative transition-all duration-500 ${isFullScreen ? 'rounded-none h-full' : 'rounded-2xl border border-[var(--border-subtle)]'}`}>
            <FlowVisualizer 
              state={state} 
              isFullScreen={isFullScreen}
              onToggleFullScreen={() => setIsFullScreen(!isFullScreen)}
            />
            
            {isFullScreen && (
              <>
                <div className="absolute top-5 right-5 flex items-center gap-2.5 z-50" style={{animation: 'fadeIn 0.4s ease-out'}}>
                  <div className="bg-white/[0.025] backdrop-blur-xl border border-white/[0.06] rounded-lg p-1.5 flex gap-1.5">
                    {Object.keys(FLOWS).map(flowId => (
                      <button 
                        key={flowId}
                        onClick={() => startFlow(flowId)}
                        className={`px-2.5 py-1.5 text-[9px] font-medium tracking-wide transition-all duration-200 border rounded-md ${state.activeFlow === flowId && state.isAnimating ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' : 'text-white/30 border-white/[0.04] hover:text-white/60 hover:border-white/10'}`}
                      >
                        {flowId.toLowerCase()}
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={() => setSideBySideMode(!sideBySideMode)}
                    className={`w-9 h-9 flex items-center justify-center backdrop-blur-xl border rounded-lg transition-all duration-200 ${sideBySideMode ? 'bg-indigo-600/20 border-indigo-500/30 text-indigo-400' : 'bg-white/[0.025] hover:bg-white/[0.045] border-white/[0.06] text-white/60 hover:text-white'}`}
                    title={sideBySideMode ? "Hide inspector" : "Show inspector side-by-side"}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 4H5a2 2 0 00-2 2v14a2 2 0 002 2h4m0-18v18m0-18l7-2v18l-7 2" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => setIsFullScreen(false)}
                    className="w-9 h-9 flex items-center justify-center bg-white/[0.025] hover:bg-white/[0.045] backdrop-blur-xl border border-white/[0.06] rounded-lg text-white/60 hover:text-white transition-all duration-200"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>

                <div className="absolute top-5 left-6 z-50" style={{animation: 'fadeIn 0.5s ease-out'}}>
                  <div className="bg-white/[0.025] backdrop-blur-xl border border-white/[0.06] rounded-xl px-5 py-2.5 flex items-center gap-5 group">
                    <div>
                      <p className="text-[8px] font-medium text-slate-600 tracking-wide mb-0.5">Latency</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-base font-mono font-semibold text-indigo-400 tracking-tight">
                          {liveDuration.toLocaleString()}
                        </span>
                        <span className="text-[9px] font-medium text-slate-600">ms</span>
                      </div>
                    </div>

                    <div className="w-px h-4 bg-white/[0.08]" />

                    <div>
                      <p className="text-[8px] font-medium text-slate-600 tracking-wide mb-0.5">Payload</p>
                      <div className="flex items-baseline gap-1">
                        <span className="text-base font-mono font-semibold text-emerald-400 tracking-tight">
                          {state.metrics.payloadSize.toFixed(1)}
                        </span>
                        <span className="text-[9px] font-medium text-slate-600">kb</span>
                      </div>
                    </div>

                    <div className="w-px h-4 bg-white/[0.08]" />

                    <div>
                      <p className="text-[8px] font-medium text-slate-600 tracking-wide mb-0.5">Cost</p>
                      <div className="flex items-baseline gap-0.5">
                        <span className="text-[9px] font-medium text-slate-600">$</span>
                        <span className="text-base font-mono font-semibold text-slate-300 tracking-tight">
                          {state.metrics.cost.toFixed(5)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
          
          {!isFullScreen && (
            <div className="min-h-[360px] pb-4">
              <Inspector state={state} />
            </div>
          )}
          
          {isFullScreen && sideBySideMode && (
            <div className="w-[480px] h-full border-l border-[var(--border-subtle)] bg-[var(--bg-primary)]">
              <Inspector state={state} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
