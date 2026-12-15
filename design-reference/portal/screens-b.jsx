// Clients, Client detail, Toolkit, Worksheet, License
const TOOL_STATE = { done: 'Complete', active: 'In progress', todo: 'Not started' };

function ClientsScreen({ go }) {
  const [f, setF] = useState('All');
  const list = window.TIMACI_CLIENTS.filter(c => f === 'All' || c.stage === f);
  return (
    <div className="pg">
      <TopBar crumbs={['Clients']} right={<button className="btn btn-p"><Icon name="plus" size={16}/> New client</button>} />
      <div className="pg-in">
        <div className="row-h">
          <div><Eyebrow c="o">Roster</Eyebrow><h1 className="h-l">Clients</h1></div>
          <div className="seg">{['All', 'Single', 'Dating', 'Couple'].map(s => <button key={s} className={f === s ? 'on' : ''} onClick={() => setF(s)}>{s}</button>)}</div>
        </div>
        <div className="tbl">
          <div className="tbl-h"><span>Client</span><span>Stage</span><span>Current lesson</span><span>Method progress</span><span>Identity</span><span>Next session</span></div>
          {list.map(c => {
            const l = lessonById(c.lesson);
            return (
              <button key={c.id} className="tbl-r" onClick={() => go('clients/' + c.id)}>
                <span className="tbl-c"><div className="av">{c.initials}</div><b>{c.name}</b></span>
                <span><Pill tone={c.stage === 'Couple' ? 'v' : c.stage === 'Dating' ? 'm' : 'o'}>{c.stage}</Pill></span>
                <span><span className="mono">{pad(c.lesson)}</span> {l.title}</span>
                <span className="tbl-p"><div className="bar"><i style={{ width: (c.lesson / 20 * 100) + '%' }} /></div><span className="mono">{c.lesson}/20</span></span>
                <span className={'id-' + c.status.toLowerCase()}>Timaci {c.status}</span>
                <span className="mono">{c.next}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ClientScreen({ id, go }) {
  const c = window.TIMACI_CLIENTS.find(x => x.id === id);
  const l = lessonById(c.lesson);
  const drit = window.TIMACI_TOOLS[0];
  const tf = window.TIMACI_TOOLS.find(t => t.id === 'timeframe');
  return (
    <div className="pg">
      <TopBar crumbs={['Clients', c.name]} right={<button className="btn btn-s"><Icon name="cal" size={16}/> Schedule session</button>} />
      <div className="pg-in">
        <section className="cl-hero">
          <div className="av av-xl">{c.initials}</div>
          <div className="cl-hero-m">
            <Eyebrow c="o">{c.stage} · Timaci {c.status}</Eyebrow>
            <h1 className="h-l">{c.name}</h1>
            <p className="muted">{c.note}</p>
          </div>
          <div className="cl-ring"><ProgressRing value={c.lesson / 20} size={96} stroke={7} /><div className="cl-ring-v"><b>{c.lesson}</b><span>of 20</span></div></div>
        </section>

        <div className="grid-2 g-wide">
          <div className="col">
            <section className="card">
              <div className="card-h"><h3 className="h-s">The Timaci Profile</h3><span className="muted sm">Built across Lessons 1–8</span></div>
              <div className="prof">
                <div className="prof-b">
                  <div className="prof-k">Top 5 Needs</div>
                  <ol className="t5">
                    <li><span>1</span>Home Chemistry<em>fixed</em></li>
                    <li><span>2</span>Daily Respect in Treatment<em>fixed</em></li>
                    {(c.top5.length ? c.top5 : ['—', '—', '—']).map((t, i) => <li key={i}><span>{i + 3}</span>{t}</li>)}
                  </ol>
                </div>
                <div className="prof-b">
                  <div className="prof-k">DRiT · {c.drit.length} chosen</div>
                  <div className="chips">{c.drit.length ? c.drit.map(i => <span key={i} className="chip">{drit.items[i]}</span>) : <span className="muted sm">Not started</span>}</div>
                </div>
                <div className="prof-b">
                  <div className="prof-k">Natural Gifts</div>
                  <div className="chips">{c.gifts.length ? c.gifts.map(g => <span key={g} className="chip chip-o">{g}</span>) : <span className="muted sm">Not started</span>}</div>
                </div>
                {c.timeframe.length > 0 && <div className="prof-b">
                  <div className="prof-k">Time Frame</div>
                  <div className="tfgrid">{tf.items.map((t, i) => <div key={t}><span>{t}</span><b>{c.timeframe[i]}</b></div>)}</div>
                </div>}
              </div>
            </section>
          </div>
          <div className="col">
            <section className="card card-plum">
              <Eyebrow c="t">Current lesson</Eyebrow>
              <div className="up-n">Lesson {pad(c.lesson)}</div>
              <h2 className="h-m on-d">{l.title}</h2>
              <p className="on-d-m">{l.subtitle}</p>
              <button className="btn btn-w" onClick={() => go('curriculum/' + c.lesson)}><Icon name="play" size={14}/> Open lesson plan</button>
            </section>
            <section className="card">
              <div className="card-h"><h3 className="h-s">Worksheets</h3></div>
              <div className="wl">
                {window.TIMACI_TOOLS.map(t => (
                  <button key={t.id} className="wl-r" onClick={() => go('toolkit/' + t.id)}>
                    <span className={'dot dot-' + c.tools[t.id]}>{c.tools[t.id] === 'done' && <Icon name="check" size={12}/>}</span>
                    <span className="wl-n">{t.name}</span>
                    <span className="wl-s">{TOOL_STATE[c.tools[t.id]]}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolkitScreen({ go }) {
  return (
    <div className="pg">
      <TopBar crumbs={['Client Toolkit']} />
      <div className="pg-in">
        <section className="cur-hero">
          <div><Eyebrow c="o">The Timaci Method · Exercises</Eyebrow><h1 className="h-xl">The Client Toolkit</h1></div>
          <p className="lede">The eight worksheets from the Method, each linked to its lesson. Fill one in live with a client, or send it as homework.</p>
        </section>
        <div className="tk">
          {window.TIMACI_TOOLS.map((t, i) => (
            <button key={t.id} className={'tk-c' + (i === 0 ? ' tk-feat' : '')} onClick={() => go('toolkit/' + t.id)}>
              <div className="tk-top"><span className="mono">Exercise {pad(i + 1)}</span><span className="mono">Lesson {pad(t.lesson)}</span></div>
              <div className="tk-n">{t.name}</div>
              <div className="tk-f">{t.full}</div>
              <div className="tk-r"><span>{t.rule}</span><Icon name="arrow" size={16}/></div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function WorksheetScreen({ id, go }) {
  const t = window.TIMACI_TOOLS.find(x => x.id === id);
  const key = 'timaci-ws-' + id;
  const [sel, setSel] = useState(() => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } });
  const [txt, setTxt] = useState(() => { try { return JSON.parse(localStorage.getItem(key + '-t')) || {}; } catch (e) { return {}; } });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(sel)); }, [sel]);
  useEffect(() => { localStorage.setItem(key + '-t', JSON.stringify(txt)); }, [txt]);
  const toggle = it => setSel(s => s.includes(it) ? s.filter(x => x !== it) : (t.max && s.length >= t.max ? s : [...s, it]));
  const setT = (k, v) => setTxt(o => ({ ...o, [k]: v }));
  const idx = window.TIMACI_TOOLS.indexOf(t);

  let body;
  if (['drit', 'gifts', 'qualities'].includes(id)) {
    body = (
      <div className="ws-pick">
        {t.items.map(it => <button key={it} className={'pk' + (sel.includes(it) ? ' on' : '')} onClick={() => toggle(it)}><span className="pk-b">{sel.includes(it) && <Icon name="check" size={12}/>}</span>{it}</button>)}
      </div>
    );
  } else if (id === 'top5') {
    body = (
      <div className="t5-big">
        {['Home Chemistry', 'Daily Respect in Treatment'].map((x, i) => <div key={x} className="t5-r fixed"><span>{i + 1}</span><div>{x}</div><em>Always included</em></div>)}
        {[3, 4, 5].map(i => <div key={i} className="t5-r"><span>{i}</span><input placeholder="Choose from your Relationship Qualities" value={txt['n' + i] || ''} onChange={e => setT('n' + i, e.target.value)} /></div>)}
        <div className="ws-ask">Ask your partner: <b>“What are the 5 most important qualities you need from me?”</b></div>
      </div>
    );
  } else if (id === 'timeframe') {
    body = (
      <div className="tf-ws">
        {t.items.map(it => (
          <div key={it} className="tf-ws-r">
            <div className="tf-ws-k">When do I want — <b>{it}</b>?</div>
            <input value={txt[it] || ''} placeholder="e.g. within 6 months" onChange={e => setT(it, e.target.value)} />
            <div className="seg seg-sm">{['Non-negotiable', 'Open'].map(o => <button key={o} className={txt[it + '-n'] === o ? 'on' : ''} onClick={() => setT(it + '-n', o)}>{o}</button>)}</div>
          </div>
        ))}
      </div>
    );
  } else if (id === 'kiskii') {
    body = (
      <div className="kk">
        {t.items.map((s, i) => (
          <button key={i} className={'kk-r' + (sel.includes(i) ? ' on' : '')} onClick={() => toggle(i)}>
            <div className="kk-n">Step {i + 1}</div>
            <div><div className="kk-k">{s.step}</div><div className="kk-q">{s.q}</div></div>
            <span className="pk-b">{sel.includes(i) && <Icon name="check" size={12}/>}</span>
          </button>
        ))}
        <div className="ws-ask">If there is no alignment, you do not move forward.</div>
      </div>
    );
  } else if (id === 'rencya') {
    body = (
      <div className="rc">
        {t.items.map((r, i) => (
          <div key={r.k} className="rc-c">
            <div className="rc-n">{pad(i + 1)}</div>
            <div className="rc-k">{r.k}</div>
            <div className="rc-d">{r.d}</div>
            <textarea rows="3" placeholder="What is important to me…" value={txt[r.k] || ''} onChange={e => setT(r.k, e.target.value)} />
          </div>
        ))}
      </div>
    );
  } else {
    const ch = txt.choice;
    body = (
      <div className="rb">
        {[['Ready', 'I understand the method. I have the knowledge and tools to build a structured relationship.', '“I’m Timaci Ready — I understand the method and I’m learning to apply it.”'],
          ['Believer', 'I am committed to having a great relationship. I choose to practice the method and show up consistently.', '“I’m a Timaci Believer — I’m committed to building a great relationship.”']].map(([k, d, q]) => (
          <button key={k} className={'rb-c' + (ch === k ? ' on' : '') + (k === 'Believer' ? ' rb-bel' : '')} onClick={() => setT('choice', k)}>
            <img src="assets/mark.png" alt="" />
            <div className="rb-k">Timaci {k}</div>
            <p>{d}</p>
            <div className="rb-q">{q}</div>
          </button>
        ))}
        <div className="ws-ask" style={{ gridColumn: '1/-1' }}>When you meet someone, ask: <b>“Are you ready, or are you a believer?”</b></div>
      </div>
    );
  }

  const count = ['drit', 'gifts', 'qualities', 'kiskii'].includes(id) ? sel.length : null;
  return (
    <div className="pg">
      <TopBar crumbs={['Client Toolkit', t.name]} right={<button className="btn btn-g" onClick={() => window.print()}>Print handout</button>} />
      <div className="ws">
        <header className="ws-h">
          <div className="ws-h-l">
            <img src="assets/academy-full.png" alt="timaci.academy" className="ws-logo" />
            <Eyebrow c="o">Exercise {pad(idx + 1)} · Lesson {pad(t.lesson)}</Eyebrow>
            <h1 className="h-xl">{t.name}</h1>
            <div className="ws-full">{t.full}</div>
            <p className="lede">{t.intro}</p>
          </div>
          {count !== null && (
            <div className="ws-count">
              <ProgressRing value={t.max ? Math.min(1, count / t.max) : Math.min(1, count / t.items.length)} size={120} stroke={8} />
              <div className="ws-count-v"><b>{count}</b><span>{t.max ? (t.min === t.max ? `of ${t.max}` : `of ${t.min}–${t.max}`) : 'chosen'}</span></div>
            </div>
          )}
        </header>
        <Divider>LOVE, STRUCTURED.</Divider>
        {body}
        {sel.length > 0 && ['drit', 'gifts', 'qualities'].includes(id) && (
          <section className="ws-sum">
            <div className="ws-sum-k">{id === 'drit' ? 'My DRiT' : id === 'gifts' ? 'My Top Gifts' : 'My Dream Relationship'}</div>
            <div className="ws-sum-l">{sel.map((s, i) => <span key={s}><em>{pad(i + 1)}</em>{s}</span>)}</div>
            <button className="lnk lnk-w" onClick={() => setSel([])}>Clear</button>
          </section>
        )}
        <div className="ws-foot">
          <button className="lnk" onClick={() => go('curriculum/' + t.lesson)}><Icon name="book" size={14}/> Open Lesson {pad(t.lesson)}</button>
          <span className="mono muted">© Timaci Method · Anna Goodwin · Tanoia LLC</span>
        </div>
      </div>
    </div>
  );
}

function LicenseScreen({ go }) {
  const levels = [
    ['I', 'Timaci Certified Coach', 'Complete all 20 lessons, pass the Method assessment, deliver 3 observed sessions.', 'done'],
    ['II', 'Timaci Licensed Matchmaker', 'Run Kiskii and Rencya with clients. 10 client cases logged. Peer review.', 'active'],
    ['III', 'Timaci Master Trainer', 'Train and certify new coaches. By invitation.', 'todo'],
  ];
  return (
    <div className="pg">
      <TopBar crumbs={['License']} />
      <div className="pg-in">
        <section className="lic">
          <div className="lic-l">
            <Eyebrow c="t">Credential</Eyebrow>
            <h1 className="h-xl on-d">Timaci<br/>Licensed.</h1>
            <p className="on-d-m">You're licensed to teach a structured, proven eight-stage relationship framework. Your credential tells clients the Method is delivered exactly as designed.</p>
            <div className="lic-id"><div><span>License no.</span><b>TL-2026-0148</b></div><div><span>Issued</span><b>Jul 2026</b></div><div><span>Level</span><b>II · Matchmaker</b></div></div>
          </div>
          <div className="lic-badge"><img src="assets/logo-licensed.png" alt="Timaci Licensed" /></div>
        </section>
        <section className="card">
          <div className="card-h"><h3 className="h-s">Certification path</h3></div>
          <div className="path">
            {levels.map(([n, t, d, s]) => (
              <div key={n} className={'path-c path-' + s}>
                <div className="path-n">{n}</div>
                <div className="path-t">{t}</div>
                <p>{d}</p>
                <div className="path-s">{s === 'done' ? <><Icon name="check" size={14}/> Achieved</> : s === 'active' ? <>7 of 10 cases logged</> : <><Icon name="lock" size={14}/> Locked</>}</div>
                {s === 'active' && <div className="bar"><i style={{ width: '70%' }} /></div>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

Object.assign(window, { ClientsScreen, ClientScreen, ToolkitScreen, WorksheetScreen, LicenseScreen });
