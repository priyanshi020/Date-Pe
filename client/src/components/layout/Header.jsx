function badgeFor({ status, info }) {
  if (status === 'loading') return { text: 'checking…', tone: '' };
  if (status === 'offline') return { text: 'server offline', tone: '' };
  if (info.ai) return { text: `AI vision on (${info.provider})`, tone: 'on' };
  return { text: 'Quality-only mode (no GEMINI_API_KEY)', tone: 'off' };
}

export function Header({ health }) {
  const badge = badgeFor(health);

  return (
    <header className="top">
      <div className="brand">
        <span className="logo">♥</span> DatePe
      </div>
      <span className={`badge ${badge.tone}`.trim()}>{badge.text}</span>
    </header>
  );
}
