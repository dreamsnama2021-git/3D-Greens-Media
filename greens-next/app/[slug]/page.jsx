import { notFound } from 'next/navigation';
import { CARDS, DETAILS, SITE, slugIndex } from '@/lib/data';
import DetailPage from '@/components/detail/DetailPage';

export const dynamicParams = false;
export function generateStaticParams() { return DETAILS.map(d => ({ slug: d.slug })); }

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const i = slugIndex(slug); if (i < 0) return {};
  const d = DETAILS[i];
  const title = d.seo ? d.seo.title : `${CARDS[i].title} | Greens Media — Digital Marketing Agency in Mumbai`;
  const description = d.seo ? d.seo.desc : d.sub || SITE.desc;
  return { title, description, alternates: { canonical: '/' + slug }, openGraph: { title, description, url: '/' + slug, siteName: 'Greens Media' } };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const i = slugIndex(slug);
  if (i < 0) notFound();
  return <DetailPage index={i} />;
}
