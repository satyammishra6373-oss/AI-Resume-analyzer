import {
  LayoutDashboard,
  FileUp,
  FileSearch,
  GitCompare,
  Sparkles,
  Map,
  History,
  X,
} from 'lucide-react';
import type { DashboardSection } from '../types/resume';

interface SidebarProps {
  activeSection: DashboardSection;
  onNavigate: (section: DashboardSection) => void;
  hasActiveAnalysis: boolean;
  historyCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: DashboardSection;
  label: string;
  icon: typeof LayoutDashboard;
  requiresAnalysis?: boolean;
}[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'upload', label: 'Upload Resume', icon: FileUp },
  { id: 'analysis', label: 'Resume Analysis', icon: FileSearch, requiresAnalysis: true },
  { id: 'skill-gap', label: 'Skill Gap Analysis', icon: GitCompare, requiresAnalysis: true },
  { id: 'improvements', label: 'AI Suggestions', icon: Sparkles, requiresAnalysis: true },
  { id: 'roadmap', label: 'Career Roadmap', icon: Map, requiresAnalysis: true },
  { id: 'history', label: 'Analysis History', icon: History },
];

export function Sidebar({
  activeSection,
  onNavigate,
  hasActiveAnalysis,
  historyCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (id: DashboardSection) => {
    onNavigate(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-white/80 dark:bg-[#0B1120]/78 backdrop-blur-xl text-slate-900 dark:text-slate-100 w-[264px] shrink-0 border-r border-slate-200/80 dark:border-slate-800/80 transition-colors">
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200/80 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded-md cursor-pointer"
        >
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            AI Resume Analyzer
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Dashboard sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const isDisabled = Boolean(item.requiresAnalysis && !hasActiveAnalysis);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              disabled={isDisabled}
              className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                isActive
                  ? 'bg-[#6D28D9] dark:bg-[#7C3AED] text-white'
                  : isDisabled
                  ? 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 cursor-pointer'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'history' && historyCount > 0 && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-purple-100' : 'text-slate-400'
                  }`}
                >
                  {historyCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800/80 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        Analysis is grounded in your uploaded resume text and serves as career guidance only.
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex shrink-0">{navContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
