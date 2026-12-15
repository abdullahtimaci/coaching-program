// Grow Your Practice: marketing track screens
const usd = n => '$' + n.toLocaleString('en-US');
const gypLesson = n => window.GYP_LESSONS.find(l => l.n === n);
const gypModule = n => window.GYP_MODULES.find(m => m.lessons.includes(n));
const GYP_DONE = [1, 2, 3, 4, 5];

function DraftNote() {
  return <div className="g-draft"><b>Draft content.</b> This marketing curriculum is a placeholder in Timaci's voice. It will be replaced with your marketing teachings.</div>;
}

function GrowHome({ go }) {
  const leads = window.GYP_LEADS;
  const pipe = leads.filter(l => l.stage !== 'enrolled').reduce((a, l) => a + l.val, 0);
  const won = leads.filter(l => l.stage === 'enrolled').reduce((a, l) => a + l.val, 0);
  const next = gypLesson(6);
  const [done, setDone] = useState(() => { try { return JSON.parse(localStorage.getItem('gyp-actions')) || [] } catch (e) { return [] } });
  useEffect(() => localStorage.setItem('gyp-actions', JSON.stringify(done)), [done]);
  return (
    <div className="pg">
      <TopBar crumbs={['Grow Your Practice']} right={<button className="btn btn-p" onClick={() => go('leads')}><Icon name="plus" size={16}/> Add lead</button>} />
      <div className="pg-in">
        <section className="hero">
          <div>
            <Eyebrow c="o">Grow Your Practice · Business track</Eyebrow>
            <h1 className="h-xl">Fill your practice<br/><span className="grad-t">with structure.</span></h1>
            <p className="lede">Use the same clarity you teach clients to grow your business: a clear niche, a clear offer and a clear next step for every lead.</p>
          </div>
          <div className="hero-stats">
            <div className="st"><div className="st-v">{leads.filter(l => l.stage === 'new').length}</div><div className="st-k">New inquiries</div></div>
            <div className="st"><div className="st-v">{usd(pipe)}</div><div className="st-k">Open pipeline</div></div>
            <div className="st"><div className="st-v">{usd(won)}</div><div className="st-k">Enrolled this month</div></div>
          </div>
        </section>

        <div className="grid-2">
          <section className="card">
            <div className="card-h"><h3 className="h-s">This week's growth actions</h3><span className="muted sm">{done.length}/{window.GYP_ACTIONS.length} done</span></div>
            <div className="g-acts">
              {window.GYP_ACTIONS.map((a, i) => (
                <button key={i} className={'g-act' + (done.includes(i) ? ' on' : '')} onClick={() => setDone(d => d.includes(i) ? d.filter(x => x !== i) : [...d, i])}>
                  <span className="pk-b">{done.includes(i) && <Icon name="check" size={12}/>}</span>{a}
                </button>
              ))}
            </div>
          </section>
          <section className="card card-plum">
            <Eyebrow c="t">Continue the Playbook</Eyebrow>
            <div className="up-n">Lesson {pad(next.n)} · Module {gypModule(next.n).id}</div>
            <h2 className="h-l">{next.title}</h2>
            <p className="on-d-m">{next.subtitle}</p>
            <div className="up-p">“{next.principle}”</div>
            <button className="btn btn-w" onClick={() => go('playbook/6')}><Icon name="play" size={14}/> Open lesson</button>
          </section>
        </div>

        <section className="card">
          <div className="card-h"><h3 className="h-s">Your enrollment path</h3><button className="lnk" onClick={() => go('leads')}>Open Leads <Icon name="arrow" size={14}/></button></div>
          <div className="g-funnel">
            {window.GYP_STAGES.map((s, i) => {
              const ls = leads.filter(l => l.stage === s.id);
              return (
                <div key={s.id} className="g-fs">
                  <div className="g-fs-n">{pad(i + 1)}</div>
                  <div className="g-fs-v">{ls.length}</div>
                  <div className="g-fs-k">{s.name}</div>
                  <div className="g-fs-$">{usd(ls.reduce((a, l) => a + l.val, 0))}</div>
                  {i < 3 && <div className="g-fs-r">{[67, 75, 60][i]}% →</div>}
                </div>
              );
            })}
          </div>
          <div className="g-src">
            <span className="muted sm">Where clients come from</span>
            {[['Timaci Directory', 44], ['Referral partners', 22], ['Instagram', 22], ['Workshops', 12]].map(([k, v]) => (
              <div key={k} className="g-src-r"><span>{k}</span><div className="bar"><i style={{ width: v + '%' }} /></div><b className="mono">{v}%</b></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Playbook({ go }) {
  return (
    <div className="pg">
      <TopBar crumbs={['Grow Your Practice', 'Playbook']} />
      <div className="pg-in">
        <section className="cur-hero">
          <div><Eyebrow c="o">Grow Your Practice · Playbook</Eyebrow><h1 className="h-xl">Twelve lessons.<br/>One business system.</h1></div>
          <div>
            <p className="lede">Kept separate from the Method on purpose. The Method is how you coach; this track is how you find and enroll clients. Included for Career Starters and Lead Professionals, and available as an add-on for everyone else.</p>
            <div className="g-prog"><ProgressRing value={GYP_DONE.length / 12} size={52} stroke={5}/><div><b>{GYP_DONE.length} of 12</b><span>lessons complete · Completion badge, not a license requirement</span></div></div>
          </div>
        </section>
        <DraftNote />
        {window.GYP_MODULES.map(m => (
          <section key={m.id} className="phase">
            <div className="phase-h"><div className="phase-id g-mid">{m.id}</div><div><h2 className="h-m">{m.name}</h2><div className="muted">{m.sub} · {m.lessons.length} lessons</div></div></div>
            <div className="lgrid">
              {m.lessons.map(n => {
                const l = gypLesson(n), d = GYP_DONE.includes(n);
                return (
                  <button key={n} className="lcard" onClick={() => go('playbook/' + n)}>
                    <div className="lcard-top"><span className="lcard-n">{pad(n)}</span>{d ? <Pill tone="plum">✓ Complete</Pill> : n === 6 ? <Pill tone="o">In progress</Pill> : null}</div>
                    <div className="lcard-t">{l.title}</div>
                    <div className="lcard-s">{l.subtitle}</div>
                    <div className="g-metric"><span>Goal</span>{l.metric}</div>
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

function GrowLesson({ n, go }) {
  const l = gypLesson(n), m = gypModule(n);
  const [copied, setCopied] = useState(false);
  useEffect(() => { const s = document.querySelector('.main'); if (s) s.scrollTop = 0; }, [n]);
  const copy = () => { navigator.clipboard && navigator.clipboard.writeText(l.script.replace(/[“”]/g, '')); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const secs = [['Objective', <p className="ls-p ls-obj">{l.objective}</p>], ['Key Teaching', l.teaching.map((t, i) => <p key={i} className="ls-p">{t}</p>)],
    ['Step by Step', <ol className="ls-ol">{l.steps.map((s, i) => <li key={i}><span className="ls-num">{i + 1}</span><div className="ls-li">{s}</div></li>)}</ol>],
    ['Say It Like This', <div className="g-script"><blockquote className="ls-q">{l.script}</blockquote><button className="lnk" onClick={copy}><Icon name="copy" size={14}/> {copied ? 'Copied' : 'Copy script'}</button></div>],
    ['Your Assignment', <div className="g-assign"><p>{l.assignment}</p><div className="g-assign-m"><span>Success measure</span><b>{l.metric}</b></div></div>]];
  return (
    <div className="pg">
      <TopBar crumbs={['Grow Your Practice', 'Playbook', `Module ${m.id} · ${m.name}`, `Lesson ${pad(n)}`]} />
      <div className="ls-hero">
        <div className="ls-hero-in">
          <button className="ls-back" onClick={() => go('playbook')}><Icon name="back" size={16}/> Playbook</button>
          <div className="ls-num-big">{pad(n)}</div>
          <div className="ls-hero-t"><Eyebrow c="t">Grow Your Practice · Module {m.id} · {m.name}</Eyebrow><h1 className="h-xl on-d">{l.title}</h1><div className="ls-sub-t">{l.subtitle}</div></div>
        </div>
        <div className="ls-tf"><div className="tf"><div className="tf-f"><span>From</span>{l.transform[0]}</div><div className="tf-arrow"><Icon name="arrow" size={22}/></div><div className="tf-t"><span>To</span>{l.transform[1]}</div></div></div>
      </div>
      <div className="ls-body">
        <nav className="ls-toc">
          <div className="ls-toc-k">In this lesson</div>
          {secs.map(([k], i) => <a key={k} href="#" onClick={e => { e.preventDefault(); const el = document.getElementById('g-' + i); document.querySelector('.main').scrollTo({ top: el.offsetTop - 90, behavior: 'smooth' }); }}><span>{pad(i + 1)}</span>{k}</a>)}
          <button className="ls-tool" onClick={() => go('scripts')}><div className="ls-tool-k">Tool</div><div className="ls-tool-n">Script Library</div><div className="ls-tool-s">Replies, objections, posts</div><Icon name="arrow" size={16}/></button>
          <div className="ls-nav">
            {n > 1 && <button onClick={() => go('playbook/' + (n - 1))}><Icon name="back" size={14}/> {pad(n - 1)}</button>}
            {n < 12 && <button onClick={() => go('playbook/' + (n + 1))}>{pad(n + 1)} <Icon name="arrow" size={14}/></button>}
          </div>
        </nav>
        <article className="ls-art">
          <DraftNote />
          {secs.map(([k, body], i) => (
            <section key={k} id={'g-' + i} className="ls-sec">
              <div className="ls-sec-h"><span className="ls-sec-n">{pad(i + 1)}</span><h2 className="h-m">{k}</h2></div>
              <div className="ls-sec-b">{body}</div>
            </section>
          ))}
          <section className="principle">
            <img src="assets/mark.png" alt="" />
            <Eyebrow c="t">Growth Principle</Eyebrow>
            <p>{l.principle}</p>
            <Divider>LOVE, STRUCTURED.</Divider>
          </section>
        </article>
      </div>
    </div>
  );
}

function Leads({ go }) {
  const [leads, setLeads] = useState(() => { try { return JSON.parse(localStorage.getItem('gyp-leads-v2')) || window.GYP_LEADS } catch (e) { return window.GYP_LEADS } });
  const [open, setOpen] = useState(null);
  const [drag, setDrag] = useState(null);
  useEffect(() => localStorage.setItem('gyp-leads-v2', JSON.stringify(leads)), [leads]);
  const move = (id, stage) => setLeads(ls => ls.map(l => l.id === id ? { ...l, stage } : l));
  const sel = leads.find(l => l.id === open);
  const nextStage = s => { const i = window.GYP_STAGES.findIndex(x => x.id === s); return window.GYP_STAGES[i + 1]; };
  return (
    <div className="pg">
      <TopBar crumbs={['Grow Your Practice', 'Leads']} right={<><button className="btn btn-g" onClick={() => { localStorage.removeItem('gyp-leads-v2'); setLeads(window.GYP_LEADS); }}>Reset demo</button><button className="btn btn-p"><Icon name="plus" size={16}/> Add lead</button></>} />
      <div className="pg-in">
        <div className="row-h">
          <div><Eyebrow c="o">Enrollment pipeline</Eyebrow><h1 className="h-l">Leads</h1><p className="muted" style={{ marginTop: 6 }}>Drag a card to move it to the next stage. Enrolled clients move into your Method client list.</p></div>
        </div>
        <div className="kb">
          {window.GYP_STAGES.map(s => {
            const ls = leads.filter(l => l.stage === s.id);
            return (
              <div key={s.id} className={'kb-col' + (drag ? ' kb-drop' : '')} onDragOver={e => e.preventDefault()} onDrop={() => { if (drag) move(drag, s.id); setDrag(null); }}>
                <div className="kb-h"><span>{s.name}</span><b>{ls.length}</b></div>
                <div className="kb-sum mono">{usd(ls.reduce((a, l) => a + l.val, 0))}</div>
                {ls.map(l => (
                  <button key={l.id} draggable onDragStart={() => setDrag(l.id)} onDragEnd={() => setDrag(null)} className={'kb-c' + (s.id === 'enrolled' ? ' won' : '')} onClick={() => setOpen(l.id)}>
                    <div className="kb-c-t"><b>{l.name}</b><span className="mono">{l.age}</span></div>
                    <div className="kb-c-s">{l.src}</div>
                    <div className="kb-c-n">{l.note}</div>
                    <div className="kb-c-f"><Pill tone={s.id === 'enrolled' ? 'plum' : 'o'}>{l.pkg}</Pill><span className="mono">{usd(l.val)}</span></div>
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      {sel && (
        <div className="drw-bg" onClick={() => setOpen(null)}>
          <aside className="drw" onClick={e => e.stopPropagation()}>
            <button className="drw-x" onClick={() => setOpen(null)}><Icon name="close"/></button>
            <Eyebrow c="o">{sel.src}</Eyebrow>
            <h2 className="h-l">{sel.name}</h2>
            <div className="drw-r"><span>Stage</span><b>{window.GYP_STAGES.find(s => s.id === sel.stage).name}</b></div>
            <div className="drw-r"><span>Interested in</span><b>{sel.pkg} · {usd(sel.val)}</b></div>
            <blockquote className="ls-q" style={{ marginTop: 18 }}>{sel.note}</blockquote>
            <div className="drw-k">Suggested next step</div>
            <p className="muted">{sel.stage === 'new' ? 'Reply within 2 hours with two Strategy Session times (Lesson 05).' : sel.stage === 'booked' ? 'Run the Strategy Session: open, diagnose, reveal, recommend, close (Lesson 04).' : sel.stage === 'proposal' ? 'Day-3 follow-up: share the Time Frame worksheet and remind them the credit ends Friday (Lesson 09).' : 'Create their client record and start Lesson 01 of the Method.'}</p>
            <div className="drw-a">
              {nextStage(sel.stage) && <button className="btn btn-s" onClick={() => move(sel.id, nextStage(sel.stage).id)}>Move to {nextStage(sel.stage).name} <Icon name="arrow" size={14}/></button>}
              {sel.stage === 'enrolled' && <button className="btn btn-s" onClick={() => { localStorage.setItem('timaci-route', 'clients'); window.location.href = encodeURI('Timaci Academy Portal.html'); }}>Open in Method Clients <Icon name="arrow" size={14}/></button>}
              <button className="btn btn-g" onClick={() => go('scripts')}>Open scripts</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Scripts() {
  const cats = ['All', ...new Set(window.GYP_SCRIPTS.map(s => s.cat))];
  const [c, setC] = useState('All');
  const [cp, setCp] = useState(null);
  const list = window.GYP_SCRIPTS.filter(s => c === 'All' || s.cat === c);
  return (
    <div className="pg">
      <TopBar crumbs={['Grow Your Practice', 'Script Library']} />
      <div className="pg-in">
        <div className="row-h">
          <div><Eyebrow c="o">Say it with structure</Eyebrow><h1 className="h-l">Script Library</h1></div>
          <div className="seg">{cats.map(x => <button key={x} className={c === x ? 'on' : ''} onClick={() => setC(x)}>{x}</button>)}</div>
        </div>
        <DraftNote />
        <div className="sc-grid">
          {list.map((s, i) => (
            <div key={s.t} className="sc">
              <div className="sc-top"><span className="mono">{s.cat}</span><button className="lnk" onClick={() => { navigator.clipboard && navigator.clipboard.writeText(s.s); setCp(s.t); setTimeout(() => setCp(null), 1400); }}><Icon name="copy" size={14}/> {cp === s.t ? 'Copied' : 'Copy'}</button></div>
              <div className="sc-t">{s.t}</div>
              <p className="sc-s">{s.s.split(/(\[[^\]]+\])/).map((p, j) => /^\[/.test(p) ? <mark key={j}>{p}</mark> : p)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ProfileBuilder() {
  const [p, setP] = useState(() => { try { return JSON.parse(localStorage.getItem('gyp-profile')) || null } catch (e) { return null } } ) ;
  const init = { headline: 'Transform your inner beauty into lasting love.', niche: 'Women dating in midlife who want alignment, not just chemistry.', story: 'As a woman dating in midlife, I know how hard it can be to find genuine love. Through the Timaci Method™, I help clients get clear on what they truly want and recognize alignment beyond chemistry.', pk: { 'Strategy Session': 200, 'Clarity': 1295, 'Foundation': 3200, 'Foundation + Launch': 4800 }, on: ['Strategy Session', 'Clarity', 'Foundation'] };
  const v = p || init;
  const set = (k, val) => { const n = { ...v, [k]: val }; setP(n); localStorage.setItem('gyp-profile', JSON.stringify(n)); };
  const ranges = { 'Strategy Session': [150, 200], 'Clarity': [1195, 1495], 'Foundation': [2800, 3600], 'Foundation + Launch': [4200, 5400] };
  const fields = [v.headline, v.niche, v.story].filter(x => x && x.length > 10).length + (v.on.length >= 3 ? 1 : 0) + 1;
  return (
    <div className="pg">
      <TopBar crumbs={['Grow Your Practice', 'Profile & Packages']} right={<a className="btn btn-g" href="https://timaci.pro/professional/hannah-smith/" target="_blank" rel="noreferrer">View live profile</a>} />
      <div className="pg-in">
        <div className="row-h">
          <div><Eyebrow c="o">timaci.pro directory listing</Eyebrow><h1 className="h-l">Profile & Packages</h1></div>
          <div className="g-prog"><ProgressRing value={fields / 5} size={52} stroke={5}/><div><b>{Math.round(fields / 5 * 100)}% complete</b><span>Complete profiles get more directory inquiries</span></div></div>
        </div>
        <div className="pb">
          <div className="pb-form">
            <section className="card">
              <div className="card-h"><h3 className="h-s">Positioning</h3><span className="muted sm">Lessons 01–02</span></div>
              <label className="fl"><span>Headline: the outcome, not your title</span><input value={v.headline} onChange={e => set('headline', e.target.value)} /></label>
              <label className="fl"><span>Who you serve</span><input value={v.niche} onChange={e => set('niche', e.target.value)} /></label>
              <label className="fl"><span>Your story</span><textarea rows="5" value={v.story} onChange={e => set('story', e.target.value)} /></label>
            </section>
            <section className="card">
              <div className="card-h"><h3 className="h-s">My Packages</h3><span className="muted sm">Licensed price ranges · Lesson 03</span></div>
              {Object.keys(ranges).map(k => {
                const [lo, hi] = ranges[k], on = v.on.includes(k), val = v.pk[k];
                return (
                  <div key={k} className={'pkr' + (on ? ' on' : '')}>
                    <button className="pk-b" onClick={() => set('on', on ? v.on.filter(x => x !== k) : [...v.on, k])}>{on && <Icon name="check" size={12}/>}</button>
                    <div className="pkr-n"><b>{k}</b><span>Range {usd(lo)} – {usd(hi)}</span></div>
                    <input type="range" min={lo} max={hi} step={lo < 1000 ? 5 : 25} value={val} disabled={!on} onChange={e => set('pk', { ...v.pk, [k]: +e.target.value })} />
                    <div className="pkr-v">{usd(val)}</div>
                  </div>
                );
              })}
            </section>
          </div>
          <div className="pb-prev">
            <div className="pb-prev-k mono">Live preview · timaci.pro/professional/you</div>
            <div className="pv">
              <div className="pv-top"><img src="assets/mark.png" alt="" /><span>Timaci Licensed Professional</span></div>
              <div className="pv-photo">Coach photo</div>
              <h3 className="pv-h">{v.headline}</h3>
              <div className="pv-n">{v.niche}</div>
              <p className="pv-s">{v.story}</p>
              <div className="pv-pk">
                {Object.keys(ranges).filter(k => v.on.includes(k)).map((k, i) => (
                  <div key={k} className={'pv-p' + (i === 0 ? ' first' : '')}><span>{k}</span><b>{usd(v.pk[k])}</b></div>
                ))}
              </div>
              <button className="btn btn-p" style={{ width: '100%', justifyContent: 'center' }}>Book a Strategy Session</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { GrowHome, Playbook, GrowLesson, Leads, Scripts, ProfileBuilder });
