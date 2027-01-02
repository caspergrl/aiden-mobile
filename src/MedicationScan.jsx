import { useEffect, useId, useState, useRef } from 'react';
import { Camera, Loader2, Upload, X } from 'lucide-react';
import { aiAllowed } from './consent';
import { Sheet, primary, secondary, quiet, label, body, field } from './HelpCard';
import { ERROR_RED } from './validation';
import { preparePhoto } from './insuranceCard';
import { FREQUENCIES, MAX_PHOTOS, forSomeoneElse, photoPlan, readMedicationPhotos } from './medicationPhotos';

// Take a picture of a medication list or the bottles, check what Aiden read,
// and add each one to the person's profile. The photos aren't kept.
// Kept identical in the web and mobile apps.

const TEXT = '#2B2528';
const MUTED = '#71656B';
const ROSE = '#904848';
const box = { background: '#F7F5F2', borderRadius: 14, padding: '12px 14px' };
const row = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 };
const onPhone = () => window.matchMedia?.('(pointer: coarse)').matches;
const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const PhotoButton = ({ onClick, style }) => (
  <button type="button" onClick={onClick} style={style || { ...secondary, ...row, fontSize: 15 }}>
    <Camera size={style ? 14 : 17} aria-hidden="true" />Add from a photo
  </button>
);

/** `onAdd(fields)` and `onUpdate(id, changes)` save one medication and resolve to true if it worked. */
export function MedicationPhotosButton({ style, ...props }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <PhotoButton onClick={() => setOpen(true)} style={style} />
      {open && <MedicationPhotos {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

export function MedicationPhotos({ recipient, medications, onAdd, onUpdate, onClose }) {
  const [step, setStep] = useState('photos'); // 'photos' | 'whose' | 'review' | 'done'
  const [photos, setPhotos] = useState([]); // { id, blob, url }
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);
  const who = recipient.nickname || recipient.name?.split(' ')[0] || 'them';
  const urls = useRef([]);
  useEffect(() => () => urls.current.forEach(u => URL.revokeObjectURL(u)), []);

  async function pick(files) {
    setError('');
    const room = MAX_PHOTOS - photos.length;
    for (const file of files.slice(0, room)) {
      try {
        const blob = await preparePhoto(file, 2200);
        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        setPhotos(p => [...p, { id: crypto.randomUUID(), blob, url }]);
      } catch (e) { setError(e.message); }
    }
    if (files.length > room) setError(`You can read up to ${MAX_PHOTOS} photos at a time. Add these first, then start again with the rest.`);
  }

  async function read() {
    if (!(await aiAllowed())) return;
    setBusy(true); setError('');
    try {
      const r = await readMedicationPhotos(photos.map(p => p.blob));
      if (!r?.isList) { setError("Aiden couldn't find any medications in that. Try a closer, brighter photo with the whole list showing."); return; }
      // Compared with what was there when it was read, so the list holds still while saving
      setResult({ personName: r.personName, known: medications, found: r.medications.map((m, i) => ({ ...m, key: String(i) })) });
      setStep(forSomeoneElse(r.personName, recipient) ? 'whose' : 'review');
    } catch (e) {
      console.error('Medication photos:', e?.code);
      setError({
        'functions/resource-exhausted': "You've read a lot of photos in the last hour. Please try again later, or type them in.",
        'functions/out-of-range': 'That list is too long to read at once. Try one page at a time.',
        'too-big': 'Those photos are too large to read together. Remove one and try again.',
      }[e?.code] || "The photos couldn't be read. Check your connection and try again.");
    } finally { setBusy(false); }
  }

  const close = busy ? () => {} : onClose;
  const startOver = () => { setResult(null); setPhotos([]); setError(''); setStep('photos'); };

  if (step === 'done') {
    return (
      <Sheet title="Saved" onClose={onClose}>
        <p role="status" style={{ ...body, color: TEXT, marginBottom: 12 }}>
          {[done.added && `${count(done.added, 'medication')} added to ${who}'s profile.`, done.changed && `${count(done.changed, 'medication')} updated.`].filter(Boolean).join(' ')}
        </p>
        <p style={{ ...body, marginBottom: 20 }}>{done.added > 0 ? "To get reminders at the right time, open each medication and add when it's taken." : 'Open any you changed to check the times are still right.'}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" onClick={onClose} style={primary}>Done</button>
          <button type="button" onClick={startOver} style={quiet}>Add more from another photo</button>
        </div>
      </Sheet>
    );
  }
  if (step === 'whose') {
    return (
      <Sheet title="Whose list is this?" onClose={onClose} stayOpen>
        <p style={{ ...body, marginBottom: 20 }}>This list has the name <strong style={{ color: TEXT }}>{result.personName}</strong> on it, and you're adding to {who}'s profile.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button type="button" onClick={startOver} style={primary}>Use a different photo</button>
          <button type="button" onClick={() => setStep('review')} style={secondary}>It is {who}'s list</button>
        </div>
      </Sheet>
    );
  }
  if (step === 'review') {
    return <Review who={who} recipient={recipient} result={result} photos={photos} onAdd={onAdd} onUpdate={onUpdate}
      onClose={onClose} onBack={() => { setResult(null); setStep('photos'); }} onDone={d => { setDone(d); setStep('done'); }} />;
  }
  return (
    <Sheet title="Add from a photo" onClose={close} stayOpen>
      <p style={{ ...body, marginBottom: 16 }}>Take a picture of {who}'s medication list, a pharmacy printout or the bottle labels. Aiden reads it, and you check everything before it's added.</p>
      {photos.length > 0 && (
        <ul style={{ listStyle: 'none', margin: '0 0 12px', padding: 0, display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
          {photos.map((p, i) => (
            <li key={p.id} style={{ position: 'relative' }}>
              <img src={p.url} alt={`Photo ${i + 1}`} style={{ display: 'block', width: '100%', height: 150, objectFit: 'cover', borderRadius: 12 }} />
              <button type="button" aria-label={`Remove photo ${i + 1}`} disabled={busy} onClick={() => setPhotos(ps => ps.filter(x => x.id !== p.id))}
                style={{ position: 'absolute', top: 0, right: 0, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'none', border: 'none', cursor: 'pointer' }}>
                <span style={{ width: 28, height: 28, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={16} color={TEXT} /></span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <PickButtons more={photos.length > 0} disabled={busy || photos.length >= MAX_PHOTOS} onPick={pick} />
      <p role="alert" style={{ ...body, color: ERROR_RED, marginTop: error ? 14 : 0 }}>{error}</p>
      {photos.length > 0 && (
        <button type="button" onClick={read} disabled={busy} style={{ ...primary, ...row, marginTop: 16 }}>
          {busy && <Loader2 size={18} aria-hidden="true" style={{ animation: 'spin 1s linear infinite' }} />}
          {busy ? 'Reading…' : photos.length === 1 ? 'Read this photo' : `Read these ${photos.length} photos`}
        </button>
      )}
      <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
      <p style={{ ...body, fontSize: 13, marginTop: 12 }}>To read them, Aiden sends the photos to Anthropic, its AI provider. Aiden doesn't save the photos.</p>
    </Sheet>
  );
}

function PickButtons({ more, disabled, onPick }) {
  const cameraRef = useRef(null);
  const fileRef = useRef(null);
  const picked = e => { const files = [...(e.target.files || [])]; e.target.value = ''; if (files.length) onPick(files); };
  const button = { ...secondary, ...row, flex: '1 1 140px', width: 'auto', fontSize: 15, opacity: disabled ? 0.5 : 1 };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {onPhone() && <button type="button" disabled={disabled} onClick={() => cameraRef.current.click()} style={button}><Camera size={17} aria-hidden="true" />{more ? 'Take another' : 'Take photo'}</button>}
      <button type="button" disabled={disabled} onClick={() => fileRef.current.click()} style={button}><Upload size={17} aria-hidden="true" />{more ? 'Choose more' : 'Choose photos'}</button>
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" hidden onChange={picked} />
      <input ref={fileRef} type="file" accept="image/*" multiple hidden data-pick="files" onChange={picked} />
    </div>
  );
}

// ── Checking what was read ────────────────────────────────────────────────────
function Review({ who, recipient, result, photos, onAdd, onUpdate, onClose, onBack, onDone }) {
  const [found, setFound] = useState(result.found);
  const [ticks, setTicks] = useState({}); // only what the person changed
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const saved = useRef({ added: 0, changed: 0 });
  const { items, already, stopElsewhere } = photoPlan(found, result.known);
  // A choice only counts for what it was made about, not for what an edit turned it into
  const choice = i => `${i.key}/${i.op.type}/${i.op.id || ''}`;
  const isOn = i => i.canTick && (ticks[choice(i)] ?? i.checked);
  const on = items.filter(isOn);
  const adding = on.filter(i => i.op.type === 'add').length;

  async function save() {
    // Offline, a save waits without ever finishing
    if (navigator.onLine === false) { setError("You're offline. Connect to the internet, then save these."); return; }
    setBusy(true); setError('');
    const worked = [];
    for (const i of on) {
      const ok = await (i.op.type === 'add' ? onAdd({ ...i.op.data, recipientId: recipient.id }) : onUpdate(i.op.id, i.op.data)).catch(() => false);
      if (ok) { worked.push(i.key); saved.current[i.op.type === 'add' ? 'added' : 'changed']++; }
    }
    if (worked.length === on.length) { onDone(saved.current); return; }
    // Leave only what still needs saving, so trying again can't add anything twice
    setFound(f => f.filter(m => !worked.includes(m.key)));
    setError(`${worked.length ? `${count(worked.length, 'medication')} saved, but ${on.length - worked.length} didn't.` : "Those weren't saved."} Check your connection and try again.`);
    setBusy(false);
  }

  return (
    <Sheet title="Check what Aiden read" onClose={busy ? () => {} : onClose} onBack={busy ? undefined : onBack} stayOpen>
      <p style={{ ...body, marginBottom: 12 }}>Compare each one with the list or the bottle. Aiden can misread names and numbers.</p>
      {recipient.allergies?.length > 0 && <p style={{ ...box, ...body, color: TEXT, marginBottom: 12 }}><strong>{who}'s allergies:</strong> {recipient.allergies.join(', ')}</p>}
      <details style={{ marginBottom: 12 }}>
        <summary style={{ minHeight: 44, display: 'flex', alignItems: 'center', fontSize: 15, fontWeight: 600, color: ROSE, cursor: 'pointer' }}>See your {photos.length === 1 ? 'photo' : 'photos'}</summary>
        {photos.map((p, i) => <img key={p.id} src={p.url} alt={`Photo ${i + 1}`} style={{ display: 'block', width: '100%', borderRadius: 12, marginBottom: 8 }} />)}
      </details>

      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.map(i => (
          <li key={i.key} style={box}>
            {editing === i.key
              ? <EditMed med={i.med} onCancel={() => setEditing(null)} onSave={m => { setFound(f => f.map(x => (x.key === i.key ? { ...x, ...m, unclear: [] } : x))); setEditing(null); }} />
              : (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 4 }}>
                  <label style={{ flex: 1, minWidth: 0, display: 'flex', gap: 12, alignItems: 'flex-start', minHeight: 44, cursor: i.canTick ? 'pointer' : 'default' }}>
                    <input type="checkbox" checked={isOn(i)} disabled={busy || !i.canTick} onChange={e => { const v = e.target.checked; setTicks(t => ({ ...t, [choice(i)]: v })); }} style={{ width: 22, height: 22, margin: 0, flexShrink: 0, accentColor: ROSE }} />
                    <span style={{ minWidth: 0, overflowWrap: 'anywhere', lineHeight: 1.5 }}>
                      <span style={{ display: 'block', fontSize: 16, fontWeight: 600, color: TEXT, lineHeight: 1.4 }}>{i.label}</span>
                      {i.detail && <span style={{ display: 'block', fontSize: 15, color: TEXT }}>{i.detail}</span>}
                      {i.instructions && <span style={{ display: 'block', fontSize: 14, color: MUTED }}>{i.instructions}</span>}
                      {!i.med.stop && !i.med.dosage && !i.med.unclear?.includes('dosage') && <span style={{ display: 'block', fontSize: 14, color: MUTED }}>No dosage on the list</span>}
                      {i.note && <span style={{ display: 'block', fontSize: 14, fontWeight: 600, color: ROSE, marginTop: 2 }}>{i.note}</span>}
                    </span>
                  </label>
                  {!i.med.stop && <button type="button" disabled={busy} onClick={() => setEditing(i.key)} aria-label={`Edit ${i.label}`} style={{ minWidth: 44, minHeight: 44, margin: '-10px -8px 0 0', background: 'none', border: 'none', color: ROSE, fontSize: 15, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer' }}>Edit</button>}
                </div>
              )}
          </li>
        ))}
      </ul>

      <div style={{ ...body, fontSize: 14, margin: '12px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {already.length > 0 && <p>Already in Aiden: {already.join(', ')}.</p>}
        {stopElsewhere.length > 0 && <p>The list says to stop these, so they aren't shown: {stopElsewhere.join(', ')}.</p>}
        <p>If anything looks different from what {who} takes now, check with the pharmacist or doctor.</p>
      </div>
      <p role="alert" style={{ ...body, color: ERROR_RED, marginBottom: error ? 12 : 0 }}>{error}</p>
      {items.length === 0
        ? <button type="button" onClick={onClose} style={primary}>Nothing new to add</button>
        : (
          <button type="button" onClick={save} disabled={busy || !on.length || editing !== null} style={{ ...primary, opacity: busy || !on.length || editing !== null ? 0.6 : 1 }}>
            {busy ? 'Saving…' : editing !== null ? 'Finish editing first' : !on.length ? 'Choose what to add' : adding === on.length ? `Add ${count(adding, 'medication')}` : `Save ${count(on.length, 'medication')}`}
          </button>
        )}
    </Sheet>
  );
}

function EditMed({ med, onSave, onCancel }) {
  const [f, setF] = useState({ name: med.name, dosage: med.dosage, frequency: med.frequency, instructions: med.instructions });
  const [missing, setMissing] = useState(false);
  const id = useId();
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const input = (k, name, props) => (
    <div style={{ marginBottom: 12 }}>
      <label htmlFor={`${id}-${k}`} style={label}>{name}</label>
      <input id={`${id}-${k}`} value={f[k]} onChange={e => set(k, e.target.value)} autoComplete="off" style={{ ...field(k === 'name' && missing && !f.name.trim()), background: '#fff' }} {...props} />
    </div>
  );
  return (
    <div>
      {input('name', 'Medication name', { autoCorrect: 'off', spellCheck: false, 'aria-invalid': missing && !f.name.trim() })}
      {missing && !f.name.trim() && <p role="alert" style={{ ...body, fontSize: 14, color: ERROR_RED, margin: '-6px 0 12px' }}>Medication name is required</p>}
      {input('dosage', 'Dosage', { placeholder: 'e.g. 500 mg' })}
      <div style={{ marginBottom: 12 }}>
        <label htmlFor={`${id}-freq`} style={label}>How often</label>
        <select id={`${id}-freq`} value={f.frequency} onChange={e => set('frequency', e.target.value)} style={{ ...field(false), background: '#fff' }}>
          <option value="">Not specified</option>
          {FREQUENCIES.map(x => <option key={x} value={x}>{x}</option>)}
        </select>
      </div>
      {input('instructions', 'Instructions', { placeholder: 'e.g. Take with food' })}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => { if (!f.name.trim()) { setMissing(true); return; } onSave(Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v.trim()]))); }} style={{ ...primary, flex: 1, fontSize: 15 }}>Done</button>
        <button type="button" onClick={onCancel} style={{ ...quiet, flex: 1, fontSize: 15 }}>Cancel</button>
      </div>
    </div>
  );
}
