import './globals.css';
import HomeScene from '@/components/home/HomeScene';
import Switches from '@/components/Switches';
import SceneSync from '@/components/SceneSync';
import { SITE } from '@/lib/data';

export const metadata = {
  metadataBase: new URL('https://www.greensmedia.co.in'),
  title: SITE.title,
  description: SITE.desc,
};
export const viewport = { width: 'device-width', initialScale: 1 };

const FONTS = 'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500&family=Exo+2:wght@200;300;400;600&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=Manrope:wght@500;700;800&family=Oswald:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap';

// The homepage scene lives here so it stays mounted: pages (routes) open over it and close back into it.
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href={FONTS} rel="stylesheet" />
      </head>
      <body className="home-v2">{/* the homepage shows the rotating sapphire chess King & Queen (the glowing-spine option was removed) */}
        <HomeScene />
        {children}
        <Switches />
        <SceneSync />
      </body>
    </html>
  );
}
