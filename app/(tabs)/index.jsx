import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, ChevronRight, X } from 'lucide-react-native';
import { C, initials } from '../../src/data/recipients';
import { useData, recipientColorPair } from '../../src/context/DataContext';

const RELATIONSHIPS = ['Mother', 'Father', 'Spouse', 'Partner', 'Sibling', 'Child', 'Grandparent', 'Other'];

function AddRecipientModal({ visible, onClose }) {
  const { addRecipient } = useData();
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [relationship, setRelationship] = useState('');
  const [dob, setDob] = useState('');
  const [address, setAddress] = useState('');

  function submit() {
    if (!name.trim() || !relationship) return;
    addRecipient({ name: name.trim(), nickname: nickname.trim(), relationship, dob: dob.trim(), address: address.trim() });
    setName(''); setNickname(''); setRelationship(''); setDob(''); setAddress('');
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={ms.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={ms.sheet}>
          <View style={ms.handle} />
          <View style={ms.headerRow}>
            <Text style={ms.title}>Add care recipient</Text>
            <TouchableOpacity onPress={onClose}><X size={20} color={C.muted} /></TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={ms.label}>Full name *</Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. Margaret Reynolds"
              placeholderTextColor={C.mutedLight}
              value={name}
              onChangeText={setName}
              autoFocus
            />

            <Text style={ms.label}>Nickname (optional)</Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. Mom, Dad, Grandma"
              placeholderTextColor={C.mutedLight}
              value={nickname}
              onChangeText={setNickname}
            />

            <Text style={ms.label}>Relationship *</Text>
            <View style={ms.pills}>
              {RELATIONSHIPS.map(r => (
                <TouchableOpacity
                  key={r}
                  style={[ms.pill, relationship === r && { backgroundColor: C.rose, borderColor: C.rose }]}
                  onPress={() => setRelationship(r)}
                >
                  <Text style={[ms.pillText, { color: relationship === r ? '#fff' : C.muted }]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={ms.label}>Date of birth (optional)</Text>
            <TextInput
              style={ms.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={C.mutedLight}
              value={dob}
              onChangeText={setDob}
              keyboardType="numeric"
            />

            <Text style={ms.label}>Home address (optional)</Text>
            <TextInput
              style={[ms.input, { minHeight: 72, textAlignVertical: 'top' }]}
              placeholder="Street, City, State ZIP"
              placeholderTextColor={C.mutedLight}
              value={address}
              onChangeText={setAddress}
              multiline
            />

            <TouchableOpacity
              style={[ms.addBtn, (!name.trim() || !relationship) && { opacity: 0.5 }]}
              onPress={submit}
              disabled={!name.trim() || !relationship}
            >
              <Text style={ms.addBtnText}>Add care recipient</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function RecipientCard({ r, onPress }) {
  const pair = recipientColorPair(r.id);
  return (
    <TouchableOpacity
      style={[styles.card, { borderTopColor: pair.color, borderTopWidth: 3 }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.cardRow}>
        <View style={[styles.avatar, { backgroundColor: pair.color }]}>
          <Text style={styles.avatarText}>{initials(r.name)}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.relationship}>{r.relationship.toUpperCase()}</Text>
          <Text style={styles.name}>{r.name}</Text>
          {r.age ? <Text style={styles.meta}>Age {r.age}</Text> : null}
        </View>
        <ChevronRight size={18} color={C.mutedLight} />
      </View>
      {r.conditions.length > 0 && (
        <View style={styles.conditions}>
          {r.conditions.slice(0, 2).map((cond, i) => (
            <View key={i} style={[styles.chip, { backgroundColor: pair.light }]}>
              <Text style={[styles.chipText, { color: pair.color }]}>{cond}</Text>
            </View>
          ))}
          {r.conditions.length > 2 && (
            <View style={[styles.chip, { backgroundColor: C.border }]}>
              <Text style={[styles.chipText, { color: C.muted }]}>+{r.conditions.length - 2} more</Text>
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
  const { recipients } = useData();
  const [showAdd, setShowAdd] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.headerRow}>
            <View style={styles.greetingWrap}>
              <Text style={styles.greeting}>Good morning, Holly</Text>
              <Text style={styles.subtitle}>Here's what needs your attention today</Text>
            </View>
            <TouchableOpacity style={styles.profileBtn} onPress={() => router.push('/settings')}>
              <Text style={styles.profileBtnText}>HR</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Care recipients</Text>
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: C.rose }]} onPress={() => setShowAdd(true)}>
              <Plus size={14} color="#fff" />
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
          {recipients.map(r => (
            <RecipientCard key={r.id} r={r} onPress={() => router.push(`/recipient/${r.id}`)} />
          ))}
        </View>
      </ScrollView>

      <AddRecipientModal visible={showAdd} onClose={() => setShowAdd(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 32 },
  header: { marginBottom: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  greetingWrap: { flex: 1 },
  profileBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.rose, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  profileBtnText: { fontSize: 13, fontWeight: '900', color: '#fff', letterSpacing: 0.5 },
  greeting: { fontSize: 24, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: C.muted, marginTop: 3 },
  section: { marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: C.text },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: C.border },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 18, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  cardInfo: { flex: 1 },
  relationship: { fontSize: 10, fontWeight: '700', color: C.mutedLight, letterSpacing: 0.6 },
  name: { fontSize: 17, fontWeight: '800', color: C.text, marginTop: 1 },
  meta: { fontSize: 12, color: C.muted, marginTop: 2 },
  conditions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontSize: 11, fontWeight: '600' },
});

const ms = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, maxHeight: '90%' },
  handle: { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '800', color: C.text },
  label: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.5, marginBottom: 8 },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, color: C.text, marginBottom: 16 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: C.border },
  pillText: { fontSize: 13, fontWeight: '600' },
  addBtn: { backgroundColor: C.rose, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 4, marginBottom: 8 },
  addBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
