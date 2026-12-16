'use client';
import { useState, type KeyboardEvent, type ReactNode } from 'react';

/** Tabs that follow the ARIA pattern: arrow keys move between them. */
export function InstallTabs({ tabs }: { tabs: { id: string; label: string; body: ReactNode }[] }) {
  const [on, setOn] = useState(tabs[0].id);
  const key = (e: KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === on), d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
    const next = tabs[(i + d + tabs.length) % tabs.length].id; setOn(next); document.getElementById(`tab-${next}`)?.focus();
  };
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Your AI app" onKeyDown={key}>
        {tabs.map((t) => <button key={t.id} id={`tab-${t.id}`} role="tab" aria-selected={on === t.id} aria-controls={`panel-${t.id}`} tabIndex={on === t.id ? 0 : -1} onClick={() => setOn(t.id)}>{t.label}</button>)}
      </div>
      {tabs.map((t) => <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={on !== t.id} className="guide">{t.body}</div>)}
    </>
  );
}
