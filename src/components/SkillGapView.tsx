import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MinusCircle,
  XCircle,
  Search,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  Legend,
} from 'recharts';
import type { ResumeAnalysisResult, SkillStatus } from '../types/resume';
import type { ThemeMode } from '../utils/theme';

interface SkillGapViewProps {
  analysis: ResumeAnalysisResult;
  theme: ThemeMode;
}

const STATUS_CONFIG: Record<
  SkillStatus,
  {
    label: string;
    containerClass: string;
    badgeClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  matched: {
    label: 'Matched',
    containerClass:
      'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/30',
    badgeClass:
      'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700/70',
    Icon: CheckCircle2,
  },
  partial: {
    label: 'Partial',
    containerClass:
      'border-amber-200 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/30',
    badgeClass:
      'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/70',
    Icon: MinusCircle,
  },
  missing: {
    label: 'Missing',
    containerClass:
      'border-red-200 dark:border-red-800/60 bg-red-50/50 dark:bg-red-950/30',
    badgeClass:
      'bg-red-100 dark:bg-red-950/80 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-700/70',
    Icon: XCircle,
  },
};

export function SkillGapView({ analysis, theme }: SkillGapViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | SkillStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const isDark = theme === 'dark';

  const counts = useMemo(() => {
    return {
      all: analysis.skillMatrix.length,
      matched: analysis.skillMatrix.filter((s) => s.status === 'matched').length,
      partial: analysis.skillMatrix.filter((s) => s.status === 'partial').length,
      missing: analysis.skillMatrix.filter((s) => s.status === 'missing').length,
    };
  }, [analysis.skillMatrix]);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return analysis.skillMatrix.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q) &&
        !item.evidence.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [analysis.skillMatrix, statusFilter, searchQuery]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Skill Gap Analysis
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Comparing your demonstrated skills against expectations for{' '}
          <span className="font-semibold text-slate-900 dark:text-white">
            {analysis.targetRole}
          </span>
          .
        </p>
      </div>

      {/* Top Grid: Summary Counts + Radar Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 glass-panel rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Alignment Breakdown
            </h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/35 px-4 py-3">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-900 dark:text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  Matched Skills
                </span>
                <span className="font-mono text-lg font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                  {counts.matched}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/35 px-4 py-3">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-amber-900 dark:text-amber-200">
                  <MinusCircle className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                  Partially Demonstrated
                </span>
                <span className="font-mono text-lg font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                  {counts.partial}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-red-200 dark:border-red-800/60 bg-red-50/70 dark:bg-red-950/35 px-4 py-3">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-red-900 dark:text-red-200">
                  <XCircle className="w-4 h-4 text-red-700 dark:text-red-400" />
                  Missing Skills
                </span>
                <span className="font-mono text-lg font-bold text-red-800 dark:text-red-300 tabular-nums">
                  {counts.missing}
                </span>
              </div>
            </div>
          </div>

          {analysis.missingSkills.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Missing Skills Flagged for Role
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {analysis.missingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 text-xs font-medium text-red-800 dark:text-red-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="lg:col-span-7 glass-panel rounded-xl p-6">
          <div className="mb-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Competency Radar Comparison
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Resume coverage compared against typical role benchmarks
            </p>
          </div>
          <div className="h-[300px] w-full">
            {analysis.categoryScores.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={analysis.categoryScores} outerRadius="72%">
                  <PolarGrid stroke={isDark ? '#334155' : '#CBD5E1'} />
                  <PolarAngleAxis
                    dataKey="category"
                    tick={{ fill: isDark ? '#CBD5E1' : '#334155', fontSize: 11 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 10 }}
                  />
                  <Radar
                    name="Your Resume"
                    dataKey="resumeScore"
                    stroke={isDark ? '#A78BFA' : '#6D28D9'}
                    fill={isDark ? '#8B5CF6' : '#7C3AED'}
                    fillOpacity={isDark ? 0.35 : 0.28}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Target Benchmark"
                    dataKey="targetBenchmark"
                    stroke={isDark ? '#38BDF8' : '#0F172A'}
                    fill={isDark ? '#38BDF8' : '#0F172A'}
                    fillOpacity={isDark ? 0.12 : 0.08}
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#090E1A' : '#0F172A',
                      border: isDark ? '1px solid #334155' : 'none',
                      borderRadius: '8px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: isDark ? '#CBD5E1' : '#334155' }} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                No competency data available.
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Interactive Skill Matrix */}
      <section className="glass-panel rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Role Competency Matrix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Filter by match status or search specific skills and evidence
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills..."
                aria-label="Search skills in matrix"
                className="w-full sm:w-48 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090E1A] pl-9 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-600 dark:focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
              />
            </div>

            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#090E1A] border border-slate-200 dark:border-slate-800">
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'matched', label: `Matched (${counts.matched})` },
                  { id: 'partial', label: `Partial (${counts.partial})` },
                  { id: 'missing', label: `Missing (${counts.missing})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredSkills.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredSkills.map((item, idx) => {
              const cfg = STATUS_CONFIG[item.status];
              const Icon = cfg.Icon;
              return (
                <div
                  key={`${item.name}-${idx}`}
                  className={`rounded-lg border p-4 space-y-2 ${cfg.containerClass}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.category} · {item.importance} Importance
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 ${cfg.badgeClass}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {cfg.label}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.evidence}
                  </p>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No skills match your current filter or search query.
          </div>
        )}
      </section>

      {/* Recommended Skills to Learn */}
      {analysis.recommendedSkillsToLearn.length > 0 && (
        <section className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-purple-700 dark:text-purple-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recommended Skills to Learn Next
            </h2>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {analysis.recommendedSkillsToLearn.map((rec, idx) => (
              <div
                key={idx}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {rec.skill}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {rec.reason}
                  </p>
                </div>
                <span className="text-xs font-mono font-medium text-purple-700 dark:text-purple-400 whitespace-nowrap shrink-0">
                  {rec.priority} Priority
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
