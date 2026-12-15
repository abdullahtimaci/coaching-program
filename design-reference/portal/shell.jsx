// Shell: sidebar, top bar, shared primitives
const { useState, useEffect, useMemo, useRef } = React;

const Icon = ({ name, size = 18 }) => {
  const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'home': return <svg {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>;
    case 'book': return <svg {...p}><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/></svg>;
    case 'users': return <svg {...p}><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.8c2 .7 3.2 2.5 3.6 5.2"/></svg>;
    case 'tool': return <svg {...p}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>;
    case 'award': return <svg {...p}><circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 7 5-3 5 3-1.5-7"/></svg>;
    case 'search': return <svg {...p}><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>;
    case 'arrow': return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6"/></svg>;
    case 'back': return <svg {...p}><path d="M19 12H5M11 6l-6 6 6 6"/></svg>;
    case 'check': return <svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>;
    case 'play': return <svg {...p}><path d="M7 5l12 7-12 7z"/></svg>;
    case 'cal': return <svg {...p}><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>;
    case 'plus': return <svg {...p}><path d="M12 5v14M5 12h14"/></svg>;
    case 'close': return <svg {...p}><path d="M6 6l12 12M18 6L6 18"/></svg>;
    case 'trend': return <svg {...p}><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>;
    case 'funnel': return <svg {...p}><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>;
    case 'chat': return <svg {...p}><path d="M4 5h16v11H9l-5 4z"/></svg>;
    case 'id': return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5.5 16.5c.6-1.6 2-2.5 3.5-2.5s2.9.9 3.5 2.5M15 10h3M15 13h3"/></svg>;
    case 'copy': return <svg {...p}><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>;
    case 'lock': return <svg {...p}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>;
    default: return null;
  }
};

const NAV = [
  { id: 'today', label: 'Today', icon: 'home' },
  { id: 'curriculum', label: 'Curriculum', icon: 'book' },
  { id: 'clients', label: 'Clients', icon: 'users' },
  { id: 'toolkit', label: 'Client Toolkit', icon: 'tool' },
  { id: 'license', label: 'License', icon: 'award' },
];

const GROW_NAV = [
  { id: 'grow', label: 'Growth Home', icon: 'trend' },
  { id: 'playbook', label: 'Playbook', icon: 'book' },
  { id: 'leads', label: 'Leads', icon: 'funnel' },
  { id: 'scripts', label: 'Script Library', icon: 'chat' },
  { id: 'profile', label: 'Profile & Packages', icon: 'id' },
];
const METHOD_FILE = 'Timaci Academy Portal.html';
const GROW_FILE = 'Timaci Pro Portal - Grow Your Practice.html';

function Sidebar({ route, go, app = 'method' }) {
  const top = route.split('/')[0];
  const link = (file, r) => { localStorage.setItem(file === METHOD_FILE ? 'timaci-route' : 'timaci-grow-route', r); window.location.href = encodeURI(file); };
  const methodItems = NAV.filter(n => n.id !== 'license');
  const renderItem = (n, mine, file) => (
    <button key={n.id} className={'sb-item' + (mine && top === n.id ? ' on' : '')} onClick={() => mine ? go(n.id) : link(file, n.id)}>
      <Icon name={n.icon} /> <span>{n.label}</span>
    </button>
  );
  return (
    <aside className="sb">
      <div className="sb-brand">
        <img src="assets/mark-white.png" alt="" className="sb-mark" />
        <div>
          <div className="sb-word">timaci<span>.pro</span></div>
          <div className="sb-tag">LOVE, STRUCTURED.</div>
        </div>
      </div>
      <nav className="sb-nav">
        <div className="sb-grp">The Timaci Method</div>
        {methodItems.map(n => renderItem(n, app === 'method', METHOD_FILE))}
        <div className="sb-grp">Grow Your Practice</div>
        {GROW_NAV.map(n => renderItem(n, app === 'grow', GROW_FILE))}
        <div className="sb-grp">Account</div>
        {renderItem(NAV.find(n => n.id === 'license'), app === 'method', METHOD_FILE)}
      </nav>
      <div className="sb-foot">
        <div className="sb-lic">
          <div className="sb-lic-k">Timaci Licensed Coach</div>
          <div className="sb-lic-v">Level II · Matchmaker</div>
          <div className="sb-lic-bar"><i style={{ width: '72%' }} /></div>
          <div className="sb-lic-s">Renewal in 214 days</div>
        </div>
        <div className="sb-me">
          <div className="av av-o">AG</div>
          <div><div className="sb-me-n">Anna Goodwin</div><div className="sb-me-r">Founder · Master Coach</div></div>
        </div>
      </div>
    </aside>
  );
}

function TopBar({ crumbs, right }) {
  return (
    <header className="tb">
      <div className="tb-crumbs">{crumbs.map((c, i) => <span key={i} className={i === crumbs.length - 1 ? 'cur' : ''}>{c}</span>)}</div>
      <div className="tb-r">
        <div className="tb-search"><Icon name="search" size={16} /><span>Search lessons, clients, tools</span><kbd>⌘K</kbd></div>
        {right}
      </div>
    </header>
  );
}

const Eyebrow = ({ children, c }) => <div className={'eb' + (c ? ' eb-' + c : '')}>{children}</div>;
const Pill = ({ children, tone = 'plum' }) => <span className={'pill pill-' + tone}>{children}</span>;
const Divider = ({ children }) => <div className="motif"><span>{children}</span></div>;

function ProgressRing({ value, size = 56, stroke = 5 }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="ring">
      <defs><linearGradient id="rg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#FF6B12"/><stop offset=".6" stopColor="#D6246E"/><stop offset="1" stopColor="#8E1F8C"/></linearGradient></defs>
      <circle cx={size/2} cy={size/2} r={r} stroke="#F1E9EF" strokeWidth={stroke} fill="none" />
      <circle cx={size/2} cy={size/2} r={r} stroke="url(#rg)" strokeWidth={stroke} fill="none" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - value)} transform={`rotate(-90 ${size/2} ${size/2})`} />
    </svg>
  );
}

const lessonById = n => window.TIMACI_LESSONS.find(l => l.n === n);
const phaseOf = n => window.TIMACI_PHASES.find(p => p.lessons.includes(n));
const pad = n => String(n).padStart(2, '0');

Object.assign(window, { Icon, Sidebar, TopBar, Eyebrow, Pill, Divider, ProgressRing, lessonById, phaseOf, pad });
