import type { Metadata, Viewport } from 'next';
import { fontVars } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:4320'),
  title: { default: 'Yapchop Skills: AI skill packs for social media, ₹150 each', template: '%s | Yapchop Skills' },
  description: 'Ready-made skill packs that teach Claude, ChatGPT and other AI apps to plan, write and make your social media posts. ₹150 a pack, paid by UPI.',
  openGraph: { siteName: 'Yapchop Skills', type: 'website' },
};
export const viewport: Viewport = { themeColor: '#f6f5f1' };

export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en-IN" className={fontVars} data-scroll-behavior="smooth"><body>{children}</body></html>;
}
