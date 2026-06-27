import { lazy, Suspense, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { ErrorBoundary } from './components/ErrorBoundary';

const Stage1 = lazy(() => import('./components/Stage1').then((module) => ({ default: module.Stage1 })));
const Stage2 = lazy(() => import('./components/Stage2').then((module) => ({ default: module.Stage2 })));
const Stage3 = lazy(() => import('./components/Stage3').then((module) => ({ default: module.Stage3 })));
const Stage4 = lazy(() => import('./components/Stage4').then((module) => ({ default: module.Stage4 })));
const Stage5 = lazy(() => import('./components/Stage5').then((module) => ({ default: module.Stage5 })));
const Stage6 = lazy(() => import('./components/Stage6').then((module) => ({ default: module.Stage6 })));
const Stage7 = lazy(() => import('./components/Stage7').then((module) => ({ default: module.Stage7 })));
const Stage8 = lazy(() => import('./components/Stage8').then((module) => ({ default: module.Stage8 })));

const stageComponents = {
  1: Stage1,
  2: Stage2,
  3: Stage3,
  4: Stage4,
  5: Stage5,
  6: Stage6,
  7: Stage7,
  8: Stage8,
} as const;

function StageSkeleton() {
  return (
    <div className="rounded-[2rem] border border-slate-200/60 bg-white p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
      <div className="mb-6 h-4 w-24 animate-pulse rounded-full bg-slate-200" />
      <div className="mb-4 h-10 w-72 max-w-full animate-pulse rounded-2xl bg-slate-200" />
      <div className="mb-3 h-4 w-full animate-pulse rounded bg-slate-100" />
      <div className="mb-8 h-4 w-5/6 animate-pulse rounded bg-slate-100" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-48 animate-pulse rounded-[1.5rem] bg-slate-100" />
        <div className="h-48 animate-pulse rounded-[1.5rem] bg-slate-100" />
      </div>
    </div>
  );
}

export default function App() {
  const [activeStage, setActiveStage] = useState<keyof typeof stageComponents>(1);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const ActiveStage = stageComponents[activeStage];

  return (
    <div className="relative flex h-screen overflow-hidden bg-[#F8FAFC] font-sans text-slate-900 selection:bg-blue-500/20">
      <div className="fixed left-0 right-0 top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-6 shadow-sm backdrop-blur-md md:hidden">
        <span className="font-bold tracking-tight text-slate-800">Telecom Analytics</span>
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="rounded-xl bg-slate-100/50 p-2 transition-colors hover:bg-slate-200/50"
        >
          {isSidebarOpen ? <X className="h-5 w-5 text-slate-700" /> : <Menu className="h-5 w-5 text-slate-700" />}
        </button>
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/20 backdrop-blur-sm md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div
        className={`fixed bottom-0 left-0 top-0 z-40 w-72 transition-transform duration-300 ease-in-out md:static md:w-auto md:max-w-xs ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <Sidebar
          activeStage={activeStage}
          onStageSelect={(stage) => {
            setActiveStage(stage as keyof typeof stageComponents);
            setIsSidebarOpen(false);
          }}
        />
      </div>

      <main className="relative z-10 w-full flex-1 overflow-y-auto pt-16 md:pt-0">
        <div className="mx-auto max-w-6xl px-6 py-10 lg:px-12">
          <ErrorBoundary>
            <Suspense fallback={<StageSkeleton />}>
              <ActiveStage />
            </Suspense>
          </ErrorBoundary>
        </div>
      </main>
    </div>
  );
}
