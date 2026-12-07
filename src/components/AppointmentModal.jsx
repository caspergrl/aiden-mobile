import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { X, Trash2 } from 'lucide-react-native';
import { C } from '../data/recipients';
import { useData, recipientColorPair } from '../context/DataContext';
import TransportSection, { EMPTY_TRANSPORT } from './TransportSection';

export function AppointmentModal({ visible, onClose, existing, prefillDate, prefillRecipientId }) {
  const { recipients, addAppointment, updateAppointment, deleteAppointment } = useData();
  const editing = !!existing;

  const defaultDate = existing?.date ?? prefillDate ?? '';
  const defaultRecipientId = existing?.recipientId ?? prefillRecipientId ?? recipients[0]?.id ?? null;

  const [title, setTitle] = useState(existing?.title ?? '');
  const [recipientId, setRecipientId] = useState(defaultRecipientId);
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(existing?.time ?? '');
  const [doctor, setDoctor] = useState(existing?.doctor ?? '');
  const [location, setLocation] = useState(existing?.location ?? '');
  const [transport, setTransport] = useState(existing?.transport ?? EMPTY_TRANSPORT);

  const [lastKey, setLastKey] = useState(null);
  const key = existing ? existing.id : (prefillDate ?? prefillRecipientId ?? 'new');
  if (key !== lastKey) {
    setLastKey(key);
    setTitle(existing?.title ?? '');
    setRecipientId(existing?.recipientId ?? prefillRecipientId ?? recipients[0]?.id ?? null);
    setDate(existing?.date ?? prefillDate ?? '');
    setTime(existing?.time ?? '');
    setDoctor(existing?.doctor ?? '');
    setLocation(existing?.location ?? '');
    setTransport(existing?.transport ?? EMPTY_TRANSPORT);
  }

  const recipient = recipients.find(r => r.id === recipientId);

  function submit() {
    if (!title.trim() || !date.trim() || !recipientId) return;
    const fields = {
      title: title.trim(),
      recipientId,
      date: date.trim(),
      time: time.trim(),
      doctor: doctor.trim(),
      location: location.trim(),
      transport,
    };
    if (editing) updateAppointment(existing.id, fields);
    else addAppointment(fields);
    onClose();
  }

  function handleDelete() {
    Alert.alert('Delete appointment', `Remove "${existing?.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteAppointment(existing.id); onClose(); } },
    ]);
  }

  const hasRequiredFields = title.trim() && date.trim() && recipientId;
  const isDirty = !editing || (
    title.trim()     !== (existing?.title    ?? '') ||
    recipientId      !== (existing?.recipientId ?? recipients[0]?.id ?? null) ||
    date.trim()      !== (existing?.date     ?? '') ||
    time.trim()      !== (existing?.time     ?? '') ||
    doctor.trim()    !== (existing?.doctor   ?? '') ||
    location.trim()  !== (existing?.location ?? '') ||
    JSON.stringify(transport) !== JSON.stringify(existing?.transport ?? EMPTY_TRANSPORT)
  );
  const canSubmit = hasRequiredFields && isDirty;

  const apptDetails = editing ? {
    title: existing.title, date: existing.date, time: existing.time,
    location: existing.location, doctor: existing.doctor,
    recipientName: recipient?.name,
  } : null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={ms.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={ms.sheet}>
          <View style={ms.handle} />
          <View style={ms.headerRow}>
            <Text style={ms.title}>{editing ? 'Edit appointment' : 'Add appointment'}</Text>
            <TouchableOpacity onPress={onClose}><X size={20} color={C.muted} /></TouchableOpacity>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={ms.label}>Title *</Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. Cardiology check-up"
              placeholderTextColor={C.mutedLight}
              value={title}
              onChangeText={setTitle}
              autoFocus={!editing}
            />

            <Text style={ms.label}>For *</Text>
            <View style={ms.pills}>
              {recipients.map(r => {
                const pair = recipientColorPair(r.id);
                const active = recipientId === r.id;
                return (
                  <TouchableOpacity
                    key={r.id}
                    style={[ms.pill, active ? { backgroundColor: pair.color, borderColor: pair.color } : { borderColor: pair.color }]}
                    onPress={() => setRecipientId(r.id)}
                  >
                    <Text style={[ms.pillText, { color: active ? '#fff' : pair.color }]}>
                      {r.nickname || r.name.split(' ')[0]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ flex: 1 }}>
                <Text style={ms.label}>Date *</Text>
                <TextInput
                  style={ms.input}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={C.mutedLight}
                  value={date}
                  onChangeText={setDate}
                  keyboardType="numeric"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={ms.label}>Time</Text>
                <TextInput
                  style={ms.input}
                  placeholder="10:00 AM"
                  placeholderTextColor={C.mutedLight}
                  value={time}
                  onChangeText={setTime}
                />
              </View>
            </View>

            <Text style={ms.label}>Doctor / Provider</Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. Dr. Sarah Chen"
              placeholderTextColor={C.mutedLight}
              value={doctor}
              onChangeText={setDoctor}
            />

            <Text style={ms.label}>Location</Text>
            <TextInput
              style={ms.input}
              placeholder="e.g. Stanford Medical Center"
              placeholderTextColor={C.mutedLight}
              value={location}
              onChangeText={setLocation}
            />

            <TransportSection
              transport={transport}
              onChange={setTransport}
              conditions={recipient?.conditions ?? []}
              apptDetails={apptDetails ?? {
                title: title.trim() || 'New appointment',
                date: date.trim(),
                time: time.trim(),
                location: location.trim(),
                doctor: doctor.trim(),
                recipientName: recipient?.name,
              }}
            />

            {editing && (
              <TouchableOpacity style={ms.deleteBtn} onPress={handleDelete}>
                <Trash2 size={15} color={C.coral} />
                <Text style={ms.deleteBtnText}>Delete event</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[ms.addBtn, !canSubmit && { opacity: 0.5 }]}
              onPress={submit}
              disabled={!canSubmit}
            >
              <Text style={ms.addBtnText}>{editing ? 'Save changes' : 'Add appointment'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const ms = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, maxHeight: '92%' },
  handle: { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '800', color: C.text },
  label: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.5, marginBottom: 8 },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, color: C.text, marginBottom: 16 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
  pillText: { fontSize: 13, fontWeight: '600' },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 14, paddingVertical: 13, marginTop: 4, marginBottom: 10, borderWidth: 1.5, borderColor: C.coral, backgroundColor: '#fdf5f5' },
  deleteBtnText: { color: C.coral, fontSize: 15, fontWeight: '700' },
  addBtn: { backgroundColor: C.rose, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginBottom: 8 },
  addBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
