import { AlertOctagon, Info, Target, AlertTriangle } from "lucide-react";

export function InsightsPanel() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Red Flags Card */}
      <div className="rounded-[2rem] border border-slate-200/60 bg-white p-8 relative overflow-hidden group shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
        <div className="absolute top-0 right-0 w-48 h-48 bg-red-50/50 rounded-full blur-[40px] pointer-events-none transition-opacity duration-300 opacity-50 group-hover:opacity-100"></div>
        
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
          <AlertOctagon className="w-4 h-4 text-red-500" />
          Critical Red Flags
        </h3>
        
        <ul className="space-y-4 relative z-10">
          <li className="flex gap-4 p-5 rounded-2xl border border-red-100 bg-red-50/50 items-start transition-all hover:bg-red-50">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-red-600 uppercase tracking-wider mb-1.5">Type Mismatch</p>
              <p className="text-sm text-red-900/70 leading-relaxed font-medium">
                <code className="text-red-700 bg-red-100 px-1.5 py-0.5 rounded-md mr-1 font-mono text-[11px]">'TotalCharges'</code> 
                is stored as Object due to empty strings instead of Null. Requires numeric conversion.
              </p>
            </div>
          </li>
          <li className="flex gap-4 p-5 rounded-2xl border border-amber-100 bg-amber-50/50 items-start transition-all hover:bg-amber-50">
            <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-amber-600 uppercase tracking-wider mb-1.5">Categorical Encoding</p>
              <p className="text-sm text-amber-900/70 leading-relaxed font-medium">
                <code className="text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded-md mr-1 font-mono text-[11px]">'SeniorCitizen'</code> 
                is stored as Integer (0/1). It must be treated as Categorical during modeling.
              </p>
            </div>
          </li>
        </ul>
      </div>

      {/* Distribution Card */}
      <div className="rounded-[2rem] border border-slate-200/60 bg-white p-8 relative overflow-hidden group shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300">
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-50/50 blur-[50px] rounded-full pointer-events-none transition-opacity duration-300 opacity-50 group-hover:opacity-100"></div>
        
        <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2">
          <Target className="w-4 h-4 text-purple-500" />
          Target Class Distribution
        </h4>
        
        <div className="space-y-6 relative z-10">
          <div>
            <div className="flex justify-between items-end mb-3">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">NO <span className="text-slate-500">(Retained)</span></span>
              <span className="text-3xl font-bold tracking-tight text-slate-900">73.5%</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 border border-slate-200/50 shadow-inner">
              <div className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.3)] transition-all duration-1000" style={{ width: '73.46%' }}></div>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-end mb-3 mt-8">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">YES <span className="text-slate-500">(Churned)</span></span>
              <span className="text-3xl font-bold tracking-tight text-purple-600">26.5%</span>
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 border border-slate-200/50 shadow-inner">
              <div className="h-full bg-gradient-to-r from-purple-500 to-purple-400 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.3)] transition-all duration-1000" style={{ width: '26.54%' }}></div>
            </div>
          </div>
        </div>
        
        <div className="pt-6 mt-10 border-t border-slate-100 relative z-10">
           <div className="flex gap-4 items-start">
             <div className="px-2.5 py-1 bg-slate-100 rounded-lg border border-slate-200/60 text-[10px] uppercase font-bold tracking-widest text-slate-500 mt-0.5">Action</div>
             <p className="text-sm text-slate-600 leading-relaxed font-medium">
              Standard evaluation metrics will be misleading. Imbalance requires <strong className="text-purple-600 font-bold border-b-2 border-purple-200 pb-0.5">SMOTE</strong>, class weights, or robust tree-based algorithms in Stage 4.
             </p>
           </div>
        </div>
      </div>
    </div>
  );
}
