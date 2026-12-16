import type { Metadata } from 'next';
import Link from 'next/link';
import { Foot, Head } from '@/components/chrome';
import { CHECK_MINUTES, LINK_DAYS, LINK_USES, PRICE_TEXT } from '@/lib/config';

export const metadata: Metadata = { title: 'Terms and refunds' };

export default function Terms() {
  return (
    <>
      <Head />
      <main id="main" className="wrap narrow prose" style={{ padding: '40px 0 20px' }}>
        <h1 className="h1" style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>Terms and refunds</h1>
        <p className="lede">The short version: you pay {PRICE_TEXT} per pack by UPI, we check the payment by hand and email you a download link. If we can’t deliver, you get your money back.</p>

        <h2>What you’re buying</h2>
        <p>A ZIP file of AI skills (text instructions and examples) for the pack you choose, plus our install guide. The skills come from the open-source Social Media Skills project by Frank Heijdenrijk and are licensed under the MIT licence, included in every ZIP. That licence lets you use, copy and change them, including for client work. The same skills are also available free from their public source; you’re paying for the curated pack, the guide, the samples and delivery.</p>
        <p>Packs marked “Written by Yapchop” (currently 3D Explainer Shorts) are our own work and come with the Yapchop Pack Licence in the ZIP instead: you may use and change them and sell the videos you make with them, but you may not share, resell or publish the pack or its prompts.</p>

        <h2>Payment and delivery</h2>
        <ul>
          <li>Payment is by UPI only. Send exactly {PRICE_TEXT} and upload a screenshot of the success screen.</li>
          <li>We aim to email your link within {CHECK_MINUTES} minutes. Orders placed between 11 pm and 8 am IST may be sent in the morning.</li>
          <li>The link works for {LINK_DAYS} days and {LINK_USES} downloads. If it runs out, reply to our email and we’ll send a new one.</li>
        </ul>

        <h2>Refunds</h2>
        <ul>
          <li>If we can’t deliver your pack within 24 hours of a confirmed payment, we refund the full amount to the UPI account that paid.</li>
          <li>If you paid twice for the same pack by mistake, we refund the extra payment.</li>
          <li>If a file is broken, we replace it. Because the packs are digital and can’t be returned, we don’t refund a pack that was delivered and works.</li>
          <li>If we can’t match your payment, we email you to ask for details before deciding anything.</li>
        </ul>

        <h2>No promises about results</h2>
        <p>The skills help an AI app write and plan better. We can’t promise followers, views or sales, and the AI app you use (Claude, ChatGPT or another) is run by its own company under its own terms.</p>

        <h2>Your information</h2>
        <p>We keep your name, email, order and payment screenshot to deliver the pack and handle questions about it. We don’t sell them or add you to a mailing list. Ask us to delete your details at any time by replying to one of our emails.</p>

        <p><Link href="/#packs">Back to the packs</Link></p>
      </main>
      <Foot />
    </>
  );
}
