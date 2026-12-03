'use client';
// Back on the homepage without the page's own close animation (browser Back, a typed URL): hand the screen
// back to the scene.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { bus } from '@/lib/bus';

export default function SceneSync() {
  const path = usePathname();
  useEffect(() => {
    if (path !== '/' || bus.detailOpen < 0) return;
    bus.detailOpen = -1; bus.detailFull = false; bus.depth = 0;
    document.documentElement.style.overflow = '';
    bus.resumeScene();
  }, [path]);
  return null;
}
