import { useState, useRef } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send, Sparkles, Mic, MicOff, Phone, AlertTriangle } from 'lucide-react-native';
import { httpsCallable } from 'firebase/functions';
import { C } from '../../src/data/recipients';
import { functions, waitForAuth } from '../../src/firebase/config';
import { useVoiceInput } from '../../src/hooks/useVoiceInput';

// ── Suggestions (same as web) ────────────────────────────────────────────────

const SUGGESTIONS = [
  "What signs should I watch for with memory issues?",
  "How do I get a HIPAA authorization form?",
  "What is an Advanced Directive?",
  "How do I manage caregiver burnout?",
];

// ── Emergency detection (same patterns as web) ───────────────────────────────

const EMERGENCY_PATTERNS = [
  /chest\s*pain/i, /can'?t\s+breath/i, /not\s+breath/i, /trouble\s+breath/i,
  /difficulty\s+breath/i, /stroke/i, /facial\s+droop/i, /arm\s+weakness/i,
  /slurred\s+speech/i, /collapsed/i, /unconscious/i, /unresponsive/i,
  /severe\s+bleed/i, /won'?t\s+wake/i, /not\s+waking/i, /can'?t\s+wake/i,
  /seizure/i, /overdos/i, /poisoning/i, /suicid/i,
  /kill\s+(my|him|her)self/i, /want\s+to\s+die/i, /end\s+(my|his|her)\s+life/i,
  /not\s+worth\s+living/i, /head\s+injury/i,
];
const CRISIS_PATTERNS = [
  /suicid/i, /kill\s+(my|him|her)self/i, /want\s+to\s+die/i,
  /end\s+(my|his|her)\s+life/i, /not\s+worth\s+living/i,
];
const POISON_PATTERNS = [/overdos/i, /poisoning/i, /swallowed/i, /ingested/i];

function checkEmergency(text) {
  return {
    isEmergency: EMERGENCY_PATTERNS.some(p => p.test(text)),
    isCrisis: CRISIS_PATTERNS.some(p => p.test(text)),
    isPoisoning: POISON_PATTERNS.some(p => p.test(text)),
  };
}

// ── Emergency banner ─────────────────────────────────────────────────────────

function EmergencyBanner({ isCrisis, isPoisoning }) {
  if (isCrisis) {
    return (
      <View style={eb.banner}>
        <AlertTriangle size={16} color="#c0392b" />
        <View style={{ flex: 1 }}>
          <Text style={eb.title}>If you or someone is in crisis</Text>
          <Text style={eb.body}>Call or text 988 (Suicide & Crisis Lifeline) — available 24/7.</Text>
        </View>
        <TouchableOpacity style={eb.callBtn} onPress={() => Linking.openURL('tel:988')}>
          <Phone size={14} color="#fff" />
          <Text style={eb.callText}>988</Text>
        </TouchableOpacity>
      </View>
    );
  }
  if (isPoisoning) {
    return (
      <View style={eb.banner}>
        <AlertTriangle size={16} color="#c0392b" />
        <View style={{ flex: 1 }}>
          <Text style={eb.title}>Poison Control</Text>
          <Text style={eb.body}>Call 1-800-222-1222 immediately — available 24/7.</Text>
        </View>
        <TouchableOpacity style={eb.callBtn} onPress={() => Linking.openURL('tel:18002221222')}>
          <Phone size={14} color="#fff" />
          <Text style={eb.callText}>Call</Text>
        </TouchableOpacity>
      </View>
    );
  }
  return (
    <View style={eb.banner}>
      <AlertTriangle size={16} color="#c0392b" />
      <View style={{ flex: 1 }}>
        <Text style={eb.title}>This sounds like an emergency</Text>
        <Text style={eb.body}>Call 911 immediately if someone is in danger.</Text>
      </View>
      <TouchableOpacity style={eb.callBtn} onPress={() => Linking.openURL('tel:911')}>
        <Phone size={14} color="#fff" />
        <Text style={eb.callText}>911</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Message bubble ───────────────────────────────────────────────────────────

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <View style={[m.row, isUser ? m.userRow : m.asstRow]}>
      {!isUser && (
        <View style={m.avatar}>
          <Sparkles size={14} color="#fff" />
        </View>
      )}
      <View style={[m.bubble, isUser ? m.userBubble : m.asstBubble]}>
        <Text style={[m.text, isUser ? m.userText : m.asstText]}>{msg.text}</Text>
      </View>
    </View>
  );
}

// ── Screen ───────────────────────────────────────────────────────────────────

function makeConvId() {
  return 'chat_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

const WELCOME_TEXT = "Hi! I'm Aiden, your caregiving assistant. I'm here to help you navigate care for the people you love — whether that's understanding conditions, preparing for appointments, or just talking through a tough day.\n\nWhat's on your mind?";

export default function ChatScreen() {
  const [convId] = useState(makeConvId);
  const [messages, setMessages] = useState([{ id: 'w1', role: 'assistant', text: WELCOME_TEXT }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [emergency, setEmergency] = useState(null);
  const scrollRef = useRef(null);

  const { listening, interimText, toggle: toggleMic, available: voiceAvailable } = useVoiceInput((transcript) => {
    setInput(prev => (prev.trim() ? prev + ' ' + transcript : transcript));
  });

  const isInConversation = messages.length > 1;

  async function send(text) {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput('');
    setError(null);

    // Check for emergency keywords before sending
    const emergencyResult = checkEmergency(userText);
    if (emergencyResult.isEmergency) {
      setEmergency(emergencyResult);
    } else {
      setEmergency(null);
    }

    const userMsg = { id: Date.now().toString(), role: 'user', text: userText };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setLoading(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);

    try {
      await waitForAuth;
      const askAiden = httpsCallable(functions, 'askAiden');
      const result = await askAiden({
        messages: updatedMessages.map(msg => ({ role: msg.role, text: msg.text })),
        conversationId: convId,
        scopedRecipientId: null,
      });

      // The function may return a pendingAction (tool call) instead of plain text.
      // Mobile doesn't support tool confirmations yet — use preText or a fallback.
      const replyText = result.data.text
        ?? result.data.pendingAction?.preText
        ?? "I'm here to help. What would you like to know?";

      const reply = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: replyText,
      };
      setMessages(prev => [...prev, reply]);
    } catch (e) {
      console.error('askAiden error:', e);
      setError('Something went wrong. Please try again.');
      setMessages(prev => prev.filter(msg => msg.id !== userMsg.id));
      setInput(userText);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <View style={s.headerIcon}>
          <Sparkles size={16} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Ask Aiden</Text>
          <Text style={s.subtitle}>Your caregiving assistant</Text>
        </View>
        {isInConversation && (
          <TouchableOpacity
            style={s.newChatBtn}
            onPress={() => {
              setMessages([{ id: 'w1', role: 'assistant', text: WELCOME_TEXT }]);
              setInput('');
              setError(null);
              setEmergency(null);
            }}
          >
            <Text style={s.newChatText}>New chat</Text>
          </TouchableOpacity>
        )}
      </View>

      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          ref={scrollRef}
          style={s.scroll}
          contentContainerStyle={s.content}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map(msg => <Message key={msg.id} msg={msg} />)}

          {emergency?.isEmergency && (
            <EmergencyBanner isCrisis={emergency.isCrisis} isPoisoning={emergency.isPoisoning} />
          )}

          {loading && (
            <View style={[m.row, m.asstRow]}>
              <View style={m.avatar}><Sparkles size={14} color="#fff" /></View>
              <View style={[m.bubble, m.asstBubble, { flexDirection: 'row', gap: 5 }]}>
                {[0, 1, 2].map(i => (
                  <View key={i} style={[m.dot, { opacity: 0.4 + i * 0.2 }]} />
                ))}
              </View>
            </View>
          )}

          {error && (
            <View style={s.errorBanner}>
              <Text style={s.errorText}>{error}</Text>
            </View>
          )}

          {messages.length === 1 && (
            <View style={s.suggestions}>
              <Text style={s.suggestLabel}>Try asking:</Text>
              {SUGGESTIONS.map((q, i) => (
                <TouchableOpacity key={i} style={s.suggestPill} onPress={() => send(q)} activeOpacity={0.7}>
                  <Text style={s.suggestText}>{q}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>

        <View style={s.inputArea}>
          {voiceAvailable && (
            <TouchableOpacity
              style={[s.micBtn, listening && s.micBtnActive]}
              onPress={toggleMic}
            >
              {listening ? <MicOff size={18} color="#fff" /> : <Mic size={18} color={C.muted} />}
            </TouchableOpacity>
          )}
          <TextInput
            style={s.input}
            placeholder={listening ? (interimText || 'Listening…') : 'Ask me anything about caregiving…'}
            placeholderTextColor={listening ? C.rose : C.mutedLight}
            value={listening ? interimText : input}
            onChangeText={listening ? undefined : setInput}
            editable={!listening}
            multiline
            returnKeyType="default"
          />
          <TouchableOpacity
            style={[s.sendBtn, (!input.trim() || listening || loading) && s.sendBtnDisabled]}
            onPress={() => send()}
            disabled={!input.trim() || listening || loading}
          >
            <Send size={18} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  newChatBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: C.border },
  newChatText: { fontSize: 12, fontWeight: '600', color: C.muted },
  headerIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.rose, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '900', color: C.text, letterSpacing: -0.3 },
  subtitle: { fontSize: 12, color: C.muted },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 8 },
  suggestions: { marginTop: 16 },
  suggestLabel: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.4, marginBottom: 8 },
  suggestPill: { backgroundColor: C.card, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: C.border },
  suggestText: { fontSize: 14, color: C.text },
  errorBanner: { backgroundColor: '#fdf2f2', borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#fac5c5' },
  errorText: { fontSize: 13, color: '#c0392b', textAlign: 'center' },
  inputArea: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.border },
  input: { flex: 1, backgroundColor: C.bg, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: C.text, maxHeight: 100 },
  micBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border },
  micBtnActive: { backgroundColor: C.rose, borderColor: C.rose },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: C.rose, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { opacity: 0.4 },
});

const m = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 12, gap: 8 },
  userRow: { justifyContent: 'flex-end' },
  asstRow: { justifyContent: 'flex-start', alignItems: 'flex-end' },
  avatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.rose, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '80%', borderRadius: 18, padding: 12 },
  userBubble: { backgroundColor: C.rose, borderBottomRightRadius: 4 },
  asstBubble: { backgroundColor: C.card, borderWidth: 1, borderColor: C.border, borderBottomLeftRadius: 4 },
  text: { fontSize: 15, lineHeight: 22 },
  userText: { color: '#fff' },
  asstText: { color: C.text },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.mutedLight },
});

const eb = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fdf2f2', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#fac5c5' },
  title: { fontSize: 13, fontWeight: '700', color: '#c0392b', marginBottom: 2 },
  body: { fontSize: 12, color: '#7a3030', lineHeight: 17 },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#c0392b', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 6 },
  callText: { fontSize: 12, fontWeight: '700', color: '#fff' },
});
