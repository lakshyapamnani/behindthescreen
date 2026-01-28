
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
  const [mobileTab, setMobileTab] = useState<'visualizer' | 'inspector' | 'controls'>('visualizer');
  const [showMobileActions, setShowMobileActions] = useState(false);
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
    <>
      {/* Desktop View */}
      <div className={`h-screen hidden md:flex flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans transition-all duration-500`}>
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

      {/* Mobile View - Instagram Style */}
      <div className="h-screen flex md:hidden flex-col bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
        {/* Mobile Header */}
        <header className="h-12 px-4 flex items-center justify-between bg-[var(--bg-header)]/90 backdrop-blur-xl border-b border-[var(--border-subtle)] shrink-0 z-50">
          <span className="text-sm font-medium text-[var(--text-primary)]">behind the screen</span>
          <div className="flex items-center gap-2">
            {state.isAnimating && (
              <div className="flex items-center gap-1.5 px-2 py-1 bg-indigo-500/10 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span className="text-[10px] text-indigo-400 font-medium">running</span>
              </div>
            )}
            <button
              onClick={toggleTheme}
              className="w-8 h-8 flex items-center justify-center rounded-full text-[var(--text-tertiary)] hover:bg-[var(--hover-bg)] transition-colors"
            >
              {theme === 'dark' ? (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4 12H2m20 0h-2" />
                </svg>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                </svg>
              )}
            </button>
          </div>
        </header>

        {/* Mobile Content Area */}
        <div className="flex-1 overflow-hidden relative">
          {/* Visualizer Tab */}
          <div className={`absolute inset-0 transition-transform duration-300 ${mobileTab === 'visualizer' ? 'translate-x-0' : mobileTab === 'inspector' ? '-translate-x-full' : 'translate-x-full'}`}>
            <div className="h-full flex flex-col">
              {/* Flow Visualizer */}
              <div className="flex-1 relative">
                <FlowVisualizer 
                  state={state} 
                  isFullScreen={false}
                  onToggleFullScreen={() => {}}
                />
                
                {/* Mobile Metrics Overlay */}
                <div className="absolute top-3 left-3 right-3 flex justify-between items-start pointer-events-none">
                  <div className="bg-[var(--bg-primary)]/80 backdrop-blur-xl rounded-xl px-3 py-2 border border-[var(--border-subtle)]">
                    <p className="text-[8px] text-[var(--text-tertiary)] mb-0.5">latency</p>
                    <p className="text-sm font-mono font-semibold text-indigo-400">{liveDuration.toLocaleString()}<span className="text-[10px] text-[var(--text-tertiary)] ml-0.5">ms</span></p>
                  </div>
                  <div className="bg-[var(--bg-primary)]/80 backdrop-blur-xl rounded-xl px-3 py-2 border border-[var(--border-subtle)]">
                    <p className="text-[8px] text-[var(--text-tertiary)] mb-0.5">step</p>
                    <p className="text-sm font-mono font-semibold text-[var(--text-primary)]">
                      {state.currentStepIndex >= 0 ? state.currentStepIndex + 1 : '—'}
                      <span className="text-[var(--text-tertiary)]">/</span>
                      {state.activeFlow ? FLOWS[state.activeFlow].steps.length : '—'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="p-3 bg-[var(--bg-primary)] border-t border-[var(--border-subtle)]">
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {Object.keys(FLOWS).map(flowId => (
                    <button
                      key={flowId}
                      onClick={() => startFlow(flowId)}
                      disabled={state.isAnimating}
                      className={`flex-shrink-0 px-4 py-2.5 rounded-full text-xs font-medium transition-all ${
                        state.activeFlow === flowId && state.isAnimating
                          ? 'bg-indigo-500 text-white'
                          : 'bg-[var(--hover-bg)] text-[var(--text-secondary)] border border-[var(--border-subtle)] active:scale-95'
                      } disabled:opacity-50`}
                    >
                      {flowId === 'login' ? '🔐 Login' : flowId === 'signup' ? '✨ Signup' : flowId === 'payment' ? '💳 Payment' : flowId === 'fetchUser' ? '👤 Fetch User' : flowId}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Inspector Tab */}
          <div className={`absolute inset-0 transition-transform duration-300 ${mobileTab === 'inspector' ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="h-full overflow-y-auto">
              <Inspector state={state} />
            </div>
          </div>

          {/* Controls Tab */}
          <div className={`absolute inset-0 transition-transform duration-300 bg-[var(--bg-primary)] ${mobileTab === 'controls' ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="h-full overflow-y-auto p-4 space-y-6">
              {/* Mode Selection */}
              <div>
                <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block mb-3">Perspective</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.values(FlowMode) as FlowMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setState(prev => ({ ...prev, mode }))}
                      className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        state.mode === mode
                          ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400 border'
                          : 'bg-[var(--hover-bg)] border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {mode.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Speed Selection */}
              <div>
                <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block mb-3">Speed</label>
                <div className="flex p-1 bg-[var(--hover-bg)] rounded-xl border border-[var(--border-subtle)]">
                  {(Object.entries(LatencySpeed) as [string, number][]).filter(e => typeof e[1] === 'number').map(([label, val]) => (
                    <button
                      key={label}
                      onClick={() => setState(prev => ({ ...prev, speed: val }))}
                      className={`flex-1 py-2.5 text-xs font-medium rounded-lg transition-all ${
                        state.speed === val
                          ? 'bg-indigo-500 text-white'
                          : 'text-[var(--text-tertiary)]'
                      }`}
                    >
                      {label.toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Failure Toggle */}
              <div>
                <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block mb-3">Chaos Mode</label>
                <button
                  onClick={() => setState(prev => ({ ...prev, simulateFailure: !prev.simulateFailure }))}
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl border transition-all ${
                    state.simulateFailure
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                      : 'bg-[var(--hover-bg)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="text-sm font-medium">Inject failures</span>
                  <div className={`w-10 h-5 rounded-full relative p-0.5 transition-colors ${state.simulateFailure ? 'bg-rose-500' : 'bg-[var(--text-tertiary)]'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform ${state.simulateFailure ? 'translate-x-5' : 'translate-x-0'}`} />
                  </div>
                </button>
              </div>

              {/* Metrics */}
              <div>
                <label className="text-[10px] font-semibold text-[var(--text-tertiary)] uppercase tracking-wider block mb-3">Metrics</label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[var(--hover-bg)] rounded-xl p-3 border border-[var(--border-subtle)]">
                    <p className="text-[10px] text-[var(--text-tertiary)] mb-1">Latency</p>
                    <p className="text-lg font-mono font-bold text-indigo-400">{liveDuration.toLocaleString()}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">ms</p>
                  </div>
                  <div className="bg-[var(--hover-bg)] rounded-xl p-3 border border-[var(--border-subtle)]">
                    <p className="text-[10px] text-[var(--text-tertiary)] mb-1">Payload</p>
                    <p className="text-lg font-mono font-bold text-emerald-400">{state.metrics.payloadSize.toFixed(1)}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">kb</p>
                  </div>
                  <div className="bg-[var(--hover-bg)] rounded-xl p-3 border border-[var(--border-subtle)]">
                    <p className="text-[10px] text-[var(--text-tertiary)] mb-1">Cost</p>
                    <p className="text-lg font-mono font-bold text-[var(--text-primary)]">${state.metrics.cost.toFixed(4)}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)]">usd</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation - Instagram Style */}
        <nav className="h-14 flex items-center justify-around bg-[var(--bg-header)]/90 backdrop-blur-xl border-t border-[var(--border-subtle)] shrink-0 safe-area-pb">
          <button
            onClick={() => setMobileTab('controls')}
            className={`flex flex-col items-center gap-0.5 px-6 py-2 transition-colors ${mobileTab === 'controls' ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'}`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={mobileTab === 'controls' ? 2 : 1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-[9px] font-medium">Settings</span>
          </button>
          <button
            onClick={() => setMobileTab('visualizer')}
            className={`flex flex-col items-center gap-0.5 px-6 py-2 transition-colors ${mobileTab === 'visualizer' ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'}`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={mobileTab === 'visualizer' ? 2 : 1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <span className="text-[9px] font-medium">Flow</span>
          </button>
          <button
            onClick={() => setMobileTab('inspector')}
            className={`flex flex-col items-center gap-0.5 px-6 py-2 transition-colors ${mobileTab === 'inspector' ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'}`}
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={mobileTab === 'inspector' ? 2 : 1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <span className="text-[9px] font-medium">Inspector</span>
          </button>
        </nav>
      </div>
    </>
  );
};

export default App;
