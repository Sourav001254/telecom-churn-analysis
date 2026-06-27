import { Copy, Terminal } from "lucide-react";
import { useState } from "react";
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

export function CodeSection({ code, filename = "script.py" }: { code: string, filename?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-[2rem] border border-slate-800 bg-[#0A0D14] shadow-[0_20px_40px_rgb(0,0,0,0.15)] overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 bg-[#11141D] border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 transition-colors"></div>
            <div className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-400 transition-colors"></div>
            <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 transition-colors"></div>
          </div>
          <div className="flex items-center gap-2 ml-4 pl-4 border-l border-slate-800">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-mono text-slate-400 font-semibold tracking-wide">{filename}</span>
          </div>
        </div>
        <button 
          onClick={handleCopy}
          className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all text-slate-400 hover:text-white flex items-center gap-2 active:scale-95"
        >
          <Copy className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-widest">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <div className="p-4 overflow-x-auto relative code-highlighter-wrapper">
        <SyntaxHighlighter 
          language="python" 
          style={vscDarkPlus} 
          showLineNumbers={true}
          customStyle={{ background: 'transparent', margin: 0, padding: '1rem', fontSize: '13px' }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
