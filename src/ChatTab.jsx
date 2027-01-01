import { useEffect, useRef, useState } from 'react';
import { Plus, Send, X } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { C, serif, sans, CARD_SHADOW_SM } from './theme';
import { spaceDoc, authorMark, chatDocId } from './space';
import { checkEmergency } from './emergencyCheck';
import { aiAllowed } from './consent';
import { todayISO } from './localDate';
import { renderMarkdown } from './renderMarkdown';

const SUGGESTIONS = [
  "What signs should I watch for with Mom's memory?",
  "How do I find out if insurance will cover something?",
  "What is an Advanced Directive?",
  "How do I manage caregiver burnout?",
];

const GREETING = "Hi! I'm Aiden, your personal caregiving assistant. I'm here to help you navigate caring for your loved ones, from medical questions to legal documents, insurance, and emotional support. What can I help you with?";

/** A chat with nothing asked yet. The app holds it, so it survives switching tabs. */
export const newChat = () => ({
  id: 'chat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  messages: [{ role: 'assistant', text: GREETING }], waiting: false, error: '', emergency: null,
});

function Emergency({ isCrisis, isPoisoning }) {
  const line = { fontSize: 15, lineHeight: 1.5, color: '#7f1d1d', fontFamily: sans };
  const call = { color: '#7f1d1d', fontWeight: 700 };
  return (
    <div role="alert" style={{ background: '#fef2f2', borderRadius: 14, padding: 16 }}>
      <p style={{ ...line, fontWeight: 700 }}>If this is an emergency, <a href="tel:911" style={call}>call 911</a> now.</p>
      {isCrisis && <p style={{ ...line, marginTop: 4 }}>If you or someone you know is in crisis, call or text <a href="tel:988" style={call}>988</a> (Suicide &amp; Crisis Lifeline), available 24/7.</p>}
      {isPoisoning && <p style={{ ...line, marginTop: 4 }}>For poisoning or overdose, call Poison Control: <a href="tel:18002221222" style={call}>1-800-222-1222</a>.</p>}
    </div>
  );
}

const Heart = () => <div aria-hidden="true" style={{ width: 28, height: 28, background: 'linear-gradient(135deg, #dde8f6, #f0dde6)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 14 }}>🤍</div>;

export default function ChatTab({ chat, setChat, user, org, orgRole, recipients = [] }) {
  const [input, setInput] = useState('');
  const [showSuggested, setShowSuggested] = useState(true);
  const endRef = useRef(null);
  const { messages, waiting, error, emergency } = chat;
  const started = messages.length > 1;
  useEffect(() => { if (started) endRef.current?.scrollIntoView({ block: 'end' }); }, [messages.length, waiting, started]);

  async function send(raw) {
    const text = raw.trim();
    if (!text || waiting) return;
    // An answer that arrives after a new chat, or another account, has opened is dropped
    const update = change => setChat(c => (c.id === chat.id ? { ...c, ...change(c) } : c));
    // Emergency numbers show at once, before asking to use AI or waiting for it
    const found = checkEmergency(text);
    update(() => ({ error: '', emergency: found.isEmergency ? found : null }));
    if (!(await aiAllowed())) return; // what they wrote stays in the box
    const asked = { role: 'user', text, ts: Date.now() };
    const sent  = [...messages, asked];
    update(() => ({ messages: sent, waiting: true }));
    setInput('');
    if (!started) {
      setDoc(spaceDoc(db, user.uid, org?.id, 'conversations', chatDocId(user.uid, org?.id, chat.id)), {
        title: text.slice(0, 60) + (text.length > 60 ? '…' : ''),
        ...authorMark(user, { name: user.displayName }, org?.id),
      }, { merge: true }).catch(() => {});
    }
    try {
      const { data } = await httpsCallable(getFunctions(), 'askAiden')({
        messages: sent, conversationId: chat.id, actions: false, today: todayISO(),
        scopedRecipientId: !org && recipients.length === 1 ? recipients[0].id : null,
      });
      update(c => ({ messages: [...c.messages, { role: 'assistant', text: data.text, ts: Date.now() }], waiting: false }));
    } catch (e) {
      console.error('askAiden error:', e?.code);
      update(c => ({ messages: c.messages.filter(m => m !== asked), waiting: false, error: "Aiden couldn't answer. Check your connection and try again." }));
      setInput(text);
    }
  }

  const bubble = { background: C.card, borderRadius: '18px 18px 18px 4px', boxShadow: CARD_SHADOW_SM };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: C.text, fontFamily: serif, letterSpacing: -0.5 }}>Ask Aiden</h1>
          {started && (
            <button onClick={() => { setChat(newChat()); setInput(''); }} style={{ minHeight: 44, display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: C.rose, fontSize: 15, fontWeight: 600, fontFamily: sans, cursor: 'pointer' }}>
              <Plus size={16} aria-hidden="true" /> New chat
            </button>
          )}
        </div>
        {org && orgRole !== 'owner' && <p style={{ fontSize: 14, color: C.muted, fontFamily: sans, lineHeight: 1.5 }}>Your organization's owner can see this chat, and it can't be deleted.</p>}
        {messages.map((m, i) => {
          const mine = m.role === 'user';
          return (
            <div key={i} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', gap: 8, alignItems: 'flex-end' }}>
              {!mine && <Heart />}
              <div style={{ ...(mine ? { background: C.rose, borderRadius: '18px 18px 4px 18px', whiteSpace: 'pre-wrap' } : bubble), maxWidth: '80%', minWidth: 0, color: mine ? 'white' : C.text, padding: '11px 15px', fontSize: 15, lineHeight: 1.6, fontFamily: sans, overflowWrap: 'anywhere' }}>
                {mine ? m.text : renderMarkdown(m.text)}
              </div>
            </div>
          );
        })}
        {waiting && (
          <div role="status" aria-label="Aiden is writing" style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <Heart />
            <div style={{ ...bubble, padding: '13px 16px', display: 'flex', gap: 5 }}>
              {[0, 1, 2].map(j => <div key={j} style={{ width: 6, height: 6, borderRadius: '50%', background: C.mutedLight, animation: 'pulse 1.2s infinite', animationDelay: `${j * 0.2}s` }} />)}
            </div>
          </div>
        )}
        {emergency && <Emergency {...emergency} />}
        {error && <p role="alert" style={{ fontSize: 15, color: '#b3261e', fontFamily: sans, lineHeight: 1.5 }}>{error}</p>}
        <div ref={endRef} />
      </div>

      {!started && showSuggested && (
        <div style={{ padding: '0 18px 10px', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: C.mutedLight, fontFamily: sans }}>Suggested</p>
            <button onClick={() => setShowSuggested(false)} aria-label="Hide suggestions" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}>
              <X size={14} color={C.mutedLight} />
            </button>
          </div>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => send(s)} style={{ background: C.card, border: 'none', borderRadius: 14, padding: '10px 14px', textAlign: 'left', fontSize: 14, color: C.text, fontFamily: sans, cursor: 'pointer', boxShadow: CARD_SHADOW_SM }}>{s}</button>
          ))}
        </div>
      )}

      <form onSubmit={e => { e.preventDefault(); send(input); }} style={{ padding: '10px 18px 16px', background: C.card, display: 'flex', gap: 10, alignItems: 'center' }}>
        <input value={input} onChange={e => setInput(e.target.value)} aria-label="Ask Aiden a question" placeholder="Ask anything about caregiving..." style={{ flex: 1, minWidth: 0, background: C.bg, border: `1px solid ${C.border}`, borderRadius: 22, padding: '10px 16px', fontSize: 16, fontFamily: sans, color: C.text, outline: 'none' }} />
        <button type="submit" aria-label="Send" disabled={!input.trim() || waiting} style={{ width: 44, height: 44, flexShrink: 0, background: input.trim() && !waiting ? C.rose : '#ECECF5', border: 'none', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <Send size={16} color={input.trim() && !waiting ? 'white' : C.muted} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
