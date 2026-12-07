import 'dotenv/config';
import { isGeminiConfigured } from '../server/geminiAnalyzer.ts';

export async function GET(): Promise<Response> {
  return Response.json({
    status: 'ok',
    geminiConfigured: isGeminiConfigured(),
    runtime: 'vercel-serverless',
  });
}
