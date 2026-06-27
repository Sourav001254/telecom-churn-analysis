import {
  BrainCircuit,
  CheckCircle2,
  Database,
  FileCode2,
  LayoutDashboard,
  LineChart,
  Lock,
  PieChart,
  Presentation,
  Rocket,
} from 'lucide-react';

export function Sidebar({
  activeStage,
  onStageSelect,
}: {
  activeStage: number;
  onStageSelect: (n: number) => void;
}) {
  const stages = [
    { num: 1, title: 'Raw Data Source', icon: Database, isLocked: false },
    { num: 2, title: 'Data Cleaning & EDA', icon: FileCode2, isLocked: false },
    { num: 3, title: 'Exploratory Data Analysis', icon: PieChart, isLocked: false },
    { num: 4, title: 'Interactive Dashboarding', icon: LayoutDashboard, isLocked: false },
    { num: 5, title: 'Insights & Comms', icon: Presentation, isLocked: false },
    { num: 6, title: 'Predictive Modeling (AI)', icon: BrainCircuit, isLocked: false },
    { num: 7, title: 'Advanced Analytics', icon: LineChart, isLocked: false },
    { num: 8, title: 'Portfolio Differentiators', icon: Rocket, isLocked: false },
  ];

  return (
    <div className="relative z-20 flex h-full w-full flex-col overflow-y-auto border-r border-slate-200/60 bg-white/60 shadow-[4px_0_24px_rgba(0,0,0,0.02)] backdrop-blur-3xl md:w-[300px]">
      <div className="p-8 pb-6">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-500">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-500"></div>
          Project_01
        </div>
        <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900">
          Telecom
          <br />
          Churn Analysis
        </h1>
      </div>

      <nav className="mt-2 flex-1 px-4">
        <h2 className="mb-4 px-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Pipeline Stages
        </h2>
        <ul className="space-y-1">
          {stages.map((stage) => {
            const Icon = stage.icon;
            const isActive = activeStage === stage.num;

            return (
              <li key={stage.num}>
                <button
                  onClick={() => !stage.isLocked && onStageSelect(stage.num)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full rounded-2xl px-4 py-3 text-left transition-all ${
                    isActive
                      ? 'border border-slate-200/60 bg-white text-blue-600 shadow-[0_4px_20px_rgb(0,0,0,0.03)]'
                      : stage.isLocked
                        ? 'cursor-not-allowed text-slate-400 opacity-50'
                        : 'text-slate-500 hover:bg-slate-100/50 hover:text-slate-900'
                  }`}
                  disabled={stage.isLocked}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex items-center justify-center rounded-xl p-2 transition-colors ${
                        isActive ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {stage.isLocked ? <Lock className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                    </div>
                    <div className="flex flex-1 flex-col items-start">
                      <span
                        className={`font-mono text-[10px] uppercase tracking-widest ${
                          isActive ? 'font-semibold text-blue-500' : 'text-slate-400'
                        }`}
                      >
                        Stage_0{stage.num}
                      </span>
                      <span className={`mt-0.5 text-sm font-semibold ${isActive ? 'text-slate-900' : ''}`}>
                        {stage.title}
                      </span>
                    </div>
                    {stage.num < activeStage && <CheckCircle2 className="h-4 w-4 text-slate-400/70" />}
                    {isActive && <div className="h-6 w-1.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.2)]"></div>}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="px-6 pb-2 pt-4">
        <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-slate-500">
          <span className="truncate pr-2">
            Stage {activeStage} of {stages.length} - {stages.find((stage) => stage.num === activeStage)?.title}
          </span>
          <span className="shrink-0">{Math.round((activeStage / stages.length) * 100)}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-500 ease-out"
            style={{ width: `${(activeStage / stages.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="mt-auto m-6 rounded-2xl border border-slate-200/60 bg-slate-50 p-5 shadow-inner">
        <p className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
          <Database className="h-3 w-3 text-slate-400" />
          System Status
        </p>
        <p className="text-xs font-medium leading-relaxed text-slate-600">
          Data connection secured. Local environment ready.
        </p>
      </div>
    </div>
  );
}
