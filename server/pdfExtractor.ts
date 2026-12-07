import { extractText, getDocumentProxy } from 'unpdf';
import { GeminiServiceError } from './geminiAnalyzer.ts';

export const MAX_PDF_BYTES = 4 * 1024 * 1024; // 4 MB (fits safely inside Vercel's 4.5 MB serverless limit)
export const MAX_PDF_PAGES = 20;

export async function extractPdfTextFromBytes(
  bytes: Uint8Array
): Promise<{ text: string; pageCount: number }> {
  // Verify %PDF- magic bytes ([0x25, 0x50, 0x44, 0x46, 0x2d]) to prevent spoofed extensions
  if (
    bytes.length < 5 ||
    bytes[0] !== 0x25 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x44 ||
    bytes[3] !== 0x46 ||
    bytes[4] !== 0x2d
  ) {
    throw new GeminiServiceError(
      'The uploaded file is not a valid PDF document. Please upload a real PDF or paste your resume text.',
      400,
      'INVALID_PDF_HEADER'
    );
  }

  const extractionTask = async () => {
    const pdf = await getDocumentProxy(bytes, {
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
