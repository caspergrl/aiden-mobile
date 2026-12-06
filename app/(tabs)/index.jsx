import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, ChevronRight } from 'lucide-react-native';
import { RECIPIENTS, C, recipientColor, recipientLightColor, initials } from '../../src/data/recipients';

function RecipientCard({ r, onPress }) {
  const color = recipientColor(r.id);
  const lightColor = recipientLightColor(r.id);
  return (
    <TouchableOpacity style={[styles.card, { borderTopColor: color, borderTopWidth: 3 }]} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.cardRow}>
        <View style={[styles.avatar, { backgroundColor: color }]}>
          <Text style={styles.avatarText}>{initials(r.name)}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.relationship}>{r.relationship.toUpperCase()}</Text>
          <Text style={styles.name}>{r.name}</Text>
          <Text style={styles.meta}>Age {r.age}</Text>
        </View>
        <ChevronRight size={18} color={C.mutedLight} />
      </View>
      <View style={styles.conditions}>
        {r.conditions.slice(0, 2).map((c, i) => (
          <View key={i} style={[styles.chip, { backgroundColor: lightColor }]}>
            <Text style={[styles.chipText, { color }]}>{c}</Text>
          </View>
        ))}
        {r.conditions.length > 2 && (
          <View style={[styles.chip, { backgroundColor: C.border }]}>
            <Text style={[styles.chipText, { color: C.muted }]}>+{r.conditions.length - 2} more</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const router = useRouter();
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
            <TouchableOpacity style={[styles.addBtn, { backgroundColor: C.rose }]}>
              <Plus size={14} color="#fff" />
              <Text style={styles.addBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
          {RECIPIENTS.map(r => (
            <RecipientCard key={r.id} r={r} onPress={() => router.push(`/recipient/${r.id}`)} />
          ))}
        </View>
      </ScrollView>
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
  avatar: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { fontSize: 18, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  cardInfo: { flex: 1 },
  relationship: { fontSize: 10, fontWeight: '700', color: C.mutedLight, letterSpacing: 0.6 },
  name: { fontSize: 17, fontWeight: '800', color: C.text, marginTop: 1 },
  meta: { fontSize: 12, color: C.muted, marginTop: 2 },
  conditions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  chipText: { fontSize: 11, fontWeight: '600' },
});
