import {
  FileUp,
  Download,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  History,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { DashboardSection, ResumeAnalysisResult } from '../types/resume';
import { MatchScoreRing } from './MatchScoreRing';

interface OverviewViewProps {
  analysis: ResumeAnalysisResult | null;
  historyCount: number;
  onNavigate: (section: DashboardSection) => void;
  onDownloadPdf: () => void;
}

export function OverviewView({
  analysis,
  historyCount,
  onNavigate,
  onDownloadPdf,
}: OverviewViewProps) {
  if (!analysis) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 py-4">
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-8 sm:p-10">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Tailor your resume with clear, honest AI insights
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Upload your PDF resume or paste your text, enter the job role you are applying for,
              and get an objective breakdown of your skill alignment, ATS readability, section
              improvements, and a staged learning roadmap.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('upload')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileUp className="w-4 h-4" />
                Upload Your Resume
              </button>
              {historyCount > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <History className="w-4 h-4" />
                  View Past Analyses ({historyCount})
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5 space-y-2">
            <p className="font-mono text-xs font-semibold text-purple-400 tabular-nums">01</p>
            <h2 className="text-sm font-semibold text-white">Upload PDF or Paste Text</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              We extract your resume text securely in memory and pair it with your target job role
              and optional job posting.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5 space-y-2">
            <p className="font-mono text-xs font-semibold text-purple-400 tabular-nums">02</p>
            <h2 className="text-sm font-semibold text-white">Identify Skill & ATS Gaps</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Review matched, partial, and missing competencies alongside constructive ATS
              formatting and keyword observations.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5 space-y-2">
            <p className="font-mono text-xs font-semibold text-purple-400 tabular-nums">03</p>
            <h2 className="text-sm font-semibold text-white">Refine & Export Report</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Apply grounded bullet rewrites, follow a Beginner-to-Advanced learning roadmap, and
              download a clean PDF report.
            </p>
          </div>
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
      <section className="rounded-xl border border-slate-800 bg-[#0F172A] p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6 justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            <MatchScoreRing score={analysis.matchScore} />
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span className="font-medium text-slate-200">{analysis.fileName}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{analysis.extractedWordCount} words</span>
                <span aria-hidden="true">·</span>
                <span>{formattedDate}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-white">
                {analysis.targetRole}
              </h1>
              <p className="text-sm font-semibold text-purple-400">
                {analysis.matchVerdict}
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">
                {analysis.executiveSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onDownloadPdf}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PDF Report
            </button>
            <button
              type="button"
              onClick={() => onNavigate('upload')}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              Analyze Another Resume
            </button>
          </div>
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <p className="text-xs font-medium text-slate-400">Matched Role Skills</p>
          <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
            {matchedCount} <span className="text-sm font-normal text-slate-500">/ {totalMatrix}</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {partialCount} partial · {missingCount} missing
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <p className="text-xs font-medium text-slate-400">ATS Readability</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {analysis.atsObservations.readabilityScore}
            <span className="text-sm font-normal text-slate-500">/100</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Structure & keyword clarity
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <p className="text-xs font-medium text-slate-400">Identified Skills</p>
          <p className="mt-2 font-mono text-2xl font-bold text-white tabular-nums">
            {analysis.technicalSkills.length + analysis.softSkills.length}
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {analysis.technicalSkills.length} technical · {analysis.softSkills.length} soft
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0F172A] p-5">
          <p className="text-xs font-medium text-slate-400">Actionable Improvements</p>
          <p className="mt-2 font-mono text-2xl font-bold text-purple-400 tabular-nums">
            {analysis.improvements.weakSectionSuggestions.length +
              analysis.improvements.experienceAndProjectRewrites.length}
          </p>
          <p className="mt-1 text-xs text-slate-400 tabular-nums">
            {analysis.improvements.recommendedKeywords.length} keywords recommended
          </p>
        </div>
      </section>

      {/* Chart + Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#0F172A] p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold text-white">
                Competency Comparison
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Current resume readiness vs. target role expectation
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('skill-gap')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-purple-400 hover:text-purple-300 whitespace-nowrap cursor-pointer"
            >
              Skill Gap Details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-[290px] w-full">
            {analysis.categoryScores.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analysis.categoryScores}
                  margin={{ top: 10, right: 12, left: -12, bottom: 16 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: '#334155' }}
                    interval={0}
                    angle={-12}
                    textAnchor="end"
                    height={48}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#090E1A',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#F8FAFC',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px', color: '#CBD5E1' }} />
                  <Bar
                    dataKey="resumeScore"
                    name="Your Resume"
                    fill="#8B5CF6"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                  />
                  <Bar
                    dataKey="targetBenchmark"
                    name="Target Role Benchmark"
                    fill="#38BDF8"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                No category breakdown available for this analysis.
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#0F172A] p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-white">Key Findings</h2>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Top Strengths</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-300">
                {analysis.strengths.slice(0, 3).map((item, i) => (
                  <li key={i} className="leading-snug flex gap-2">
                    <span className="text-slate-500">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Priority Gaps to Address</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-300">
                {analysis.weaknesses.slice(0, 3).map((item, i) => (
                  <li key={i} className="leading-snug flex gap-2">
                    <span className="text-slate-500">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('improvements')}
              className="px-3 py-2 rounded-lg bg-purple-950/70 border border-purple-800/60 text-purple-200 text-xs font-semibold hover:bg-purple-900/70 transition-colors whitespace-nowrap cursor-pointer"
            >
              AI Suggestions
            </button>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold hover:bg-slate-700 transition-colors whitespace-nowrap cursor-pointer"
            >
              Career Roadmap
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
