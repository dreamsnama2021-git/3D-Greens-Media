'use client';
// Previous / Next picker at the bottom of a page
import PageNav from '@/components/PageNav';
import { useDetail } from './DetailShell';

export default function EndNav({ index }) {
  const { go, close } = useDetail();
  return <PageNav index={index} onGo={go} onHome={close} />;
}
