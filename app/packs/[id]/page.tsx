import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Foot, Head } from '@/components/chrome';
import { Frame } from '@/components/frame';
import { CHECK_MINUTES, PRICE_TEXT } from '@/lib/config';
import { GROUPS, PACKS, packById } from '@/lib/packs';
import { BeforeAfter } from '@/components/before-after';
import { LiveMedia } from '@/components/live-media';
import { Storyboard } from '@/components/storyboard';
import { extrasOf } from '@/lib/extras';
import { mediaOf } from '@/lib/media';
import { sampleOf } from '@/lib/samples';

export const generateStaticParams = () => PACKS.map((p) => ({ id: p.id }));
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<'/packs/[id]'>): Promise<Metadata> {
  const p = packById((await params).id);
  return p ? { title: `${p.title} pack`, description: `${p.tagline}. ${p.skills.length} AI skills for Claude, ChatGPT and other AI apps. ${PRICE_TEXT} by UPI.` } : {};
}

/** A file list drawn as a tree. */
const tree = (root: string, items: string[]) => [`${root}.zip`, ...items.map((n, i) => `${i === items.length - 1 ? '└─' : '├─'} ${n}`)].join('\n');

export default async function PackPage({ params }: PageProps<'/packs/[id]'>) {
  const p = packById((await params).id); if (!p) notFound();
  const s = sampleOf(p.id), m = mediaOf(p.id), x = extrasOf(p.id), group = GROUPS.find((g) => g.id === p.group);
  const others = PACKS.filter((o) => o.id !== p.id && o.group === p.group).slice(0, 3);
  const more = others.length < 3 ? [...others, ...PACKS.filter((o) => o.id !== p.id && o.group !== p.group && o.rank < 10)].slice(0, 3) : others;
  const shared = PACKS.filter((o) => o.id !== p.id).length && p.skills.filter((k) => PACKS.some((o) => o.id !== p.id && o.skills.some((x) => x.id === k.id))).length;
  return (
    <>
      <Head />
      <main id="main" className="wrap">
        <p className="crumbs"><Link href="/#packs">Packs</Link> / {group?.label}</p>
        {m && (
          <section className="profile" aria-label={`${p.title} profile`}>
            <div className="cover-wrap">
              <LiveMedia m={m} mode="cover" className="cover" />
              {/* eslint-disable-next-line @next/next/no-img-element -- local photo */}
              <img className="avatar" src={m.photo} alt="" style={{ objectPosition: m.pos }} />
            </div>
            <div className="profile-bar">
              <p className="handle">{group?.label}</p>
              <p className="profile-stats"><b>{p.skills.length}</b> skills · <b>1</b> ZIP · <b>{PRICE_TEXT}</b></p>
            </div>
          </section>
        )}
        <section className="pack-top">
          <div className="fr-holder">
            {x.compare ? (
              <>
                <div className="hero-phone pack-phone"><video src={x.compare.after.src} poster={x.compare.after.poster} autoPlay muted loop playsInline preload="metadata" aria-label="A Reel made with this pack" /></div>
                <p className="video-note">A Reel made with this pack’s workflow.</p>
              </>
            ) : (
              <>
                <Frame id={p.id} video={s.video} poster={s.poster} big />
                <p className="video-note">{s.video ? 'A sample of what this pack helped make.' : 'A sample of what this pack makes, drawn for illustration.'}</p>
              </>
            )}
          </div>
          <div className="pack-copy">
            <div className="pack-meta"><span className="pill">{p.skills.length} skills</span><span className="pill">{group?.label}</span><span className="pill">{x.tools ?? 'Claude · ChatGPT · Claude Code'}</span></div>
            <h1 className="h1" style={{ fontSize: 'clamp(36px, 5vw, 60px)' }}>{p.title}</h1>
            <p className="lede"><strong>{p.tagline}.</strong> {p.blurb}</p>
            <div className="ticket">
              <p className="price">{PRICE_TEXT}<small>One payment, the whole pack, yours to keep.</small></p>
              <Link href={`/buy/${p.id}`} className="btn">Buy this pack</Link>
              <p className="ticket-note">Pay by UPI, upload the screenshot, and the ZIP reaches your email within {CHECK_MINUTES} minutes.</p>
            </div>
          </div>
        </section>

        {x.compare && (
          <section className="sec" style={{ paddingTop: 20 }}>
            <h2 className="h2">Before and after</h2>
            <p className="lede" style={{ marginTop: 10, marginBottom: 26 }}>A one-camera recording, and the Reel this pack’s workflow made from it.</p>
            <BeforeAfter before={x.compare.before} after={x.compare.after} />
          </section>
        )}
        {x.storyboard && m && (
          <section className="sec" style={{ paddingTop: 20 }}>
            <h2 className="h2">How a video is built</h2>
            <p className="lede" style={{ marginTop: 10, marginBottom: 26 }}>Every video follows the same six shots. Click one to see what the camera shows and what the narrator says.</p>
            <Storyboard beats={x.storyboard.beats} title={x.storyboard.title} />
          </section>
        )}

        <section className="sec" style={{ paddingTop: 20 }}>
          <h2 className="h2">The {p.skills.length} skills inside</h2>
          <p className="lede" style={{ marginTop: 10 }}>{x.skillsNote ?? 'In the order you install them. The first ones set up your brand and voice; the rest read them, so every post sounds like you.'}{shared ? ` ${shared} of these are shared core skills that also appear in other packs.` : ''}</p>
          <ol className="skills">
            {p.skills.map((k) => <li key={k.id}><b>{k.name}</b><p>{k.line}</p><code>{k.id}.zip</code></li>)}
          </ol>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <div className="inside-in">
            <div>
              <h2 className="h2">Installing takes about five minutes</h2>
              <p className="lede">Unzip the pack. In Claude, open <b>Customize → Skills</b>, choose <b>Create skill → Upload a skill</b>, and upload each skill ZIP in the order above. Then ask: “{x.firstAsk ?? 'Set up my brand profile.'}”{x.extraFiles?.includes('ANY-CHATBOT-PROMPT.txt') && <> No skills in your app? Paste <b>ANY-CHATBOT-PROMPT.txt</b> into any chat instead.</>}</p>
              <Link href="/install" className="link">Steps for ChatGPT, Claude Code and others</Link>
            </div>
            <pre className="tree" aria-label={`Inside ${p.id}.zip`}>{tree(p.id, ['README.txt', 'LICENSE.txt', ...(x.extraFiles ?? []), ...p.skills.slice(0, 5).map((k) => `${k.id}.zip`), ...(p.skills.length > 5 ? [`… ${p.skills.length - 5} more`] : []), ...(p.own ? ['CREDITS.txt'] : [])])}</pre>
          </div>
        </section>

        <section className="sec" style={{ paddingTop: 0 }}>
          <h2 className="h2">Pairs well with</h2>
          <div className="related">{more.map((o) => <Link key={o.id} href={`/packs/${o.id}`}><b>{o.title}</b><span>{o.tagline}</span></Link>)}</div>
        </section>
      </main>
      <Foot />
    </>
  );
}
