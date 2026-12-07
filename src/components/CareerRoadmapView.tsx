import { useState } from 'react';
import { Layers, Clock, FolderGit2 } from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';

interface CareerRoadmapViewProps {
  analysis: ResumeAnalysisResult;
}

type LevelFilter = 'All' | 'Beginner' | 'Intermediate' | 'Advanced';

const LEVEL_ACCENT: Record<'Beginner' | 'Intermediate' | 'Advanced', string> = {
  Beginner:
    'border-emerald-200 dark:border-emerald-700/70 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
  Intermediate:
    'border-purple-200 dark:border-purple-700/70 bg-purple-50 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300',
  Advanced:
    'border-slate-300 dark:border-sky-700/70 bg-slate-100 dark:bg-sky-950/60 text-slate-900 dark:text-sky-300',
};

export function CareerRoadmapView({ analysis }: CareerRoadmapViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<LevelFilter>('All');

  const visibleStages =
    selectedLevel === 'All'
      ? analysis.careerRoadmap
      : analysis.careerRoadmap.filter((stage) => stage.level === selectedLevel);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Career Improvement Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Structured learning milestones and practical projects tailored for{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {analysis.targetRole}
            </span>
            .
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 self-start">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setSelectedLevel(level)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedLevel === level
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {level === 'All' ? 'All Levels' : level}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {visibleStages.map((stage, idx) => (
          <section
            key={stage.level}
            className="glass-panel rounded-xl p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <span
                  className={`px-2.5 py-1 rounded-md border text-xs font-semibold ${
                    LEVEL_ACCENT[stage.level]
                  }`}
                >
                  {stage.level}
                </span>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Stage 0{selectedLevel === 'All' ? idx + 1 : 1}. {stage.level} Milestones
                </h2>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                <span>Est. {stage.estimatedTimeframe}</span>
              </div>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {stage.focusSummary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-purple-700 dark:text-purple-400" />
                  Skills to Build
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                  {stage.skillsToLearn.map((skill, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-2">
                      <span className="text-purple-700 dark:text-purple-400 font-bold">·</span>
                      <span>{skill}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Technologies & Tools
                </h3>
                <div className="flex flex-wrap gap-2">
                  {stage.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-medium text-slate-800 dark:text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {stage.practicalProjects.length > 0 && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <FolderGit2 className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                  Practical Projects to Build
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {stage.practicalProjects.map((project, pIdx) => (
                    <div
                      key={pIdx}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090E1A]/80 p-4 space-y-2"
                    >
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {project.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {project.description}
                      </p>
                      {project.skillsApplied.length > 0 && (
                        <p className="text-[11px] font-medium text-purple-800 dark:text-purple-300 pt-1">
                          Applies: {project.skillsApplied.join(' · ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
