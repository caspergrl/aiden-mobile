import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarDays, Clock, MapPin, ChevronRight, Plus } from 'lucide-react-native';
import { APPOINTMENTS, RECIPIENTS, C, recipientColor } from '../../src/data/recipients';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

function groupByDate(appts) {
  const groups = {};
  for (const a of appts) {
    if (!groups[a.date]) groups[a.date] = [];
    groups[a.date].push(a);
  }
  return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
}

function AppointmentRow({ appt }) {
  const recipient = RECIPIENTS.find(r => r.id === appt.recipientId);
  const color = recipientColor(appt.recipientId);
  return (
    <TouchableOpacity style={s.apptCard} activeOpacity={0.75}>
      <View style={[s.colorBar, { backgroundColor: color }]} />
      <View style={s.apptBody}>
        <View style={s.apptTop}>
          <Text style={s.apptTitle}>{appt.title}</Text>
          <ChevronRight size={14} color={C.mutedLight} />
        </View>
        <Text style={[s.recipientTag, { color }]}>{recipient?.name}</Text>
        <View style={s.apptMeta}>
          <Clock size={12} color={C.muted} />
          <Text style={s.metaText}>{appt.time}</Text>
          <MapPin size={12} color={C.muted} style={{ marginLeft: 10 }} />
          <Text style={s.metaText}>{appt.location}</Text>
        </View>
        <Text style={s.doctorText}>{appt.doctor}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function CalendarScreen() {
  const sorted = [...APPOINTMENTS].sort((a, b) => a.date.localeCompare(b.date));
  const grouped = groupByDate(sorted);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <Text style={s.title}>Upcoming</Text>
        <TouchableOpacity style={s.addBtn}>
          <Plus size={14} color="#fff" />
          <Text style={s.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>
      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        {grouped.map(([date, appts]) => (
          <View key={date} style={s.group}>
            <View style={s.dateHeader}>
              <CalendarDays size={14} color={C.rose} />
              <Text style={s.dateText}>{formatDate(date)}</Text>
            </View>
            {appts.map(a => <AppointmentRow key={a.id} appt={a} />)}
          </View>
        ))}
        {grouped.length === 0 && (
          <View style={s.empty}>
            <CalendarDays size={40} color={C.mutedLight} />
            <Text style={s.emptyText}>No upcoming appointments</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.rose, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  group: { marginBottom: 20 },
  dateHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  dateText: { fontSize: 13, fontWeight: '700', color: C.rose, letterSpacing: 0.3 },
  apptCard: { backgroundColor: C.card, borderRadius: 14, marginBottom: 8, flexDirection: 'row', overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  colorBar: { width: 4 },
  apptBody: { flex: 1, padding: 14 },
  apptTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  apptTitle: { fontSize: 15, fontWeight: '700', color: C.text, flex: 1 },
  recipientTag: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  apptMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  metaText: { fontSize: 12, color: C.muted },
  doctorText: { fontSize: 12, color: C.muted, marginTop: 4 },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 15, color: C.muted },
});
