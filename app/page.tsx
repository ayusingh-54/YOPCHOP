import Link from 'next/link';
import { Foot, Head } from '@/components/chrome';
import { Frame } from '@/components/frame';
import { PacksGrid } from '@/components/packs-grid';
import { CHECK_MINUTES, PRICE_TEXT } from '@/lib/config';
import { GROUPS, PACKS, UNIQUE_SKILLS } from '@/lib/packs';
import { mediaOf } from '@/lib/media';
import { sampleOf } from '@/lib/samples';

const FAQ: [string, string][] = [
  ['What exactly do I get?', 'A ZIP file. Inside is one ZIP per skill, a README with the order to install them in, and the licence. Each skill is a folder of instructions and examples (SKILL.md plus reference files) that your AI app reads before it works for you.'],
  ['Which AI apps does it work with?', 'Claude (website and desktop app), ChatGPT through its Skills page, Claude Code, Codex, Cursor and other apps that read Agent Skills. Gemini can use them as Gem knowledge files. The install guide has the steps for each.'],
  ['Do I need a paid AI plan?', 'For Claude, skills need code execution switched on in Settings, which works on any plan. In ChatGPT, Skills may need to be switched on for your workspace. The packs themselves are plain text and need nothing else.'],
  ['Can the skills post for me?', 'They plan and write. A few skills (scheduling, publishing) can post through WoopSocial, a separate service you would sign up to yourself. Everything else works without it.'],
  [`How fast do I get the ZIP?`, `We check every payment by hand and email the pack within ${CHECK_MINUTES} minutes, usually sooner. Between 11 pm and 8 am it can take until the morning.`],
  ['Is this the same as the free open-source skills?', 'For most packs, yes: the skills come from the open-source Social Media Skills project (MIT licence), and you are free to get them from there yourself. What you pay for is the curated pack, the plain-language guide, the samples and delivery to your inbox. Packs marked “Written by Yapchop”, like 3D Explainer Shorts, are our own work and are only available here.'],
  ['What if the payment fails or I upload the wrong screenshot?', 'Nothing is lost. Track your order and we will tell you what we need, or write back to the email we send you.'],
];

export default function Home() {
  const card = (id: string) => { const s = sampleOf(id); return <Frame id={id} video={s.video} poster={s.poster} />; };
  const cards = PACKS.map((p) => ({ id: p.id, title: p.title, tagline: p.tagline, group: p.group, count: p.skills.length, media: mediaOf(p.id) }));
  return (
    <>
      <Head />
      <main id="main">
        <section className="hero">
          <div className="wrap hero-in">
            <div className="hero-copy">
              <h1 className="h1">Skill packs that make your AI <span className="h1-alt">post like you.</span></h1>
              <p className="lede">Upload a pack to Claude or ChatGPT, then ask for a week of posts, a Reel script or a thumbnail plan. It already knows the platform, the format and your voice. {PACKS.length} packs, {UNIQUE_SKILLS} skills, {PRICE_TEXT} a pack by UPI.</p>
              <div className="cta-row"><Link href="#packs" className="btn">See the {PACKS.length} packs</Link><Link href="#how" className="btn btn-ghost">How buying works</Link></div>
            </div>
            <div className="fan" aria-label="Samples of what the packs make">
              <div className="fan-a">{card('linkedin')}</div>
              <div className="fan-b">{card('instagram-and-reels')}</div>
              <div className="fan-c">{card('youtube')}</div>
            </div>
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
            <div className="sec-head"><h2 className="h2">The packs</h2><p className="lede">Each pack is a set of skills that work together. Point at a pack to see it move. New to this? Start with the Starter Kit: it sets up the brand profile every other skill reads.</p></div>
            <PacksGrid cards={cards} groups={GROUPS} price={PRICE_TEXT} />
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
