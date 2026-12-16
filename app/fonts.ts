import { Anybody, Hanken_Grotesk, JetBrains_Mono } from 'next/font/google';

const anybody = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--f-display' });
const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--f-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--f-mono' });
export const fontVars = [anybody, hanken, mono].map((f) => f.variable).join(' ');
