import { getSurah } from '@/lib/quran';
import { NextResponse } from 'next/server';

// Cache surah responses for 1 year — the data never changes at runtime.
// The browser and CDN will serve subsequent requests instantly.
const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=31536000, immutable',
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ number: string }> },
) {
  const { number } = await params;
  const n = parseInt(number, 10);

  if (isNaN(n) || n < 1 || n > 114) {
    return NextResponse.json({ error: 'Invalid surah number' }, { status: 400 });
  }

  const surah = getSurah(n);
  if (!surah) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  return NextResponse.json(surah, { headers: CACHE_HEADERS });
}
