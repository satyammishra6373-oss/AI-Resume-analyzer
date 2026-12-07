import { useState } from 'react';
import {
  FileUp,
  Download,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  History,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import type { DashboardSection, ResumeAnalysisResult } from '../types/resume';
import type { ThemeMode } from '../utils/theme';
import { MatchScoreRing } from './MatchScoreRing';
import { HeroMotionGraphic } from './HeroMotionGraphic';

interface OverviewViewProps {
  analysis: ResumeAnalysisResult | null;
  historyCount: number;
  theme: ThemeMode;
  onNavigate: (section: DashboardSection) => void;
  onDownloadPdf: () => void;
}

const COMPETENCY_COLORS_DARK = ['#8B5CF6', '#38BDF8', '#22C55E', '#F59E0B', '#EC4899', '#6366F1'];
const COMPETENCY_COLORS_LIGHT = ['#6D28D9', '#0284C7', '#16A34A', '#D97706', '#DB2777', '#4F46E5'];

export function OverviewView({
  analysis,
  historyCount,
  theme,
  onNavigate,
  onDownloadPdf,
}: OverviewViewProps) {
  const [pieMode, setPieMode] = useState<'gaps' | 'competency'>('gaps');
  const isDark = theme === 'dark';

  if (!analysis) {
    return (
      <div className="max-w-5xl mx-auto space-y-8 py-4">
        <div className="glass-panel rounded-2xl p-7 sm:p-10 transition-colors">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Tailor your resume with clear, honest AI insights
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Upload your PDF resume or paste your text, enter the job role you are applying for,
                and get an objective breakdown of your skill alignment, ATS readability, section
                improvements, and a staged learning roadmap.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('upload')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#6D28D9] dark:bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#6D28D9] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <FileUp className="w-4 h-4" />
                  Upload Your Resume
                </button>
                {historyCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onNavigate('history')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <History className="w-4 h-4" />
                    View Past Analyses ({historyCount})
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroMotionGraphic />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: 'Upload PDF or Paste Text',
              desc: 'We extract your resume text securely in memory and pair it with your target job role and optional job posting.',
            },
            {
              step: '02',
              title: 'Identify Skill & ATS Gaps',
              desc: 'Review matched, partial, and missing competencies alongside constructive ATS formatting and keyword observations.',
            },
            {
              step: '03',
              title: 'Refine & Export Report',
              desc: 'Apply grounded bullet rewrites, follow a Beginner-to-Advanced learning roadmap, and download a clean PDF report.',
            },
          ].map((card, i) => (
            <motion.div
              key={card.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: i * 0.05 }}
              whileHover={{ y: -2 }}
              className="glass-panel rounded-xl p-5 space-y-2 transition-colors"
            >
              <p className="font-mono text-xs font-semibold text-purple-700 dark:text-purple-400 tabular-nums">
                {card.step}
              </p>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                {card.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {card.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  const matchedCount = analysis.skillMatrix.filter((s) => s.status === 'matched').length;
  const partialCount = analysis.skillMatrix.filter((s) => s.status === 'partial').length;
  const missingCount = analysis.skillMatrix.filter((s) => s.status === 'missing').length;
  const totalMatrix = analysis.skillMatrix.length || 1;

  const formattedDate = new Date(analysis.createdAt).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Hero Summary Panel */}
      <section className="glass-panel rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <MatchScoreRing score={analysis.matchScore} theme={theme} />
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {analysis.fileName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{analysis.extractedWordCount} words</span>
                <span aria-hidden="true">·</span>
                <span>{formattedDate}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                {analysis.targetRole}
              </h1>
              <p className="text-sm font-semibold text-purple-700 dark:text-purple-400">
                {analysis.matchVerdict}
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {analysis.executiveSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onDownloadPdf}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F172A] dark:bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 dark:hover:bg-[#6D28D9] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PDF Report
            </button>
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              Analyze Another Resume
            </button>
          </div>
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.16 }} className="glass-panel rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Matched Role Skills
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
            {matchedCount}{' '}
            <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
              / {totalMatrix}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {partialCount} partial · {missingCount} missing
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.16 }} className="glass-panel rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">ATS Readability</p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {analysis.atsObservations.readabilityScore}
            <span className="text-sm font-normal text-slate-400 dark:text-slate-500">/100</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Structure & keyword clarity
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.16 }} className="glass-panel rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Identified Skills
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {analysis.technicalSkills.length + analysis.softSkills.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analysis.technicalSkills.length} technical · {analysis.softSkills.length} soft
          </p>
        </motion.div>

        <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.16 }} className="glass-panel rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Actionable Improvements
          </p>
          <p className="mt-2 font-mono text-2xl font-bold text-purple-700 dark:text-purple-400 tabular-nums">
            {analysis.improvements.weakSectionSuggestions.length +
              analysis.improvements.experienceAndProjectRewrites.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {analysis.improvements.recommendedKeywords.length} keywords recommended
          </p>
        </motion.div>
      </section>

      {/* Chart + Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 glass-panel rounded-xl p-6 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                {pieMode === 'gaps' ? 'Skill Alignment & Gap Breakdown' : 'Competency Readiness Share'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {pieMode === 'gaps'
                  ? 'Matched skills vs. partial & missing requirement gaps'
                  : 'Distribution of your current readiness across competency areas'}
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#090E1A] border border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPieMode('gaps')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pieMode === 'gaps'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Skill Gaps
                </button>
                <button
                  type="button"
                  onClick={() => setPieMode('competency')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    pieMode === 'competency'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Competencies
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('skill-gap')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-purple-700 dark:text-purple-400 hover:text-purple-900 dark:hover:text-purple-300 whitespace-nowrap cursor-pointer"
              >
                Details
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-[290px] w-full">
            {(() => {
              const gapPieData = [
                {
                  name: 'Matched Skills',
                  value: matchedCount,
                  color: isDark ? '#22C55E' : '#16A34A',
                },
                {
                  name: 'Partial Match',
                  value: partialCount,
                  color: isDark ? '#F59E0B' : '#D97706',
                },
                {
                  name: 'Missing / Gaps',
                  value: missingCount,
                  color: isDark ? '#EF4444' : '#DC2626',
                },
              ].filter((d) => d.value > 0);

              const palette = isDark ? COMPETENCY_COLORS_DARK : COMPETENCY_COLORS_LIGHT;
              const competencyPieData = analysis.categoryScores
                .filter((c) => c.resumeScore > 0)
                .map((c, index) => ({
                  name: c.category,
                  value: c.resumeScore,
                  color: palette[index % palette.length],
                }));

              const activeData = pieMode === 'gaps' ? gapPieData : competencyPieData;

              if (activeData.length === 0) {
                return (
                  <div className="h-full flex items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                    No breakdown data available for this analysis.
                  </div>
                );
              }

              return (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="46%"
                      innerRadius={62}
                      outerRadius={96}
                      paddingAngle={3}
                      stroke={isDark ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={2}
                    >
                      {activeData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [
                        pieMode === 'gaps' ? `${value} skills` : `${value}% readiness`,
                        String(name),
                      ]}
                      contentStyle={{
                        backgroundColor: isDark ? '#090E1A' : '#0F172A',
                        border: isDark ? '1px solid #334155' : 'none',
                        borderRadius: '8px',
                        color: '#F8FAFC',
                        fontSize: '12px',
                      }}
                      itemStyle={{ color: '#F8FAFC' }}
                    />
                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      wrapperStyle={{
                        fontSize: '12px',
                        color: isDark ? '#CBD5E1' : '#334155',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              );
            })()}
          </div>
        </section>

        <section className="lg:col-span-5 glass-panel rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Key Findings
            </h2>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Top Strengths</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {analysis.strengths.slice(0, 3).map((item, i) => (
                  <li key={i} className="leading-snug flex gap-2">
                    <span className="text-slate-400 dark:text-slate-500">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Priority Gaps to Address</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {analysis.weaknesses.slice(0, 3).map((item, i) => (
                  <li key={i} className="leading-snug flex gap-2">
                    <span className="text-slate-400 dark:text-slate-500">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('improvements')}
              className="px-3 py-2 rounded-lg bg-purple-50 dark:bg-purple-950/70 border border-purple-200 dark:border-purple-800/60 text-purple-800 dark:text-purple-200 text-xs font-semibold hover:bg-purple-100 dark:hover:bg-purple-900/70 transition-colors whitespace-nowrap cursor-pointer"
            >
              AI Suggestions
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Career Roadmap
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
