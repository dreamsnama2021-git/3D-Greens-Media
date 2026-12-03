'use client';
// Back on the homepage without the page's own close animation (browser Back, a typed URL): hand the screen
// back to the scene. Also turns old links from the previous site (/#/social-media) into the real page URL.
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { bus } from '@/lib/bus';
import { DETAILS } from '@/lib/data';

export default function SceneSync() {
  const path = usePathname(), router = useRouter();
  useEffect(() => {
    const m = location.hash.match(/^#\/([\w-]+)/);
    if (m && DETAILS.some(d => d.slug === m[1])) router.replace('/' + m[1], { scroll: false });
  }, []);
  useEffect(() => {
    if (path !== '/' || bus.detailOpen < 0) return;
    bus.detailOpen = -1; bus.detailFull = false; bus.depth = 0;
    document.documentElement.style.overflow = '';
    bus.resumeScene();
  }, [path]);
  return null;
}
