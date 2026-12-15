// Timaci Couples Program: client-facing course prototype
const cpL = n => window.CP_LESSONS.find(l => l.n === n);
const cpM = id => window.CP_MODULES.find(m => m.id === id);

function useStored(key, init) {
  const [v, setV] = useState(() => { try { const s = JSON.parse(localStorage.getItem(key)); return s == null ? init : s; } catch (e) { return init; } });
  useEffect(() => localStorage.setItem(key, JSON.stringify(v)), [v]);
  return [v, setV];
}

function CpHeader({ go, route, names }) {
  const tabs = [['home', 'Program'], ['agreement', 'Our Agreement'], ['checkin', 'Monthly Check-In']];
  return (
    <header className="cp-hd">
      <button className="cp-brand" onClick={() => go('home')}>
        <img src="assets/mark-white.png" alt="" />
        <div><b>timaci</b><span>Couples Program</span></div>
      </button>
      <nav>{tabs.map(([r, l]) => <button key={r} className={route.split('/')[0] === r ? 'on' : ''} onClick={() => go(r)}>{l}</button>)}</nav>
      <div className="cp-pair"><div className="av av-o">{names[0][0]}</div><div className="av cp-av2">{names[1][0]}</div><span>{names[0]} & {names[1]}</span></div>
    </header>
  );
}

function CpHome({ go, done }) {
  const pct = done.length / window.CP_LESSONS.length;
  const next = window.CP_LESSONS.find(l => !done.includes(l.n)) || window.CP_LESSONS[0];
  return (
    <div className="cp-pg">
      <section className="cp-hero">
        <div className="cp-hero-l">
          <Eyebrow c="o">The Timaci Method™ · For Couples</Eyebrow>
          <h1 className="cp-h1">Two hearts.<br/><span className="grad-t">One structure.</span></h1>
          <p className="lede">A 24-lesson program for couples who want to stop guessing and start aligning. Do it together, once a week, at your Timaci Date.</p>
          <div className="cp-hero-cta">
            <button className="btn btn-p" onClick={() => go('lesson/' + next.n)}><Icon name="play" size={14}/> {done.length ? 'Continue' : 'Start'}: Lesson {pad(next.n)}</button>
            <div className="cp-meta"><b>6 modules</b> · 24 lessons · ~12 weeks</div>
          </div>
        </div>
        <div className="cp-hero-r">
          <div className="cp-mark"><img src="assets/mark.png" alt="Two hearts forming an 8" /></div>
          <div className="cp-prog"><ProgressRing value={pct} size={64} stroke={6}/><div><b>{done.length} of 24</b><span>lessons completed together</span></div></div>
        </div>
      </section>

      <div className="cp-draft"><b>Proposed curriculum.</b> Built from the Timaci Method, Rencya (ebook Ch. 7), Top 5 Needs (Ch. 3) and coach Lessons 15–20. Please review and edit.</div>

      <section className="cp-mods">
        {window.CP_MODULES.map(m => {
          const ls = window.CP_LESSONS.filter(l => l.m === m.id);
          const d = ls.filter(l => done.includes(l.n)).length;
          return (
            <div key={m.id} className="cp-mod">
              <div className="cp-mod-h">
                <div className="cp-mod-n" style={{ background: m.color }}>{m.id}</div>
                <div><h2 className="h-m">{m.name}</h2><div className="muted sm">{m.sub}</div></div>
                <div className="cp-mod-c mono">{d}/{ls.length}</div>
              </div>
              <div className="cp-ls">
                {ls.map(l => (
                  <button key={l.n} className={'cp-l' + (done.includes(l.n) ? ' done' : '')} onClick={() => go('lesson/' + l.n)}>
                    <span className="cp-l-n">{done.includes(l.n) ? <Icon name="check" size={13}/> : pad(l.n)}</span>
                    <span className="cp-l-t"><b>{l.t}</b><em>{l.s}</em></span>
                    <span className="cp-l-tool">{l.tool}</span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}

function CpLesson({ n, go, done, setDone, names }) {
  const l = cpL(n), m = cpM(l.m);
  const [who, setWho] = useStored('cp-ref-' + n, { a: '', b: '' });
  useEffect(() => { window.scrollTo(0, 0); }, [n]);
  const isDone = done.includes(n);
  const toolRoute = /DRiT|Top 5|Rencya|Agreement|Qualities/.test(l.tool) ? 'agreement' : /Kiskii/.test(l.tool) ? 'checkin' : null;
  return (
    <div className="cp-pg">
      <button className="ls-back cp-back" onClick={() => go('home')}><Icon name="back" size={16}/> All lessons</button>
      <section className="cp-lh">
        <div className="cp-lh-n" style={{ color: m.color }}>{pad(n)}</div>
        <div>
          <Eyebrow c="o">Module {m.id} · {m.name}</Eyebrow>
          <h1 className="cp-h1 sm">{l.t}</h1>
          <div className="ls-sub-t">{l.s}</div>
        </div>
      </section>

      <div className="cp-video"><div><Icon name="play" size={30}/></div><span>Lesson video · Anna Goodwin · ~8 min</span></div>

      <div className="cp-lgrid">
        <div className="cp-lmain">
          <section className="ls-sec" style={{ borderTop: 'none', paddingTop: 0 }}>
            <div className="ls-sec-h"><span className="ls-sec-n">01</span><h2 className="h-m">What you'll do</h2></div>
            <p className="ls-p ls-obj">{l.obj}</p>
          </section>
          <section className="ls-sec">
            <div className="ls-sec-h"><span className="ls-sec-n">02</span><h2 className="h-m">Reflect separately</h2></div>
            <p className="muted" style={{ marginBottom: 14 }}>Write privately first. You'll share at your Timaci Date.</p>
            <div className="cp-two">
              {[['a', names[0]], ['b', names[1]]].map(([k, nm]) => (
                <label key={k} className={'cp-ref cp-ref-' + k}>
                  <span><i className={'av ' + (k === 'a' ? 'av-o' : 'cp-av2')}>{nm[0]}</i>{nm}</span>
                  <textarea rows="5" placeholder="What comes up for you…" value={who[k]} onChange={e => setWho({ ...who, [k]: e.target.value })} />
                </label>
              ))}
            </div>
          </section>
          <section className="ls-sec">
            <div className="ls-sec-h"><span className="ls-sec-n">03</span><h2 className="h-m">Together, at your Timaci Date</h2></div>
            <div className="cp-tog"><img src="assets/mark.png" alt="" /><p>{l.tog}</p></div>
          </section>
          <section className="principle">
            <img src="assets/mark.png" alt="" />
            <Eyebrow c="t">The shift</Eyebrow>
            <div className="cp-shift"><span>{l.ft[0]}</span><Icon name="arrow" size={20}/><b>{l.ft[1]}</b></div>
            <Divider>LOVE, STRUCTURED.</Divider>
          </section>
        </div>
        <aside className="cp-side">
          <div className="cp-side-c">
            <div className="ls-tool-k">This lesson's tool</div>
            <div className="ls-tool-n">{l.tool}</div>
            {toolRoute && <button className="lnk" style={{ marginTop: 10 }} onClick={() => go(toolRoute)}>Open in Our Agreement <Icon name="arrow" size={14}/></button>}
          </div>
          <button className={'btn ' + (isDone ? 'btn-g' : 'btn-s')} style={{ width: '100%', justifyContent: 'center' }} onClick={() => setDone(isDone ? done.filter(x => x !== n) : [...done, n])}>
            {isDone ? <><Icon name="check" size={14}/> Completed together</> : 'Mark complete, together'}
          </button>
          <div className="ls-nav">
            {n > 1 && <button onClick={() => go('lesson/' + (n - 1))}><Icon name="back" size={14}/> {pad(n - 1)}</button>}
            {n < 24 && <button onClick={() => go('lesson/' + (n + 1))}>{pad(n + 1)} <Icon name="arrow" size={14}/></button>}
          </div>
        </aside>
      </div>
    </div>
  );
}

const RENCYA_STATUS = [['agree', 'Aligned'], ['open', 'Discussing'], ['differ', 'Differ']];

function CpAgreement({ names }) {
  const drit = window.TIMACI_TOOLS[0].items;
  const rencya = window.TIMACI_TOOLS.find(t => t.id === 'rencya').items;
  const [tab, setTab] = useState('top5');
  const [dA, setDA] = useStored('cp-drit-a', [2, 3, 6, 11, 12, 19]);
  const [dB, setDB] = useStored('cp-drit-b', [3, 4, 8, 11, 20, 26]);
  const [t5, setT5] = useStored('cp-t5', { a: ['Trust', 'Playfulness', 'Shared vision'], b: ['Stability', 'Trust', 'Quality time'] });
  const [rc, setRc] = useStored('cp-rc', { Sex: 'open', Children: 'agree', Money: 'differ', Schedule: 'agree', Lifestyle: 'agree', 'Other People': 'open', 'End Agreements': 'open' });
  const shared = t5.a.filter(x => t5.b.includes(x));
  const togT5 = (k, q) => setT5(s => { const arr = s[k]; return { ...s, [k]: arr.includes(q) ? arr.filter(x => x !== q) : arr.length >= 3 ? arr : [...arr, q] }; });
  const aligned = Object.values(rc).filter(v => v === 'agree').length;
  return (
    <div className="cp-pg">
      <section className="cp-ag-h">
        <div>
          <Eyebrow c="o">Your living agreement</Eyebrow>
          <h1 className="cp-h1 sm">Our Timaci Agreement</h1>
          <p className="lede">Everything you build in the program, in one place. Two perspectives, one structure. Revisit it at every monthly Check-In.</p>
        </div>
        <div className="cp-ag-stats">
          <div><b>{shared.length}</b><span>shared Top 5 needs</span></div>
          <div><b>{aligned}/7</b><span>Rencya keys aligned</span></div>
        </div>
      </section>
      <div className="seg" style={{ marginBottom: 24 }}>
        {[['top5', 'Top 5 Needs'], ['drit', 'Daily Respect'], ['rencya', 'Rencya · 7 Keys']].map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'top5' && (
        <div className="cp-t5">
          {[['a', names[0]], ['b', names[1]]].map(([k, nm]) => (
            <div key={k} className={'cp-t5-c cp-ref-' + k}>
              <div className="cp-t5-who"><i className={'av ' + (k === 'a' ? 'av-o' : 'cp-av2')}>{nm[0]}</i>{nm}'s Top 5</div>
              <ol className="t5">
                <li><span>1</span>Home Chemistry<em>fixed</em></li>
                <li><span>2</span>Daily Respect in Treatment<em>fixed</em></li>
                {[0, 1, 2].map(i => <li key={i} className={t5[k][i] && shared.includes(t5[k][i]) ? 'cp-sh' : ''}><span>{i + 3}</span>{t5[k][i] || <i className="muted">Choose below</i>}{t5[k][i] && shared.includes(t5[k][i]) && <em>shared</em>}</li>)}
              </ol>
              <div className="cp-q">{window.CP_QUALITIES.map(q => <button key={q} className={'chip' + (t5[k].includes(q) ? ' cp-on' : '')} onClick={() => togT5(k, q)}>{q}</button>)}</div>
            </div>
          ))}
          <div className="cp-mid">
            <img src="assets/mark.png" alt="" />
            <div className="cp-mid-k">Shared</div>
            {['Home Chemistry', 'Daily Respect', ...shared].map(s => <div key={s} className="cp-mid-i">{s}</div>)}
          </div>
        </div>
      )}

      {tab === 'drit' && (
        <div className="cp-drit">
          <div className="cp-drit-h"><span></span><span><i className="av av-o">{names[0][0]}</i>{names[0]} needs</span><span><i className="av cp-av2">{names[1][0]}</i>{names[1]} needs</span></div>
          {drit.slice(0, 28).map((d, i) => {
            const a = dA.includes(i), b = dB.includes(i);
            return (
              <div key={i} className={'cp-dr' + (a && b ? ' both' : '')}>
                <span>{d}{a && b && <Pill tone="o">both</Pill>}</span>
                <button className={'pk-b' + (a ? ' on-a' : '')} onClick={() => setDA(a ? dA.filter(x => x !== i) : dA.length >= 7 ? dA : [...dA, i])}>{a && <Icon name="check" size={12}/>}</button>
                <button className={'pk-b' + (b ? ' on-b' : '')} onClick={() => setDB(b ? dB.filter(x => x !== i) : dB.length >= 7 ? dB : [...dB, i])}>{b && <Icon name="check" size={12}/>}</button>
              </div>
            );
          })}
          <div className="cp-dr-f mono">{names[0]}: {dA.length}/7 · {names[1]}: {dB.length}/7 · choose 5–7 each</div>
        </div>
      )}

      {tab === 'rencya' && (
        <div className="cp-rc">
          {rencya.map((r, i) => (
            <div key={r.k} className={'cp-rc-c st-' + rc[r.k]}>
              <div className="rc-n">{pad(i + 1)}</div>
              <div className="rc-k">{r.k}</div>
              <div className="rc-d">{r.d}</div>
              <div className="seg seg-sm">{RENCYA_STATUS.map(([s, l]) => <button key={s} className={rc[r.k] === s ? 'on' : ''} onClick={() => setRc({ ...rc, [r.k]: s })}>{l}</button>)}</div>
            </div>
          ))}
          <div className="cp-rc-tip"><b>The Rencya Date:</b> Light a candle, pour tea or wine, and take turns. You don't need instant agreement, just the willingness to listen, adapt and stay in conversation.</div>
        </div>
      )}
    </div>
  );
}

function CpCheckin({ names }) {
  const qs = ['Did you feel respected daily this month? (DRiT)', 'Are your Top 5 still your Top 5?', 'Did anything change in your expectations or timeline?', 'Which Rencya key needs a conversation?', 'What is one thing your partner did that made you feel valued?'];
  const [r, setR] = useStored('cp-ci', {});
  return (
    <div className="cp-pg">
      <section className="cp-ag-h">
        <div><Eyebrow c="o">Kiskii™ · Couples edition</Eyebrow><h1 className="cp-h1 sm">Monthly Check-In</h1><p className="lede">Kiskii becomes a check-in and update. As life changes, your needs can change. This keeps the relationship strong and clear.</p></div>
        <div className="cp-ag-stats"><div><b>Jan 4</b><span>next check-in</span></div><div><b>3</b><span>completed</span></div></div>
      </section>
      <div className="cp-ci">
        {qs.map((q, i) => (
          <div key={i} className="cp-ci-r">
            <div className="kk-n">{pad(i + 1)}</div>
            <div className="cp-ci-q">{q}</div>
            {['a', 'b'].map((k, j) => (
              <div key={k} className="cp-ci-s">
                <i className={'av ' + (k === 'a' ? 'av-o' : 'cp-av2')}>{names[j][0]}</i>
                {[1, 2, 3, 4, 5].map(v => <button key={v} className={r[i + k] === v ? 'on' : ''} onClick={() => setR({ ...r, [i + k]: v })}>{v}</button>)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { CpHeader, CpHome, CpLesson, CpAgreement, CpCheckin, cpL });
