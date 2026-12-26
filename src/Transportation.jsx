import { useState } from 'react';
import { Car, Truck, Mail, MessageSquare, Phone, Copy, Check, Plus, X, ExternalLink } from 'lucide-react';
import { C, sans } from './theme';
import {
  EMPTY_TRANSPORT, RIDE_NEEDS, RIDE_OPTIONS, DURATIONS,
  suggestRideNeed, rideNeedLabel, rideRequest, isEmail, isPhone,
} from './transport';

const label = { fontSize: 14, fontWeight: 700, color: C.mutedLight, fontFamily: sans, margin: '0 0 8px' };
const field = { width: '100%', minWidth: 0, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: '12px 14px', fontSize: 15, fontFamily: sans, color: C.text, outline: 'none', boxSizing: 'border-box' };
const panel = { background: '#f7f5f2', borderRadius: 14, padding: 16 };
const link  = { display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, color: C.primary, fontFamily: sans, fontSize: 14, fontWeight: 700, textDecoration: 'none', background: 'none', border: 'none', padding: 0, cursor: 'pointer' };
const action = { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 44, borderRadius: 12, border: 'none', background: C.roseLight, color: C.primary, fontFamily: sans, fontSize: 14, fontWeight: 700, textDecoration: 'none', cursor: 'pointer' };

export function Switch({ on, onChange, name }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={name} onClick={() => onChange(!on)}
      style={{ width: 48, height: 28, borderRadius: 14, background: on ? C.rose : C.border, border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 23 : 3, width: 22, height: 22, borderRadius: '50%', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'left 0.2s' }} />
    </button>
  );
}

function SendRequest({ transport, event }) {
  const [copied, setCopied] = useState(false);
  const contact = transport.customProvider.contact.trim();
  const text = rideRequest({ transport, event });
  const body = encodeURIComponent(text);

  function copy() {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }

  if (!contact) return <p style={{ fontSize: 13, color: C.muted, fontFamily: sans, lineHeight: 1.5, margin: '12px 0 0' }}>Add an email or phone number to send them the event details.</p>;
  return (
    <div style={{ marginTop: 16 }}>
      <p style={label}>Details to send</p>
      <p style={{ fontSize: 13, color: C.text, fontFamily: sans, lineHeight: 1.6, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', margin: '0 0 12px' }}>{text}</p>
      {!isEmail(contact) && !isPhone(contact) && (
        <p style={{ fontSize: 13, color: C.coral, fontFamily: sans, margin: '0 0 8px' }}>Enter a valid email or phone number to send.</p>
      )}
      <div style={{ display: 'flex', gap: 8 }}>
        {isEmail(contact) && (
          <a href={`mailto:${contact}?subject=${encodeURIComponent(`Transportation Request: ${event.title || 'Appointment'}`)}&body=${body}`} style={action}><Mail size={15} /> Email</a>
        )}
        {isPhone(contact) && (
          <a href={`sms:${contact.replace(/[^\d+]/g, '')}?&body=${body}`} style={action}><MessageSquare size={15} /> Text</a>
        )}
        <button type="button" onClick={copy} style={action}>{copied ? <Check size={15} /> : <Copy size={15} />} {copied ? 'Copied' : 'Copy'}</button>
      </div>
    </div>
  );
}

/** Ride planning inside the event forms. `event` fills in the request to a provider. */
export default function Transportation({ transport, onChange, recipient, event }) {
  const t = { ...EMPTY_TRANSPORT, ...transport };
  const suggested = suggestRideNeed(recipient);
  const provider = t.customProvider;
  const set = patch => onChange({ ...t, ...patch });
  const setProvider = patch => set({ customProvider: { name: '', contact: '', ...provider, ...patch } });

  return (
    <div style={panel}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: C.text, fontFamily: sans, margin: 0 }}><Car size={16} color={C.muted} /> Transportation</p>
          <p style={{ fontSize: 12, color: C.muted, fontFamily: sans, margin: '2px 0 0' }}>Plan a ride for this event</p>
        </div>
        <Switch name="Transportation" on={t.needed} onChange={on => onChange(on ? { ...EMPTY_TRANSPORT, needed: true, mobilityNeeds: suggested } : EMPTY_TRANSPORT)} />
      </div>

      {t.needed && (
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <p style={label}>Mobility needs</p>
            <div role="radiogroup" aria-label="Mobility needs" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {RIDE_NEEDS.map(n => {
                const active = t.mobilityNeeds === n.value;
                return (
                  <button key={n.value} type="button" role="radio" aria-checked={active} onClick={() => set({ mobilityNeeds: n.value })}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 44, padding: '10px 14px', borderRadius: 12, border: `1.5px solid ${active ? C.rose : C.border}`, background: active ? C.roseLight : 'white', cursor: 'pointer', textAlign: 'left', fontFamily: sans, fontSize: 14, fontWeight: active ? 700 : 400, color: active ? C.roseDark : C.text }}>
                    <span>{n.label}</span>
                    {active ? <Check size={15} color={C.rose} style={{ flexShrink: 0 }} />
                      : n.value === suggested && <span style={{ fontSize: 12, color: C.muted, flexShrink: 0 }}>Suggested</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p style={label}>Ride options</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(RIDE_OPTIONS[t.mobilityNeeds] || RIDE_OPTIONS.none).map(o => (
                <div key={o.name} style={{ background: 'white', borderRadius: 12, padding: '12px 14px 0' }}>
                  <p style={{ fontSize: 14, fontWeight: 700, color: C.text, fontFamily: sans, margin: 0 }}>{o.name}</p>
                  <p style={{ fontSize: 13, color: C.muted, fontFamily: sans, lineHeight: 1.5, margin: '2px 0 0' }}>{o.desc}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: 20 }}>
                    <a href={o.url} target="_blank" rel="noreferrer" style={link}>{o.cta} <ExternalLink size={13} /></a>
                    {o.phone && <a href={`tel:${o.phone.replace(/\D/g, '')}`} style={link}><Phone size={13} /> Call {o.phone}</a>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p style={label}>How long is the appointment?</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
              {DURATIONS.map(d => {
                const active = t.duration === d;
                return (
                  <button key={d} type="button" aria-pressed={active} onClick={() => set({ duration: active ? '' : d })}
                    style={{ minHeight: 36, padding: '6px 14px', borderRadius: 20, border: `1.5px solid ${active ? C.rose : C.border}`, background: active ? C.roseLight : 'white', color: active ? C.roseDark : C.muted, fontFamily: sans, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>{d}</button>
                );
              })}
            </div>
            <input aria-label="Other length" value={DURATIONS.includes(t.duration) ? '' : t.duration} onChange={e => set({ duration: e.target.value })} placeholder="Other length" style={field} />
          </div>

          <div>
            <p style={label}>Ride notes</p>
            <input aria-label="Ride notes" value={t.notes} onChange={e => set({ notes: e.target.value })} placeholder="e.g. Pick up at main entrance" style={field} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <p style={{ ...label, margin: 0 }}>Your own provider</p>
              {provider
                ? <button type="button" onClick={() => set({ customProvider: null })} style={{ ...link, color: C.muted }}><X size={14} /> Remove</button>
                : <button type="button" onClick={() => setProvider({})} style={link}><Plus size={14} /> Add</button>}
            </div>
            {provider && (
              <div style={{ background: 'white', borderRadius: 12, padding: 16 }}>
                <p style={label}>Name</p>
                <input aria-label="Provider name" value={provider.name} onChange={e => setProvider({ name: e.target.value })} placeholder="e.g. City Medical Transport" style={{ ...field, marginBottom: 16 }} />
                <p style={label}>Email or phone number</p>
                <input aria-label="Provider email or phone number" value={provider.contact} onChange={e => setProvider({ contact: e.target.value })} autoCapitalize="none" autoCorrect="off" placeholder="Email or phone" style={field} />
                <SendRequest transport={t} event={event} />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Transportation on an event's details, with ways to add, change or remove it. */
export function TransportSummary({ transport, onEdit, onRemove }) {
  const p = transport?.customProvider;
  const line = { fontSize: 14, color: C.muted, fontFamily: sans, lineHeight: 1.5, margin: '2px 0 0', overflowWrap: 'anywhere' };
  return (
    <div style={{ ...panel, padding: '6px 16px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: C.text, fontFamily: sans, margin: 0 }}><Car size={16} color={C.muted} /> Transportation</p>
        {transport?.needed ? (
          <div style={{ display: 'flex', gap: 16 }}>
            <button type="button" onClick={onEdit} style={link}>Change</button>
            <button type="button" onClick={onRemove} style={{ ...link, color: C.muted }}>Remove</button>
          </div>
        ) : <button type="button" onClick={onEdit} style={link}><Plus size={14} /> Add</button>}
      </div>
      {transport?.needed ? (
        <>
          <p style={line}>{[rideNeedLabel(transport), transport.duration].filter(Boolean).join(' · ')}</p>
          {transport.notes && <p style={line}>{transport.notes}</p>}
          {p?.name && <p style={{ ...line, color: C.text }}>{[p.name, p.contact].filter(Boolean).join(' · ')}</p>}
        </>
      ) : <p style={line}>Not arranged</p>}
    </div>
  );
}

/** Business accounts: ask the facility's own transport team for a pickup. */
export function FacilityTransport({ needed, pickupTime, onChange }) {
  return (
    <div style={panel}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <p style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, color: C.text, fontFamily: sans, margin: 0 }}><Truck size={16} color={C.muted} /> Needs facility transport</p>
          <p style={{ fontSize: 12, color: C.muted, fontFamily: sans, margin: '2px 0 0' }}>Flag for transport coordination</p>
        </div>
        <Switch name="Needs facility transport" on={!!needed} onChange={on => onChange({ needsFacilityTransport: on, pickupTime: on ? pickupTime || '09:00' : null })} />
      </div>
      {needed && (
        <div style={{ marginTop: 16 }}>
          <p style={label}>Pickup time</p>
          <input type="time" aria-label="Pickup time" value={pickupTime || ''} onChange={e => onChange({ needsFacilityTransport: true, pickupTime: e.target.value || null })} style={field} />
        </div>
      )}
    </div>
  );
}
