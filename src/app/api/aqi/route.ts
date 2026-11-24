import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { airQualityCoordinator } from '@/lib/providers';

const querySchema = z.object({
  lat: z.preprocess(
    (val) => (val === null || val === undefined || val === '' ? undefined : Number(val)),
    z.number().min(-90).max(90)
  ),
  lon: z.preprocess(
    (val) => (val === null || val === undefined || val === '' ? undefined : Number(val)),
    z.number().min(-180).max(180)
  ),
  locationName: z.string().max(120).optional(),
  provider: z.string().max(50).optional(),
  refresh: z.enum(['true', 'false']).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = querySchema.safeParse({
      lat: searchParams.get('lat'),
      lon: searchParams.get('lon'),
      locationName: searchParams.get('locationName') || undefined,
      provider: searchParams.get('provider') || undefined,
      refresh: searchParams.get('refresh') || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Invalid query parameters',
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { lat, lon, locationName, provider, refresh } = parsed.data;

    const result = await airQualityCoordinator.fetchAirQuality({
      lat,
      lon,
      locationName,
      preferredProvider: provider,
      bypassCache: refresh === 'true',
    });

    const response = NextResponse.json({
      success: true,
      data: result.data,
      metadata: {
        isFromCache: result.isFromCache,
        providerUsed: result.providerUsed,
        availableProviders: airQualityCoordinator.getAvailableProviders(),
      },
    });

    // Add security and caching headers
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');

    return response;
  } catch (error: any) {
    console.error('AQI API Route Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Unable to retrieve air quality data from environmental provider network.',
        message: error.message || 'Service temporarily unavailable.',
      },
      { status: 502 }
    );
  }
}
