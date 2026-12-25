import { useState } from 'react';
import { Check, ChevronLeft } from 'lucide-react';
import { C, CARD_SHADOW, serif, sans } from './theme';

const clock = ms => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const medLabel = med => [med.name, med.dosage].filter(Boolean).join(' ');

function hhmm(ms) {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function born(birthdate) {
  const d = new Date(`${birthdate}T00:00:00`);
  return Number.isNaN(d.getTime()) ? '' : `born ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

const secondaryBtn = { background: C.card, border: 'none', boxShadow: CARD_SHADOW, borderRadius: 22, minHeight: 44, padding: '0 18px', fontSize: 15, fontWeight: 600, color: C.text, fontFamily: sans, cursor: 'pointer' };
const primaryBtn = { width: '100%', background: C.rose, color: '#fff', border: 'none', borderRadius: 16, minHeight: 52, fontSize: 16, fontWeight: 600, fontFamily: sans, cursor: 'pointer' };
// 16px text so iOS does not zoom the page when the field is focused
const field = { width: '100%', display: 'block', minWidth: 0, WebkitAppearance: 'none', border: `1px dashed ${C.mutedLight}`, borderRadius: 12, padding: 12, fontSize: 16, color: C.text, background: C.card, fontFamily: sans };

// Shown after a dose is marked given: who gave it and when, whether it has
// saved, an easy undo, and what is due next. The person's name and allergies
// stay on screen the whole time.
export default function DoseConfirmed({ dose, title, given, total, next, userId, shared, syncState, onUpdate, onUndo, onNext, onClose }) {
  const [editing, setEditing] = useState(null); // 'time' | 'note' | null
  const [draft, setDraft] = useState('');
  const [problem, setProblem] = useState('');
  const { entry, r, med } = dose;

  const saved = !entry.pending
    ? (shared ? 'Your team can see this now' : 'Saved to your account')
    : syncState === 'offline'
      ? 'Not synced yet. Keep Aiden open until you’re back online.'
      : 'Saving…';
  const giver = entry.loggedBy === userId ? 'you' : entry.loggedByName || 'someone else';

  function edit(kind) {
    setProblem('');
    setDraft(kind === 'time' ? hhmm(entry.loggedAt) : entry.note || '');
    setEditing(kind);
  }

  function save() {
    if (editing === 'time') {
      const [h, m] = draft.split(':').map(Number);
      const at = new Date(entry.loggedAt);
      at.setHours(h, m, 0, 0);
      if (!draft || Number.isNaN(at.getTime())) return setProblem('Enter a time.');
      if (at.getTime() > Date.now()) return setProblem('The time can’t be later than now.');
      onUpdate({ loggedAt: at.getTime() });
    } else {
      onUpdate({ note: draft.trim() });
    }
    setEditing(null);
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={`${medLabel(med)} given`}
      style={{ position: 'fixed', inset: 0, zIndex: 1500, background: C.card, display: 'flex', flexDirection: 'column', paddingTop: 'env(safe-area-inset-top, 0px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', flexShrink: 0 }}>
        <button onClick={onClose} aria-label="Back to medications" style={{ width: 44, height: 44, background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChevronLeft size={20} color={C.muted} />
        </button>
        <p style={{ flex: 1, textAlign: 'center', fontSize: 16, fontWeight: 600, color: C.text, fontFamily: sans, marginRight: 44 }}>{title}</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 24px 24px' }}>
        {r && (
          <div style={{ background: C.pinkTint, borderRadius: 20, padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="initials" style={{ width: 48, height: 48, borderRadius: '50%', background: C.plum, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: serif, fontSize: 16, flexShrink: 0 }}>
                {r.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div style={{ minWidth: 0 }}>
                <p style={{ fontSize: 17, fontWeight: 600, color: C.text, fontFamily: sans }}>{r.name}</p>
                <p style={{ fontSize: 14, color: C.muted, fontFamily: sans }}>
                  {[r.relationship, r.birthdate && born(r.birthdate)].filter(Boolean).join(' · ')}
                </p>
              </div>
            </div>
            {r.allergies?.length > 0 && (
              <div style={{ background: C.card, borderRadius: 14, padding: '12px 16px', marginTop: 12, display: 'flex', gap: 10 }}>
                <span aria-hidden="true" className="initials" style={{ width: 22, height: 22, borderRadius: '50%', background: C.rose, color: '#fff', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>!</span>
                <p style={{ fontSize: 15, color: C.text, fontFamily: sans, lineHeight: 1.45 }}>
                  <strong style={{ color: C.rose }}>Allergies:</strong> {r.allergies.join(', ')}
                </p>
              </div>
            )}
          </div>
        )}

        <div style={{ textAlign: 'center', paddingTop: 24 }}>
          {/* Hidden while editing so Save stays above the keyboard */}
          {!editing && (
            <div style={{ width: entry.note ? 72 : 120, height: entry.note ? 72 : 120, borderRadius: '50%', background: `${C.sage}1F`, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ width: entry.note ? 52 : 84, height: entry.note ? 52 : 84, borderRadius: '50%', background: C.sage, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Check size={entry.note ? 26 : 40} color="#fff" strokeWidth={3} />
              </div>
            </div>
          )}
          <h1 style={{ fontSize: 34, fontWeight: 400, color: C.text, fontFamily: serif, margin: '16px 0 8px' }}>Given</h1>
          <p style={{ fontSize: 18, fontWeight: 600, color: C.text, fontFamily: sans }}>{medLabel(med)}</p>
          <div role="status" style={{ fontSize: 15, color: C.muted, fontFamily: sans, lineHeight: 1.6, marginTop: 4 }}>
            <p>Given by {giver} at {clock(entry.loggedAt)}</p>
            <p>{saved}</p>
          </div>
          {entry.note && editing !== 'note' && (
            <p style={{ fontSize: 15, color: C.text, fontFamily: sans, background: C.roseLight, borderRadius: 14, padding: 16, marginTop: 16, textAlign: 'left', whiteSpace: 'pre-wrap' }}>{entry.note}</p>
          )}

          {!editing ? (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
              <button onClick={() => edit('time')} style={secondaryBtn}>Change time</button>
              <button onClick={() => edit('note')} style={secondaryBtn}>{entry.note ? 'Edit note' : 'Add a note'}</button>
            </div>
          ) : (
            <div style={{ marginTop: 16, textAlign: 'left' }}>
              {editing === 'time'
                ? <input type="time" aria-label="Time given" value={draft} onChange={e => { setDraft(e.target.value); setProblem(''); }} style={field} />
                : <textarea aria-label="Note" rows={3} maxLength={500} autoFocus value={draft} onChange={e => setDraft(e.target.value)} placeholder="Anything others should know" style={field} />}
              {problem && <p role="alert" style={{ fontSize: 14, color: C.rose, fontFamily: sans, marginTop: 8 }}>{problem}</p>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button onClick={() => setEditing(null)} style={secondaryBtn}>Cancel</button>
                <button onClick={save} style={{ ...secondaryBtn, background: C.text, color: '#fff' }}>Save</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {!editing && (
        <div style={{ flexShrink: 0, boxShadow: '0 -4px 20px rgba(43,37,40,0.08)', padding: '16px 24px calc(env(safe-area-inset-bottom, 0px) + 8px)', textAlign: 'center' }}>
          <p style={{ fontSize: 15, color: C.muted, fontFamily: sans, marginBottom: 16 }}>
            {given} of {total} given.
            {next
              ? <> Next: <strong style={{ color: C.text }}>{medLabel(next.med)}</strong></>
              : given === total ? ' All done.' : ' Nothing else left to mark.'}
          </p>
          <button onClick={next ? () => onNext(next.key) : onClose} style={primaryBtn}>{next ? 'Next medication' : 'Done'}</button>
          <button onClick={onUndo} style={{ background: 'none', border: 'none', minHeight: 44, marginTop: 8, fontSize: 15, fontWeight: 600, color: C.primary, fontFamily: sans, cursor: 'pointer' }}>Undo "given"</button>
        </div>
      )}
    </div>
  );
}
