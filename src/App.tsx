import { useEffect, useState } from 'react';
import { Menu, Download, FileUp, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { DashboardSection, ResumeAnalysisResult } from './types/resume';
import {
  loadAnalysisHistory,
  saveAnalysisToHistory,
  deleteAnalysisFromHistory,
  clearAnalysisHistory,
} from './utils/storage';
import { exportAnalysisReportPdf } from './utils/pdfReport';
import { applyTheme, getInitialTheme, type ThemeMode } from './utils/theme';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { UploadResumeView } from './components/UploadResumeView';
import { ResumeAnalysisView } from './components/ResumeAnalysisView';
import { SkillGapView } from './components/SkillGapView';
import { ImprovementsView } from './components/ImprovementsView';
import { CareerRoadmapView } from './components/CareerRoadmapView';
import { HistoryView } from './components/HistoryView';

const SECTION_LABELS: Record<DashboardSection, string> = {
  overview: 'Dashboard Overview',
  upload: 'Upload Resume',
  analysis: 'Resume Analysis',
  'skill-gap': 'Skill Gap Analysis',
  improvements: 'AI Improvement Suggestions',
  roadmap: 'Career Roadmap',
  history: 'Analysis History',
};

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getInitialTheme());
  const [history, setHistory] = useState<ResumeAnalysisResult[]>(() => loadAnalysisHistory());
  const [activeAnalysis, setActiveAnalysis] = useState<ResumeAnalysisResult | null>(() => {
    const saved = loadAnalysisHistory();
    return saved.length > 0 ? saved[0] : null;
  });
  const [activeSection, setActiveSection] = useState<DashboardSection>(() => {
    const saved = loadAnalysisHistory();
    return saved.length > 0 ? 'overview' : 'upload';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAnalysisComplete = (result: ResumeAnalysisResult) => {
    const updatedHistory = saveAnalysisToHistory(result);
    setHistory(updatedHistory);
    setActiveAnalysis(result);
    setActiveSection('overview');
  };

  const handleSelectHistoryItem = (item: ResumeAnalysisResult) => {
    setActiveAnalysis(item);
    setActiveSection('overview');
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updated = deleteAnalysisFromHistory(id);
    setHistory(updated);
    if (activeAnalysis?.id === id) {
      setActiveAnalysis(updated[0] ?? null);
      if (updated.length === 0 && activeSection !== 'history' && activeSection !== 'upload') {
        setActiveSection('overview');
      }
    }
  };

  const handleClearHistory = () => {
    const updated = clearAnalysisHistory();
    setHistory(updated);
    setActiveAnalysis(null);
  };

  const handleNavigate = (section: DashboardSection) => {
    const requiresAnalysis =
      section === 'analysis' ||
      section === 'skill-gap' ||
      section === 'improvements' ||
      section === 'roadmap';

    if (requiresAnalysis && !activeAnalysis) {
      setActiveSection('upload');
      return;
    }
    setActiveSection(section);
  };

  return (
    <div className="relative min-h-screen flex bg-[#F4F6FB] dark:bg-[#070B16] text-slate-900 dark:text-slate-100 transition-colors">
      <AmbientBackdrop />

      <div className="relative z-10 flex w-full min-h-screen">
        <Sidebar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          hasActiveAnalysis={Boolean(activeAnalysis)}
          historyCount={history.length}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header Bar */}
          <header className="sticky top-0 z-30 h-16 bg-white/75 dark:bg-[#0B1120]/72 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                AI Resume Analyzer
              </span>
              <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                {SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === 'dark'}
              aria-label={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              title={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Day Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-purple-700" />
                  <span className="hidden sm:inline">Night Mode</span>
                </>
              )}
            </button>

            {activeAnalysis && (
              <button
                type="button"
                onClick={() => exportAnalysisReportPdf(activeAnalysis)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download PDF</span>
                <span className="sm:hidden">PDF</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveSection('upload')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#6D28D9] dark:bg-[#7C3AED] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#6D28D9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              <span>Analyze Resume</span>
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'overview' && (
                <OverviewView
                  analysis={activeAnalysis}
                  historyCount={history.length}
                  theme={theme}
                  onNavigate={handleNavigate}
                  onDownloadPdf={() => {
                    if (activeAnalysis) exportAnalysisReportPdf(activeAnalysis);
                  }}
                />
              )}

              {activeSection === 'upload' && (
                <UploadResumeView onAnalysisComplete={handleAnalysisComplete} />
              )}

              {activeSection === 'analysis' && activeAnalysis && (
                <ResumeAnalysisView
                  analysis={activeAnalysis}
                  theme={theme}
                  onDownloadPdf={() => exportAnalysisReportPdf(activeAnalysis)}
                />
              )}

              {activeSection === 'skill-gap' && activeAnalysis && (
                <SkillGapView analysis={activeAnalysis} theme={theme} />
              )}

              {activeSection === 'improvements' && activeAnalysis && (
                <ImprovementsView analysis={activeAnalysis} />
              )}

              {activeSection === 'roadmap' && activeAnalysis && (
                <CareerRoadmapView analysis={activeAnalysis} />
              )}

              {activeSection === 'history' && (
                <HistoryView
                  history={history}
                  activeAnalysisId={activeAnalysis?.id ?? null}
                  onSelectAnalysis={handleSelectHistoryItem}
                  onDeleteAnalysis={handleDeleteHistoryItem}
                  onClearHistory={handleClearHistory}
                  onDownloadPdf={exportAnalysisReportPdf}
                  onNavigateUpload={() => setActiveSection('upload')}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
        </div>
      </div>
    </div>
  );
}
