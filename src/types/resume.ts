export type SkillStatus = 'matched' | 'partial' | 'missing';

export interface SkillAssessment {
  name: string;
  category: string;
  status: SkillStatus;
  evidence: string;
  importance: 'High' | 'Medium' | 'Low';
}

export interface CategoryScore {
  category: string;
  resumeScore: number;
  targetBenchmark: number;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  duration: string;
  relevance: 'High' | 'Moderate' | 'Low';
  summary: string;
}

export interface EducationAnalysis {
  summary: string;
  degrees: string[];
  certifications: string[];
  alignmentNote: string;
}

export interface SectionImprovement {
  section: string;
  currentIssue: string;
  recommendation: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface RewriteSuggestion {
  context: string;
  original: string;
  improved: string;
  rationale: string;
}

export interface RoadmapLevel {
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  focusSummary: string;
  estimatedTimeframe: string;
  skillsToLearn: string[];
  technologies: string[];
  practicalProjects: {
    title: string;
    description: string;
    skillsApplied: string[];
  }[];
}

export interface ResumeAnalysisResult {
  id: string;
  createdAt: string;
  targetRole: string;
  hasJobDescription: boolean;
  sourceType: 'pdf' | 'text';
  fileName: string;
  extractedWordCount: number;
  pageCount: number;
  matchScore: number;
  matchVerdict: string;
  executiveSummary: string;
  technicalSkills: string[];
  softSkills: string[];
  missingSkills: string[];
  recommendedSkillsToLearn: {
    skill: string;
    reason: string;
    priority: 'High' | 'Medium' | 'Low';
  }[];
  skillMatrix: SkillAssessment[];
  categoryScores: CategoryScore[];
  relevantExperience: ExperienceItem[];
  educationAnalysis: EducationAnalysis;
  strengths: string[];
  weaknesses: string[];
  atsObservations: {
    readabilityScore: number;
    formattingNotes: string[];
    sectionCompletenessNotes: string[];
    keywordDensityNote: string;
  };
  improvements: {
    rewrittenProfessionalSummary: string;
    weakSectionSuggestions: SectionImprovement[];
    experienceAndProjectRewrites: RewriteSuggestion[];
    recommendedKeywords: string[];
    actionableChecklist: string[];
  };
  careerRoadmap: RoadmapLevel[];
}

export type DashboardSection =
  | 'overview'
  | 'upload'
  | 'analysis'
  | 'skill-gap'
  | 'improvements'
  | 'roadmap'
  | 'history';
