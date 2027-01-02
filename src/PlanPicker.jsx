import { useEffect, useId, useState } from 'react';
import { Plus, Search, Shield, X } from 'lucide-react';
import { Sheet, body, field, label, primary, secondary } from './HelpCard';
import { ERROR_RED } from './validation';
import { US_STATES, addressParts } from './address';
import { loadPlans, planDetail, planName, searchPlans } from './insurancePlans';
import { plansWithoutCard } from './insuranceCard';

// Searching for insurance plans by name. Nothing is suggested until someone types.
// Kept identical in the web and mobile apps.

const MUTED = '#71656B';
const TEXT = '#2B2528';
const ROSE = '#904848';
const SHOW = 20;
const row = { display: 'flex', alignItems: 'center', gap: 12, minHeight: 56, background: '#F7F5F2', borderRadius: 14, padding: '8px 8px 8px 14px' };
const small = { display: 'block', fontSize: 13, color: MUTED, lineHeight: 1.4 };
const strong = { display: 'block', fontSize: 15, fontWeight: 600, color: TEXT, lineHeight: 1.4, overflowWrap: 'anywhere' };

/** `state` is where the person lives, if known. `onChange` gets the new list of plans, `onTyping` what's in the search box. */
export function PlanPicker({ plans, onChange, onTyping, state: home = '' }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(''); // a state chosen here
  const [list, setList] = useState({ state: '', year: '', plans: [], failed: false });
  const [shown, setShown] = useState(SHOW);
  const [tries, setTries] = useState(0);
  const [note, setNote] = useState('');
  const state = picked || home;
  const typed = query.trim();

  useEffect(() => {
    let live = true;
    loadPlans(state).then(
      found => live && setList({ state, failed: false, ...found }),
      () => live && setList({ state, year: '', plans: [], failed: true }));
    return () => { live = false; };
  }, [state, tries]);

  const ready = list.state === state;
  const found = searchPlans(typed, ready ? list.plans : []).filter(p => !plans.includes(p));
  const has = plans.some(p => planName(p).toLowerCase() === typed.toLowerCase());
  const exact = found.some(p => planName(p).toLowerCase() === typed.toLowerCase());

  function search(text) { setQuery(text); setShown(SHOW); onTyping?.(text.trim()); }
  function add(plan) {
    if (!plans.includes(plan)) onChange([...plans, plan]);
    setNote(`${planName(plan)} added`);
    search('');
    document.getElementById(`${id}-search`)?.focus();
  }
  const pick = { ...row, width: '100%', border: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', background: '#fff', boxShadow: '0 0 0 1px #E2E2E2' };

  return (
    <div>
      {plans.length > 0 && (
        <ul aria-label="Chosen plans" style={{ listStyle: 'none', margin: '0 0 16px', padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {plans.map(p => (
            <li key={p} style={row}>
              <Shield size={20} color={ROSE} aria-hidden="true" style={{ flexShrink: 0 }} />
              <span style={{ flex: 1, minWidth: 0 }}><span style={strong}>{planName(p)}</span><span style={small}>{planDetail(p)}</span></span>
              <button type="button" aria-label={`Remove ${planName(p)}`} onClick={() => { onChange(plans.filter(x => x !== p)); setNote(`${planName(p)} removed`); }}
                style={{ width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', color: MUTED, cursor: 'pointer', flexShrink: 0 }}><X size={18} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      )}

      <label htmlFor={`${id}-search`} style={label}>{plans.length ? 'Search for another plan' : 'Search for a plan'}</label>
      <div style={{ position: 'relative' }}>
        <Search size={18} color={MUTED} aria-hidden="true" style={{ position: 'absolute', left: 14, top: 15, pointerEvents: 'none' }} />
        <input id={`${id}-search`} value={query} autoComplete="off" autoCorrect="off" spellCheck={false} placeholder="Plan or insurance company"
          onChange={e => { search(e.target.value); setNote(''); }}
          onKeyDown={e => { if (e.key === 'Enter') e.preventDefault(); }} style={{ ...field(false), paddingLeft: 42 }} />
      </div>

      <div style={{ marginTop: 12 }}>
        <label htmlFor={`${id}-state`} style={label}>State</label>
        <select id={`${id}-state`} value={state} onChange={e => { setPicked(e.target.value); setShown(SHOW); }} style={field(false)}>
          <option value="" disabled={!!home}>Choose a state to see its plans</option>
          {US_STATES.map(s => <option key={s.code} value={s.code}>{s.name}</option>)}
        </select>
      </div>

      {list.failed && ready && (
        <p role="alert" style={{ ...body, color: ERROR_RED, marginTop: 12 }}>
          This state's plans couldn't be loaded.{' '}
          <button type="button" onClick={() => setTries(n => n + 1)} style={{ background: 'none', border: 'none', padding: '8px 0', color: ROSE, font: 'inherit', fontWeight: 600, textDecoration: 'underline', cursor: 'pointer' }}>Try again</button>
        </p>
      )}

      <p role="status" style={{ ...body, fontSize: 14, marginTop: 12 }}>
        {typed.length < 2 ? note : !ready ? 'Loading plans…' : found.length ? `${found.length} ${found.length === 1 ? 'plan' : 'plans'} found. Choose one to add it.` : has ? "That plan's already added." : 'No plans found. Check the spelling, or add it as you typed it.'}
      </p>

      {typed.length >= 2 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
          {found.slice(0, shown).map(p => (
            <button key={p} type="button" onClick={() => add(p)} style={pick}>
              <span style={{ flex: 1, minWidth: 0 }}><span style={strong}>{planName(p)}</span><span style={small}>{planDetail(p)}</span></span>
              <Plus size={18} color={ROSE} aria-hidden="true" style={{ flexShrink: 0, marginRight: 6 }} />
            </button>
          ))}
          {found.length > shown && <button type="button" onClick={() => setShown(n => n + SHOW)} style={secondary}>Show more</button>}
          {!exact && !has && (
            <button type="button" onClick={() => add(typed)} style={{ ...pick, boxShadow: 'none', background: 'none', color: ROSE, fontSize: 15, fontWeight: 600, overflowWrap: 'anywhere' }}>
              <Plus size={18} aria-hidden="true" style={{ flexShrink: 0 }} />Add "{typed}" as typed
            </button>
          )}
          {ready && list.year && <p style={{ ...body, fontSize: 13 }}>Plan names are from Medicare and HealthCare.gov, {list.year}. For a plan from a job, search for the insurance company.</p>}
        </div>
      )}
    </div>
  );
}

/** `onSave(changes)` saves changes on the recipient and resolves to true if it worked. */
export function PlansSheet({ recipient, who, onClose, onSave }) {
  const [plans, setPlans] = useState(() => plansWithoutCard(recipient));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [typing, setTyping] = useState('');
  async function save() {
    if (typing) { setError(`"${typing}" hasn't been added yet. Choose a plan from the list, or clear the search.`); return; }
    setBusy(true); setError('');
    const fromCards = (recipient.insurancePlans || []).filter(p => !plansWithoutCard(recipient).includes(p));
    if (await onSave({ insurancePlans: [...new Set([...fromCards, ...plans])] })) onClose();
    else { setBusy(false); setError("The plans weren't saved. Check your connection and try again."); }
  }
  return (
    <Sheet title="Insurance plans" onClose={busy ? () => {} : onClose} stayOpen>
      <p style={{ ...body, marginBottom: 16 }}>Find {who === 'their' ? 'the' : `${who}'s`} plan by name. It's usually on the front of the card.</p>
      <PlanPicker plans={plans} onChange={setPlans} onTyping={t => { setTyping(t); setError(''); }} state={recipient.state || addressParts(recipient).state} />
      {error && <p role="alert" style={{ ...body, color: ERROR_RED, marginTop: 12 }}>{error}</p>}
      <button type="button" onClick={save} disabled={busy} style={{ ...primary, marginTop: 20 }}>{busy ? 'Saving…' : 'Save plans'}</button>
    </Sheet>
  );
}
