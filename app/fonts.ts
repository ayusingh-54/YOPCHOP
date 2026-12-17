import { Anek_Latin, IBM_Plex_Mono, Mukta } from 'next/font/google';

/*
  Both main faces come from Ek Type, an Indian type foundry: an Indian shop set in Indian type.
  Anek Latin: display and labels, used condensed (wdth 75–90). Mukta: body text, open and easy to read on phones.
  IBM Plex Mono: only for file names, codes and the UPI ID.
*/
const anek = Anek_Latin({ subsets: ['latin'], axes: ['wdth'], variable: '--f-display', display: 'swap' });
const mukta = Mukta({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-body', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '600'], variable: '--f-mono', display: 'swap' });
export const fontVars = [anek, mukta, mono].map((f) => f.variable).join(' ');
