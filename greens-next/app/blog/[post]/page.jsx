import { notFound } from 'next/navigation';
import { DETAILS, slugIndex } from '@/lib/data';
import { POSTS, postBySlug } from '@/lib/blog';
import DetailShell from '@/components/detail/DetailShell';
import Article from '@/components/detail/Article';

// One page per blog article (/blog/<slug>), opened in the same page panel as the Blog page
export const dynamicParams = false;
export function generateStaticParams() { return POSTS.map(p => ({ post: p.slug })); }

export async function generateMetadata({ params }) {
  const { post } = await params, p = postBySlug(post); if (!p) return {};
  const title = `${p.title} | Greens Media Blog`, url = '/blog/' + p.slug;
  return { title, description: p.desc, alternates: { canonical: url },
    openGraph: { title, description: p.desc, url, siteName: 'Greens Media', type: 'article', images: [p.img] } };
}

export default async function Page({ params }) {
  const { post } = await params, p = postBySlug(post);
  if (!p) notFound();
  const i = slugIndex('blog');
  return <DetailShell index={i}><Article post={p} /></DetailShell>;
}
