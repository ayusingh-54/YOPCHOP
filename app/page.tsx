import Link from 'next/link';
import { Foot, Head } from '@/components/chrome';
import { BeforeAfter } from '@/components/before-after';
import { Storyboard } from '@/components/storyboard';
import { PacksGrid } from '@/components/packs-grid';
import { CHECK_MINUTES, PRICE_TEXT } from '@/lib/config';
import { GROUPS, PACKS, UNIQUE_SKILLS } from '@/lib/packs';
import { mediaOf } from '@/lib/media';
import { extrasOf } from '@/lib/extras';
import { packById } from '@/lib/packs';

const FAQ: [string, string][] = [
  ['What exactly do I get?', 'A ZIP file. Inside is one ZIP per skill, a README with the order to install them in, and the licence. Each skill is a folder of instructions and examples (SKILL.md plus reference files) that your AI app reads before it works for you.'],
  ['Which AI apps does it work with?', 'Claude (website and desktop app), ChatGPT through its Skills page, Claude Code, Codex, Cursor and other apps that read Agent Skills. Gemini can use them as Gem knowledge files. The install guide has the steps for each.'],
  ['Do I need a paid AI plan?', 'For Claude, skills need code execution switched on in Settings, which works on any plan. In ChatGPT, Skills may need to be switched on for your workspace. The packs themselves are plain text and need nothing else.'],
  ['Can the skills post for me?', 'They plan and write. A few skills (scheduling, publishing) can post through WoopSocial, a separate service you would sign up to yourself. Everything else works without it.'],
  [`How fast do I get the ZIP?`, `We check every payment by hand and email the pack within ${CHECK_MINUTES} minutes, usually sooner. Between 11 pm and 8 am it can take until the morning.`],
  ['Can I use them for client work?', 'Yes. You can use and change the skills, and sell what you make with them. The LICENSE.txt in each ZIP has the exact terms.'],
  ['What if the payment fails or I upload the wrong screenshot?', 'Nothing is lost. Track your order and we will tell you what we need, or write back to the email we send you.'],
];

export default function Home() {
  const cards = PACKS.map((p) => ({ id: p.id, title: p.title, tagline: p.tagline, group: p.group, count: p.skills.length, media: mediaOf(p.id), isNew: Boolean(p.featured) }));
  const three = packById('3d-explainer-shorts')!, pod = packById('podcast-reels')!;
  const sb = extrasOf(three.id).storyboard!, cmp = extrasOf(pod.id).compare!, m3 = mediaOf(three.id)!;
  return (
    <>
      <Head />
      <main id="main">
        <section className="hero">
          <div className="wrap hero-in">
            <div className="hero-copy">
              <p className="eyebrow">AI skill packs · {PRICE_TEXT} each</p>
              <h1 className="h1">Teach your AI to make <span className="h1-alt">the content.</span></h1>
              <p className="lede">A pack is a set of skills you upload to Claude or ChatGPT once. After that, ask for a Reel from your podcast, a 3D explainer, or a week of posts, and it works like a specialist who knows the format and your voice.</p>
              <div className="cta-row"><Link href="#new" className="btn">See what’s new</Link><Link href="#packs" className="btn btn-ghost">All {PACKS.length} packs</Link></div>
              <dl className="hero-facts">
                <div><dt>{PACKS.length}</dt><dd>packs</dd></div>
                <div><dt>{UNIQUE_SKILLS}</dt><dd>skills</dd></div>
                <div><dt>{CHECK_MINUTES} min</dt><dd>to your inbox</dd></div>
              </dl>
            </div>
            <div className="hero-show">
              <div className="hero-phone">
                <video src={cmp.after.src} poster={cmp.after.poster} autoPlay muted loop playsInline preload="metadata" aria-label="A podcast Reel made with the Podcast Reels pack" />
              </div>
              <Link href={`/packs/${pod.id}`} className="hero-tag hero-tag-a"><small>Made with</small><b>{pod.title}</b></Link>
              <Link href={`/packs/${three.id}`} className="hero-tag hero-tag-b">
                {/* eslint-disable-next-line @next/next/no-img-element -- small local photo */}
                <img src={m3.photo} alt="" /><span><small>New</small><b>{three.title}</b></span>
              </Link>
            </div>
          </div>
        </section>

        <section className="sec feat" id="new">
          <div className="wrap">
            <div className="sec-head"><p className="eyebrow">New</p><h2 className="h2">Two packs that make video</h2></div>
            <article className="spot">
              <div className="spot-copy">
                <h3 className="h3"><Link href={`/packs/${three.id}`}>{three.title}</Link></h3>
                <p className="lede">{three.tagline}. Pick a question everyone has, and one prompt makes the whole 30-second video: the pictures, the narrator, the labels and the sound.</p>
                <ul className="ticks"><li>Five tested ideas at a time</li><li>The full shot-by-shot prompt</li><li>Cheap drafts first, then the final</li></ul>
                <div className="spot-buy"><Link href={`/buy/${three.id}`} className="btn">Buy for {PRICE_TEXT}</Link><Link href={`/packs/${three.id}`} className="link">What’s inside</Link></div>
              </div>
              <Storyboard beats={sb.beats} title={sb.title} />
            </article>
            <article className="spot spot-b">
              <div className="spot-copy">
                <h3 className="h3"><Link href={`/packs/${pod.id}`}>{pod.title}</Link></h3>
                <p className="lede">{pod.tagline}. It finds the best minute, adds camera angles, and puts the key words on screen as they’re said.</p>
                <ul className="ticks"><li>The best 30 to 60 seconds, found for you</li><li>New angles from one camera</li><li>Animated key words and sound</li></ul>
                <div className="spot-buy"><Link href={`/buy/${pod.id}`} className="btn">Buy for {PRICE_TEXT}</Link><Link href={`/packs/${pod.id}`} className="link">What’s inside</Link></div>
              </div>
              <BeforeAfter before={cmp.before} after={cmp.after} />
            </article>
          </div>
        </section>

        <section className="sec how" id="how">
          <div className="wrap">
            <h2 className="h2">From sample to inbox in four steps</h2>
            <ol className="steps">
              <li><b>Pick a pack</b><p>Look at the sample of what it makes and the list of skills inside.</p></li>
              <li><b>Pay {PRICE_TEXT} by UPI</b><p>Scan the QR code with GPay, PhonePe, Paytm or any UPI app.</p></li>
              <li><b>Send the screenshot</b><p>Upload the payment screenshot with your name and email. Takes a minute.</p></li>
              <li><b>Get the ZIP</b><p>We check the payment and email you a download link within {CHECK_MINUTES} minutes.</p></li>
            </ol>
          </div>
        </section>

        <section className="sec" id="packs">
          <div className="wrap">
            <div className="sec-head"><h2 className="h2">The packs</h2><p className="lede">Each pack is a set of skills that work together. New to skills? The Starter Kit sets up the brand profile the writing packs read.</p></div>
            <PacksGrid cards={cards} groups={GROUPS} />
          </div>
        </section>

        <section className="sec inside">
          <div className="wrap inside-in">
            <div>
              <h2 className="h2">What a skill actually is</h2>
              <p className="lede">A skill is a folder of instructions your AI reads before it starts: how a Reel hook works, how long a LinkedIn first line can be, which mistakes to avoid. Without it you get generic AI posts. With it you get a specialist that follows the platform’s rules and your voice.</p>
              <Link href="/install" className="link">Read the install guide</Link>
            </div>
            <pre className="tree" aria-label="Inside a pack ZIP">{`linkedin.zip
├─ README.txt          install order
├─ LICENSE.txt
├─ brand-profile.zip
├─ voice-builder.zip
├─ linkedin-post-writer.zip
│   └─ linkedin-post-writer/
│      ├─ SKILL.md
│      ├─ references/
│      └─ evals/
└─ … 6 more skills`}</pre>
          </div>
        </section>

        <section className="sec" id="questions">
          <div className="wrap narrow">
            <h2 className="h2">Questions</h2>
            <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </div>
        </section>
      </main>
      <Foot />
    </>
  );
}
