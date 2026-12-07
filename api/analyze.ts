import 'dotenv/config';
import { analyzeResumeWithGemini, GeminiServiceError } from '../server/geminiAnalyzer.ts';
import { extractPdfTextFromBytes, MAX_PDF_BYTES } from '../server/pdfExtractor.ts';

function sanitizeFileName(rawName: string): string {
  const normalized = rawName.replace(/\\/g, '/').split('/').pop() || 'resume.pdf';
  return normalized.trim() || 'resume.pdf';
}

export async function POST(request: Request): Promise<Response> {
  try {
    const contentType = request.headers.get('content-type') || '';

    let targetRole = '';
    let jobDescription = '';
    let finalResumeText = '';
    let sourceType: 'pdf' | 'text' = 'text';
    let fileName = 'Pasted Resume Text';
    let pageCount = 1;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      targetRole = String(formData.get('targetRole') ?? '').trim();
      jobDescription = String(formData.get('jobDescription') ?? '').trim();
      const pastedText = String(formData.get('resumeText') ?? '').trim();
      const fileEntry = formData.get('resumeFile');

      if (
        fileEntry &&
        typeof fileEntry === 'object' &&
        'arrayBuffer' in fileEntry &&
        typeof fileEntry.size === 'number' &&
        fileEntry.size > 0
      ) {
        const file = fileEntry as File;
        const lowerName = (file.name || '').toLowerCase();
        const isPdfMime = file.type === 'application/pdf' || file.type === 'application/x-pdf';

        if (!isPdfMime && !lowerName.endsWith('.pdf')) {
          return Response.json(
            { error: 'Only PDF files (.pdf) are supported for file upload.' },
            { status: 400 }
          );
        }

        if (file.size > MAX_PDF_BYTES) {
          return Response.json(
            { error: 'PDF file exceeds the 4 MB size limit. Please upload a smaller file.' },
            { status: 400 }
          );
        }

        sourceType = 'pdf';
        fileName = sanitizeFileName(file.name || 'resume.pdf');
        const bytes = new Uint8Array(await file.arrayBuffer());
        const extracted = await extractPdfTextFromBytes(bytes);
        finalResumeText = extracted.text;
        pageCount = extracted.pageCount;

        if (!finalResumeText || finalResumeText.length < 40) {
          return Response.json(
            {
              error:
                'Could not extract enough readable text from this PDF. It may be a scanned image PDF—please paste your resume text manually or upload a text-selectable PDF.',
            },
            { status: 400 }
          );
        }
      } else {
        if (!pastedText || pastedText.length < 40) {
          return Response.json(
            {
              error:
                'Please upload a PDF resume or paste at least 40 characters of resume text to run an analysis.',
            },
            { status: 400 }
          );
        }
        finalResumeText = pastedText;
      }
    } else {
      const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
      if (!body || typeof body !== 'object') {
        return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
      }
      targetRole = String(body.targetRole ?? '').trim();
      jobDescription = String(body.jobDescription ?? '').trim();
      const pastedText = String(body.resumeText ?? '').trim();

      if (!pastedText || pastedText.length < 40) {
        return Response.json(
          {
            error:
              'Please upload a PDF resume or paste at least 40 characters of resume text to run an analysis.',
          },
          { status: 400 }
        );
      }
      finalResumeText = pastedText;
    }

    if (!targetRole || targetRole.length < 2) {
      return Response.json(
        { error: 'Please enter a valid target job role (for example, "Frontend Engineer").' },
        { status: 400 }
      );
    }
    if (targetRole.length > 140) {
      return Response.json(
        { error: 'Target job role must be 140 characters or fewer.' },
        { status: 400 }
      );
    }

    const analysis = await analyzeResumeWithGemini({
      resumeText: finalResumeText,
      targetRole,
      jobDescription,
      sourceType,
      fileName,
      pageCount,
    });

    return Response.json({ analysis });
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      return Response.json({ error: err.message, code: err.code }, { status: err.statusCode });
    }
    console.error('Resume analysis error:', err);
    return Response.json(
      { error: 'An unexpected error occurred while analyzing your resume. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET(): Promise<Response> {
  return Response.json({ error: 'Method not allowed. Use POST /api/analyze.' }, { status: 405 });
}
