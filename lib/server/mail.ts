import 'server-only';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import nodemailer, { type Transporter } from 'nodemailer';
import { CHECK_MINUTES, LINK_DAYS, LINK_USES, PRICE_TEXT, siteUrl } from '@/lib/config';
import { packById } from '@/lib/packs';
import type { Order } from './db';
import { PRIVATE } from './db';

/**
 * Sends email through the SMTP server in .env.local. Until that is set, each email is saved as an HTML file in
 * private/outbox so the whole order flow can be tried without sending anything.
 */
/** Gmail shows app passwords as four groups of four letters; the spaces are not part of the password. */
const smtpPass = () => (process.env.SMTP_PASS ?? '').replace(/\s+/g, '');
export const mailReady = () => Boolean(process.env.SMTP_HOST?.trim() && process.env.SMTP_USER?.trim() && smtpPass());
let transport: Transporter | null = null;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function send(to: string, subject: string, html: string, text: string, replyTo?: string) {
  if (!mailReady()) {
    // Vercel has no disk to keep files on: note it in the logs instead. The admin page shows download links to copy.
    if (process.env.VERCEL) { console.log(`[mail not set up] would send "${subject}" to ${to.replace(/^(.{2})[^@]*/, '$1•••')}`); return { saved: null }; }
    const dir = join(PRIVATE, 'outbox'); mkdirSync(dir, { recursive: true });
    const file = join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}-${to.replace(/[^a-z0-9@._-]/gi, '_')}.html`);
    writeFileSync(file, `<!-- To: ${esc(to)}\n     Subject: ${esc(subject)} -->\n${html}`);
    return { saved: file };
  }
  const port = Number(process.env.SMTP_PORT || 465);
  transport ??= nodemailer.createTransport({ host: process.env.SMTP_HOST!.trim(), port, secure: port === 465, auth: { user: process.env.SMTP_USER!.trim(), pass: smtpPass() } });
  await transport.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject, html, text, replyTo });
  return { sent: true };
}

/** One plain layout for every email: works in Gmail, dark mode and phones. */
function layout(title: string, body: string, button?: { href: string; label: string }) {
  return `<!doctype html><html><body style="margin:0;background:#eceef6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#15182b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:540px;background:#ffffff;border-radius:16px" cellpadding="0" cellspacing="0"><tr><td style="padding:28px 28px 8px">
<p style="margin:0 0 18px;font-size:20px;font-weight:800;letter-spacing:-0.5px">yap<span style="color:#3442e8">chop</span> <span style="font-size:11px;background:#ffb627;padding:3px 6px;border-radius:4px;letter-spacing:1px">SKILLS</span></p>
<h1 style="margin:0 0 14px;font-size:22px;line-height:1.25">${title}</h1>
<div style="font-size:15px;line-height:1.6;color:#2c3050">${body}</div>
${button ? `<p style="margin:24px 0 8px"><a href="${esc(button.href)}" style="display:inline-block;background:#ffb627;color:#15182b;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:999px;border:2px solid #15182b">${esc(button.label)}</a></p>` : ''}
</td></tr><tr><td style="padding:18px 28px 26px;font-size:12px;line-height:1.5;color:#7c819c"><a href="${siteUrl()}" style="color:#7c819c">${esc(siteUrl().replace(/^https?:\/\//, ''))}</a></td></tr></table>
</td></tr></table></body></html>`;
}
const statusUrl = (o: Order) => `${siteUrl()}/order/${o.id}?k=${o.key}`;
const title = (o: Order) => packById(o.pack)?.title ?? o.pack;

export const mail = {
  /** To the buyer, right after they send the screenshot. */
  received: (o: Order) => send(o.email, `We got your order ${o.id}`, layout(`Thanks, ${esc(o.name.split(' ')[0])}. We’re checking your payment.`,
    `<p>Order <b>${o.id}</b>: ${esc(title(o))} pack, ${PRICE_TEXT}.</p><p>We check every payment by hand. Your download link will arrive at this address within ${CHECK_MINUTES} minutes, usually sooner. Orders placed late at night are sent in the morning.</p>`,
    { href: statusUrl(o), label: 'Track your order' }), `Order ${o.id}: ${title(o)} pack, ${PRICE_TEXT}. We check every payment by hand and email your download link within ${CHECK_MINUTES} minutes. Track it: ${statusUrl(o)}`),

  /** To the shop owner, so nobody waits for a check. */
  newOrder: (o: Order) => process.env.ADMIN_EMAIL ? send(process.env.ADMIN_EMAIL, `New order ${o.id}: ${title(o)} (${PRICE_TEXT})`, layout(`New order to check: ${o.id}`,
    `<p><b>${esc(title(o))}</b> for ${esc(o.name)} &lt;${esc(o.email)}&gt;${o.utr ? `<br>UPI reference: <b>${esc(o.utr)}</b>` : ''}</p><p>Match the screenshot against your UPI app, then send the pack.</p>`,
    { href: `${siteUrl()}/admin`, label: 'Open orders' }), `New order ${o.id}: ${title(o)} for ${o.name} <${o.email}>. ${siteUrl()}/admin`, o.email) : Promise.resolve(null),

  /** The pack itself. */
  ready: (o: Order, link: string) => send(o.email, `Your ${title(o)} pack is ready`, layout(`Your ${esc(title(o))} pack is ready`,
    `<p>Payment confirmed for order <b>${o.id}</b>. Download your ZIP with the button below.</p><p>The link works for ${LINK_DAYS} days and up to ${LINK_USES} downloads. Save the ZIP somewhere safe.</p><p><b>Next:</b> unzip it, then upload each skill ZIP to Claude (Customize → Skills → Create skill) in the order listed in README.txt. Step-by-step guide for every app: <a href="${siteUrl()}/install" style="color:#3442e8">${esc(siteUrl().replace(/^https?:\/\//, ''))}/install</a></p>`,
    { href: link, label: 'Download the ZIP' }), `Payment confirmed for order ${o.id}. Download your ${title(o)} pack: ${link}\nThe link works for ${LINK_DAYS} days and up to ${LINK_USES} downloads. Install guide: ${siteUrl()}/install`),

  /** From the admin page, to check the email settings work. */
  test: (to: string) => send(to, 'Test email from Yapchop Skills', layout('Email is working',
    `<p>This test was sent from the admin page. New-order alerts will arrive at this address, and buyers will get their download links from it.</p>`,
    { href: `${siteUrl()}/admin`, label: 'Open orders' }), `Email is working. New-order alerts will arrive at this address. ${siteUrl()}/admin`),

  /** When the payment cannot be matched. */
  problem: (o: Order) => send(o.email, `About your order ${o.id}`, layout('We couldn’t confirm your payment yet',
    `<p>Order <b>${o.id}</b> (${esc(title(o))} pack).</p><p>${esc(o.note)}</p><p>Reply to this email with a clearer screenshot or the 12-digit UPI reference number and we’ll send your pack as soon as it matches.</p>`,
    { href: statusUrl(o), label: 'See your order' }), `Order ${o.id}: we couldn't confirm your payment yet. ${o.note} Reply with a clearer screenshot or the 12-digit UPI reference number. ${statusUrl(o)}`),
};
