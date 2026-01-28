
import React from 'react';
import { SimulationState } from '../types';

interface MetricsProps {
  state: SimulationState;
}

const Metrics: React.FC<MetricsProps> = ({ state }) => {
  const duration = state.isAnimating ? Date.now() - state.metrics.startTime : state.metrics.currentTime;
  
  const items = [
    { label: 'Latency', value: `${duration.toLocaleString()} ms`, color: 'text-indigo-400' },
    { label: 'Payload', value: `${state.metrics.payloadSize.toFixed(2)} KB`, color: 'text-emerald-400' },
    { label: 'Cloud Cost', value: `$${state.metrics.cost.toFixed(5)}`, color: 'text-slate-200' }
  ];

  return (
    <div className="space-y-6">
      {items.map(item => (
        <div key={item.label} className="flex flex-col space-y-1">
          <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{item.label}</span>
          <span className={`text-sm font-mono font-bold ${item.color}`}>{item.value}</span>
          <div className="w-full h-1 bg-slate-900 rounded-full overflow-hidden mt-1">
            <div 
              className={`h-full bg-current transition-all duration-300 ${item.color.replace('text-', 'bg-')}`} 
              style={{ width: state.isAnimating ? '100%' : '30%', opacity: 0.3 }} 
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default Metrics;
