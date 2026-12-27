import { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { PrerequisiteNode, PrerequisiteStatus } from '../types/diagnostic.ts';

interface PrerequisiteMapProps {
  nodes: PrerequisiteNode[];
  diagnosticId: string;
}

const STATUS_META: Record<
  PrerequisiteStatus,
  {
    label: string;
    cardIdle: string;
    cardActive: string;
    text: string;
    detailSurface: string;
    icon: typeof CheckCircle2;
  }
> = {
  solid: {
    label: 'Likely Solid',
    cardIdle: 'border-emerald-200 bg-emerald-50/55 hover:border-emerald-400 hover:bg-emerald-50',
    cardActive: 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20',
    text: 'text-emerald-800',
    detailSurface: 'border-emerald-200 bg-emerald-50/55',
    icon: CheckCircle2,
  },
  fragile: {
    label: 'Fragile / Review',
    cardIdle: 'border-amber-200 bg-amber-50/60 hover:border-amber-400 hover:bg-amber-50',
    cardActive: 'border-amber-500 bg-amber-50 ring-2 ring-amber-500/20',
    text: 'text-amber-800',
    detailSurface: 'border-amber-200 bg-amber-50/60',
    icon: AlertCircle,
  },
  gap: {
    label: 'Root Gap Detected',
    cardIdle: 'border-rose-200 bg-rose-50/60 hover:border-rose-400 hover:bg-rose-50',
    cardActive: 'border-rose-500 bg-rose-50 ring-2 ring-rose-500/20',
    text: 'text-rose-800',
    detailSurface: 'border-rose-200 bg-rose-50/60',
    icon: XCircle,
  },
};

export function PrerequisiteMap({ nodes, diagnosticId }: PrerequisiteMapProps) {
  const defaultSelectedId =
    nodes.find((n) => n.status === 'gap')?.id ?? nodes[0]?.id ?? '';
  const [selectedId, setSelectedId] = useState<string>(defaultSelectedId);

  useEffect(() => {
    const firstGap = nodes.find((n) => n.status === 'gap')?.id ?? nodes[0]?.id ?? '';
    setSelectedId(firstGap);
  }, [diagnosticId, nodes]);

  const activeNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const activeMeta = activeNode ? STATUS_META[activeNode.status] : STATUS_META.gap;
  const ActiveIcon = activeMeta.icon;

  return (
    <article
      aria-labelledby="panel-2-title"
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-indigo-700">
            02. Visual Prerequisite Map
          </p>
          <h2
            id="panel-2-title"
            className="font-display mt-1 text-xl font-bold tracking-tight text-slate-900"
          >
            Concept Chain Leading to This Problem
          </h2>
        </div>

        {/* Dual-coded status legend (icon + text label, never hue alone) */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
          {(['solid', 'fragile', 'gap'] as PrerequisiteStatus[]).map((status) => {
            const meta = STATUS_META[status];
            const Icon = meta.icon;
            return (
              <span key={status} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Icon className={`h-3.5 w-3.5 ${meta.text}`} aria-hidden="true" />
                <span>{meta.label}</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Connected Concept Tree */}
      <div
        className="mt-6 flex flex-col items-stretch lg:flex-row lg:items-stretch"
        role="list"
        aria-label="Prerequisite concept chain"
      >
        {nodes.map((node, index) => {
          const meta = STATUS_META[node.status];
          const Icon = meta.icon;
          const isSelected = activeNode?.id === node.id;
          const isLast = index === nodes.length - 1;

          return (
            <div
              key={node.id}
              role="listitem"
              className="flex flex-1 flex-col lg:flex-row lg:items-stretch"
            >
              <button
                type="button"
                onClick={() => setSelectedId(node.id)}
                aria-pressed={isSelected}
                data-testid={`prereq-node-${index}`}
                className={`group flex h-full min-h-[112px] w-full flex-1 flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
                  isSelected ? meta.cardActive : meta.cardIdle
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                    Step {index + 1}
                    {isLast ? ' · Target' : ''}
                  </span>
                  <Icon
                    className={`h-4 w-4 shrink-0 ${meta.text}`}
                    aria-hidden="true"
                  />
                </div>

                <p className="font-display mt-2 text-sm font-bold leading-snug text-slate-900">
                  {node.title}
                </p>

                <span className={`mt-2 text-xs font-semibold ${meta.text}`}>
                  {meta.label}
                </span>
              </button>

              {!isLast && (
                <>
                  {/* Horizontal connector on desktop */}
                  <div
                    className="hidden shrink-0 items-center px-1.5 text-slate-300 lg:flex"
                    aria-hidden="true"
                  >
                    <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
                      <line
                        x1="0"
                        y1="8"
                        x2="20"
                        y2="8"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeDasharray={node.status === 'solid' ? undefined : '4 3'}
                      />
                    </svg>
                    <ArrowRight className="-ml-2 h-4 w-4 text-slate-400" />
                  </div>

                  {/* Vertical connector on mobile/tablet */}
                  <div
                    className="flex justify-center py-1.5 text-slate-400 lg:hidden"
                    aria-hidden="true"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Node Micro-Explanation */}
      {activeNode && (
        <div
          key={activeNode.id}
          role="region"
          aria-live="polite"
          data-testid="prereq-detail"
          className={`animate-fade-in-up mt-5 rounded-xl border p-4 sm:p-5 ${activeMeta.detailSurface}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <ActiveIcon className={`h-4 w-4 shrink-0 ${activeMeta.text}`} aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              {activeNode.title}
            </h3>
            <span className={`text-xs font-semibold ${activeMeta.text}`}>
              · {activeMeta.label}
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {activeNode.microExplanation}
          </p>
        </div>
      )}

      <p className="mt-3 text-xs text-slate-500">
        Click any concept node above to inspect its micro-explanation.
      </p>
    </article>
  );
}
