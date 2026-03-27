import SurahList from '../components/SurahList'
import { headers } from 'next/headers'

export default async function HomePage() {
  const headersList = headers()
  const host = headersList.get('host') || 'localhost:3000'
  const protocol = process.env.NODE_ENV === 'production' ? 'https' : 'http'
  const res = await fetch(`${protocol}://${host}/api/surahs`, {
    cache: 'force-cache',
  });
  const surahs = await res.json();

  return <SurahList initialSurahs={surahs} />;
}
