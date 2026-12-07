import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import crypto from 'node:crypto';
import type {
  ResumeAnalysisResult,
  SkillAssessment,
  CategoryScore,
  RoadmapLevel,
} from '../src/types/resume.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

export function resolveServerGeminiApiKey(): string | undefined {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.GOOGLE_GENERATIVE_AI_API_KEY,
  ];
  for (const raw of candidates) {
    const trimmed = raw?.trim().replace(/^["']|["']$/g, '').trim();
    if (trimmed && trimmed !== 'MY_GEMINI_API_KEY') {
      return trimmed;
    }
  }
  return undefined;
}

export function isGeminiConfigured(): boolean {
  return Boolean(resolveServerGeminiApiKey());
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveServerGeminiApiKey();
  if (!apiKey) {
    throw new GeminiServiceError(
      'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Google AI Studio (Settings > Secrets) or in Vercel (Project Settings > Environment Variables, then Redeploy).',
      500,
      'API_KEY_MISSING'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class GeminiServiceError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 500, code = 'GEMINI_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

const analysisResponseSchema = {
  type: Type.OBJECT,
  properties: {
    matchScore: {
      type: Type.INTEGER,
      description: 'Overall resume match score from 0 to 100 for the target job role.',
    },
    matchVerdict: {
      type: Type.STRING,
      description: 'Short 2-4 word readiness label such as Strong Alignment, Moderate Alignment, or Early Stage Fit.',
    },
    executiveSummary: {
      type: Type.STRING,
      description: 'Clear 2-3 sentence assessment of how well the resume fits the target role without guaranteeing hiring or ATS approval.',
    },
    technicalSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Technical skills explicitly found in the resume.',
    },
    softSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Soft/interpersonal skills demonstrated in the resume.',
    },
    missingSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Important skills expected for the target role that are absent from the resume.',
    },
    recommendedSkillsToLearn: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          reason: { type: Type.STRING },
          priority: { type: Type.STRING, description: 'High, Medium, or Low' },
        },
        required: ['skill', 'reason', 'priority'],
      },
    },
    skillMatrix: {
      type: Type.ARRAY,
      description: '8 to 14 key skills required for the target role, classified as matched, partial, or missing.',
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: { type: Type.STRING, description: 'e.g. Core Technical, Tools & Frameworks, Domain Knowledge, Collaboration' },
          status: { type: Type.STRING, description: 'Must be exactly one of: matched, partial, missing' },
          evidence: { type: Type.STRING, description: 'Brief evidence from the resume or explanation of what is missing.' },
          importance: { type: Type.STRING, description: 'High, Medium, or Low' },
        },
        required: ['name', 'category', 'status', 'evidence', 'importance'],
      },
    },
    categoryScores: {
      type: Type.ARRAY,
      description: '5 to 6 competency dimensions comparing current resume strength vs target role expectation (0-100).',
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          resumeScore: { type: Type.INTEGER },
          targetBenchmark: { type: Type.INTEGER },
        },
        required: ['category', 'resumeScore', 'targetBenchmark'],
      },
    },
    relevantExperience: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          organization: { type: Type.STRING },
          duration: { type: Type.STRING },
          relevance: { type: Type.STRING, description: 'High, Moderate, or Low' },
          summary: { type: Type.STRING },
        },
        required: ['role', 'organization', 'duration', 'relevance', 'summary'],
      },
    },
    educationAnalysis: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        degrees: { type: Type.ARRAY, items: { type: Type.STRING } },
        certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
        alignmentNote: { type: Type.STRING },
      },
      required: ['summary', 'degrees', 'certifications', 'alignmentNote'],
    },
    strengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 6 concrete strengths observed directly in the resume.',
    },
    weaknesses: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 6 constructive weaknesses or gaps observed in the resume.',
    },
    atsObservations: {
      type: Type.OBJECT,
      properties: {
        readabilityScore: { type: Type.INTEGER, description: '0-100 ATS structure and readability score.' },
        formattingNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
        sectionCompletenessNotes: { type: Type.ARRAY, items: { type: Type.STRING } },
        keywordDensityNote: { type: Type.STRING },
      },
      required: ['readabilityScore', 'formattingNotes', 'sectionCompletenessNotes', 'keywordDensityNote'],
    },
    improvements: {
      type: Type.OBJECT,
      properties: {
        rewrittenProfessionalSummary: {
          type: Type.STRING,
          description: 'A tailored 3-4 sentence professional summary grounded strictly in facts present in the resume.',
        },
        weakSectionSuggestions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              section: { type: Type.STRING },
              currentIssue: { type: Type.STRING },
              recommendation: { type: Type.STRING },
              priority: { type: Type.STRING, description: 'High, Medium, or Low' },
            },
            required: ['section', 'currentIssue', 'recommendation', 'priority'],
          },
        },
        experienceAndProjectRewrites: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              context: { type: Type.STRING, description: 'Which role or project from the resume this bullet belongs to.' },
              original: { type: Type.STRING },
              improved: { type: Type.STRING },
              rationale: { type: Type.STRING },
            },
            required: ['context', 'original', 'improved', 'rationale'],
          },
        },
        recommendedKeywords: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        actionableChecklist: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        'rewrittenProfessionalSummary',
        'weakSectionSuggestions',
        'experienceAndProjectRewrites',
        'recommendedKeywords',
        'actionableChecklist',
      ],
    },
    careerRoadmap: {
      type: Type.ARRAY,
      description: 'Exactly 3 levels in order: Beginner, Intermediate, Advanced.',
      items: {
        type: Type.OBJECT,
        properties: {
          level: { type: Type.STRING, description: 'Beginner, Intermediate, or Advanced' },
          focusSummary: { type: Type.STRING },
          estimatedTimeframe: { type: Type.STRING },
          skillsToLearn: { type: Type.ARRAY, items: { type: Type.STRING } },
          technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
          practicalProjects: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                skillsApplied: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['title', 'description', 'skillsApplied'],
            },
          },
        },
        required: [
          'level',
          'focusSummary',
          'estimatedTimeframe',
          'skillsToLearn',
          'technologies',
          'practicalProjects',
        ],
      },
    },
  },
  required: [
    'matchScore',
    'matchVerdict',
    'executiveSummary',
    'technicalSkills',
    'softSkills',
    'missingSkills',
    'recommendedSkillsToLearn',
    'skillMatrix',
    'categoryScores',
    'relevantExperience',
    'educationAnalysis',
    'strengths',
    'weaknesses',
    'atsObservations',
    'improvements',
    'careerRoadmap',
  ],
};

function clampScore(value: unknown, fallback = 50): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : fallback;
  return Math.max(0, Math.min(100, num));
}

function normalizePriority(value: unknown): 'High' | 'Medium' | 'Low' {
  const str = String(value ?? '').toLowerCase();
  if (str.includes('high')) return 'High';
  if (str.includes('low')) return 'Low';
  return 'Medium';
}

function normalizeRelevance(value: unknown): 'High' | 'Moderate' | 'Low' {
  const str = String(value ?? '').toLowerCase();
  if (str.includes('high')) return 'High';
  if (str.includes('low')) return 'Low';
  return 'Moderate';
}

function normalizeSkillStatus(value: unknown): 'matched' | 'partial' | 'missing' {
  const str = String(value ?? '').toLowerCase().trim();
  if (str === 'matched' || str === 'match') return 'matched';
  if (str === 'partial' || str === 'partially demonstrated') return 'partial';
  return 'missing';
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item ?? '').trim()).filter(Boolean);
}

export interface AnalyzeResumeInput {
  resumeText: string;
  targetRole: string;
  jobDescription?: string;
  sourceType: 'pdf' | 'text';
  fileName: string;
  pageCount: number;
}

export async function analyzeResumeWithGemini(
  input: AnalyzeResumeInput
): Promise<ResumeAnalysisResult> {
  const ai = getGeminiClient();

  const systemInstruction = `You are an expert technical recruiter, career coach, and ATS readability specialist.
Analyze the provided resume text against the candidate's target job role (and optional job description).

CRITICAL GROUNDING & HONESTY RULES:
1. NEVER invent, fabricate, or extrapolate qualifications, degrees, certifications, employers, job titles, dates, projects, or numerical metrics that are not explicitly present in the resume text.
2. When rewriting the professional summary or experience/project bullets, rely strictly on verifiable facts in the resume. If impact metrics are missing from an experience bullet, suggest where to add them using bracketed placeholders like [X%] or [N users] rather than making up numbers.
3. NEVER guarantee job selection, interview callbacks, or ATS approval. Frame ATS notes as practical readability and keyword-alignment observations.
4. Be constructive, clear, specific, and beginner-friendly.
5. For skillMatrix, classify every required competency accurately into:
   - "matched": clearly demonstrated in the resume
   - "partial": mentioned superficially or indirectly related, needing stronger evidence
   - "missing": required for the target role/JD but absent from the resume
6. For careerRoadmap, always return exactly 3 stages in order: "Beginner", "Intermediate", and "Advanced", tailored to bridge the candidate's actual current level to the target role.
7. Keep descriptions, rationales, and array items concise (1–2 crisp sentences each) so the JSON response is focused and easy to scan.`;

  const trimmedResume = input.resumeText.slice(0, 32000);
  const trimmedJD = input.jobDescription?.trim().slice(0, 12000) || '';

  const prompt = [
    `TARGET JOB ROLE: ${input.targetRole.trim()}`,
    trimmedJD
      ? `TARGET JOB DESCRIPTION:\n"""\n${trimmedJD}\n"""`
      : 'TARGET JOB DESCRIPTION: Not provided. Infer standard industry expectations for the target job role above.',
    `CANDIDATE RESUME TEXT:\n"""\n${trimmedResume}\n"""`,
    'Produce a complete, accurate, structured JSON analysis following the response schema.',
  ].join('\n\n');

  const attempts: Array<{ model: string; thinkingLevel?: ThinkingLevel; timeoutMs: number }> = [
    { model: MODEL_NAME, thinkingLevel: ThinkingLevel.LOW, timeoutMs: 36000 },
    { model: 'gemini-3.1-flash-lite', timeoutMs: 20000 },
  ];

  let lastError: unknown;
  for (let idx = 0; idx < attempts.length; idx++) {
    const current = attempts[idx];
    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: current.model,
          contents: prompt,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: analysisResponseSchema,
            ...(current.thinkingLevel
              ? { thinkingConfig: { thinkingLevel: current.thinkingLevel } }
              : {}),
          },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  `Gemini analysis request timed out after ${Math.round(current.timeoutMs / 1000)} seconds.`
                )
              ),
            current.timeoutMs
          )
        ),
      ]);

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new GeminiServiceError(
          'Gemini returned an empty response. Please try analyzing again.',
          502,
          'EMPTY_AI_RESPONSE'
        );
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        throw new GeminiServiceError(
          'The AI response could not be parsed cleanly. Please retry the analysis.',
          502,
          'INVALID_JSON_RESPONSE'
        );
      }

      return validateAndNormalizeResult(parsed, input);
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);

      if (
        msg.includes('API_KEY_INVALID') ||
        msg.includes('API key not valid') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('403')
      ) {
        throw new GeminiServiceError(
          'Gemini API key was rejected. Please verify GEMINI_API_KEY in Google AI Studio (Settings > Secrets) or Vercel Environment Variables.',
          403,
          'API_KEY_INVALID'
        );
      }

      if (err instanceof GeminiServiceError && err.statusCode < 500) {
        throw err;
      }

      const hasMoreAttempts = idx < attempts.length - 1;
      if (hasMoreAttempts) {
        const delayMs = msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') ? 1500 : 900;
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
    }
  }

  const rawFinal =
    lastError instanceof Error ? lastError.message : 'Unexpected error while analyzing resume.';
  let friendlyMessage = rawFinal;
  let finalStatus = 502;
  let finalCode = 'GEMINI_UPSTREAM_FAILURE';

  if (rawFinal.includes('RESOURCE_EXHAUSTED') || rawFinal.includes('429')) {
    friendlyMessage =
      'Gemini API rate limit or quota reached. Please wait a moment and try again, or check your billing quota in Settings > Secrets.';
    finalStatus = 429;
    finalCode = 'RATE_LIMITED';
  } else if (rawFinal.includes('503') || rawFinal.includes('UNAVAILABLE')) {
    friendlyMessage =
      'Gemini is temporarily experiencing high demand (503). Please wait a few seconds and click Analyze My Resume again.';
    finalStatus = 503;
    finalCode = 'SERVICE_UNAVAILABLE';
  }

  throw new GeminiServiceError(friendlyMessage, finalStatus, finalCode);
}

function validateAndNormalizeResult(
  raw: Record<string, unknown>,
  input: AnalyzeResumeInput
): ResumeAnalysisResult {
  const words = input.resumeText.trim().split(/\s+/).filter(Boolean).length;

  const rawMatrix = Array.isArray(raw.skillMatrix) ? raw.skillMatrix : [];
  const skillMatrix: SkillAssessment[] = rawMatrix
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const name = String(obj.name ?? '').trim();
      if (!name) return null;
      return {
        name,
        category: String(obj.category ?? 'Core Skills').trim() || 'Core Skills',
        status: normalizeSkillStatus(obj.status),
        evidence: String(obj.evidence ?? '').trim() || 'Evaluated against target role requirements.',
        importance: normalizePriority(obj.importance),
      };
    })
    .filter((item): item is SkillAssessment => item !== null);

  const rawCategories = Array.isArray(raw.categoryScores) ? raw.categoryScores : [];
  const categoryScores: CategoryScore[] = rawCategories
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const category = String(obj.category ?? '').trim();
      if (!category) return null;
      return {
        category,
        resumeScore: clampScore(obj.resumeScore, 50),
        targetBenchmark: clampScore(obj.targetBenchmark, 85),
      };
    })
    .filter((item): item is CategoryScore => item !== null);

  const rawExperience = Array.isArray(raw.relevantExperience) ? raw.relevantExperience : [];
  const relevantExperience = rawExperience
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const role = String(obj.role ?? '').trim();
      if (!role) return null;
      return {
        role,
        organization: String(obj.organization ?? 'Not specified').trim() || 'Not specified',
        duration: String(obj.duration ?? 'Not specified').trim() || 'Not specified',
        relevance: normalizeRelevance(obj.relevance),
        summary: String(obj.summary ?? '').trim(),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const rawEdu = (raw.educationAnalysis && typeof raw.educationAnalysis === 'object'
    ? raw.educationAnalysis
    : {}) as Record<string, unknown>;

  const rawAts = (raw.atsObservations && typeof raw.atsObservations === 'object'
    ? raw.atsObservations
    : {}) as Record<string, unknown>;

  const rawImp = (raw.improvements && typeof raw.improvements === 'object'
    ? raw.improvements
    : {}) as Record<string, unknown>;

  const rawRecs = Array.isArray(raw.recommendedSkillsToLearn) ? raw.recommendedSkillsToLearn : [];
  const recommendedSkillsToLearn = rawRecs
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const skill = String(obj.skill ?? '').trim();
      if (!skill) return null;
      return {
        skill,
        reason: String(obj.reason ?? '').trim(),
        priority: normalizePriority(obj.priority),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const rawWeakSections = Array.isArray(rawImp.weakSectionSuggestions)
    ? rawImp.weakSectionSuggestions
    : [];
  const weakSectionSuggestions = rawWeakSections
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const section = String(obj.section ?? '').trim();
      if (!section) return null;
      return {
        section,
        currentIssue: String(obj.currentIssue ?? '').trim(),
        recommendation: String(obj.recommendation ?? '').trim(),
        priority: normalizePriority(obj.priority),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const rawRewrites = Array.isArray(rawImp.experienceAndProjectRewrites)
    ? rawImp.experienceAndProjectRewrites
    : [];
  const experienceAndProjectRewrites = rawRewrites
    .map((item) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const improved = String(obj.improved ?? '').trim();
      if (!improved) return null;
      return {
        context: String(obj.context ?? 'Experience Highlight').trim(),
        original: String(obj.original ?? '').trim(),
        improved,
        rationale: String(obj.rationale ?? '').trim(),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const levelOrder: Array<'Beginner' | 'Intermediate' | 'Advanced'> = [
    'Beginner',
    'Intermediate',
    'Advanced',
  ];
  const rawRoadmap = Array.isArray(raw.careerRoadmap) ? raw.careerRoadmap : [];
  const careerRoadmap: RoadmapLevel[] = levelOrder.map((expectedLevel, idx) => {
    const matchedObj =
      rawRoadmap.find((entry) => {
        const obj = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
        return String(obj.level ?? '').toLowerCase().includes(expectedLevel.toLowerCase());
      }) ?? rawRoadmap[idx];

    const obj = (matchedObj && typeof matchedObj === 'object'
      ? matchedObj
      : {}) as Record<string, unknown>;

    const rawProjects = Array.isArray(obj.practicalProjects) ? obj.practicalProjects : [];
    const practicalProjects = rawProjects
      .map((p) => {
        const pObj = (p && typeof p === 'object' ? p : {}) as Record<string, unknown>;
        const title = String(pObj.title ?? '').trim();
        if (!title) return null;
        return {
          title,
          description: String(pObj.description ?? '').trim(),
          skillsApplied: asStringArray(pObj.skillsApplied),
        };
      })
      .filter((p): p is NonNullable<typeof p> => p !== null);

    return {
      level: expectedLevel,
      focusSummary:
        String(obj.focusSummary ?? '').trim() ||
        `Core ${expectedLevel.toLowerCase()} milestones for ${input.targetRole}.`,
      estimatedTimeframe: String(obj.estimatedTimeframe ?? '').trim() || '2–4 weeks',
      skillsToLearn: asStringArray(obj.skillsToLearn),
      technologies: asStringArray(obj.technologies),
      practicalProjects,
    };
  });

  const matchScore = clampScore(raw.matchScore, 0);

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    targetRole: input.targetRole.trim(),
    hasJobDescription: Boolean(input.jobDescription?.trim()),
    sourceType: input.sourceType,
    fileName: input.fileName,
    extractedWordCount: words,
    pageCount: input.pageCount,
    matchScore,
    matchVerdict:
      String(raw.matchVerdict ?? '').trim() ||
      (matchScore >= 75 ? 'Strong Alignment' : matchScore >= 50 ? 'Moderate Alignment' : 'Developing Fit'),
    executiveSummary: String(raw.executiveSummary ?? '').trim(),
    technicalSkills: asStringArray(raw.technicalSkills),
    softSkills: asStringArray(raw.softSkills),
    missingSkills: asStringArray(raw.missingSkills),
    recommendedSkillsToLearn,
    skillMatrix,
    categoryScores,
    relevantExperience,
    educationAnalysis: {
      summary: String(rawEdu.summary ?? '').trim() || 'No formal education details detected in resume.',
      degrees: asStringArray(rawEdu.degrees),
      certifications: asStringArray(rawEdu.certifications),
      alignmentNote: String(rawEdu.alignmentNote ?? '').trim(),
    },
    strengths: asStringArray(raw.strengths),
    weaknesses: asStringArray(raw.weaknesses),
    atsObservations: {
      readabilityScore: clampScore(rawAts.readabilityScore, 65),
      formattingNotes: asStringArray(rawAts.formattingNotes),
      sectionCompletenessNotes: asStringArray(rawAts.sectionCompletenessNotes),
      keywordDensityNote: String(rawAts.keywordDensityNote ?? '').trim(),
    },
    improvements: {
      rewrittenProfessionalSummary: String(rawImp.rewrittenProfessionalSummary ?? '').trim(),
      weakSectionSuggestions,
      experienceAndProjectRewrites,
      recommendedKeywords: asStringArray(rawImp.recommendedKeywords),
      actionableChecklist: asStringArray(rawImp.actionableChecklist),
    },
    careerRoadmap,
  };
}
