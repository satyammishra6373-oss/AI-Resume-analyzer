import {
  CheckCircle2,
  AlertTriangle,
  Briefcase,
  GraduationCap,
  ShieldCheck,
  Download,
} from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';
import type { ThemeMode } from '../utils/theme';
import { MatchScoreRing } from './MatchScoreRing';

interface ResumeAnalysisViewProps {
  analysis: ResumeAnalysisResult;
  theme: ThemeMode;
  onDownloadPdf: () => void;
}

export function ResumeAnalysisView({
  analysis,
  theme,
  onDownloadPdf,
}: ResumeAnalysisViewProps) {
  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Resume Analysis: {analysis.targetRole}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {analysis.fileName} ·{' '}
            <span className="font-mono tabular-nums">{analysis.extractedWordCount}</span> words ·{' '}
            <span className="font-mono tabular-nums">{analysis.pageCount}</span>{' '}
            {analysis.pageCount === 1 ? 'page' : 'pages'}
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadPdf}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6D28D9] dark:bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download PDF Report
        </button>
      </div>

      {/* Match & Executive Overview */}
      <section className="glass-panel rounded-xl p-6 flex flex-col md:flex-row md:items-center gap-6">
        <MatchScoreRing score={analysis.matchScore} size={132} theme={theme} />
        <div className="space-y-2 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {analysis.matchVerdict}
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
              ATS Readability: {analysis.atsObservations.readabilityScore}/100
            </span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {analysis.executiveSummary}
          </p>
        </div>
      </section>

      {/* Skills Identified */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Technical Skills Identified
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {analysis.technicalSkills.length} found
            </span>
          </div>
          {analysis.technicalSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analysis.technicalSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-medium text-slate-800 dark:text-slate-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No explicit technical skills detected.
            </p>
          )}
        </section>

        <section className="glass-panel rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Soft Skills Identified
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {analysis.softSkills.length} found
            </span>
          </div>
          {analysis.softSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {analysis.softSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-md border border-purple-200 dark:border-purple-800/70 bg-purple-50/70 dark:bg-purple-950/50 text-xs font-medium text-purple-900 dark:text-purple-200"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Consider demonstrating collaboration, ownership, or communication in project bullets.
            </p>
          )}
        </section>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Resume Strengths
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {analysis.strengths.map((strength, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Areas to Strengthen
            </h2>
          </div>
          <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
            {analysis.weaknesses.map((weakness, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-400 shrink-0" />
                <span>{weakness}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Work Experience & Education */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-slate-700 dark:text-slate-300 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Relevant Work Experience
            </h2>
          </div>

          {analysis.relevantExperience.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {analysis.relevantExperience.map((exp, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {exp.role}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        · {exp.organization}
                      </span>
                    </h3>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {exp.duration}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-purple-700 dark:text-purple-400">
                    Role Relevance: {exp.relevance}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {exp.summary}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No formal work experience entries detected. Highlight academic projects, internships,
              or open-source work clearly under an Experience or Projects section.
            </p>
          )}
        </section>

        <section className="lg:col-span-5 glass-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-slate-700 dark:text-slate-300 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Education & Qualifications
            </h2>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {analysis.educationAnalysis.summary}
          </p>

          {analysis.educationAnalysis.degrees.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Degrees & Programs
              </p>
              <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {analysis.educationAnalysis.degrees.map((deg, idx) => (
                  <li key={idx}>• {deg}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.educationAnalysis.certifications.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Certifications
              </p>
              <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {analysis.educationAnalysis.certifications.map((cert, idx) => (
                  <li key={idx}>• {cert}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.educationAnalysis.alignmentNote && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Alignment Note:{' '}
              </span>
              {analysis.educationAnalysis.alignmentNote}
            </div>
          )}
        </section>
      </div>

      {/* ATS Observations */}
      <section className="glass-panel rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-purple-700 dark:text-purple-400 shrink-0" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              ATS Readability & Formatting Observations
            </h2>
          </div>
          <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
            Readability Score: {analysis.atsObservations.readabilityScore}/100
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#6D28D9] dark:bg-[#8B5CF6]"
            style={{ width: `${analysis.atsObservations.readabilityScore}%` }}
          />
        </div>

        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {analysis.atsObservations.keywordDensityNote}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Formatting & Structure
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
              {analysis.atsObservations.formattingNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-slate-400 dark:text-slate-500">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Section Completeness
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
              {analysis.atsObservations.sectionCompletenessNotes.map((note, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-slate-400 dark:text-slate-500">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
          Note: ATS readability scores evaluate structural clarity and keyword alignment only and do
          not guarantee automated screening passage or interview selection.
        </p>
      </section>
    </div>
  );
}
