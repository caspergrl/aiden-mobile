import { useState, useRef } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Send, Sparkles } from 'lucide-react-native';
import { C } from '../../src/data/recipients';

const SUGGESTIONS = [
  'What should I know about Parkinson\'s medication timing?',
  'How do I talk to Dad about accepting help?',
  'What are signs Mom\'s diabetes is poorly controlled?',
  'Tips for reducing caregiver burnout',
];

const WELCOME = {
  id: 'w1',
  role: 'assistant',
  text: "Hi Holly! I'm Aiden, your caregiving assistant. I'm here to help you navigate care for Margaret and Thomas — whether that's understanding their conditions, preparing for appointments, or just talking through a tough day.\n\nWhat's on your mind?",
};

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

export default function ChatScreen() {
  const [messages, setMessages] = useState([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  async function send(text) {
    const userText = text || input.trim();
    if (!userText) return;
    setInput('');

    const userMsg = { id: Date.now().toString(), role: 'user', text: userText };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 50);

    // Placeholder response — real implementation calls Firebase/Claude
    setTimeout(() => {
      const reply = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: "That's a really important question. Caregiving is complex, and I want to make sure I give you the most helpful answer. This is a placeholder response — when connected to Claude, I'll be able to give you personalized guidance based on Margaret and Thomas's specific situations.",
      };
      setMessages(prev => [...prev, reply]);
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }, 1200);
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <View style={s.headerIcon}>
          <Sparkles size={16} color="#fff" />
        </View>
        <View>
          <Text style={s.title}>Ask Aiden</Text>
          <Text style={s.subtitle}>Your caregiving assistant</Text>
        </View>
      </View>

      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={0}>
        <ScrollView
          ref={scrollRef}
          style={s.scroll}
          contentContainerStyle={s.content}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
        >
          {messages.map(msg => <Message key={msg.id} msg={msg} />)}
          {loading && (
            <View style={[m.row, m.asstRow]}>
              <View style={m.avatar}><Sparkles size={14} color="#fff" /></View>
              <View style={[m.bubble, m.asstBubble]}>
                <Text style={m.asstText}>Thinking...</Text>
              </View>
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
          <TextInput
            style={s.input}
            placeholder="Ask me anything about caregiving..."
            placeholderTextColor={C.mutedLight}
            value={input}
            onChangeText={setInput}
            multiline
            returnKeyType="default"
          />
          <TouchableOpacity
            style={[s.sendBtn, !input.trim() && s.sendBtnDisabled]}
            onPress={() => send()}
            disabled={!input.trim()}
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  headerIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.rose, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20, fontWeight: '900', color: C.text, letterSpacing: -0.3 },
  subtitle: { fontSize: 12, color: C.muted },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 8 },
  suggestions: { marginTop: 16 },
  suggestLabel: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.4, marginBottom: 8 },
  suggestPill: { backgroundColor: C.card, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: C.border },
  suggestText: { fontSize: 14, color: C.text },
  inputArea: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.border },
  input: { flex: 1, backgroundColor: C.bg, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 15, color: C.text, maxHeight: 100 },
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
});
