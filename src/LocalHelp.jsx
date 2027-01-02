import { useEffect, useId, useState } from 'react';
import { Check, ChevronRight, Coffee, Copy, ExternalLink, HandHeart, HelpCircle, ListPlus, Phone, Star, Stethoscope, Utensils, Users } from 'lucide-react';
import { serif, sans } from './theme';
import { Sheet, body, field, label, primary, quiet, secondary } from './HelpCard';
import { ERROR_RED } from './validation';
import { COVERAGE, NEEDS, coverageOf, findAgencies, fmtPhone, organizations, planContact, script, whoPays, zipOf } from './helpOptions';

// "I need help!": finds local home health agencies, aides, respite care and
// volunteers, and explains what may pay for them. Personal accounts only. Kept
// identical in the web and mobile apps.

const MUTED = '#71656B';
const ROSE = '#904848';
const INK = '#2B2528';
const ICONS = { medical: Stethoscope, daily: Utensils, break: Coffee, volunteer: HandHeart, unsure: HelpCircle };
const FIRST = 5;

const box = { background: '#F7F5F2', borderRadius: 16, padding: 16 };
const heading = { fontFamily: serif, fontSize: 19, fontWeight: 400, color: INK, lineHeight: 1.3, marginBottom: 8 };
const strong = { fontSize: 16, fontWeight: 600, color: INK, fontFamily: sans, lineHeight: 1.35 };
const option = { width: '100%', minHeight: 60, display: 'flex', alignItems: 'center', gap: 14, background: '#F7F5F2', border: 'none', borderRadius: 16, padding: '12px 16px', textAlign: 'left', cursor: 'pointer', fontFamily: sans };
const small = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 44, borderRadius: 12, padding: '8px 14px', fontSize: 15, fontWeight: 600, fontFamily: sans, cursor: 'pointer', border: 'none', textDecoration: 'none' };
const call = { ...small, background: ROSE, color: '#fff' };
const plain = { ...small, background: '#fff', color: INK, boxShadow: '0 0 0 1px #E2E2E2' };
const chip = on => ({ ...small, background: on ? '#FAECEA' : '#F7F5F2', color: on ? ROSE : INK, border: `1px solid ${on ? ROSE : 'transparent'}` });
const inline = { color: ROSE, fontWeight: 600 };

const firstNameOf = r => r?.nickname || r?.name?.split(' ')[0] || '';

/** The button, and the sheet it opens. `onAskFriend` offers the helpers people already have. */
export function NeedHelpButton({ recipients = [], onAddTodo, onAskFriend, style }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} style={{ ...primary, ...style }}>I need help!</button>
      {open && <LocalHelp recipients={recipients} onAddTodo={onAddTodo} onClose={() => setOpen(false)}
        onAskFriend={onAskFriend && (() => { setOpen(false); onAskFriend(); })} />}
    </>
  );
}

/** For the Resources page. */
export function NeedHelpCard({ recipients, onAddTodo }) {
  return (
    <section aria-label="Find local help" style={{ background: '#fff', borderRadius: 20, padding: 16, boxShadow: '0 0 0 1px #E2E2E2', marginBottom: 16 }}>
      <h2 style={{ ...heading, fontSize: 20, marginBottom: 2 }}>Need more help?</h2>
      <p style={{ ...body, marginBottom: 16 }}>Find home health care, a break or a volunteer near you, and what might pay for it.</p>
      <NeedHelpButton recipients={recipients} onAddTodo={onAddTodo} style={{ maxWidth: 320 }} />
    </section>
  );
}

export default function LocalHelp({ recipients, onClose, onAddTodo, onAskFriend }) {
  const people = recipients.filter(r => !r.isSample);
  const [need, setNeed] = useState('');
  const [step, setStep] = useState('need'); // 'need' | 'details' | 'results'
  const [who, setWho] = useState(people.length === 1 ? people[0].id : '');
  const [zip, setZip] = useState(people.length === 1 ? zipOf(people[0].zip) : '');
  const [coverage, setCoverage] = useState(people.length === 1 ? coverageOf(people[0]) : []);
  const person = people.find(r => r.id === who);

  function choosePerson(id) {
    const r = people.find(p => p.id === id);
    setWho(id);
    setZip(zipOf(r?.zip));
    setCoverage(coverageOf(r));
  }
  function chooseNeed(id) {
    setNeed(id);
    // Nothing to ask when Aiden already knows where they live and how they're covered
    setStep(zipOf(zip) && coverage.length && who ? 'results' : 'details');
  }

  if (step === 'need') return (
    <Sheet title="What would help most?" onClose={onClose}>
      <p style={{ ...body, marginBottom: 12 }}>You don't have to do this alone. Pick one and we'll find help near you.</p>
      <p style={{ ...body, color: INK, background: '#FAECEA', borderRadius: 16, padding: '12px 16px', marginBottom: 16 }}>
        Someone in danger? Call <a href="tel:911" style={inline}>911</a>.<br />
        All too much right now? Call or text <a href="tel:988" style={inline}>988</a>, free, day or night.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {NEEDS.map(n => <Option key={n.id} Icon={ICONS[n.id]} title={n.title} hint={n.hint} onClick={() => chooseNeed(n.id)} />)}
        {onAskFriend && <Option Icon={Users} title="Someone I know" hint="Ask a relative or friend for a ride or refill pickup" onClick={onAskFriend} />}
      </div>
    </Sheet>
  );
  if (step === 'details') return (
    <Details {...{ people, who, choosePerson, zip, setZip, coverage, setCoverage, onClose }} onBack={() => setStep('need')} onNext={() => setStep('results')} />
  );
  return <Results {...{ need, person, zip: zipOf(zip), coverage, onAddTodo, onClose }} onBack={() => setStep('need')} onChange={() => setStep('details')} />;
}

function Option({ Icon, title, hint, onClick }) {
  return (
    <button type="button" onClick={onClick} style={option}>
      <Icon size={22} color={ROSE} aria-hidden="true" style={{ flexShrink: 0 }} />
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...strong, display: 'block' }}>{title}</span>
        <span style={{ display: 'block', fontSize: 14, color: MUTED, lineHeight: 1.4, marginTop: 2 }}>{hint}</span>
      </span>
      <ChevronRight size={18} color={MUTED} aria-hidden="true" style={{ flexShrink: 0 }} />
    </button>
  );
}

function Details({ people, who, choosePerson, zip, setZip, coverage, setCoverage, onBack, onNext, onClose }) {
  const [tried, setTried] = useState(false);
  const id = useId();
  const bad = tried && !zipOf(zip);
  const toggle = k => setCoverage(c => (c.includes(k) ? c.filter(x => x !== k) : [...c, k]));
  return (
    <Sheet title="A few quick questions" onClose={onClose} onBack={onBack}>
      <form noValidate onSubmit={e => { e.preventDefault(); setTried(true); if (zipOf(zip)) onNext(); }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {people.length > 1 && (
          <div>
            <label htmlFor={`${id}-who`} style={label}>Who needs help?</label>
            <select id={`${id}-who`} value={who} onChange={e => choosePerson(e.target.value)} style={field(false)}>
              <option value="">Choose, or leave blank</option>
              {people.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label htmlFor={`${id}-zip`} style={label}>ZIP code where help is needed</label>
          <input id={`${id}-zip`} value={zip} onChange={e => setZip(e.target.value)} inputMode="numeric" autoComplete="off" maxLength={10} placeholder="84101"
            aria-invalid={bad} aria-describedby={bad ? `${id}-zip-error` : undefined} style={{ ...field(bad), maxWidth: 180 }} />
          {bad && <p id={`${id}-zip-error`} role="alert" style={{ fontSize: 14, color: ERROR_RED, fontFamily: sans, marginTop: 6 }}>Enter a 5-digit ZIP code</p>}
        </div>
        <div role="group" aria-labelledby={`${id}-cover`}>
          <span id={`${id}-cover`} style={{ ...label, marginBottom: 2 }}>What coverage do they have?</span>
          <p style={{ ...body, fontSize: 14, marginBottom: 10 }}>Choose all that apply. Skip it if you're not sure.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {COVERAGE.map(([k, words]) => (
              <button key={k} type="button" aria-pressed={coverage.includes(k)} onClick={() => toggle(k)} style={chip(coverage.includes(k))}>
                {coverage.includes(k) && <Check size={16} aria-hidden="true" />} {words}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" style={primary}>Find help</button>
      </form>
    </Sheet>
  );
}

function Results({ need, person, zip, coverage, onAddTodo, onBack, onChange, onClose }) {
  const plan = planContact(person, coverage);
  const pays = whoPays(need, coverage, person);
  const orgs = organizations(need, coverage, person);
  const covered = COVERAGE.filter(([k]) => coverage.includes(k)).map(([, w]) => w).join(', ');
  const todo = onAddTodo && ((name, phone) => onAddTodo({ title: `${phone ? 'Call' : 'Look at'} ${name}${phone ? `: ${fmtPhone(phone)}` : ''}`, recipientId: person?.id ?? null }));
  return (
    <Sheet title={NEEDS.find(n => n.id === need).title} onClose={onClose} onBack={onBack}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <p style={body}>
          {person ? `For ${firstNameOf(person)}, near ${zip}` : `Near ${zip}`}{covered && `, with ${covered}`}.{' '}
          <button type="button" onClick={onChange} style={{ ...inline, background: 'none', border: 'none', padding: '4px 0', fontSize: 15, fontFamily: sans, cursor: 'pointer', textDecoration: 'underline' }}>Change</button>
        </p>

        {need !== 'volunteer' && (
          <section aria-label="What may pay for it">
            <h3 style={heading}>What may pay for it</h3>
            <div style={{ ...box, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {pays.length === 0 && <p style={{ ...body, color: INK }}>It depends on their coverage. The people below can check what they qualify for, free of charge.</p>}
              {pays.map(p => <div key={p.id}><p style={strong}>{p.label}</p><p style={{ ...body, color: INK }}>{p.text}</p></div>)}
              {plan?.phone && <a href={`tel:${plan.phone.replace(/[^\d+]/g, '')}`} style={plain}><Phone size={16} aria-hidden="true" /> Call {plan.name}</a>}
            </div>
          </section>
        )}

        {need === 'medical' && <Agencies zip={zip} plan={plan} coverage={coverage} todo={todo} />}

        <section aria-label="People who can find it for you">
          <h3 style={heading}>{need === 'volunteer' ? 'Where to find volunteers' : 'People who can find it for you'}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orgs.map(o => <Listing key={o.id} name={o.name} text={o.text} phone={o.phone} url={o.url} cta={o.cta} todo={todo} />)}
          </div>
        </section>

        <WhatToSay lines={script(need, coverage, plan)} />
        {need === 'volunteer' && <p style={body}>Each program checks its own volunteers, so ask about background checks before anyone visits.</p>}
        <p style={{ ...body, fontSize: 14 }}>Aiden isn't paid to list anyone and hasn't checked them itself. Coverage rules vary, so confirm with the plan before care starts.</p>
      </div>
    </Sheet>
  );
}

function Agencies({ zip, plan, coverage, todo }) {
  const [state, setState] = useState({ status: 'loading' });
  const [all, setAll] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setState({ status: 'loading' }); setAll(false);
    findAgencies(zip).then(d => live && setState({ status: 'ready', ...d }), e => { console.error('Local help:', e.message); if (live) setState({ status: 'failed' }); });
    return () => { live = false; };
  }, [zip, attempt]);
  const { status, agencies = [], total, updated } = state;
  const medicareSite = <a href="https://www.medicare.gov/care-compare/?providerType=HomeHealth" target="_blank" rel="noopener noreferrer" style={inline}>Medicare's website</a>;
  const network = coverage.includes('advantage') || coverage.includes('private');
  return (
    <section aria-label="Home health agencies">
      <h3 style={heading}>Medicare-certified agencies that serve {zip}</h3>
      {status === 'loading' && <p role="status" style={body}>Looking…</p>}
      {status === 'failed' && (
        <div role="alert" style={box}>
          <p style={{ ...body, color: INK, marginBottom: 12 }}>The list couldn't be loaded. Check your connection and try again.</p>
          <button type="button" onClick={() => setAttempt(n => n + 1)} style={plain}>Try again</button>
        </div>
      )}
      {status === 'ready' && agencies.length === 0 && <p style={{ ...box, ...body, color: INK }}>Medicare doesn't list an agency for {zip}. Check the ZIP code, search {medicareSite}, or call the Eldercare Locator below.</p>}
      {status === 'ready' && agencies.length > 0 && (
        <>
          <p style={{ ...body, marginBottom: 12 }}>
            {network
              ? `No public list shows who is in ${plan?.name ? `${plan.name}'s` : "a plan's"} network, so ask the agency or the plan before you start.`
              : 'They meet federal health and safety standards. The best rated are first.'}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {(all ? agencies : agencies.slice(0, FIRST)).map(a => (
              <Listing key={a.id} name={a.name} place={`${a.city}, ${a.state}`} phone={a.phone} text={a.offers.join(', ')} todo={todo}
                ratings={[a.care && ['Medicare quality rating', a.care], a.patients && ['Patient survey', a.patients]].filter(Boolean)} />
            ))}
          </div>
          {!all && agencies.length > FIRST && <button type="button" onClick={() => setAll(true)} style={{ ...secondary, marginTop: 16 }}>Show {agencies.length - FIRST} more</button>}
          <p style={{ ...body, fontSize: 14, marginTop: 12 }}>
            {total > agencies.length && (all ? `These are the ${agencies.length} best rated of ${total}. ` : '')}Ratings are from Medicare, {updated}. {(all || agencies.length <= FIRST) && <>See more on {medicareSite}.</>}
          </p>
        </>
      )}
    </section>
  );
}

function Listing({ name, place, text, phone, url, cta = 'Website', ratings, todo }) {
  const [added, setAdded] = useState(''); // '' | 'saving' | 'done' | 'failed'
  async function add() {
    setAdded('saving');
    setAdded(await todo(name, phone) === false ? 'failed' : 'done');
  }
  return (
    <div style={{ borderRadius: 20, padding: 16, boxShadow: '0 0 0 1px #E2E2E2' }}>
      <p style={strong}>{name}</p>
      {place && <p style={{ ...body, fontSize: 14 }}>{place}</p>}
      {ratings?.length > 0 && (
        <p style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 14px', fontSize: 14, color: INK, fontFamily: sans, margin: '6px 0' }}>
          {ratings.map(([words, n]) => <span key={words} style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Star size={14} color={ROSE} fill={ROSE} aria-hidden="true" /> {words}: {n} of 5</span>)}
        </p>
      )}
      {ratings?.length === 0 && <p style={{ ...body, fontSize: 14, margin: '6px 0' }}>Not enough patients to rate yet</p>}
      <p style={body}>{text}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {phone && <a href={`tel:${phone}`} aria-label={`Call ${name}, ${fmtPhone(phone)}`} style={call}><Phone size={16} aria-hidden="true" /> {fmtPhone(phone)}</a>}
        {url && <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${cta}: ${name} (opens a new page)`} style={phone ? plain : call}><ExternalLink size={16} aria-hidden="true" /> {cta}</a>}
        {todo && (
          <button type="button" onClick={add} disabled={added === 'saving' || added === 'done'} aria-label={added === 'done' ? `${name} is on your to-do list` : `Add ${name} to your to-do list`} style={plain}>
            {added === 'done' ? <><Check size={16} aria-hidden="true" /> On your to-do list</> : <><ListPlus size={16} aria-hidden="true" /> {phone ? 'Call later' : 'Save for later'}</>}
          </button>
        )}
      </div>
      {added === 'failed' && <p role="alert" style={{ fontSize: 14, color: ERROR_RED, fontFamily: sans, marginTop: 8 }}>That didn't save. Check your connection and try again.</p>}
    </div>
  );
}

function WhatToSay({ lines }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(lines.map(l => `• ${l}`).join('\n')); setCopied(true); } catch { setCopied(false); }
  }
  return (
    <section aria-label="What to ask when you call">
      <h3 style={heading}>What to ask when you call</h3>
      <div style={box}>
        <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {lines.map(l => <li key={l} style={{ ...body, color: INK }}>{l}</li>)}
        </ul>
        <button type="button" onClick={copy} style={{ ...quiet, width: 'auto', padding: '8px 0', minHeight: 44, display: 'inline-flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
          {copied ? <><Check size={16} aria-hidden="true" /> Copied</> : <><Copy size={16} aria-hidden="true" /> Copy these questions</>}
        </button>
      </div>
    </section>
  );
}
