import React from 'react';

interface TooltipProps {
  data: any;
  position: { x: number; y: number };
}

export const AstroTooltip = ({ data, position }: TooltipProps) => {
  if (!data) return null;

  return (
    <div 
      className="fixed z-[200] pointer-events-none bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-xl shadow-2xl transition-opacity duration-200"
      style={{ 
        left: position.x + 20, 
        top: position.y - 20,
      }}
    >
      {/* 📡 SIGNAL HEADER */}
      <div className="flex justify-between items-center gap-6 mb-2 border-b border-white/10 pb-2">
        <span className="text-[8px] font-black text-blue-400 uppercase tracking-[0.3em]">
          {data.category || "Target Detected"}
        </span>
        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]" />
      </div>

      {/* 🏷 DATA CONTENT */}
      <h4 className="text-sm font-black text-white uppercase italic tracking-tighter mb-1">
        {data.name || data.title}
      </h4>
      
      {data.details?.distance && (
        <p className="text-[10px] text-slate-400 font-mono tracking-widest">
          ORBIT_DIST: {data.details.distance}
        </p>
      )}

      {/* 🌍 ACTIONABLE NOTE */}
      <div className="mt-3 pt-2 border-t border-white/5">
        <p className="text-[9px] leading-tight text-blue-300 italic max-w-[180px]">
          {data.category === "Artificial" 
            ? "Tracked via LEO ground stations for global GPS sync." 
            : "Scanning for atmospheric anomalies and spectral data."}
        </p>
      </div>
    </div>
  );
};