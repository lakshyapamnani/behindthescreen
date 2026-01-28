
import React, { useState } from 'react';

interface TutorialStep {
  title: string;
  content: string;
  targetId?: string;
  position: 'center' | 'left' | 'right' | 'bottom';
}

const STEPS: TutorialStep[] = [
  {
    title: "Welcome to 'Behind The Screen'",
    content: "Ever wondered what happens after you click a button? This tool visualizes the invisible journey of a backend request across services, databases, and third-party APIs.",
    position: 'center'
  },
  {
    title: "Choose Your Perspective",
    content: "Toggle between 'Beginner' for high-level conceptual explanations, or 'Developer' for raw API payloads, status codes, and headers.",
    targetId: "tutorial-perspective",
    position: 'right'
  },
  {
    title: "Test System Resilience",
    content: "Production is messy. Enable 'Stability Testing' to inject random faults like timeouts and server errors into your flows.",
    targetId: "tutorial-stability",
    position: 'right'
  },
  {
    title: "Launch a Request",
    content: "Trigger common user actions here. Watch as a single click ripples through the entire system architecture.",
    targetId: "tutorial-triggers",
    position: 'right'
  },
  {
    title: "The Blueprints",
    content: "Pill-shaped nodes represent microservices. Animated packets show the direction and status of data in real-time.",
    position: 'center'
  },
  {
    title: "Trace Inspection",
    content: "Dive into the raw data. The Inspector pane shows you exactly what the server sees and how it responds at every single step.",
    position: 'bottom'
  }
];

interface TutorialOverlayProps {
  onClose: () => void;
}

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const step = STEPS[currentStep];

  const next = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const prev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const getOverlayStyle = () => {
    if (step.position === 'center') return "items-center justify-center";
    if (step.position === 'right') return "items-center justify-start pl-96";
    if (step.position === 'bottom') return "items-end justify-center pb-64";
    return "items-center justify-center";
  };

  return (
    <div className={`fixed inset-0 z-[100] flex transition-all duration-700 backdrop-blur-sm bg-black/40 ${getOverlayStyle()}`}>
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {step.targetId && (
          <div className="absolute top-1/2 left-40 -translate-y-1/2 w-[340px] h-[600px] border-2 border-indigo-500/50 rounded-[40px] shadow-[0_0_100px_rgba(99,102,241,0.2)] animate-pulse" />
        )}
      </div>

      <div className="relative w-[420px] bg-[#0c111d] border border-white/10 rounded-[32px] p-8 shadow-[0_24px_80px_-12px_rgba(0,0,0,0.8)] animate-in fade-in zoom-in-95 duration-500">
        <div className="flex items-center justify-between mb-6">
          <div className="flex gap-1.5">
            {STEPS.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1 rounded-full transition-all duration-500 ${idx === currentStep ? 'w-6 bg-indigo-500' : 'w-2 bg-white/10'}`} 
              />
            ))}
          </div>
          <button onClick={onClose} className="text-[10px] font-black text-slate-500 uppercase tracking-widest hover:text-white transition-colors">Skip</button>
        </div>

        <h3 className="text-xl font-bold text-white mb-3 tracking-tight">{step.title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-8">
          {step.content}
        </p>

        <div className="flex items-center justify-between">
          <button 
            onClick={prev}
            disabled={currentStep === 0}
            className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-300 disabled:opacity-0 transition-all"
          >
            Previous
          </button>
          <button 
            onClick={next}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            {currentStep === STEPS.length - 1 ? 'Get Started' : 'Next Step'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TutorialOverlay;
