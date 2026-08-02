import React, { useState } from "react";
import { ExternalLink, Database, LayoutGrid, Tag, ChevronRight, ChevronDown } from "lucide-react";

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

export function DatasetCard({
  title, source, url, rows, cols, features, reason, isPrimary,
}: DatasetCardProps) {
  const [expanded, setExpanded] = useState(false);
  const featureList = features
    .split(/[,;·]/)
    .map((f) => f.trim())
    .filter(Boolean);
  const visibleTags = expanded ? featureList : featureList.slice(0, 7);
  const overflow = featureList.length - 7;

  return (
    <div
      className={`group relative overflow-hidden rounded-[2rem] border transition-all duration-500 ${
        isPrimary
          ? "bg-white border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.05)] hover:shadow-[0_28px_64px_rgb(0,0,0,0.1)] hover:-translate-y-2"
          : "bg-white/60 border-slate-200/50 hover:bg-white hover:shadow-[0_12px_40px_rgb(0,0,0,0.06)] hover:-translate-y-1"
      }`}
    >
      {/* ── Decorative light effects (primary only) ── */}
      {isPrimary && (
        <>
          {/* Top edge glow */}
          <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-blue-400/70 to-transparent" />
          {/* Top-right bloom */}
          <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-gradient-to-bl from-indigo-100/60 via-blue-50/30 to-transparent blur-3xl" />
          {/* Bottom-left bloom */}
          <div className="pointer-events-none absolute -bottom-16 -left-12 h-56 w-56 rounded-full bg-gradient-to-tr from-purple-100/40 to-transparent blur-3xl" />
        </>
      )}

      <div className="relative z-10 p-8">
        {/* ── Header ── */}
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {/* Badges */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {isPrimary && (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow-[0_2px_10px_rgba(99,102,241,0.45)]">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-white/80" />
                  Primary Dataset
                </span>
              )}
              <span className="rounded-lg border border-slate-200/70 bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {source}
              </span>
            </div>
            <h3 className="text-2xl font-bold leading-tight tracking-tight text-slate-900">
              {title}
            </h3>
          </div>

          {/* Source link */}
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="group/link shrink-0 flex items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-[11px] font-semibold text-slate-500 shadow-sm transition-all duration-200 hover:border-blue-100 hover:bg-blue-50 hover:text-blue-600"
          >
            <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover/link:scale-110" />
            Source
          </a>
        </div>

        {/* ── Stats row ── */}
        <div className="mb-6 flex flex-wrap gap-2.5">
          <div className="flex items-center gap-2 rounded-2xl border border-blue-100/80 bg-blue-50 px-3.5 py-2.5 text-[12px] font-semibold text-blue-700">
            <Database className="h-3.5 w-3.5 text-blue-500" />
            <span className="font-mono font-bold">{rows}</span>
            <span className="font-medium text-blue-400">rows</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-purple-100/80 bg-purple-50 px-3.5 py-2.5 text-[12px] font-semibold text-purple-700">
            <LayoutGrid className="h-3.5 w-3.5 text-purple-500" />
            <span className="font-mono font-bold">{cols}</span>
            <span className="font-medium text-purple-400">columns</span>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-100/80 bg-emerald-50 px-3.5 py-2.5 text-[12px] font-semibold text-emerald-700">
            <Tag className="h-3.5 w-3.5 text-emerald-500" />
            <span className="font-mono font-bold">{featureList.length}</span>
            <span className="font-medium text-emerald-400">features</span>
          </div>
        </div>

        {/* ── Feature chips ── */}
        <div className="mb-6">
          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Features Included
          </p>
          <div className="flex flex-wrap gap-1.5">
            {visibleTags.map((f, i) => (
              <span
                key={i}
                className={`cursor-default rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  isPrimary && i < 3
                    ? "border-blue-100 bg-blue-50 text-blue-600 hover:bg-blue-100"
                    : "border-slate-200/70 bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f}
              </span>
            ))}
            {overflow > 0 && !expanded && (
              <button
                onClick={() => setExpanded(true)}
                className="inline-flex items-center gap-1 rounded-md border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 transition-colors hover:bg-indigo-100"
              >
                <ChevronDown className="h-3 w-3" />+{overflow} more
              </button>
            )}
            {expanded && overflow > 0 && (
              <button
                onClick={() => setExpanded(false)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-500 transition-colors hover:bg-slate-100"
              >
                <ChevronDown className="h-3 w-3 rotate-180" />show less
              </button>
            )}
          </div>
        </div>

        {/* ── Analyst reasoning ── */}
        <div className="mt-2 flex gap-3 border-t border-slate-100 pt-5">
          <div
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
              isPrimary
                ? "bg-gradient-to-br from-blue-500 to-indigo-500 shadow-[0_2px_8px_rgba(99,102,241,0.4)]"
                : "bg-slate-200"
            }`}
          >
            <ChevronRight
              className={`h-3 w-3 ${isPrimary ? "text-white" : "text-slate-500"}`}
            />
          </div>
          <div>
            <strong className="mb-1 block text-[10px] font-bold uppercase tracking-wide text-slate-800">
              Analyst Reasoning
            </strong>
            <span className="text-sm font-medium leading-relaxed text-slate-500">
              {reason}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
