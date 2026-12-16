import type { Metadata } from 'next';
import Link from 'next/link';
import { Foot, Head } from '@/components/chrome';
import { InstallTabs } from '@/components/install-tabs';

export const metadata: Metadata = { title: 'Install guide', description: 'How to add a Yapchop skill pack to Claude, ChatGPT, Claude Code, Cursor and Gemini.' };

const tabs = [
  { id: 'claude', label: 'Claude', body: <>
    <p className="lede">Works on claude.ai and the Claude desktop app, on any plan. About five minutes.</p>
    <ol>
      <li>In Claude, open <b>Settings → Capabilities</b> and turn on <b>Code execution and file creation</b>. Skills need it. On a Team or Enterprise plan your admin may have to switch it on.</li>
      <li>Unzip the pack you downloaded. Inside you’ll find <kbd>README.txt</kbd> and one ZIP for each skill. Leave those skill ZIPs zipped.</li>
      <li>Go to <b>Customize → Skills</b>, then press <b>+</b> → <b>Create skill</b> → <b>Upload a skill</b>.</li>
      <li>Upload the skill ZIPs one at a time, in the order listed in <kbd>README.txt</kbd>. Wait for each to appear before adding the next: there’s no bulk upload.</li>
      <li>Check every skill is switched on, open a new chat and say <b>“Set up my brand profile.”</b></li>
    </ol>
    <p className="note note-blue">If Claude says the upload is invalid, you probably uploaded the whole pack ZIP. Unzip it first and upload the smaller skill ZIPs inside.</p>
  </> },
  { id: 'chatgpt', label: 'ChatGPT', body: <>
    <p className="lede">Uses ChatGPT’s Skills page, not Project files.</p>
    <ol>
      <li>Unzip the pack. Each ZIP inside is one complete skill.</li>
      <li>Open <b>Skills</b> in ChatGPT and choose <b>Create → Upload from your computer</b>.</li>
      <li>Upload one skill ZIP, wait for ChatGPT to check it, and repeat for the others in the <kbd>README.txt</kbd> order.</li>
      <li>Ask for what you want and ChatGPT picks the right skill, or type <kbd>@</kbd> in the message box to choose one yourself.</li>
    </ol>
    <p className="note note-blue">On Business and Enterprise plans an admin may need to allow Skills for your workspace.</p>
  </> },
  { id: 'code', label: 'Claude Code, Cursor and others', body: <>
    <p className="lede">Coding agents read skill folders from disk. Each skill ZIP holds one folder with a <kbd>SKILL.md</kbd> inside; unzip them into your agent’s skills folder.</p>
    <p><b>Claude Code</b> looks in <kbd>~/.claude/skills/</kbd> for every project, or <kbd>.claude/skills/</kbd> inside one project. On Windows (PowerShell), from the folder with your download:</p>
    <pre>{`Expand-Archive yapchop-linkedin.zip -DestinationPath pack
Get-ChildItem pack\\*\\*.zip | ForEach-Object { Expand-Archive $_ -DestinationPath "$HOME\\.claude\\skills" -Force }`}</pre>
    <p>On macOS or Linux:</p>
    <pre>{`unzip yapchop-linkedin.zip -d pack
for z in pack/*/*.zip; do unzip -o "$z" -d ~/.claude/skills; done`}</pre>
    <p>Start a new session and the skills are there. <b>Cursor, Codex, Windsurf, Gemini CLI</b> and other apps that support Agent Skills take the same folders: unzip them wherever that app’s docs say it reads skills from.</p>
  </> },
  { id: 'gemini', label: 'Gemini', body: <>
    <p className="lede">Gemini has no skill upload yet, so you load a skill into a Gem as knowledge files.</p>
    <ol>
      <li>Unzip the pack, then unzip the skill you want.</li>
      <li>In Gemini open <b>Gem manager → New Gem</b> and name it after the skill.</li>
      <li>Under <b>Knowledge</b>, upload <kbd>SKILL.md</kbd> and the files from its <kbd>references</kbd> folder.</li>
      <li>In the Gem’s instructions write: “Read SKILL.md first and follow it. Use the reference files when it tells you to.”</li>
    </ol>
    <p className="note">A Gem holds 10 files, so it’s one Gem per skill and the bigger skills won’t fit whole. If you can, use Claude or ChatGPT instead.</p>
  </> },
];

export default function Install() {
  return (
    <>
      <Head />
      <main id="main" className="wrap narrow" style={{ padding: '40px 0 20px' }}>
        <h1 className="h1" style={{ fontSize: 'clamp(36px, 5vw, 56px)' }}>Install guide</h1>
        <p className="lede" style={{ margin: '16px 0 28px' }}>Your pack arrives as one ZIP. Pick the app you use.</p>
        <InstallTabs tabs={tabs} />
        <section className="prose" style={{ marginTop: 40 }}>
          <h2>First three things to ask</h2>
          <ol>
            <li><b>“Set up my brand profile.”</b> It asks about your business, audience and tone, then saves the answers. Every other skill reads them.</li>
            <li><b>“Build my voice from these posts:”</b> and paste five or more things you’ve written. From then on, drafts sound like you.</li>
            <li>Then ask for real work: <b>“Plan next week’s Instagram posts”</b>, <b>“Write a LinkedIn post about our new hire”</b>, <b>“Script a 30-second Reel about our sale.”</b></li>
          </ol>
          <h2>Good to know</h2>
          <ul>
            <li>Use one chat (or one Project) per brand, so the profile stays with the right business.</li>
            <li>Packs share their core skills. If you buy a second pack, skip the skills you already installed.</li>
            <li>A few skills can schedule posts through WoopSocial, a separate service with its own account. All the others work without it.</li>
          </ul>
          <p>Stuck? Reply to the email your pack came in and tell us which app you use. <Link href="/#packs">Back to the packs</Link></p>
        </section>
      </main>
      <Foot />
    </>
  );
}
