import type { ReactNode } from 'react';

/**
 * The sample frame: a still of the kind of thing a pack makes, drawn in HTML so it is sharp at any size.
 * When public/samples/<pack>.mp4 exists, the video plays instead (see samples.ts).
 * Everything here is an example, labelled as one. No numbers here are claims about results.
 */
export function Frame({ id, video, poster, big = false }: { id: string; video?: string | null; poster?: string | null; big?: boolean }) {
  return (
    <div className={`fr${big ? ' fr-big' : ''}`} data-k={id}>
      {video ? <video className="fr-vid" src={video} poster={poster ?? undefined} muted loop playsInline autoPlay controls={big} preload="metadata" aria-label="Sample video" /> : <div className="fr-in" aria-hidden="true">{SAMPLES[id] ?? <Fallback />}</div>}
      <span className="fr-tag">{video ? 'Sample video' : 'Sample'}</span>
    </div>
  );
}

const Av = ({ c = 'a', t }: { c?: string; t: string }) => <i className={`av av-${c}`}>{t}</i>;
const Head = ({ who, sub, c }: { who: string; sub: string; c?: string }) => <div className="fh"><Av c={c} t={who.charAt(0)} /><div><b>{who}</b><small>{sub}</small></div></div>;
const Fallback = () => <div className="s-plain"><b>Sample coming soon</b></div>;

const SAMPLES: Record<string, ReactNode> = {
  starter: (
    <div className="s-doc">
      <small className="s-eyebrow">brand-profile.md</small>
      <h4>Kulhad Co.</h4>
      <p className="s-muted">Small-batch chai from Jaipur, sold online.</p>
      <dl>
        <dt>Talks to</dt><dd>Office workers who miss real chai</dd>
        <dt>Sounds like</dt><dd>Warm, a little cheeky, never preachy</dd>
        <dt>Never says</dt><dd>“Game-changer”, “elevate”</dd>
      </dl>
      <div className="chips"><span>Behind the stove</span><span>Chai science</span><span>Customer cups</span></div>
    </div>
  ),
  'writing-essentials': (
    <div className="s-post">
      <Head who="Riya Mehta" sub="Founder · 2h" c="b" />
      <p className="s-hook">I lost 3 clients in one week.</p>
      <p>Not because the work was bad. Because I replied to every message within ten minutes, and they learned I had no other clients.</p>
      <p className="s-more">…see more</p>
      <div className="s-react"><span>142 reactions</span><span>38 comments</span></div>
    </div>
  ),
  'content-calendar-and-planning': (
    <div className="s-cal">
      <small className="s-eyebrow">Week of 6 January</small>
      {[['Mon', 'Carousel', 'How we roast', 'p1'], ['Tue', 'Reel', 'Morning rush', 'p2'], ['Wed', 'Text', 'Founder note', 'p3'], ['Thu', 'Reel', 'Customer cup', 'p2'], ['Fri', 'Story', 'Poll: masala or adrak', 'p4'], ['Sat', '—', 'Rest', 'p0'], ['Sun', 'Live', 'Sunday brew', 'p1']].map(([d, f, t, c]) => (
        <div key={d} className={`cal-row ${c}`}><b>{d}</b><span>{f}</span><em>{t}</em></div>
      ))}
    </div>
  ),
  'video-creation': (
    <div className="s-reel s-dark">
      <div className="reel-face" />
      <div className="reel-script"><small>SCRIPT · 0:00–0:03</small><p>“Your first three seconds decide everything.”</p></div>
      <p className="reel-cap">Your first <mark>three seconds</mark></p>
      <div className="reel-bar"><i style={{ width: '18%' }} /></div>
    </div>
  ),
  '3d-explainer-shorts': (
    <div className="s-reel s-dark xr">
      <div className="xr-glass"><i className="xr-coil" /><i className="xr-ring" /></div>
      <p className="xr-label"><span>COIL</span></p>
      <div className="reel-script"><small>SHOT 2 · 0:04–0:09</small><p>“Under the glass sits a flat coil of copper wire.”</p></div>
      <div className="reel-bar"><i style={{ width: '30%' }} /></div>
    </div>
  ),
  'instagram-and-reels': (
    <div className="s-reel">
      <div className="reel-face warm" />
      <p className="reel-big">3 mistakes<br />killing your<br /><mark>reach</mark></p>
      <div className="reel-side"><span>♥</span><span>💬</span><span>➤</span></div>
      <p className="reel-user">@kulhad.co · Original audio</p>
    </div>
  ),
  tiktok: (
    <div className="s-reel s-dark">
      <div className="reel-face cool" />
      <p className="reel-top">POV: you posted daily<br />for 30 days</p>
      <p className="reel-cap">and nobody <mark>told you this</mark></p>
      <div className="reel-bar"><i style={{ width: '62%' }} /></div>
    </div>
  ),
  youtube: (
    <div className="s-yt">
      <div className="yt-thumb"><span className="yt-face" /><b>I tried<br /><mark>every</mark><br />AI tool</b><i>12:48</i></div>
      <div className="yt-meta"><Av c="c" t="S" /><div><b>I tried every AI video tool so you don’t have to</b><small>Studio Saanjh · sample title</small></div></div>
      <div className="yt-thumb ghost"><b>Next video</b></div>
    </div>
  ),
  linkedin: (
    <div className="s-post">
      <Head who="Arjun Rao" sub="Product lead · 1d" c="c" />
      <p className="s-hook">We cut our weekly meeting from 60 minutes to 15.</p>
      <p>Here is the one rule that did it, and the two people who hated it at first:</p>
      <p className="s-more">…see more</p>
      <div className="s-react"><span>Like</span><span>Comment</span><span>Repost</span></div>
    </div>
  ),
  'x-twitter': (
    <div className="s-thread">
      {[['I studied 50 viral posts this month.', 'Here is what they all had in common 🧵'], ['1/ The first line is a number or a claim.', 'Never a greeting.'], ['2/ They say one thing.', 'Not three things badly.']].map(([a, b], i) => (
        <div key={i} className="th-post"><Av c={i ? 'b' : 'a'} t="N" /><div><b>Neha <small>@neha.writes</small></b><p>{a}<br />{b}</p></div></div>
      ))}
    </div>
  ),
  threads: (
    <div className="s-thread soft">
      <div className="th-post"><Av c="d" t="K" /><div><b>kabir.makes</b><p>Unpopular opinion: you don’t need a content calendar. You need one thing you’re curious about every week.</p><small className="s-muted">48 replies</small></div></div>
      <div className="th-post reply"><Av c="a" t="M" /><div><b>meera.d</b><p>Agree, but the calendar is what stops me skipping weeks 😅</p></div></div>
      <div className="th-post reply"><Av c="b" t="K" /><div><b>kabir.makes</b><p>Fair. Then make the calendar about questions, not topics.</p></div></div>
    </div>
  ),
  facebook: (
    <div className="s-post">
      <div className="fb-group"><b>Home Bakers of Pune</b><small>Private group · 12.4k members</small></div>
      <Head who="Shalini K." sub="Admin · Pinned" c="d" />
      <p className="s-hook">Weekend challenge: show us your first-ever bake 🍞</p>
      <p>Best photo gets featured on Monday. Ugly ones especially welcome.</p>
      <div className="s-react"><span>326 comments</span></div>
    </div>
  ),
  pinterest: (
    <div className="s-pin">
      <div className="pin-img"><b>12 small<br />balcony ideas</b><small>under ₹2,000</small></div>
      <div className="pin-img short" />
      <div className="pin-img short alt" />
      <p className="pin-cap">Small balcony garden ideas for rented flats</p>
    </div>
  ),
  'visual-design': (
    <div className="s-quote">
      <span className="q-mark">“</span>
      <p>Post less.<br />Say <mark>more.</mark></p>
      <small>— Kulhad Co., Monday notes</small>
      <div className="q-swatch"><i /><i /><i /><i /></div>
    </div>
  ),
  'ai-voice-and-music': (
    <div className="s-audio">
      <small className="s-eyebrow">Voiceover · warm, unhurried</small>
      <p>“Every cup starts at four in the morning.”</p>
      <div className="wave">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ height: `${18 + Math.round(Math.abs(Math.sin(i * 1.7) * 62))}%` }} />)}</div>
      <div className="tracks"><span>▶ Intro sting · 4s</span><span>▶ Bed: morning lo-fi · 0:30</span></div>
    </div>
  ),
  'growth-and-engagement': (
    <div className="s-dm">
      <small className="s-eyebrow">Comments → DMs</small>
      <div className="bub them">Is this available in Bangalore?</div>
      <div className="bub me">Yes! We ship across India in 3–4 days. Want the link to the masala box?</div>
      <div className="bub them">Please 🙏</div>
      <div className="bub me">Sent ✨ Tell me how the first cup goes.</div>
    </div>
  ),
  'analytics-and-optimization': (
    <div className="s-stats">
      <small className="s-eyebrow">Monthly report · example</small>
      <svg viewBox="0 0 200 80" className="chart"><polyline points="0,70 25,64 50,66 75,52 100,48 125,36 150,40 175,22 200,14" /><line x1="0" y1="79" x2="200" y2="79" /></svg>
      <div className="kpis"><div><b>Saves</b><span>up</span></div><div><b>Shares</b><span>up</span></div><div><b>Reach</b><span>flat</span></div></div>
      <p className="s-muted">Next month: more carousels, fewer quote posts.</p>
    </div>
  ),
  'agency-starter': (
    <div className="s-fan">
      <div className="fan-src"><small>1 client video</small><b>“Why we stopped discounting”</b></div>
      <div className="fan-out">{['Reel', 'LinkedIn post', 'Thread', 'Carousel', 'Short'].map((t) => <span key={t}>{t}</span>)}</div>
      <p className="s-muted">One idea, five native posts, one approval link.</p>
    </div>
  ),
};
