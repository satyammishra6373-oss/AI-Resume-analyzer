import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import multer from 'multer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractText, getDocumentProxy } from 'unpdf';
import { analyzeResumeWithGemini, GeminiServiceError } from './server/geminiAnalyzer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_PDF_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_PAGES = 20;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_PDF_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const isPdfMime = file.mimetype === 'application/pdf' || file.mimetype === 'application/x-pdf';
    if (!isPdfMime && ext !== '.pdf') {
      cb(new Error('Only PDF files (.pdf) are supported for file upload.'));
      return;
    }
    cb(null, true);
  },
});

async function extractPdfTextSafely(buffer: Buffer): Promise<{ text: string; pageCount: number }> {
  // Verify %PDF- magic header to prevent spoofed file extensions
  const header = buffer.subarray(0, 5).toString('ascii');
  if (!header.startsWith('%PDF-')) {
    throw new GeminiServiceError(
      'The uploaded file is not a valid PDF document. Please upload a real PDF or paste your resume text.',
      400,
      'INVALID_PDF_HEADER'
    );
  }

  const extractionTask = async () => {
    const pdf = await getDocumentProxy(new Uint8Array(buffer), {
      maxImageSize: 16_777_216,
    });
    const totalPages = pdf.numPages || 1;
    if (totalPages > MAX_PDF_PAGES) {
      throw new GeminiServiceError(
        `PDF exceeds the maximum allowed ${MAX_PDF_PAGES} pages (received ${totalPages}).`,
        400,
        'PDF_TOO_MANY_PAGES'
      );
    }
    const result = await extractText(pdf, { mergePages: true });
    const text = Array.isArray(result.text) ? result.text.join('\n') : String(result.text ?? '');
    return { text: text.trim(), pageCount: result.totalPages || totalPages };
  };

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(
        new GeminiServiceError(
          'PDF text extraction timed out. Try exporting a simpler text-based PDF or paste the text directly.',
          408,
          'PDF_TIMEOUT'
        )
      );
    }, 15000);
  });

  return Promise.race([extractionTask(), timeoutPromise]);
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const configured =
      Boolean(process.env.GEMINI_API_KEY?.trim()) &&
      process.env.GEMINI_API_KEY?.trim() !== 'MY_GEMINI_API_KEY';
    res.json({ status: 'ok', geminiConfigured: configured });
  });

  app.post(
    '/api/analyze',
    (req: Request, res: Response, next: NextFunction) => {
      upload.single('resumeFile')(req, res, (err: unknown) => {
        if (err instanceof multer.MulterError) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            res.status(400).json({
              error: 'PDF file exceeds the 5 MB size limit. Please upload a smaller file.',
            });
            return;
          }
          res.status(400).json({ error: `File upload error: ${err.message}` });
          return;
        }
        if (err instanceof Error) {
          res.status(400).json({ error: err.message });
          return;
        }
        next();
      });
    },
    async (req: Request, res: Response) => {
      try {
        const targetRole = String(req.body?.targetRole ?? '').trim();
        const jobDescription = String(req.body?.jobDescription ?? '').trim();
        const pastedText = String(req.body?.resumeText ?? '').trim();

        if (!targetRole || targetRole.length < 2) {
          res.status(400).json({
            error: 'Please enter a valid target job role (for example, "Frontend Engineer").',
          });
          return;
        }
        if (targetRole.length > 140) {
          res.status(400).json({
            error: 'Target job role must be 140 characters or fewer.',
          });
          return;
        }

        let finalResumeText = '';
        let sourceType: 'pdf' | 'text' = 'text';
        let fileName = 'Pasted Resume Text';
        let pageCount = 1;

        if (req.file) {
          sourceType = 'pdf';
          fileName = path.basename(req.file.originalname || 'resume.pdf');
          const extracted = await extractPdfTextSafely(req.file.buffer);
          finalResumeText = extracted.text;
          pageCount = extracted.pageCount;

          if (!finalResumeText || finalResumeText.length < 40) {
            res.status(400).json({
              error:
                'Could not extract enough readable text from this PDF. It may be a scanned image PDF—please paste your resume text manually or upload a text-selectable PDF.',
            });
            return;
          }
        } else {
          if (!pastedText || pastedText.length < 40) {
            res.status(400).json({
              error:
                'Please upload a PDF resume or paste at least 40 characters of resume text to run an analysis.',
            });
            return;
          }
          finalResumeText = pastedText;
        }

        const analysis = await analyzeResumeWithGemini({
          resumeText: finalResumeText,
          targetRole,
          jobDescription,
          sourceType,
          fileName,
          pageCount,
        });

        res.json({ analysis });
      } catch (err) {
        if (err instanceof GeminiServiceError) {
          res.status(err.statusCode).json({ error: err.message, code: err.code });
          return;
        }
        console.error('Resume analysis error:', err);
        res.status(500).json({
          error: 'An unexpected error occurred while analyzing your resume. Please try again.',
        });
      }
    }
  );

  // Mount Vite middleware in development, static dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Resume Analyzer server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
