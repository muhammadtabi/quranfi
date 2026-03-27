// src/utils/api.ts

// For Capacitor builds, NEXT_PUBLIC_APP_URL points to the production server.
// For web builds it's empty so relative URLs are used.
const APP_BASE = process.env.NEXT_PUBLIC_APP_URL ?? '';

async function getJSON<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} - failed to fetch ${url}`);
  }
  return (await res.json()) as T;
}

// Fetch all Surahs — Quran Foundation API only (via internal route)
export const fetchSurahs = async () => {
  return await getJSON<any[]>(`${APP_BASE}/api/surahs`);
};

// Fetch a specific Surah — Quran Foundation API only (via internal route)
export const fetchSurah = async (surahNumber: number) => {
  return await getJSON<any>(`${APP_BASE}/api/surah/${surahNumber}`);
};

// Fetch reciters — mp3quran.net (reads with timing data)
// Returns { [readId]: { name, folderUrl } }
export const fetchReciters = async (): Promise<Record<string, { name: string; folderUrl: string }>> => {
  return await getJSON(`${APP_BASE}/api/reciters`);
};

// Fetch verse timings — calls mp3quran.net directly (public API, works in static/Capacitor builds)
export const fetchVerseTimings = async (
  surahId: number,
  readId: string
): Promise<Record<string, { startTime: number; endTime: number }>> => {
  const data = await getJSON<Array<{ ayah: number; start_time: number; end_time: number }>>(
    `https://mp3quran.net/api/v3/ayat_timing?surah=${surahId}&read=${readId}`
  );
  const result: Record<string, { startTime: number; endTime: number }> = {};
  for (const t of data) {
    if (t.ayah > 0) {
      result[`${surahId}:${t.ayah}`] = { startTime: t.start_time, endTime: t.end_time };
    }
  }
  return result;
};

// Fetch word-by-word data (Arabic words, per-word translations, timing segments) for a surah
export type WordData = {
  words: Record<string, string[]>; // verseKey → arabic word text array
  translations: Record<string, string[]>; // verseKey → per-word English gloss array
  segments: Record<string, [number, number, number, number][]>; // verseKey → [[wFrom,wTo,tFrom,tTo],...]
};

export const fetchWordData = async (surahId: number): Promise<WordData> => {
  return await getJSON<WordData>(`${APP_BASE}/api/words/${surahId}`);
};

// Construct chapter audio URL from folder URL — e.g. "https://server10.mp3quran.net/ajm/001.mp3"
export const getChapterAudioUrl = (folderUrl: string, surahNumber: number): string => {
  return `${folderUrl}${surahNumber.toString().padStart(3, '0')}.mp3`;
};

// Page-based Quran reading (Madina Mushaf, 604 pages)
export type QuranPageAyah = {
  number: number; // global ayah number
  text: string; // Uthmani Arabic text
  numberInSurah: number;
  surah: {
    number: number;
    name: string;
    englishName: string;
    englishNameTranslation: string;
    numberOfAyahs: number;
  };
};

export type QuranPageData = {
  pageNumber: number;
  ayahs: QuranPageAyah[];
};

export const fetchQuranPage = async (pageNumber: number): Promise<QuranPageData> => {
  const data = await getJSON<any>(`https://api.alquran.cloud/v1/page/${pageNumber}/quran-uthmani`);
  return {
    pageNumber: data.data.number,
    ayahs: data.data.ayahs.map((a: any) => ({
      number: a.number,
      text: a.text,
      numberInSurah: a.numberInSurah,
      surah: {
        number: a.surah.number,
        name: a.surah.name,
        englishName: a.surah.englishName,
        englishNameTranslation: a.surah.englishNameTranslation,
        numberOfAyahs: a.surah.numberOfAyahs,
      },
    })),
  };
};
