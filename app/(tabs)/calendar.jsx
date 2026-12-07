import { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarDays, Clock, MapPin, Plus, Pencil, List, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { C } from '../../src/data/recipients';
import { useData, recipientColorPair } from '../../src/context/DataContext';
import EmptyState from '../../src/components/EmptyState';
import { AppointmentModal } from '../../src/components/AppointmentModal';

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

// ── Appointment card ────────────────────────────────────────────────────────

function AppointmentRow({ appt, onEdit }) {
  const { recipients } = useData();
  const recipient = recipients.find(r => r.id === appt.recipientId);
  const pair = recipientColorPair(appt.recipientId);

  return (
    <TouchableOpacity style={s.apptCard} activeOpacity={0.75} onPress={onEdit}>
      <View style={[s.colorBar, { backgroundColor: pair.color }]} />
      <View style={s.apptBody}>
        <View style={s.apptTop}>
          <Text style={s.apptTitle}>{appt.title}</Text>
          <Pencil size={13} color={C.mutedLight} />
        </View>
        <Text style={[s.recipientTag, { color: pair.color }]}>{recipient?.nickname || recipient?.name}</Text>
        <View style={s.apptMeta}>
          {!!appt.time && (<><Clock size={12} color={C.muted} /><Text style={s.metaText}>{appt.time}</Text></>)}
          {!!appt.location && (<><MapPin size={12} color={C.muted} style={{ marginLeft: appt.time ? 10 : 0 }} /><Text style={s.metaText}>{appt.location}</Text></>)}
        </View>
        {!!appt.doctor && <Text style={s.doctorText}>{appt.doctor}</Text>}
      </View>
    </TouchableOpacity>
  );
}

// ── Month calendar grid ──────────────────────────────────────────────────────

const CELL_W = Math.floor((Dimensions.get('window').width - 32) / 7);
const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function MonthCalendar({ appointments, onDayPress, selectedDate }) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth()); // 0-indexed

  const todayISO = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;

  // Build set of ISO dates that have appointments, mapped to their colors
  const apptDateMap = useMemo(() => {
    const map = {};
    for (const a of appointments) {
      if (!map[a.date]) map[a.date] = [];
      const pair = recipientColorPair(a.recipientId);
      if (!map[a.date].includes(pair.color)) map[a.date].push(pair.color);
    }
    return map;
  }, [appointments]);

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  // Build grid: pad with nulls before the 1st
  const firstDow = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  // Pad to complete last row
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View style={cal.wrap}>
      {/* Month nav */}
      <View style={cal.nav}>
        <TouchableOpacity onPress={prevMonth} style={cal.navBtn}>
          <ChevronLeft size={18} color={C.text} />
        </TouchableOpacity>
        <Text style={cal.monthLabel}>{MONTH_NAMES[month]} {year}</Text>
        <TouchableOpacity onPress={nextMonth} style={cal.navBtn}>
          <ChevronRight size={18} color={C.text} />
        </TouchableOpacity>
      </View>

      {/* Day headers */}
      <View style={cal.row}>
        {DAY_LABELS.map((d, i) => (
          <View key={i} style={cal.cell}>
            <Text style={cal.dayLabel}>{d}</Text>
          </View>
        ))}
      </View>

      {/* Grid */}
      {Array.from({ length: cells.length / 7 }, (_, row) => (
        <View key={row} style={cal.row}>
          {cells.slice(row * 7, row * 7 + 7).map((day, col) => {
            if (!day) return <View key={col} style={cal.cell} />;
            const isoDate = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const isToday = isoDate === todayISO;
            const isSelected = isoDate === selectedDate;
            const dots = apptDateMap[isoDate] || [];

            return (
              <TouchableOpacity
                key={col}
                style={cal.cell}
                onPress={() => onDayPress(isoDate)}
                activeOpacity={0.7}
              >
                <View style={[
                  cal.dayCircle,
                  isSelected && { backgroundColor: C.rose },
                  isToday && !isSelected && { borderWidth: 1.5, borderColor: C.rose },
                ]}>
                  <Text style={[
                    cal.dayNum,
                    isSelected && { color: '#fff', fontWeight: '700' },
                    isToday && !isSelected && { color: C.rose, fontWeight: '700' },
                  ]}>{day}</Text>
                </View>
                {dots.length > 0 && (
                  <View style={cal.dots}>
                    {dots.slice(0, 3).map((color, i) => (
                      <View key={i} style={[cal.dot, { backgroundColor: color }]} />
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

// ── Screen ──────────────────────────────────────────────────────────────────

export default function CalendarScreen() {
  const { appointments } = useData();
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'calendar'
  const [selectedDate, setSelectedDate] = useState(null);

  const sorted = [...appointments].sort((a, b) => a.date.localeCompare(b.date));
  const grouped = groupByDate(sorted);

  const [addPrefillDate, setAddPrefillDate] = useState(null);
  function openAdd(date) { setEditing(null); setAddPrefillDate(date ?? null); setModalVisible(true); }
  function openEdit(appt) { setEditing(appt); setAddPrefillDate(null); setModalVisible(true); }
  function closeModal() { setModalVisible(false); setEditing(null); setAddPrefillDate(null); }

  function handleDayPress(isoDate) {
    setSelectedDate(prev => prev === isoDate ? null : isoDate);
  }

  const selectedAppts = selectedDate
    ? appointments.filter(a => a.date === selectedDate).sort((a, b) => (a.time || '').localeCompare(b.time || ''))
    : [];

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <Text style={s.title}>Calendar</Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          {/* View toggle */}
          <View style={s.toggle}>
            <TouchableOpacity
              style={[s.toggleBtn, view === 'calendar' && s.toggleBtnActive]}
              onPress={() => setView('calendar')}
            >
              <CalendarDays size={14} color={view === 'calendar' ? '#fff' : C.muted} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.toggleBtn, view === 'list' && s.toggleBtnActive]}
              onPress={() => setView('list')}
            >
              <List size={14} color={view === 'list' ? '#fff' : C.muted} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={s.addBtn} onPress={openAdd}>
            <Plus size={14} color="#fff" />
            <Text style={s.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        {view === 'calendar' && (
          <>
            <MonthCalendar
              appointments={appointments}
              selectedDate={selectedDate}
              onDayPress={handleDayPress}
            />

            {/* Selected day: existing appointments + add button */}
            {selectedDate && (
              <View style={{ marginTop: 16 }}>
                <View style={s.dateHeader}>
                  <CalendarDays size={14} color={C.rose} />
                  <Text style={s.dateText}>{formatDate(selectedDate)}</Text>
                </View>
                {selectedAppts.map(a => (
                  <AppointmentRow key={a.id} appt={a} onEdit={() => openEdit(a)} />
                ))}
                <TouchableOpacity
                  style={[s.emptyDayBtn, selectedAppts.length > 0 && { marginTop: 4 }]}
                  onPress={() => openAdd(selectedDate)}
                >
                  <Plus size={13} color={C.rose} />
                  <Text style={[s.emptyDayText, { color: C.rose }]}>Add appointment on {formatDate(selectedDate)}</Text>
                </TouchableOpacity>
              </View>
            )}

            {!selectedDate && appointments.length === 0 && (
              <EmptyState
                icon={CalendarDays}
                title="Your calendar is clear"
                body="Add appointments for the people you care for and Aiden will keep track of times, places and reminders."
                actionLabel="Add an appointment"
                onAction={openAdd}
              />
            )}
          </>
        )}

        {view === 'list' && (
          <>
            {grouped.map(([date, appts]) => (
              <View key={date} style={s.group}>
                <View style={s.dateHeader}>
                  <CalendarDays size={14} color={C.rose} />
                  <Text style={s.dateText}>{formatDate(date)}</Text>
                </View>
                {appts.map(a => <AppointmentRow key={a.id} appt={a} onEdit={() => openEdit(a)} />)}
              </View>
            ))}
            {grouped.length === 0 && (
              <EmptyState
                icon={CalendarDays}
                title="Your calendar is clear"
                body="Add appointments for the people you care for and Aiden will keep track of times, places and reminders."
                actionLabel="Add an appointment"
                onAction={openAdd}
              />
            )}
          </>
        )}
      </ScrollView>

      <AppointmentModal visible={modalVisible} onClose={closeModal} existing={editing} prefillDate={addPrefillDate} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  toggle: { flexDirection: 'row', backgroundColor: C.border, borderRadius: 20, padding: 2, gap: 2 },
  toggleBtn: { width: 32, height: 28, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  toggleBtnActive: { backgroundColor: C.rose },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.rose, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  group: { marginBottom: 20 },
  dateHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  dateText: { fontSize: 13, fontWeight: '700', color: C.rose, letterSpacing: 0.3 },
  emptyDayBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.card, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: C.border, borderStyle: 'dashed' },
  emptyDayText: { fontSize: 13, color: C.muted, fontWeight: '500' },
  apptCard: { backgroundColor: C.card, borderRadius: 14, marginBottom: 8, flexDirection: 'row', overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  colorBar: { width: 4 },
  apptBody: { flex: 1, padding: 14 },
  apptTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  apptTitle: { fontSize: 15, fontWeight: '700', color: C.text, flex: 1 },
  recipientTag: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  apptMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  metaText: { fontSize: 12, color: C.muted },
  doctorText: { fontSize: 12, color: C.muted, marginTop: 4 },
});

const cal = StyleSheet.create({
  wrap: { backgroundColor: C.card, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: C.border, marginBottom: 4 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  navBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  monthLabel: { fontSize: 15, fontWeight: '800', color: C.text },
  row: { flexDirection: 'row' },
  cell: { width: CELL_W, height: CELL_W, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 2 },
  dayLabel: { fontSize: 11, fontWeight: '700', color: C.mutedLight, marginBottom: 4 },
  dayCircle: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dayNum: { fontSize: 13, color: C.text },
  dots: { flexDirection: 'row', gap: 2, marginTop: 2 },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
