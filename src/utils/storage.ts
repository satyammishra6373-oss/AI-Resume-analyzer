import type { ResumeAnalysisResult } from '../types/resume';

const STORAGE_KEY = 'ai_resume_analyzer_history_v1';
const MAX_HISTORY_ITEMS = 25;

export function loadAnalysisHistory(): ResumeAnalysisResult[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ResumeAnalysisResult =>
        Boolean(item && typeof item === 'object' && typeof item.id === 'string' && typeof item.matchScore === 'number')
    );
  } catch {
    return [];
  }
}

export function saveAnalysisToHistory(analysis: ResumeAnalysisResult): ResumeAnalysisResult[] {
  const existing = loadAnalysisHistory().filter((item) => item.id !== analysis.id);
  const updated = [analysis, ...existing].slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota exceeded gracefully
  }
  return updated;
}

export function deleteAnalysisFromHistory(id: string): ResumeAnalysisResult[] {
  const updated = loadAnalysisHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage error
  }
  return updated;
}

export function clearAnalysisHistory(): ResumeAnalysisResult[] {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage error
  }
  return [];
}
