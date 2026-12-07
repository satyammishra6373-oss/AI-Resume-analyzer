export async function GET(): Promise<Response> {
  const configured =
    Boolean(process.env.GEMINI_API_KEY?.trim()) &&
    process.env.GEMINI_API_KEY?.trim() !== 'MY_GEMINI_API_KEY';

  return Response.json({
    status: 'ok',
    geminiConfigured: configured,
    runtime: 'vercel-serverless',
  });
}
