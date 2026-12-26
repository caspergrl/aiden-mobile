import { useState, useEffect, useRef } from 'react';
import { signOut } from 'firebase/auth';
import { Mail } from 'lucide-react';
import { auth } from './firebase';
import { C, serif, sans } from './theme';
import { sendBrandedVerification } from './sendVerification';

const SEND_ERRORS = {
  'auth/too-many-requests':         "We've sent several emails already. Please wait a few minutes, then try again.",
  'auth/unauthorized-continue-uri': "We couldn't send the email because of a setup problem on our side. Please contact support.",
  'auth/invalid-continue-uri':      "We couldn't send the email because of a setup problem on our side. Please contact support.",
  'auth/network-request-failed':    'Check your internet connection and try again.',
};

// Every Aiden account needs a verified email before it can open the app
// (the web app has the same screen). onVerified is called once it is.
export default function VerifyEmailScreen({ user, onVerified }) {
  const [checking, setChecking] = useState(false);
  const [sending, setSending]   = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [message, setMessage]   = useState(null); // { error, text }
  const cooldownTimer = useRef(null);
  useEffect(() => () => clearTimeout(cooldownTimer.current), []);

  async function check({ quiet = false } = {}) {
    if (!quiet) { setChecking(true); setMessage(null); }
    try {
      await user.reload();
      if (user.emailVerified) { await onVerified(); return; }
      if (!quiet) setMessage({ error: true, text: "Your email isn't verified yet. Open the link we sent you, then try again." });
    } catch (e) {
      console.error('Verification check failed:', e?.code, e?.message);
      if (!quiet) setMessage({ error: true, text: "We couldn't check your email status. Check your internet connection and try again." });
    }
    if (!quiet) setChecking(false);
  }

  // Coming back from the mail app: check without making them tap anything
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible') check({ quiet: true }); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  async function resend() {
    setSending(true); setMessage(null);
    try {
      await sendBrandedVerification(user);
      setMessage({ text: 'Email sent. Check your inbox, and your spam or junk folder.' });
      setCooldown(true);
      cooldownTimer.current = setTimeout(() => setCooldown(false), 60000);
    } catch (e) {
      console.error('Verification email failed:', e?.code, e?.message);
      setMessage({ error: true, text: SEND_ERRORS[e?.code] || "We couldn't send the email. Please try again." });
    }
    setSending(false);
  }

  const button = { width: '100%', borderRadius: 14, padding: '14px 16px', fontSize: 16, fontWeight: 700, fontFamily: sans, cursor: 'pointer' };
  return (
    <div style={{ height: '100%', overflowY: 'auto', background: '#fff', fontFamily: sans, color: C.text }}>
      <div style={{ minHeight: '100%', boxSizing: 'border-box', maxWidth: 420, margin: '0 auto', display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', padding: 'max(env(safe-area-inset-top, 0px), 40px) 24px max(env(safe-area-inset-bottom, 0px), 32px)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: C.lavenderLight, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <Mail size={28} color={C.plum} aria-hidden="true" />
        </div>
        <h1 style={{ fontFamily: serif, fontSize: 26, fontWeight: 400, margin: '0 0 12px' }}>Verify your email</h1>
        <p style={{ fontSize: 16, color: C.muted, lineHeight: 1.6, margin: '0 0 24px' }}>
          We sent a link to <strong style={{ color: C.text, overflowWrap: 'anywhere' }}>{user.email}</strong>. Open it, then come back here. If you don't see it, check your spam or junk folder.
        </p>
        <div aria-live="polite">
          {message && (
            <p style={{ fontSize: 15, lineHeight: 1.5, color: message.error ? C.rose : C.sage, background: message.error ? '#FBF3F3' : '#F1F6F0', borderRadius: 12, padding: '12px 16px', margin: '0 0 16px' }}>{message.text}</p>
          )}
        </div>
        <button onClick={() => check()} disabled={checking} style={{ ...button, background: C.rose, color: '#fff', border: 'none', marginBottom: 12 }}>
          {checking ? 'Checking…' : "I've verified my email"}
        </button>
        <button onClick={resend} disabled={sending || cooldown} style={{ ...button, background: '#fff', color: sending || cooldown ? C.muted : C.text, border: `1px solid ${C.border}`, marginBottom: 12 }}>
          {sending ? 'Sending…' : cooldown ? 'You can resend in a minute' : 'Resend the email'}
        </button>
        <button onClick={() => signOut(auth)} style={{ ...button, background: 'none', color: C.muted, border: 'none', fontWeight: 600 }}>
          Use a different account
        </button>
      </div>
    </div>
  );
}
