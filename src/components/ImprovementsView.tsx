import { useState } from 'react';
import {
  Copy,
  Check,
  Sparkles,
  Wrench,
  Tag,
  ListChecks,
} from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';

interface ImprovementsViewProps {
  analysis: ResumeAnalysisResult;
}

export function ImprovementsView({ analysis }: ImprovementsViewProps) {
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedKeywords, setCopiedKeywords] = useState(false);
  const [copiedRewriteIdx, setCopiedRewriteIdx] = useState<number | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});

  const copyText = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const toggleCheck = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          AI Improvement Suggestions
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Tailored summary and bullet rewrites grounded strictly in your resume—no fabricated
          experience or unverified claims.
        </p>
      </div>

      {/* Rewritten Professional Summary */}
      <section className="glass-panel rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-700 dark:text-purple-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              AI-Rewritten Professional Summary
            </h2>
          </div>

          <button
            type="button"
            onClick={() =>
              copyText(analysis.improvements.rewrittenProfessionalSummary, () => {
                setCopiedSummary(true);
                window.setTimeout(() => setCopiedSummary(false), 2000);
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap self-start cursor-pointer"
          >
            {copiedSummary ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Copied Summary
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Summary
              </>
            )}
          </button>
        </div>

        <div className="rounded-lg border border-purple-200 dark:border-purple-800/60 bg-purple-50/50 dark:bg-purple-950/35 p-4 text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
          {analysis.improvements.rewrittenProfessionalSummary}
        </div>
      </section>

      {/* Experience & Project Bullet Rewrites */}
      {analysis.improvements.experienceAndProjectRewrites.length > 0 && (
        <section className="glass-panel rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Experience & Project Bullet Improvements
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Bracketed placeholders like [X%] indicate where adding your own verified metric will
              strengthen impact.
            </p>
          </div>

          <div className="space-y-5 divide-y divide-slate-100 dark:divide-slate-800">
            {analysis.improvements.experienceAndProjectRewrites.map((rw, idx) => (
              <div key={idx} className="pt-5 first:pt-0 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {rw.context}
                  </h3>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(rw.improved, () => {
                        setCopiedRewriteIdx(idx);
                        window.setTimeout(() => setCopiedRewriteIdx(null), 2000);
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-purple-700 dark:text-purple-400 hover:text-purple-900 dark:hover:text-purple-300 whitespace-nowrap cursor-pointer"
                  >
                    {copiedRewriteIdx === idx ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy Improved
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090E1A] p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Original / Current
                    </p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {rw.original ||
                        'No existing bullet provided; suggested addition based on resume context.'}
                    </p>
                  </div>
                  <div className="rounded-lg border border-purple-200 dark:border-purple-800/60 bg-purple-50/50 dark:bg-purple-950/35 p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-purple-800 dark:text-purple-300">
                      Suggested Rewrite
                    </p>
                    <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                      {rw.improved}
                    </p>
                  </div>
                </div>

                {rw.rationale && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Why this helps:{' '}
                    </span>
                    {rw.rationale}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Weak Sections */}
      {analysis.improvements.weakSectionSuggestions.length > 0 && (
        <section className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Wrench className="w-5 h-5 text-slate-700 dark:text-slate-300 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Section-by-Section Improvements
            </h2>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {analysis.improvements.weakSectionSuggestions.map((item, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {item.section}
                  </h3>
                  <span className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap">
                    {item.priority} Priority
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    Observation:{' '}
                  </span>
                  {item.currentIssue}
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {item.recommendation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Keywords & Actionable Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-purple-700 dark:text-purple-400 shrink-0" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recommended Role Keywords
              </h2>
            </div>
            {analysis.improvements.recommendedKeywords.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  copyText(analysis.improvements.recommendedKeywords.join(', '), () => {
                    setCopiedKeywords(true);
                    window.setTimeout(() => setCopiedKeywords(false), 2000);
                  })
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-purple-700 dark:text-purple-400 hover:text-purple-900 dark:hover:text-purple-300 whitespace-nowrap cursor-pointer"
              >
                {copiedKeywords ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Copied All
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy All
                  </>
                )}
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Include these terms naturally only where they reflect your actual experience.
          </p>
          <div className="flex flex-wrap gap-2">
            {analysis.improvements.recommendedKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-medium text-slate-800 dark:text-slate-200"
              >
                {kw}
              </span>
            ))}
          </div>
        </section>

        <section className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Actionable Revision Checklist
            </h2>
          </div>

          <div className="space-y-2.5">
            {analysis.improvements.actionableChecklist.map((step, idx) => {
              const checked = Boolean(checkedItems[idx]);
              return (
                <label
                  key={idx}
                  className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCheck(idx)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 bg-white dark:bg-[#090E1A] accent-[#6D28D9] dark:accent-[#7C3AED]"
                  />
                  <span className={checked ? 'line-through text-slate-400 dark:text-slate-500' : ''}>
                    {step}
                  </span>
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
