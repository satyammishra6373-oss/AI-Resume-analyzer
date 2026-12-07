import { useMemo, useState } from 'react';
import {
  Search,
  Trash2,
  Download,
  FolderOpen,
  FileUp,
  History,
} from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';

interface HistoryViewProps {
  history: ResumeAnalysisResult[];
  activeAnalysisId: string | null;
  onSelectAnalysis: (analysis: ResumeAnalysisResult) => void;
  onDeleteAnalysis: (id: string) => void;
  onClearHistory: () => void;
  onDownloadPdf: (analysis: ResumeAnalysisResult) => void;
  onNavigateUpload: () => void;
}

export function HistoryView({
  history,
  activeAnalysisId,
  onSelectAnalysis,
  onDeleteAnalysis,
  onClearHistory,
  onDownloadPdf,
  onNavigateUpload,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.targetRole.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.matchVerdict.toLowerCase().includes(q)
    );
  }, [history, searchQuery]);

  if (history.length === 0) {
    return (
      <div className="max-w-3xl mx-auto py-8">
        <div className="glass-panel rounded-xl p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center mx-auto">
            <History className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
              No analysis history yet
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Completed resume analyses are saved locally in your browser so you can revisit scores,
              skill gaps, and reports anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateUpload}
            className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] dark:bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#6D28D9] transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileUp className="w-4 h-4" />
            Analyze Your First Resume
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Analysis History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Stored locally in your browser ·{' '}
            <span className="font-mono tabular-nums">{history.length}</span> saved{' '}
            {history.length === 1 ? 'report' : 'reports'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by role or file..."
              aria-label="Filter history"
              className="w-56 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-600 dark:focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
            />
          </div>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-950/60 hover:border-red-200 dark:hover:border-red-800/70 hover:text-red-700 dark:hover:text-red-300 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap cursor-pointer"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      <section className="glass-panel rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1120] text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-3 px-4">Target Role</th>
                <th className="py-3 px-4">Resume Source</th>
                <th className="py-3 px-4 text-right">Match</th>
                <th className="py-3 px-4 text-right">ATS</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {filtered.map((item) => {
                const isActive = item.id === activeAnalysisId;
                const formattedDate = new Date(item.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/50 ${
                      isActive ? 'bg-purple-50/40 dark:bg-purple-950/30' : ''
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {item.targetRole}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {item.matchVerdict}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 max-w-[200px] truncate">
                      {item.fileName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-purple-700 dark:text-purple-400 tabular-nums">
                      {item.matchScore}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                      {item.atsObservations.readabilityScore}/100
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {formattedDate}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectAnalysis(item)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => onDownloadPdf(item)}
                          aria-label={`Download PDF report for ${item.targetRole}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAnalysis(item.id)}
                          aria-label={`Delete analysis for ${item.targetRole}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No saved reports match "{searchQuery}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
