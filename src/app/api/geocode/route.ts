import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { searchLocations } from '@/lib/geocoding';

const querySchema = z.object({
  q: z.string().max(100),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get('q') || '';

    const locations = await searchLocations(q);

    const response = NextResponse.json({
      success: true,
      query: q,
      results: locations,
    });

    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

    return response;
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: 'Geocoding search failed',
        message: error.message || 'Service unavailable',
      },
      { status: 500 }
    );
  }
}
