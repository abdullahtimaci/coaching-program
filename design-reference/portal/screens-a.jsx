// Today + Curriculum + Lesson
function TodayScreen({ go }) {
  const clients = window.TIMACI_CLIENTS;
  const sessions = clients.slice(0, 4);
  const L = lessonById(6);
  return (
    <div className="pg">
      <TopBar crumbs={['Today']} right={<button className="btn btn-p"><Icon name="plus" size={16}/> New client</button>} />
      <div className="pg-in">
        <section className="hero">
          <div className="hero-l">
            <Eyebrow c="o">Wednesday, December 2</Eyebrow>
            <h1 className="h-xl">Good morning, Anna.<br/><span className="grad-t">Four sessions today.</span></h1>
            <p className="lede">Two clients are at the Kiskii stage. One couple needs to revisit Rencya: Money.</p>
          </div>
          <div className="hero-stats">
            <div className="st"><div className="st-v">12</div><div className="st-k">Active clients</div></div>
            <div className="st"><div className="st-v">9<small>/12</small></div><div className="st-k">Timaci Believers</div></div>
            <div className="st"><div className="st-v">3</div><div className="st-k">Exclusive this quarter</div></div>
          </div>
        </section>

        <div className="grid-2">
          <section className="card">
            <div className="card-h"><h3 className="h-s">Sessions</h3><button className="lnk" onClick={() => go('clients')}>All clients <Icon name="arrow" size={14}/></button></div>
            <div className="sess">
              {sessions.map(c => {
                const l = lessonById(c.lesson);
                return (
                  <button key={c.id} className="sess-row" onClick={() => go('clients/' + c.id)}>
                    <div className="sess-t">{c.next.split('·')[1]}</div>
                    <div className="av">{c.initials}</div>
                    <div className="sess-m"><div className="sess-n">{c.name}</div><div className="sess-l">Lesson {pad(c.lesson)} · {l.title}</div></div>
                    <Pill tone={c.stage === 'Couple' ? 'v' : c.stage === 'Dating' ? 'm' : 'o'}>{c.stage}</Pill>
                    <Icon name="arrow" size={16} />
                  </button>
                );
              })}
            </div>
          </section>

          <section className="card card-plum">
            <Eyebrow c="t">Up next · Prepare</Eyebrow>
            <div className="up-n">Lesson {pad(L.n)}</div>
            <h2 className="h-l on-d">{L.title}</h2>
            <p className="on-d-m">{L.subtitle}. With Danielle Moreau, Thursday at 10:00.</p>
            <div className="up-p">“{L.principle.split('.')[0]}.”</div>
            <button className="btn btn-w" onClick={() => go('curriculum/6')}><Icon name="play" size={14}/> Open lesson plan</button>
          </section>
        </div>

        <section className="card">
          <div className="eight">
            <div className="eight-mark">
              <img src="assets/mark.png" alt="Timaci mark: a number 8 formed by two hearts coming together" />
              <span className="e1">Balance</span><span className="e2">Union</span><span className="e3">Karma</span><span className="e4">Prosperity</span>
            </div>
            <div className="eight-copy">
              <Eyebrow c="o">The mark · The Method</Eyebrow>
              <h2 className="h-l">Two hearts.<br/>One 8.</h2>
              <p>The Timaci mark is the number 8, made from two hearts coming together. It stands for balance, prosperity and karma: two people meeting to build a beautiful union. That's why the Method has eight steps.</p>
              <button className="lnk" style={{ marginTop: 16 }} onClick={() => go('curriculum')}>Full curriculum <Icon name="arrow" size={14}/></button>
            </div>
          </div>
          <div className="steps8">
            {window.TIMACI_LESSONS.slice(0, 8).map(l => (
              <button key={l.n} className="s8" onClick={() => go('curriculum/' + l.n)}>
                <div className="s8-n">{l.n}</div>
                <div className="s8-t">{l.title}</div>
                <div className="s8-c">{clients.filter(c => c.lesson === l.n).length || ''}</div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function CurriculumScreen({ go }) {
  const [phase, setPhase] = useState('all');
  const phases = window.TIMACI_PHASES.filter(p => phase === 'all' || p.id === phase);
  return (
    <div className="pg">
      <TopBar crumbs={['Curriculum']} />
      <div className="pg-in">
        <section className="cur-hero">
          <div>
            <Eyebrow c="o">The Timaci Method · Coach Curriculum</Eyebrow>
            <h1 className="h-xl">Twenty lessons.<br/>One structure.</h1>
          </div>
          <p className="lede">Every lesson follows the same nine-part coach format, from Objective to Timaci Principle, so any licensed coach delivers the Method the same way.</p>
        </section>
        <div className="seg">
          <button className={phase === 'all' ? 'on' : ''} onClick={() => setPhase('all')}>All phases</button>
          {window.TIMACI_PHASES.map(p => <button key={p.id} className={phase === p.id ? 'on' : ''} onClick={() => setPhase(p.id)}>{p.id} · {p.name}</button>)}
        </div>
        {phases.map(p => (
          <section key={p.id} className="phase">
            <div className="phase-h">
              <div className="phase-id">{p.id}</div>
              <div><h2 className="h-m">{p.name}</h2><div className="muted">{p.sub} · {p.lessons.length} lessons</div></div>
            </div>
            <div className="lgrid">
              {p.lessons.map(n => {
                const l = lessonById(n);
                return (
                  <button key={n} className="lcard" onClick={() => go('curriculum/' + n)}>
                    <div className="lcard-top"><span className="lcard-n">{pad(n)}</span>{n === 9 && <Pill tone="o">Bonus</Pill>}</div>
                    <div className="lcard-t">{l.title}</div>
                    <div className="lcard-s">{l.subtitle}</div>
                    {l.transform[0] && <div className="lcard-ft"><span>{l.transform[0][0]}</span><Icon name="arrow" size={14}/><b>{l.transform[0][1]}</b></div>}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

const SECTION_META = [
  ['objective', 'Objective'], ['teaching', 'Key Teaching'], ['steps', 'Coach Instruction'], ['exercise', 'Client Exercise'],
  ['rules', 'Coach Rules'], ['realization', 'Client Realization'], ['application', 'Real-Life Application'], ['commitment', 'Client Commitment'],
  ['fixes', 'What This Lesson Fixes'],
];

function renderBlock(lines) {
  // groups: numbered → ol, "-" bullets → ul, quotes → blockquote, else p
  const out = []; let list = null;
  const flush = () => { if (list) { out.push(list); list = null; } };
  lines.forEach((raw, i) => {
    const num = raw.match(/^(\d+)\.\s+(.*)$/);
    const bul = raw.match(/^[-•]\s+(.*)$/);
    if (num) { if (!list || list.t !== 'ol') { flush(); list = { t: 'ol', items: [] }; } list.items.push({ text: num[2], sub: [] }); return; }
    if (bul) { if (list && list.t === 'ol') { list.items[list.items.length - 1].sub.push(bul[1]); return; } if (!list || list.t !== 'ul') { flush(); list = { t: 'ul', items: [] }; } list.items.push({ text: bul[1] }); return; }
    if (list && list.t === 'ol' && !/^[A-Z][a-z]+ (language|prompts|decision|rules):?$/.test(raw) && list.items.length) {
      list.items[list.items.length - 1].sub.push(raw); return;
    }
    flush();
    out.push({ t: /^[“"]/.test(raw) ? 'q' : /:$/.test(raw) ? 'lab' : 'p', text: raw });
  });
  flush();
  return out.map((b, i) => {
    if (b.t === 'ol') return <ol key={i} className="ls-ol">{b.items.map((it, j) => <li key={j}><span className="ls-num">{j + 1}</span><div><div className="ls-li">{it.text}</div>{it.sub.map((s, k) => /^[“"]/.test(s) ? <blockquote key={k} className="ls-q sm">{s}</blockquote> : <div key={k} className="ls-sub">{s.replace(/^[-•]\s+/, '')}</div>)}</div></li>)}</ol>;
    if (b.t === 'ul') return <ul key={i} className="ls-ul">{b.items.map((it, j) => <li key={j}>{it.text}</li>)}</ul>;
    if (b.t === 'q') return <blockquote key={i} className="ls-q">{b.text}</blockquote>;
    if (b.t === 'lab') return <div key={i} className="ls-lab">{b.text}</div>;
    return <p key={i} className="ls-p">{b.text}</p>;
  });
}

function LessonScreen({ n, go }) {
  const l = lessonById(n);
  const ph = phaseOf(n);
  const [mode, setMode] = useState('coach');
  const tool = window.TIMACI_TOOLS.find(t => t.lesson === n);
  const avail = SECTION_META.filter(([k]) => l.sections[k] && l.sections[k].length);
  const clientKeys = ['objective', 'exercise', 'realization', 'commitment'];
  const shown = mode === 'coach' ? avail : avail.filter(([k]) => clientKeys.includes(k));
  const scroller = useRef(null);
  useEffect(() => { const s = document.querySelector('.main'); if (s) s.scrollTop = 0; }, [n]);
  return (
    <div className="pg">
      <TopBar crumbs={['Curriculum', `Phase ${ph.id} · ${ph.name}`, `Lesson ${pad(n)}`]} right={
        <div className="seg seg-sm">
          <button className={mode === 'coach' ? 'on' : ''} onClick={() => setMode('coach')}>Coach view</button>
          <button className={mode === 'client' ? 'on' : ''} onClick={() => setMode('client')}>Client handout</button>
        </div>} />
      <div className="ls-hero">
        <div className="ls-hero-in">
          <button className="ls-back" onClick={() => go('curriculum')}><Icon name="back" size={16}/> Curriculum</button>
          <div className="ls-num-big">{pad(n)}</div>
          <div className="ls-hero-t">
            <Eyebrow c="t">Phase {ph.id} · {ph.name}</Eyebrow>
            <h1 className="h-xl on-d">{l.title}</h1>
            <div className="ls-sub-t">{l.subtitle}</div>
          </div>
        </div>
        {l.transform.length > 0 && (
          <div className="ls-tf">
            {l.transform.slice(0, 1).map(([f, t], i) => (
              <div key={i} className="tf"><div className="tf-f"><span>From</span>{f}</div><div className="tf-arrow"><Icon name="arrow" size={22}/></div><div className="tf-t"><span>To</span>{t}</div></div>
            ))}
          </div>
        )}
      </div>
      <div className="ls-body">
        <nav className="ls-toc">
          <div className="ls-toc-k">In this lesson</div>
          {shown.map(([k, label], i) => <a key={k} href={'#s-' + k} onClick={e => { e.preventDefault(); const el = document.getElementById('s-' + k); const m = document.querySelector('.main'); m.scrollTo({ top: el.offsetTop - 90, behavior: 'smooth' }); }}><span>{pad(i + 1)}</span>{label}</a>)}
          <a href="#s-principle" onClick={e => { e.preventDefault(); const el = document.getElementById('s-principle'); document.querySelector('.main').scrollTo({ top: el.offsetTop - 90, behavior: 'smooth' }); }}><span>{pad(shown.length + 1)}</span>Timaci Principle</a>
          {tool && <button className="ls-tool" onClick={() => go('toolkit/' + tool.id)}><div className="ls-tool-k">Worksheet</div><div className="ls-tool-n">{tool.name}</div><div className="ls-tool-s">{tool.full}</div><Icon name="arrow" size={16}/></button>}
          <div className="ls-nav">
            {n > 1 && <button onClick={() => go('curriculum/' + (n - 1))}><Icon name="back" size={14}/> {pad(n - 1)}</button>}
            {n < 20 && <button onClick={() => go('curriculum/' + (n + 1))}>{pad(n + 1)} <Icon name="arrow" size={14}/></button>}
          </div>
        </nav>
        <article className="ls-art">
          {shown.map(([k, label], i) => (
            <section key={k} id={'s-' + k} className={'ls-sec ls-' + k}>
              <div className="ls-sec-h"><span className="ls-sec-n">{pad(i + 1)}</span><h2 className="h-m">{label}</h2></div>
              <div className="ls-sec-b">{renderBlock(l.sections[k])}</div>
            </section>
          ))}
          {mode === 'coach' && l.transform.length > 1 && (
            <section className="ls-sec">
              <div className="ls-sec-h"><span className="ls-sec-n">↔</span><h2 className="h-m">Transformation</h2></div>
              <div className="tf-list">{l.transform.map(([f, t], i) => <div key={i} className="tf-row"><div className="tf-f2">{f}</div><Icon name="arrow" size={16}/><div className="tf-t2">{t}</div></div>)}</div>
            </section>
          )}
          <section id="s-principle" className="principle">
            <img src="assets/mark.png" alt="" />
            <Eyebrow c="t">Timaci Principle</Eyebrow>
            <p>{l.principle}</p>
            <Divider>LOVE, STRUCTURED.</Divider>
          </section>
        </article>
      </div>
    </div>
  );
}

Object.assign(window, { TodayScreen, CurriculumScreen, LessonScreen });
