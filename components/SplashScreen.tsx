
import React from 'react';
import { Activity } from 'lucide-react';

const SplashScreen: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-slate-900 z-[100] flex flex-col items-center justify-center animate-out fade-out duration-1000 delay-2000 fill-mode-forwards">
      <div className="relative flex flex-col items-center">
        {/* Image Placeholder */}
        <div className="w-24 h-24 bg-emerald-500 rounded-3xl flex items-center justify-center mb-6 shadow-2xl shadow-emerald-500/20 animate-bounce">
          <div className="text-white text-4xl font-bold">D</div>
        </div>
        
        <h1 className="text-4xl font-bold text-white tracking-tighter mb-2">DoseVis</h1>
        <div className="flex items-center gap-2 text-slate-400 font-medium tracking-[0.2em] uppercase text-[10px]">
          <span>PredictaQuant</span>
          <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
          <span>Analytics</span>
        </div>

        <div className="mt-12 w-48 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 animate-progress origin-left"></div>
        </div>
      </div>
      
      <div className="absolute bottom-10 flex items-center gap-2 text-slate-500 text-xs">
        <Activity size={14} className="animate-pulse" />
        <span>Initializing Analytics Engine...</span>
      </div>
      
      <style>{`
        @keyframes progress {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
        .animate-progress {
          animation: progress 2s ease-in-out forwards;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
