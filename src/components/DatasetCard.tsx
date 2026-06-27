import React from "react";
import { ExternalLink, Database } from "lucide-react";

interface DatasetCardProps {
  title: string;
  source: string;
  url: string;
  rows: string;
  cols: string;
  features: string;
  reason: React.ReactNode;
  isPrimary?: boolean;
}

export function DatasetCard({ title, source, url, rows, cols, features, reason, isPrimary }: DatasetCardProps) {
  return (
    <div className={`group relative p-8 rounded-[2rem] border transition-all duration-300 ${isPrimary ? 'bg-white border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] hover:-translate-y-1' : 'bg-white/60 border-slate-200/50 hover:bg-white hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)]'}`}>
      <div className="flex justify-between items-start mb-6 z-10 relative">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {isPrimary && (
              <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] uppercase font-bold tracking-widest border border-blue-100 shadow-sm">
                Primary Selection
              </span>
            )}
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-2 py-1 bg-slate-100 rounded-lg border border-slate-200/60">{source}</span>
          </div>
          <h3 className="text-2xl text-slate-900 font-bold tracking-tight">{title}</h3>
        </div>
        <a href={url} target="_blank" rel="noreferrer" className="p-3 text-slate-400 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-xl transition-all shadow-sm">
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
      
      <div className="flex gap-4 mb-6 z-10 relative">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-700 font-mono font-medium shadow-sm">
          <Database className="w-3.5 h-3.5 text-blue-500" />
          {rows} <span className="text-slate-400">ROWS</span>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-700 font-mono font-medium shadow-sm">
          <div className="w-3 h-3 border border-purple-400/50 rounded flex items-center justify-center p-0.5">
            <div className="w-full h-px bg-purple-500"></div>
          </div>
          {cols} <span className="text-slate-400">COLS</span>
        </div>
      </div>
      
      <div className="mb-6 z-10 relative">
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Features Included</h4>
        <p className="text-sm text-slate-600 leading-relaxed font-medium">{features}</p>
      </div>
      
      <div className="pt-6 mt-2 border-t border-slate-100 z-10 relative">
        <strong className="text-slate-900 block mb-2 text-xs uppercase tracking-wide font-bold">Analyst Reasoning</strong>
        <span className="text-slate-500 leading-relaxed text-sm font-medium">{reason}</span>
      </div>
      
      {/* Decorative clean gradient sweep for primary card */}
      {isPrimary && (
        <div className="absolute top-0 right-0 -z-0 w-64 h-64 bg-gradient-to-br from-blue-50/50 to-transparent rounded-tr-[2rem] pointer-events-none opacity-50"></div>
      )}
    </div>
  );
}
