import { NextResponse } from 'next/server';
import { MANGA_SERIES } from '@/data/manga';
import { MangaSeries } from '@/types/manga';

export const dynamic = 'force-static';

async function fetchGoogleBooksCover(isbn13: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=isbn:${encodeURIComponent(isbn13)}`,
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const thumb = data?.items?.[0]?.volumeInfo?.imageLinks?.thumbnail as string | undefined;
    return thumb ? thumb.replace('http://', 'https://') : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const enrichedSeries: MangaSeries[] = await Promise.all(
    MANGA_SERIES.map(async (series) => {
      if (series.coverUrl) return series;
      const firstIsbn = series.volumes[0]?.isbn13;
      const googleCover = firstIsbn ? await fetchGoogleBooksCover(firstIsbn) : null;
      return {
        ...series,
        coverUrl: googleCover ?? series.coverUrl,
      };
    })
  );

  return NextResponse.json({ series: enrichedSeries });
}
