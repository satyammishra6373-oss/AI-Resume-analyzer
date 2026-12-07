import { useState, useRef, type DragEvent, type ChangeEvent, type FormEvent } from 'react';
import {
  FileUp,
  FileText,
  Trash2,
  AlertCircle,
  ArrowRight,
  Loader2,
  CheckCircle2,
  BookOpenCheck,
  Download,
} from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/resume';
import { SAMPLE_RESUMES, type SampleResumePreset } from '../data/sampleResumes';
import { createSampleResumePdfFile, downloadSampleResumePdf } from '../utils/samplePdf';

interface UploadResumeViewProps {
  onAnalysisComplete: (result: ResumeAnalysisResult) => void;
}

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const SUGGESTED_ROLES = [
  'Frontend Developer',
  'Full-Stack Engineer',
  'Data Analyst',
  'Product Manager',
  'Backend Engineer',
  'UI/UX Designer',
];

export function UploadResumeView({ onAnalysisComplete }: UploadResumeViewProps) {
  const [inputMode, setInputMode] = useState<'pdf' | 'text'>('pdf');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleLoadSampleAsPdf = (sample: SampleResumePreset) => {
    setErrorMessage(null);
    const pdfFile = createSampleResumePdfFile(sample);
    setSelectedFile(pdfFile);
    setInputMode('pdf');
    setTargetRole(sample.targetRole);
    setJobDescription(sample.jobDescription);
    setActiveSampleId(sample.id);
  };

  const validateAndSetFile = (file: File | undefined) => {
    setErrorMessage(null);
    if (!file) return;

    const isPdf =
      file.type === 'application/pdf' ||
      file.type === 'application/x-pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setErrorMessage('Invalid file type. Please upload a PDF file (.pdf).');
      return;
    }

    if (file.size === 0) {
      setErrorMessage('The selected PDF file appears to be empty.');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMessage('File size exceeds the 4 MB limit. Please upload a smaller PDF.');
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    validateAndSetFile(e.target.files?.[0]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    validateAndSetFile(e.dataTransfer.files?.[0]);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const wordCount = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!targetRole.trim() || targetRole.trim().length < 2) {
      setErrorMessage('Please enter your target job role before analyzing.');
      return;
    }

    if (inputMode === 'pdf' && !selectedFile) {
      setErrorMessage('Please upload a PDF resume or switch to "Paste Resume Text".');
      return;
    }

    if (inputMode === 'text' && resumeText.trim().length < 40) {
      setErrorMessage('Please paste at least 40 characters of your resume content.');
      return;
    }

    setIsAnalyzing(true);
    setLoadingStage(1);

    const stageTimer1 = window.setTimeout(() => setLoadingStage(2), 1800);
    const stageTimer2 = window.setTimeout(() => setLoadingStage(3), 4500);

    const controller = new AbortController();
    const fetchTimeout = window.setTimeout(() => controller.abort(), 65000);

    try {
      let response: Response;
      if (inputMode === 'pdf' && selectedFile) {
        const formData = new FormData();
        formData.append('resumeFile', selectedFile);
        formData.append('targetRole', targetRole.trim());
        if (jobDescription.trim()) {
          formData.append('jobDescription', jobDescription.trim());
        }
        response = await fetch('/api/analyze', {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });
      } else {
        response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resumeText: resumeText.trim(),
            targetRole: targetRole.trim(),
            jobDescription: jobDescription.trim(),
          }),
          signal: controller.signal,
        });
      }

      const rawBody = await response.text();
      let payload: { analysis?: ResumeAnalysisResult; error?: string } = {};
      if (rawBody) {
        try {
          payload = JSON.parse(rawBody) as { analysis?: ResumeAnalysisResult; error?: string };
        } catch {
          payload = {};
        }
      }

      if (!response.ok || !payload.analysis) {
        if (payload.error) {
          throw new Error(payload.error);
        }
        if (response.status === 404) {
          throw new Error(
            'Analysis API endpoint (/api/analyze) was not found. Ensure the /api functions and vercel.json are deployed together.'
          );
        }
        if (response.status === 413) {
          throw new Error(
            'The uploaded PDF exceeds the 4 MB server payload limit. Please upload a smaller PDF or paste your resume text.'
          );
        }
        if (response.status === 504) {
          throw new Error(
            'The server timed out waiting for analysis (HTTP 504). Please try again or paste shorter resume text.'
          );
        }
        throw new Error(
          `Unable to complete resume analysis (HTTP ${response.status || 'error'}). Please verify GEMINI_API_KEY is set on your server and try again.`
        );
      }

      onAnalysisComplete(payload.analysis);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMessage('The analysis request timed out. Please try again.');
      } else {
        setErrorMessage(
          err instanceof Error ? err.message : 'Network error while analyzing resume.'
        );
      }
    } finally {
      window.clearTimeout(fetchTimeout);
      window.clearTimeout(stageTimer1);
      window.clearTimeout(stageTimer2);
      setIsAnalyzing(false);
      setLoadingStage(0);
    }
  };

  const stages = [
    'Reading & extracting resume content',
    'Evaluating skills & ATS readability with Gemini AI',
    'Building skill gap matrix, rewrites & career roadmap',
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Upload & Analyze Resume
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Upload a PDF resume or paste your resume text, specify your target role, and receive
          role-tailored feedback grounded strictly in your experience.
        </p>
      </div>

      {/* Mixed Sample Resumes Bar */}
      <section className="glass-panel rounded-xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="w-4 h-4 text-purple-700 dark:text-purple-400 shrink-0" />
            <h2 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Try Mixed Sample Resumes (PDF)
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            Attach a generated sample PDF directly or download it to test drag-and-drop
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {SAMPLE_RESUMES.map((sample) => {
            const isSelected =
              activeSampleId === sample.id && inputMode === 'pdf' && Boolean(selectedFile);
            return (
              <div
                key={sample.id}
                className={`rounded-lg border p-3 transition-colors flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? 'border-purple-600 dark:border-purple-500 bg-purple-50/70 dark:bg-purple-950/50 text-slate-900 dark:text-white'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090E1A]/70 text-slate-800 dark:text-slate-200'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {sample.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                    {sample.profileNote}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 pt-1 border-t border-slate-200 dark:border-slate-800/80">
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => handleLoadSampleAsPdf(sample)}
                    className="flex-1 rounded-md bg-slate-900 dark:bg-slate-800 hover:bg-[#6D28D9] dark:hover:bg-[#7C3AED] px-2 py-1 text-[11px] font-semibold text-white transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    Use PDF
                  </button>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => downloadSampleResumePdf(sample)}
                    aria-label={`Download ${sample.label} as PDF`}
                    title={`Download ${sample.id}-resume.pdf`}
                    className="inline-flex items-center justify-center rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] hover:bg-slate-100 dark:hover:bg-slate-800 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
                  >
                    <Download className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 dark:border-red-800/70 bg-red-50 dark:bg-red-950/50 px-4 py-3.5 text-sm text-red-800 dark:text-red-200"
        >
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">{errorMessage}</div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Resume Source */}
        <section className="glass-panel rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                1. Provide Your Resume
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                PDF up to 4 MB or plain text · Processed securely in memory
              </p>
            </div>

            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#090E1A] border border-slate-200 dark:border-slate-800 self-start">
              <button
                type="button"
                onClick={() => {
                  setInputMode('pdf');
                  setErrorMessage(null);
                }}
                disabled={isAnalyzing}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inputMode === 'pdf'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Upload PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setInputMode('text');
                  setErrorMessage(null);
                }}
                disabled={isAnalyzing}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  inputMode === 'text'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Paste Resume Text
              </button>
            </div>
          </div>

          {inputMode === 'pdf' ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="sr-only"
                id="resume-pdf-input"
                disabled={isAnalyzing}
              />

              {!selectedFile ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => !isAnalyzing && fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isAnalyzing) {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`flex flex-col items-center justify-center text-center rounded-xl border-2 border-dashed px-6 py-10 cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-purple-600 dark:border-purple-500 bg-purple-50/50 dark:bg-purple-950/30'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-[#090E1A]/60 hover:border-purple-400 dark:hover:border-purple-500/80 hover:bg-slate-50 dark:hover:bg-[#090E1A]'
                  }`}
                >
                  <div className="w-11 h-11 rounded-lg bg-[#0F172A] dark:bg-[#7C3AED] text-white flex items-center justify-center mb-3">
                    <FileUp className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Drop your PDF resume here, or click to browse
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Text-selectable PDF files only · Maximum size 4 MB
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090E1A]/70 px-4 py-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-950/80 border border-purple-200 dark:border-purple-800/60 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                        {formatFileSize(selectedFile.size)} · Ready for extraction
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <label htmlFor="resume-text-area" className="sr-only">
                Paste resume text
              </label>
              <textarea
                id="resume-text-area"
                rows={9}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                disabled={isAnalyzing}
                placeholder="Paste your full resume content here (summary, skills, experience, projects, education)..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090E1A] px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-600 dark:focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25 leading-relaxed"
              />
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <span>Minimum 40 characters required</span>
                <span>
                  {wordCount} words · {resumeText.length} chars
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Step 2: Target Role & Optional JD */}
        <section className="glass-panel rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              2. Target Job Role & Context
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tell us what role you are targeting so Gemini tailors the skill gap and rewrites
              accurately.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="target-role-input"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Desired Job Role <span className="text-red-600 dark:text-red-400">*</span>
            </label>
            <input
              id="target-role-input"
              type="text"
              required
              maxLength={140}
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              disabled={isAnalyzing}
              placeholder="e.g., Junior Full-Stack Developer, Data Analyst, Product Manager"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090E1A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-600 dark:focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25"
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Quick fill:</span>
              {SUGGESTED_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => setTargetRole(role)}
                  className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-purple-950/60 hover:border-purple-300 dark:hover:border-purple-600/60 hover:text-purple-800 dark:hover:text-purple-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="jd-input"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Target Job Description{' '}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  (Optional)
                </span>
              </label>
              {jobDescription && (
                <button
                  type="button"
                  onClick={() => setJobDescription('')}
                  disabled={isAnalyzing}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <textarea
              id="jd-input"
              rows={5}
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              disabled={isAnalyzing}
              placeholder="Paste the job posting responsibilities and required qualifications for tighter keyword & skill matching..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090E1A] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-purple-600 dark:focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/25 leading-relaxed"
            />
          </div>
        </section>

        {/* Loading Progress Banner */}
        {isAnalyzing && (
          <div className="rounded-xl border border-purple-200 dark:border-purple-800/70 bg-purple-50/70 dark:bg-purple-950/40 p-5 space-y-3">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900 dark:text-white">
              <Loader2 className="w-4 h-4 text-purple-700 dark:text-purple-400 animate-spin shrink-0" />
              <span>Analyzing your resume for {targetRole}...</span>
            </div>
            <div className="space-y-2 pl-6">
              {stages.map((label, idx) => {
                const stepNum = idx + 1;
                const isDone = loadingStage > stepNum;
                const isCurrent = loadingStage === stepNum;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-2 text-xs ${
                      isDone
                        ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                        : isCurrent
                        ? 'text-purple-800 dark:text-purple-300 font-medium'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <span className="w-3.5 text-center font-mono tabular-nums">{stepNum}.</span>
                    )}
                    <span>{label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Submit Row */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Feedback never invents experience or guarantees hiring or ATS outcomes.
          </p>
          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#6D28D9] dark:bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5B21B6] dark:hover:bg-[#6D28D9] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Analyzing Resume...
              </>
            ) : (
              <>
                Analyze My Resume
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
