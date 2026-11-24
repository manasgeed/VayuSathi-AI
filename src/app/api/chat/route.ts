import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { askVayuSathiAssistant } from '@/lib/ai/gemini';

const requestSchema = z.object({
  query: z.string().min(1).max(1000),
  aqData: z.any(), // Validated internally by AI pipeline
  profile: z.any(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid chat request',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { query, aqData, profile } = parsed.data;

    if (!aqData || !profile) {
      return NextResponse.json(
        { error: 'Missing environmental or household profile context' },
        { status: 400 }
      );
    }

    const response = await askVayuSathiAssistant({
      query,
      aqData,
      profile,
    });

    const res = NextResponse.json({
      success: true,
      data: response,
    });

    res.headers.set('X-Content-Type-Options', 'nosniff');
    res.headers.set('X-Frame-Options', 'DENY');

    return res;
  } catch (err: any) {
    console.error('Chat API route error:', err);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to process assistant request',
        message: err.message || 'Internal error',
      },
      { status: 500 }
    );
  }
}
