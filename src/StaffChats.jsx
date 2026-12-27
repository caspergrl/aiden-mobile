import { useState, useEffect } from 'react';
import { getDocs } from 'firebase/firestore';
import { ArrowLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { db } from './firebase';
import { spaceCol } from './space';
import { C, serif, sans, CARD_SHADOW_SM } from './theme';
import EmptyState from './EmptyState';

const when = c => (c.updatedAt?.toDate ? c.updatedAt.toDate() : null);
const fmt = c => when(c)?.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) || '';
const cardStyle = { background: C.card, borderRadius: 20, padding: 16, boxShadow: CARD_SHADOW_SM };

// Owner only (the security rules refuse everyone else): the team's Ask Aiden
// chats from the website, to read but never change.
export default function StaffChats({ user, org, onBack }) {
  const [chats, setChats] = useState(null);
  const [error, setError] = useState(false);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    getDocs(spaceCol(db, user.uid, org.id, 'conversations'))
      .then(snap => setChats(snap.docs.map(d => ({ ...d.data(), id: d.id }))
        .filter(c => c.createdBy !== user.uid && c.messages?.length)
        .sort((a, b) => (when(b) || 0) - (when(a) || 0))))
      .catch(e => { console.error('Staff chats failed to load:', e?.code); setError(true); });
  }, [org.id, user.uid]);

  const open = chats?.find(c => c.id === openId);
  const text = { fontSize: 14, color: C.muted, fontFamily: sans, lineHeight: 1.6 };
  return (
    <div style={{ padding: '8px 18px 24px' }}>
      <button onClick={open ? () => setOpenId(null) : onBack}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, minHeight: 44, background: 'none', border: 'none', color: C.roseDark, fontSize: 14, fontWeight: 700, fontFamily: sans, cursor: 'pointer', padding: 0 }}>
        <ArrowLeft size={16} /> {open ? 'All staff chats' : 'Account'}
      </button>
      <h1 style={{ fontSize: 24, fontWeight: 600, color: C.text, fontFamily: serif, margin: '4px 0' }}>{open ? open.title || 'Untitled chat' : 'Staff chats'}</h1>
      {open ? (
        <>
          <p style={{ ...text, marginBottom: 16 }}>{open.createdByName || 'A team member'} · {fmt(open)} · Read only</p>
          {open.messages.map((m, i) => (
            <div key={i} style={{ ...cardStyle, marginBottom: 16 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: C.muted, fontFamily: sans, marginBottom: 6 }}>{m.role === 'user' ? (open.createdByName || 'Team member') : 'Aiden'}</p>
              <p style={{ ...text, color: C.text, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{m.text}</p>
            </div>
          ))}
        </>
      ) : (
        <>
          <p style={{ ...text, marginBottom: 20 }}>Your team's Ask Aiden chats at {org.name}. Staff are told you can see these. Their personal chats never appear here.</p>
          {error ? <p role="alert" style={{ ...text, color: C.roseDark }}>We couldn't load staff chats. Please try again.</p>
            : !chats ? <p style={text}>Loading…</p>
            : chats.length === 0 ? <EmptyState size="sm" icon={MessageSquare} title="No staff chats yet" body="When your team uses Ask Aiden on the website, their chats will appear here." />
            : chats.map(c => (
              <button key={c.id} onClick={() => setOpenId(c.id)}
                style={{ ...cardStyle, width: '100%', border: 'none', textAlign: 'left', cursor: 'pointer', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ flex: 1, minWidth: 0, fontFamily: sans }}>
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 600, color: C.text }}>{c.title || 'Untitled chat'}</span>
                  <span style={{ display: 'block', fontSize: 13, color: C.muted, marginTop: 4 }}>{c.createdByName || 'A team member'} · {fmt(c)}</span>
                </span>
                <ChevronRight size={16} color={C.muted} style={{ flexShrink: 0 }} />
              </button>
            ))}
        </>
      )}
    </div>
  );
}
