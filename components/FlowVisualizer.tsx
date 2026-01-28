
import React, { useMemo, useState } from 'react';
import { SERVICES, FLOWS } from '../constants';
import { SimulationState, ServiceNode } from '../types';

interface FlowVisualizerProps {
  state: SimulationState;
  onToggleFullScreen: () => void;
  isFullScreen: boolean;
}

const FlowVisualizer: React.FC<FlowVisualizerProps> = ({ state, onToggleFullScreen, isFullScreen }) => {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const currentFlow = state.activeFlow ? FLOWS[state.activeFlow] : null;
  const currentStep = currentFlow?.steps[state.currentStepIndex];

  const pillWidth = 140;
  const pillHeight = 52;
  const pillRadius = 26;

  const getComputedColor = (varName: string) => {
    return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  };

  const svgNodeBg = getComputedColor('--svg-node-bg') || '#030407';
  const svgNodeBorder = getComputedColor('--svg-node-border') || '#1a1a1a';
  const svgNodeActiveBg = getComputedColor('--svg-node-active-bg') || '#0a0a1a';
  const svgText = getComputedColor('--svg-text') || '#cbd5e1';
  const svgPathStroke = getComputedColor('--svg-path-stroke') || 'rgba(255, 255, 255, 1)';
  const svgActivePath = getComputedColor('--svg-active-path') || '#818cf8';
  const svgGridStroke = getComputedColor('--svg-grid-stroke') || 'rgba(255, 255, 255, 0.5)';
  const textPrimary = getComputedColor('--text-primary') || '#e2e8f0';
  
  const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

  const downloadFlowVisualization = () => {
    if (!svgRef.current || !state.activeFlow) return;

    const svgElement = svgRef.current;
    const svgClone = svgElement.cloneNode(true) as SVGSVGElement;
    
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    rect.setAttribute('width', '100%');
    rect.setAttribute('height', '100%');
    rect.setAttribute('fill', '#05070a');
    svgClone.insertBefore(rect, svgClone.firstChild);
    
    svgClone.setAttribute('width', '1200');
    svgClone.setAttribute('height', '700');
    
    const metadata = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    metadata.setAttribute('x', '20');
    metadata.setAttribute('y', '30');
    metadata.setAttribute('fill', '#64748b');
    metadata.setAttribute('font-size', '12');
    metadata.setAttribute('font-family', 'JetBrains Mono, monospace');
    metadata.textContent = `Flow: ${state.activeFlow} | Step: ${state.currentStepIndex + 1}/${currentFlow?.steps.length} | ${new Date().toLocaleString()}`;
    svgClone.appendChild(metadata);

    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(svgClone);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `flow-${state.activeFlow}-${Date.now()}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getPathData = (fromId: string, toId: string) => {
    const fromNode = SERVICES.find(n => n.id === fromId);
    const toNode = SERVICES.find(n => n.id === toId);
    if (!fromNode || !toNode) return "";
    const { x: x1, y: y1 } = fromNode;
    const { x: x2, y: y2 } = toNode;
    const offset = Math.abs(x2 - x1) * 0.5;
    return `M ${x1} ${y1} C ${x1 + offset} ${y1}, ${x2 - offset} ${y2}, ${x2} ${y2}`;
  };

  const isError = state.simulateFailure && state.errorAt === state.currentStepIndex;

  const activePathD = useMemo(() => {
    if (!currentStep) return "";
    return getPathData(currentStep.from, currentStep.to);
  }, [currentStep]);

  return (
    <div className="relative w-full h-full bg-[var(--bg-canvas)] overflow-hidden group/canvas transition-colors duration-300">
      <div className="absolute bottom-6 left-6 z-40 pointer-events-none">
        <div className="flex items-center gap-2 opacity-20 group-hover/canvas:opacity-40 transition-opacity duration-1000">
           <div className="w-1 h-1 rounded-full bg-indigo-500" />
           <span className="text-[8px] font-mono tracking-widest uppercase font-bold text-[var(--text-secondary)]">Env: PROD // Region: ap-south-1</span>
        </div>
      </div>

      <div className="absolute bottom-6 right-6 z-50 flex items-center gap-2.5">
        <button 
          onClick={downloadFlowVisualization}
          disabled={!state.activeFlow}
          className="w-10 h-10 flex items-center justify-center bg-[var(--hover-bg)] hover:bg-[var(--border-subtle)] disabled:opacity-30 disabled:cursor-not-allowed backdrop-blur-xl border border-[var(--border-subtle)] rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all duration-200 group/dlbtn"
          title="Download flow visualization"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>

        <button 
          onClick={onToggleFullScreen}
          className="w-10 h-10 flex items-center justify-center bg-[var(--hover-bg)] hover:bg-[var(--border-subtle)] backdrop-blur-xl border border-[var(--border-subtle)] rounded-lg text-indigo-400/70 hover:text-indigo-400 transition-all duration-200 group/fsbtn"
          title={isFullScreen ? "Exit fullscreen" : "Enter fullscreen"}
        >
          {isFullScreen ? (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5M20 8V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5M20 16v4m0 0h-4m4 0l-5-5" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          )}
        </button>
      </div>

      <svg ref={svgRef} width="100%" height="100%" viewBox="0 80 1000 480" preserveAspectRatio="xMidYMid meet" className="relative z-10 p-4">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke={svgGridStroke} strokeWidth="0.5" opacity={currentTheme === 'light' ? "0.3" : "0.08"} />
          </pattern>
          
          <radialGradient id="ballGlow">
            <stop offset="0%" stopColor="white" />
            <stop offset="40%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="rgba(129, 140, 248, 0)" />
          </radialGradient>
          
          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          <filter id="volumetric" x="-200%" y="-200%" width="500%" height="500%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <rect width="1000" height="1000" fill="url(#grid)" />
        
        <g stroke={svgPathStroke} strokeWidth="1.5" fill="none" opacity={currentTheme === 'light' ? (isError ? "0.15" : "0.35") : (isError ? "0.02" : "0.15")} className="transition-opacity duration-1000">
          <path d={getPathData('client', 'gateway')} />
          <path d={getPathData('gateway', 'auth')} />
          <path d={getPathData('gateway', 'logic')} />
          <path d={getPathData('auth', 'db')} />
          <path d={getPathData('logic', 'db')} />
          <path d={getPathData('db', 'external')} />
        </g>

        {!state.isAnimating && (
          <g opacity="0.1">
            <circle r="1" fill="#818cf8">
              <animateMotion dur="12s" repeatCount="indefinite" path={getPathData('client', 'gateway')} />
            </circle>
            <circle r="1" fill="#818cf8">
              <animateMotion dur="15s" repeatCount="indefinite" path={getPathData('gateway', 'logic')} />
            </circle>
            <circle r="1" fill="#818cf8" begin="4s">
              <animateMotion dur="18s" repeatCount="indefinite" path={getPathData('logic', 'db')} />
            </circle>
          </g>
        )}

        {activePathD && state.isAnimating && (
          <path
            key={`draw-${state.activeFlow}-${state.currentStepIndex}`}
            d={activePathD}
            stroke={isError ? "#ef4444" : svgActivePath}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            style={{ 
              strokeDasharray: 800,
              strokeDashoffset: 800,
              animation: `drawPathAnim ${state.speed}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`,
              filter: isError ? 'drop-shadow(0 0 12px rgba(239, 68, 68, 0.8))' : `drop-shadow(0 0 8px ${svgActivePath}40)`
            }}
          />
        )}

        {activePathD && state.isAnimating && (
          <g key={`orb-${state.activeFlow}-${state.currentStepIndex}`} style={{ 
            offsetPath: `path('${activePathD}')`,
            animation: `moveOrbInsta ${state.speed}ms cubic-bezier(0.4, 0, 0.2, 1) forwards`
          }}>
            <circle r="22" fill={isError ? "rgba(239, 68, 68, 0.8)" : "url(#ballGlow)"} opacity="0.4" filter="url(#volumetric)" />
            <circle r="5" fill="white" filter="url(#glow)" />
            {isError && (
              <circle r="30" fill="none" stroke="rgba(239, 68, 68, 0.5)" strokeWidth="2" className="animate-ping" />
            )}
          </g>
        )}

        <g className={isError ? "opacity-40" : "transition-opacity duration-1000"}>
          {SERVICES.map(node => {
            const isTarget = currentStep?.to === node.id;
            const isSource = currentStep?.from === node.id;
            const isActive = isTarget || isSource;
            const isErrorNode = isError && isTarget;
            const isHovered = hoveredNode === node.id;

            return (
              <g 
                key={node.id} 
                transform={`translate(${node.x}, ${node.y})`}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-help"
              >
                {isTarget && state.isAnimating && (
                  <rect 
                    x={-pillWidth / 2 - 15}
                    y={-pillHeight / 2 - 15}
                    width={pillWidth + 30}
                    height={pillHeight + 30}
                    rx={pillRadius + 10}
                    fill="none" 
                    stroke={isErrorNode ? "#ef4444" : "#818cf8"} 
                    strokeWidth="1" 
                    opacity="0"
                    style={{ animation: 'haloRingPill 1.5s ease-out forwards' }} 
                  />
                )}

                <rect
                  x={-pillWidth / 2}
                  y={-pillHeight / 2}
                  width={pillWidth}
                  height={pillHeight}
                  rx={pillRadius}
                  fill={isActive ? (isErrorNode ? "#1a0b0b" : svgNodeActiveBg) : svgNodeBg}
                  stroke={isErrorNode ? "#ef4444" : isTarget ? textPrimary : isActive ? "#555" : svgNodeBorder}
                  strokeWidth={isTarget ? 2 : 1}
                  className={`transition-all duration-500 ${!state.isAnimating && !isHovered ? 'animate-pulse' : ''} ${isHovered ? 'scale-105 shadow-xl' : ''}`}
                  opacity={isError && !isErrorNode ? 0.3 : 1}
                />
                
                <text 
                  textAnchor="middle" 
                  y="4" 
                  className={`text-[10px] font-bold select-none tracking-tight transition-all uppercase ${isHovered ? 'fill-white' : ''}`}
                  fill={isHovered ? '#ffffff' : svgText}
                >
                  {node.label}
                </text>

                {isHovered && (
                  <g transform={`translate(0, ${pillHeight / 2 + 20})`}>
                    <rect x="-85" y="0" width="170" height="45" rx="12" fill={svgNodeBg} stroke={svgNodeBorder} strokeOpacity="0.3" />
                    <text textAnchor="middle" y="18" className="text-[9px] font-medium" fill={svgText}>
                      {node.responsibility}
                    </text>
                    <text textAnchor="middle" y="32" className="text-[9px] font-mono font-bold" fill="#818cf8">
                      {node.avgLatency}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes drawPathAnim {
          0% { stroke-dashoffset: 800; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 0.2; }
        }
        @keyframes moveOrbInsta {
          0% { offset-distance: 0%; opacity: 0; transform: scale(0.5); }
          10% { opacity: 1; transform: scale(1.2); }
          90% { opacity: 1; transform: scale(1.2); }
          100% { offset-distance: 100%; opacity: 0; transform: scale(0.5); }
        }
        @keyframes haloRingPill {
          0% { transform: scale(0.9); opacity: 0.8; stroke-width: 4; }
          100% { transform: scale(1.15); opacity: 0; stroke-width: 0.5; }
        }
      `}} />

      {currentStep && (
        <div className={`absolute bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-2xl text-[8px] font-black uppercase tracking-[0.2em] transition-all duration-700 animate-in slide-in-from-bottom-4 backdrop-blur-3xl z-[60] border ${
          isError 
            ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
            : 'bg-white/[0.01] border-white/5 text-slate-500'
        }`}>
          <div className="flex items-center gap-2.5">
             <div className="flex items-center gap-1 font-mono">
               <span className="text-white/20">TRC</span>
               <span className="text-indigo-400">{state.currentStepIndex + 1}</span>
               <span className="text-white/10">/</span>
               <span className="text-white/20">{currentFlow?.steps.length}</span>
             </div>
             <div className="w-px h-2.5 bg-white/5" />
             <div className={`w-1 h-1 rounded-full ${isError ? 'bg-rose-500 animate-pulse' : 'bg-indigo-500/30'}`} />
             <span className="max-w-[360px] truncate leading-none opacity-80">
                {isError ? "FAULT_DETECTED: GATEWAY_TIMEOUT_504" : currentStep.description}
             </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlowVisualizer;
