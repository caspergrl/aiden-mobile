import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Modal, Alert, KeyboardAvoidingView, Platform, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft, Phone, Plus, Trash2, AlertCircle,
  Clock, Check, Sparkles, Activity, Share2, Mic, MicOff, Pencil, X, FileText, Camera,
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { httpsCallable } from 'firebase/functions';
import { functions, waitForAuth } from '../../src/firebase/config';
import { AppointmentModal } from '../../src/components/AppointmentModal';
import { useVoiceInput } from '../../src/hooks/useVoiceInput';
import {
  INSURANCE_INFO, CAREGIVING_RECS,
  C, recipientColor, recipientLightColor, initials, todayISO,
} from '../../src/data/recipients';
import { useData, recipientColorPair } from '../../src/context/DataContext';
import EmptyState from '../../src/components/EmptyState';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'guidance', label: 'Guidance' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'changes', label: 'Changes' },
  { id: 'digest', label: 'Digest' },
  { id: 'docs', label: 'Documents' },
  { id: 'notes', label: 'Notes' },
];

const INS_TABS = [
  { id: 'refills', label: 'Refills' },
  { id: 'claims', label: 'Claims' },
  { id: 'priorauth', label: 'Prior Auth' },
  { id: 'appeal', label: 'Appeal' },
];

const RELATIONSHIPS = ['Mother', 'Father', 'Spouse', 'Partner', 'Sibling', 'Child', 'Grandparent', 'Other'];

const CHANGE_TYPES = ['Health update', 'Medication change', 'Incident', 'Move / location change', 'Other'];
const CHANGE_PLACEHOLDERS = {
  'Health update': 'e.g. New symptom, lab result, weight change, energy level…',
  'Medication change': 'e.g. Started Lisinopril 10mg, stopped Metformin, dosage adjusted…',
  'Incident': 'e.g. Fall in the bathroom, missed dose, ER visit — include time and outcome…',
  'Move / location change': 'e.g. Moved to assisted living, back home after hospital stay…',
  'Other': 'Describe the change and why it matters…',
};

// ─── Edit Profile Modal ──────────────────────────────────────────────────────

function EditProfileModal({ r, visible, onClose, onSave }) {
  const [name, setName] = useState(r.name);
  const [nickname, setNickname] = useState(r.nickname);
  const [relationship, setRelationship] = useState(r.relationship);
  const [dob, setDob] = useState(r.dob);
  const [email, setEmail] = useState(r.email ?? '');
  const [address, setAddress] = useState(r.address ?? '');
  const [allergiesText, setAllergiesText] = useState((r.allergies ?? []).join(', '));

  const [lastR, setLastR] = useState(null);
  if (r !== lastR) {
    setLastR(r);
    setName(r.name); setNickname(r.nickname); setRelationship(r.relationship);
    setDob(r.dob); setEmail(r.email ?? ''); setAddress(r.address ?? '');
    setAllergiesText((r.allergies ?? []).join(', '));
  }

  function submit() {
    if (!name.trim() || !relationship) return;
    const dobYear = dob ? new Date(dob + 'T00:00:00').getFullYear() : null;
    onSave({
      name: name.trim(),
      nickname: nickname.trim() || name.trim().split(' ')[0],
      relationship,
      dob: dob.trim(),
      email: email.trim(),
      address: address.trim(),
      allergies: allergiesText.split(',').map(s => s.trim()).filter(Boolean),
      age: dobYear ? new Date().getFullYear() - dobYear : r.age,
    });
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={ms.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={ms.sheet}>
          <View style={ms.handle} />
          <View style={ms.headerRow}>
            <Text style={ms.title}>Edit profile</Text>
            <TouchableOpacity onPress={onClose}><X size={20} color={C.muted} /></TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={ms.label}>Full name *</Text>
            <TextInput style={ms.input} value={name} onChangeText={setName}
              placeholder="e.g. Margaret Reynolds" placeholderTextColor={C.mutedLight} autoFocus />

            <Text style={ms.label}>Nickname</Text>
            <TextInput style={ms.input} value={nickname} onChangeText={setNickname}
              placeholder="e.g. Mom, Dad, Grandma" placeholderTextColor={C.mutedLight} />

            <Text style={ms.label}>Relationship *</Text>
            <View style={ms.pills}>
              {RELATIONSHIPS.map(rel => (
                <TouchableOpacity key={rel}
                  style={[ms.pill, relationship === rel && { backgroundColor: C.rose, borderColor: C.rose }]}
                  onPress={() => setRelationship(rel)}>
                  <Text style={[ms.pillText, { color: relationship === rel ? '#fff' : C.muted }]}>{rel}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={ms.label}>Date of birth</Text>
            <TextInput style={ms.input} value={dob} onChangeText={setDob}
              placeholder="YYYY-MM-DD" placeholderTextColor={C.mutedLight} keyboardType="numeric" />

            <Text style={ms.label}>Email</Text>
            <TextInput style={ms.input} value={email} onChangeText={setEmail}
              placeholder="e.g. mom@example.com" placeholderTextColor={C.mutedLight}
              keyboardType="email-address" autoCapitalize="none" />

            <Text style={ms.label}>Home address</Text>
            <TextInput style={[ms.input, { minHeight: 72, textAlignVertical: 'top' }]}
              value={address} onChangeText={setAddress}
              placeholder="Street, City, State ZIP" placeholderTextColor={C.mutedLight}
              multiline />

            <Text style={ms.label}>Allergies (comma-separated)</Text>
            <TextInput style={ms.input} value={allergiesText} onChangeText={setAllergiesText}
              placeholder="e.g. Penicillin, Sulfa drugs, Latex" placeholderTextColor={C.mutedLight} />

            <TouchableOpacity
              style={[ms.saveBtn, (!name.trim() || !relationship) && { opacity: 0.5 }]}
              onPress={submit} disabled={!name.trim() || !relationship}>
              <Text style={ms.saveBtnText}>Save changes</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Add Doctor Modal ────────────────────────────────────────────────────────

function AddDoctorModal({ recipientId, visible, onClose, color }) {
  const { addDoctor } = useData();
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  function submit() {
    if (!name.trim()) return;
    addDoctor({ recipientId, name: name.trim(), specialty: specialty.trim(), phone: phone.trim(), notes: notes.trim() });
    setName(''); setSpecialty(''); setPhone(''); setNotes('');
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={ms.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={ms.sheet}>
          <View style={ms.handle} />
          <View style={ms.headerRow}>
            <Text style={ms.title}>Add provider</Text>
            <TouchableOpacity onPress={onClose}><X size={20} color={C.muted} /></TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={ms.label}>Name *</Text>
            <TextInput style={ms.input} value={name} onChangeText={setName}
              placeholder="e.g. Dr. Sarah Chen" placeholderTextColor={C.mutedLight} autoFocus />

            <Text style={ms.label}>Specialty</Text>
            <TextInput style={ms.input} value={specialty} onChangeText={setSpecialty}
              placeholder="e.g. Endocrinology, Neurology" placeholderTextColor={C.mutedLight} />

            <Text style={ms.label}>Phone</Text>
            <TextInput style={ms.input} value={phone} onChangeText={setPhone}
              placeholder="(555) 234-5678" placeholderTextColor={C.mutedLight} keyboardType="phone-pad" />

            <Text style={ms.label}>Notes</Text>
            <TextInput style={[ms.input, { minHeight: 72, textAlignVertical: 'top' }]}
              value={notes} onChangeText={setNotes}
              placeholder="e.g. Manages diabetes — quarterly A1C checks" placeholderTextColor={C.mutedLight}
              multiline />

            <TouchableOpacity
              style={[ms.saveBtn, { backgroundColor: color, opacity: name.trim() ? 1 : 0.5 }]}
              onPress={submit} disabled={!name.trim()}>
              <Text style={ms.saveBtnText}>Add provider</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Edit Doctor Modal ───────────────────────────────────────────────────────

function EditDoctorModal({ doctor, visible, onClose, onSave, color }) {
  const [name, setName] = useState(doctor?.name ?? '');
  const [specialty, setSpecialty] = useState(doctor?.specialty ?? '');
  const [phone, setPhone] = useState(doctor?.phone ?? '');
  const [notes, setNotes] = useState(doctor?.notes ?? '');

  const [lastDoctor, setLastDoctor] = useState(null);
  if (doctor !== lastDoctor) {
    setLastDoctor(doctor);
    setName(doctor?.name ?? '');
    setSpecialty(doctor?.specialty ?? '');
    setPhone(doctor?.phone ?? '');
    setNotes(doctor?.notes ?? '');
  }

  function submit() {
    if (!name.trim()) return;
    onSave({ name: name.trim(), specialty: specialty.trim(), phone: phone.trim(), notes: notes.trim() });
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={ms.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={ms.sheet}>
          <View style={ms.handle} />
          <View style={ms.headerRow}>
            <Text style={ms.title}>Edit provider</Text>
            <TouchableOpacity onPress={onClose}><X size={20} color={C.muted} /></TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <Text style={ms.label}>Name *</Text>
            <TextInput style={ms.input} value={name} onChangeText={setName}
              placeholder="e.g. Dr. Sarah Chen" placeholderTextColor={C.mutedLight} autoFocus />

            <Text style={ms.label}>Specialty</Text>
            <TextInput style={ms.input} value={specialty} onChangeText={setSpecialty}
              placeholder="e.g. Endocrinology, Neurology" placeholderTextColor={C.mutedLight} />

            <Text style={ms.label}>Phone</Text>
            <TextInput style={ms.input} value={phone} onChangeText={setPhone}
              placeholder="(555) 234-5678" placeholderTextColor={C.mutedLight} keyboardType="phone-pad" />

            <Text style={ms.label}>Notes</Text>
            <TextInput style={[ms.input, { minHeight: 72, textAlignVertical: 'top' }]}
              value={notes} onChangeText={setNotes}
              placeholder="e.g. Manages diabetes — quarterly A1C checks" placeholderTextColor={C.mutedLight}
              multiline />

            <TouchableOpacity
              style={[ms.saveBtn, { backgroundColor: color, opacity: name.trim() ? 1 : 0.5 }]}
              onPress={submit} disabled={!name.trim()}>
              <Text style={ms.saveBtnText}>Save changes</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Remove Confirm Modal ────────────────────────────────────────────────────

function RemoveConfirmModal({ r, visible, onClose, onConfirm }) {
  const [typed, setTyped] = useState('');
  const confirmed = typed.trim().toLowerCase() === r.name.trim().toLowerCase();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={ms2.overlay}>
          <View style={ms2.sheet}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={ms2.iconWrap}><Trash2 size={24} color={C.coral} /></View>
              <Text style={ms2.title}>Remove {r.nickname}?</Text>
              <Text style={ms2.body}>
                This will permanently delete <Text style={{ fontWeight: '700' }}>{r.name}</Text> and all their information. This cannot be undone.
              </Text>
              <Text style={ms2.label}>Type <Text style={{ fontWeight: '800' }}>{r.name}</Text> to confirm</Text>
              <TextInput value={typed} onChangeText={setTyped} placeholder={r.name} autoCorrect={false}
                style={[ms2.input, { borderColor: confirmed ? C.sage : C.border, backgroundColor: confirmed ? '#f0f7f2' : '#fff' }]} />
              <TouchableOpacity style={[ms2.btn, { backgroundColor: confirmed ? C.coral : C.border }]}
                onPress={() => { if (confirmed) { onConfirm(); onClose(); } }} disabled={!confirmed}>
                <Text style={[ms2.btnText, { color: confirmed ? '#fff' : C.muted }]}>Permanently remove</Text>
              </TouchableOpacity>
              <TouchableOpacity style={ms2.cancel} onPress={onClose}>
                <Text style={ms2.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Log Change Modal ────────────────────────────────────────────────────────

function LogChangeModal({ visible, onClose, onSave, color }) {
  const [type, setType] = useState('Health update');
  const [desc, setDesc] = useState('');
  const { listening, interimText, toggle: toggleMic, available: voiceAvailable } = useVoiceInput((transcript) => {
    setDesc(prev => (prev.trim() ? prev + ' ' + transcript : transcript));
  });
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={ms2.overlay}>
          <View style={ms2.sheet}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={ms2.title}>Log a change</Text>
              <Text style={ms2.label}>Type</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {CHANGE_TYPES.map(t => (
                    <TouchableOpacity key={t} onPress={() => setType(t)}
                      style={[ms2.pill, { backgroundColor: type === t ? color : 'transparent', borderColor: type === t ? color : C.border }]}>
                      <Text style={[ms2.pillText, { color: type === t ? '#fff' : C.muted }]}>{t}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <Text style={ms2.label}>Description</Text>
                {voiceAvailable && (
                  <TouchableOpacity onPress={toggleMic}
                    style={[ms2.micBtn, listening && { backgroundColor: color, borderColor: color }]}>
                    {listening ? <MicOff size={14} color="#fff" /> : <Mic size={14} color={C.muted} />}
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                value={listening ? interimText : desc} onChangeText={listening ? undefined : setDesc}
                editable={!listening} multiline numberOfLines={4}
                placeholder={listening ? (interimText || 'Listening…') : CHANGE_PLACEHOLDERS[type]}
                placeholderTextColor={listening ? color : C.mutedLight}
                style={[ms2.input, { height: 100, textAlignVertical: 'top', paddingTop: 10 }]}
              />
              <TouchableOpacity style={[ms2.btn, { backgroundColor: desc.trim() ? color : C.border }]}
                onPress={() => {
                  if (!desc.trim()) return;
                  onSave({ type, description: desc, date: todayISO() });
                  setDesc(''); setType('Health update'); onClose();
                }}>
                <Text style={[ms2.btnText, { color: desc.trim() ? '#fff' : C.muted }]}>Save change</Text>
              </TouchableOpacity>
              <TouchableOpacity style={ms2.cancel} onPress={onClose}>
                <Text style={ms2.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Inline list editor (conditions / medications) ───────────────────────────

function EditableList({ items, onAdd, onRemove, placeholder, color }) {
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');

  function commit() {
    const v = draft.trim();
    if (v) onAdd(v);
    setDraft(''); setAdding(false);
  }

  return (
    <View>
      {items.map((item, i) => (
        <View key={i} style={[s.row, i < items.length - 1 && s.rowBorder]}>
          <View style={[s.dot, { backgroundColor: color }]} />
          <Text style={[s.rowText, { flex: 1 }]}>{item}</Text>
          <TouchableOpacity onPress={() => onRemove(item)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <X size={14} color={C.mutedLight} />
          </TouchableOpacity>
        </View>
      ))}
      {adding ? (
        <View style={[s.row, { paddingVertical: 6 }]}>
          <TextInput
            style={s.inlineInput} value={draft} onChangeText={setDraft}
            placeholder={placeholder} placeholderTextColor={C.mutedLight}
            autoFocus returnKeyType="done" onSubmitEditing={commit}
            onBlur={() => { if (!draft.trim()) setAdding(false); }}
          />
          <TouchableOpacity onPress={commit} style={[s.miniSaveBtn, { backgroundColor: color }]}>
            <Check size={13} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setDraft(''); setAdding(false); }} style={{ marginLeft: 6 }}>
            <X size={14} color={C.mutedLight} />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity onPress={() => setAdding(true)} style={s.addRowBtn}>
          <Plus size={13} color={color} />
          <Text style={[s.addRowText, { color }]}>Add</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Medications Diff Modal ──────────────────────────────────────────────────

function MedicationsDiffModal({ diff, onClose, onApply }) {
  const hasNew     = diff.new?.length > 0;
  const hasChanged = diff.changed?.length > 0;
  const hasRemoved = diff.removed?.length > 0;
  const hasAnything = hasNew || hasChanged || hasRemoved;

  function medLabel(m) {
    if (typeof m === 'string') return m;
    return [m.name, m.dosage, m.frequency].filter(Boolean).join(' · ');
  }

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableOpacity style={ms.backdrop} activeOpacity={1} onPress={onClose} />
        <View style={[ms.sheet, { maxHeight: '85%' }]}>
          <View style={ms.handle} />
          <View style={ms.headerRow}>
            <Text style={ms.title}>Medications found</Text>
            <TouchableOpacity onPress={onClose}><X size={20} color={C.muted} /></TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {!hasAnything && (
              <View style={{ alignItems: 'center', paddingVertical: 24 }}>
                <Text style={{ fontSize: 14, color: C.muted, textAlign: 'center' }}>No medication changes detected. The list in the photo appears to match what's already on file.</Text>
              </View>
            )}
            {hasNew && (
              <View style={{ marginBottom: 16 }}>
                <Text style={[ms.label, { color: C.sage }]}>NEW — will be added</Text>
                {diff.new.map((m, i) => (
                  <View key={i} style={[ms2.diffRow, { borderLeftColor: C.sage }]}>
                    <Text style={{ fontSize: 14, color: C.text, fontWeight: '600' }}>{medLabel(m)}</Text>
                  </View>
                ))}
              </View>
            )}
            {hasChanged && (
              <View style={{ marginBottom: 16 }}>
                <Text style={[ms.label, { color: '#e08830' }]}>CHANGED — will be updated</Text>
                {diff.changed.map((item, i) => (
                  <View key={i} style={[ms2.diffRow, { borderLeftColor: '#e08830' }]}>
                    <Text style={{ fontSize: 12, color: C.muted, textDecorationLine: 'line-through' }}>{medLabel(item.old)}</Text>
                    <Text style={{ fontSize: 14, color: C.text, fontWeight: '600', marginTop: 2 }}>{medLabel(item.new)}</Text>
                  </View>
                ))}
              </View>
            )}
            {hasRemoved && (
              <View style={{ marginBottom: 16 }}>
                <Text style={[ms.label, { color: C.coral }]}>NOT IN PHOTO — will stay on file</Text>
                {diff.removed.map((m, i) => (
                  <View key={i} style={[ms2.diffRow, { borderLeftColor: C.border }]}>
                    <Text style={{ fontSize: 14, color: C.muted }}>{medLabel(m)}</Text>
                  </View>
                ))}
              </View>
            )}
            {diff.unchanged?.length > 0 && (
              <View style={{ marginBottom: 16 }}>
                <Text style={[ms.label, { color: C.mutedLight }]}>UNCHANGED</Text>
                {diff.unchanged.map((m, i) => (
                  <View key={i} style={[ms2.diffRow, { borderLeftColor: C.border }]}>
                    <Text style={{ fontSize: 14, color: C.muted }}>{medLabel(m)}</Text>
                  </View>
                ))}
              </View>
            )}

            {hasAnything && (
              <TouchableOpacity style={ms.saveBtn} onPress={onApply}>
                <Text style={ms.saveBtnText}>Apply changes</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[ms.saveBtn, { backgroundColor: C.bg, marginTop: 8 }]} onPress={onClose}>
              <Text style={[ms.saveBtnText, { color: C.muted }]}>Cancel</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

// ─── Profile Screen ──────────────────────────────────────────────────────────

export default function RecipientProfile() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { recipients, updateRecipient, appointments, doctors, addDoctor, removeDoctor, updateDoctor } = useData();

  const r = recipients.find(rec => rec.id === Number(id));

  const [tab, setTab] = useState('overview');
  const [insTab, setInsTab] = useState('refills');
  const [removingDoctor, setRemovingDoctor] = useState(null);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showRemove, setShowRemove] = useState(false);
  const [showLogChange, setShowLogChange] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [changes, setChanges] = useState([]);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const { listening: notesListening, interimText: notesInterim, toggle: toggleNotesMic, available: notesVoiceAvailable } = useVoiceInput((transcript) => {
    setNotesDraft(prev => (prev.trim() ? prev + ' ' + transcript : transcript));
  });
  const [medImporting, setMedImporting] = useState(false);
  const [medDiff, setMedDiff] = useState(null);
  const [showAddAppt, setShowAddAppt] = useState(false);

  if (!r) return null;

  const pair = recipientColorPair(r.id);
  const color = pair.color;
  const lightColor = pair.light;
  const myDoctors = doctors.filter(d => d.recipientId === r.id);
  const myAppts = appointments.filter(a => a.recipientId === r.id);
  const upcomingAppts = myAppts.filter(a => a.date >= todayISO());

  function update(fields) { updateRecipient(r.id, fields); }

  function addCondition(cond) {
    if (!r.conditions.includes(cond)) update({ conditions: [...r.conditions, cond] });
  }
  function removeCondition(cond) { update({ conditions: r.conditions.filter(c => c !== cond) }); }

  function addMedication(med) {
    if (!r.medications.includes(med)) update({ medications: [...r.medications, med] });
  }
  function removeMedication(med) { update({ medications: r.medications.filter(m => m !== med) }); }

  function addAllergy(a) {
    if (!(r.allergies ?? []).includes(a)) update({ allergies: [...(r.allergies ?? []), a] });
  }
  function removeAllergy(a) { update({ allergies: (r.allergies ?? []).filter(x => x !== a) }); }

  function removeChange(id) { setChanges(prev => prev.filter(c => c.id !== id)); }

  async function handleMedPhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera access needed', 'Please allow camera access in Settings to take a photo of your medications list.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
    });
    if (result.canceled || !result.assets?.[0]?.base64) return;

    setMedImporting(true);
    try {
      await waitForAuth;
      const parseMedicationsImage = httpsCallable(functions, 'parseMedicationsImage');
      const existing = r.medications.map(m => (typeof m === 'string' ? { name: m } : m));
      const res = await parseMedicationsImage({
        imageBase64: result.assets[0].base64,
        mediaType: result.assets[0].mimeType ?? 'image/jpeg',
        existingMedications: existing,
      });
      setMedDiff(res.data.diff);
    } catch (e) {
      Alert.alert('Import failed', 'Could not read the medications list. Please try again with a clearer photo.');
    } finally {
      setMedImporting(false);
    }
  }

  function applyMedDiff() {
    if (!medDiff) return;
    // Start from existing medications
    let meds = [...r.medications];
    // Apply changes: replace old name with new entry
    for (const item of (medDiff.changed || [])) {
      const oldName = typeof item.old === 'string' ? item.old : item.old.name;
      const newEntry = typeof item.new === 'string' ? item.new : [item.new.name, item.new.dosage, item.new.frequency].filter(Boolean).join(' · ');
      meds = meds.map(m => {
        const n = typeof m === 'string' ? m : m.name;
        return n.toLowerCase() === oldName.toLowerCase() ? newEntry : m;
      });
    }
    // Add new medications (deduplicate)
    for (const m of (medDiff.new || [])) {
      const name = typeof m === 'string' ? m : [m.name, m.dosage, m.frequency].filter(Boolean).join(' · ');
      if (!meds.some(x => (typeof x === 'string' ? x : x.name).toLowerCase() === (m.name || m).toLowerCase())) {
        meds.push(name);
      }
    }
    update({ medications: meds });
    setMedDiff(null);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color }} edges={['top']}>
      <RemoveConfirmModal r={r} visible={showRemove} onClose={() => setShowRemove(false)}
        onConfirm={() => router.back()} />
      <LogChangeModal visible={showLogChange} onClose={() => setShowLogChange(false)} color={color}
        onSave={c => setChanges(prev => [{ id: Date.now(), ...c }, ...prev])} />
      <EditProfileModal r={r} visible={showEditProfile} onClose={() => setShowEditProfile(false)}
        onSave={fields => update(fields)} />
      <AddDoctorModal recipientId={r.id} visible={showAddDoctor} onClose={() => setShowAddDoctor(false)} color={color} />
      <EditDoctorModal
        doctor={editingDoctor}
        visible={!!editingDoctor}
        onClose={() => setEditingDoctor(null)}
        onSave={fields => { updateDoctor(editingDoctor.id, fields); setEditingDoctor(null); }}
        color={color}
      />
      {medDiff && (
        <MedicationsDiffModal
          diff={medDiff}
          onClose={() => setMedDiff(null)}
          onApply={() => applyMedDiff()}
        />
      )}
      <AppointmentModal
        visible={showAddAppt}
        onClose={() => setShowAddAppt(false)}
        prefillRecipientId={r.id}
      />

      {/* Colored header */}
      <View style={{ backgroundColor: color }}>
        <View style={s.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <ChevronLeft size={22} color="rgba(255,255,255,0.9)" />
            <Text style={s.backText}>Back</Text>
          </TouchableOpacity>
          <View style={s.headerActions}>
            <TouchableOpacity onPress={() => setShowEditProfile(true)} style={s.headerBtn}>
              <Pencil size={12} color="#fff" />
              <Text style={s.headerBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowLogChange(true)} style={s.headerBtn}>
              <Plus size={13} color="#fff" />
              <Text style={s.headerBtnText}>Log change</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={s.heroRow}>
          <View style={[s.avatar, { backgroundColor: 'rgba(255,255,255,0.22)', borderColor: 'rgba(255,255,255,0.35)' }]}>
            <Text style={s.avatarText}>{initials(r.name)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.relationship}>{r.relationship.toUpperCase()}</Text>
            <Text style={s.heroName}>{r.name}</Text>
            <Text style={s.heroMeta}>
              {r.age ? `Age ${r.age}` : ''}{r.age && r.dob ? ' · ' : ''}{r.dob || ''}
            </Text>
            {!!r.address && <Text style={s.heroAddress}>{r.address}</Text>}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabStrip} contentContainerStyle={{ paddingHorizontal: 4 }}>
          {TABS.map(t => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)} style={[s.tabBtn, tab === t.id && s.tabBtnActive]}>
              <Text style={[s.tabLabel, tab === t.id && s.tabLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <>
            <Card title="Conditions">
              <EditableList
                items={r.conditions}
                onAdd={addCondition}
                onRemove={removeCondition}
                placeholder="e.g. Type 2 Diabetes"
                color={color}
              />
            </Card>

            <Card title="Allergies">
              <EditableList
                items={r.allergies ?? []}
                onAdd={addAllergy}
                onRemove={removeAllergy}
                placeholder="e.g. Penicillin"
                color={C.peach}
              />
            </Card>

            <Card title="Medications" action={
              <TouchableOpacity
                onPress={handleMedPhoto}
                disabled={medImporting}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4, opacity: medImporting ? 0.5 : 1 }}
              >
                <Camera size={13} color={color} />
                <Text style={[s.addRowText, { color }]}>{medImporting ? 'Reading…' : 'Scan list'}</Text>
              </TouchableOpacity>
            }>
              <EditableList
                items={r.medications}
                onAdd={addMedication}
                onRemove={removeMedication}
                placeholder="e.g. Metformin 500mg"
                color={C.peach}
              />
            </Card>

            <Card title="Care team" action={<HeaderAction label="Add provider" color={color} onPress={() => setShowAddDoctor(true)} />}>
              {myDoctors.map((d, i) => (
                <View key={d.id}>
                  {removingDoctor === d.id ? (
                    <View style={[s.removeBox, { marginBottom: i < myDoctors.length - 1 ? 8 : 0 }]}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                        <Trash2 size={13} color={C.coral} />
                        <Text style={{ fontSize: 13, fontWeight: '700', color: C.text }}>Remove {d.name}?</Text>
                      </View>
                      {upcomingAppts.filter(a => a.doctor === d.name).length > 0 && (
                        <View style={s.warningBox}>
                          <AlertCircle size={12} color="#b08020" />
                          <Text style={s.warningText}>
                            {upcomingAppts.filter(a => a.doctor === d.name).length} upcoming appointment{upcomingAppts.filter(a => a.doctor === d.name).length > 1 ? 's' : ''} with {d.name} will still be on the schedule.
                          </Text>
                        </View>
                      )}
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <TouchableOpacity onPress={() => setRemovingDoctor(null)} style={[s.miniBtn, { borderColor: C.border }]}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: C.muted }}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => { removeDoctor(d.id); setRemovingDoctor(null); }}
                          style={[s.miniBtn, { backgroundColor: C.coral, borderColor: C.coral }]}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: '#fff' }}>Remove</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : (
                    <Row key={d.id} last={i === myDoctors.length - 1}>
                      <View style={{ flex: 1 }}>
                        <Text style={s.doctorName}>{d.name}</Text>
                        <Text style={[s.doctorSpec, { color }]}>{d.specialty}</Text>
                        {d.notes ? <Text style={s.doctorNote}>{d.notes}</Text> : null}
                      </View>
                      <View style={{ flexDirection: 'row', gap: 6 }}>
                        <TouchableOpacity onPress={() => setEditingDoctor(d)} style={[s.iconBtn, { backgroundColor: lightColor }]}>
                          <Pencil size={13} color={color} />
                        </TouchableOpacity>
                        {!!d.phone && (
                          <TouchableOpacity onPress={() => Linking.openURL('tel:' + d.phone)} style={[s.iconBtn, { backgroundColor: lightColor }]}>
                            <Phone size={13} color={color} />
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity onPress={() => setRemovingDoctor(d.id)} style={[s.iconBtn, { backgroundColor: '#fdf5f5' }]}>
                          <Trash2 size={13} color={C.coral} />
                        </TouchableOpacity>
                      </View>
                    </Row>
                  )}
                </View>
              ))}
              {myDoctors.length === 0 && (
                <TouchableOpacity onPress={() => setShowAddDoctor(true)} style={s.addRowBtn}>
                  <Plus size={13} color={color} />
                  <Text style={[s.addRowText, { color }]}>Add a provider</Text>
                </TouchableOpacity>
              )}
            </Card>

            <Card title="Upcoming appointments" action={<HeaderAction label="Add" color={color} onPress={() => setShowAddAppt(true)} />}>
              {upcomingAppts.slice(0, 3).map((a, i) => (
                <Row key={a.id} last={i === Math.min(upcomingAppts.length, 3) - 1}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.doctorName}>{a.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 }}>
                      <Clock size={11} color={C.mutedLight} />
                      <Text style={{ fontSize: 12, color: C.muted }}>{a.date} · {a.time}</Text>
                    </View>
                    {a.doctor ? <Text style={[s.doctorSpec, { color, marginTop: 2 }]}>{a.doctor}</Text> : null}
                  </View>
                </Row>
              ))}
              {upcomingAppts.length === 0 && <Text style={s.empty}>No upcoming appointments</Text>}
            </Card>
          </>
        )}

        {/* ── GUIDANCE ── */}
        {tab === 'guidance' && (
          <>
            <View style={[s.guidanceBanner, { marginBottom: 16 }]}>
              <Text style={s.guidanceBannerTitle}>Caring for {r.name}</Text>
              <Text style={s.guidanceBannerSub}>Personalized based on {r.nickname}'s conditions</Text>
            </View>
            {r.conditions.map(cond =>
              CAREGIVING_RECS[cond] ? (
                <Card key={cond} title={cond}>
                  {CAREGIVING_RECS[cond].map((rec, i) => (
                    <Row key={i} last={i === CAREGIVING_RECS[cond].length - 1}>
                      <Check size={14} color={C.sage} style={{ marginTop: 1, flexShrink: 0 }} />
                      <Text style={[s.rowText, { lineHeight: 20 }]}>{rec}</Text>
                    </Row>
                  ))}
                </Card>
              ) : null
            )}
          </>
        )}

        {/* ── INSURANCE ── */}
        {tab === 'insurance' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {INS_TABS.map(t => (
                  <TouchableOpacity key={t.id} onPress={() => setInsTab(t.id)}
                    style={[s.insPill, { backgroundColor: insTab === t.id ? color : 'transparent', borderColor: insTab === t.id ? color : color + '50' }]}>
                    <Text style={[s.insPillText, { color: insTab === t.id ? '#fff' : color }]}>{t.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            {insTab === 'refills' && (
              <Card title="Refills" action={<HeaderAction label="Track" color={color} />}>
                {r.medications.map((m, i) => (
                  <Row key={i} last={i === r.medications.length - 1}>
                    <View style={[s.dot, { backgroundColor: C.peach }]} />
                    <Text style={[s.rowText, { flex: 1 }]}>{m}</Text>
                    <View style={s.trackBadge}><Text style={s.trackBadgeText}>Track refill</Text></View>
                  </Row>
                ))}
              </Card>
            )}
            {insTab === 'claims' && (
              <Card title="Claims" action={<HeaderAction label="Log claim" color={color} />}>
                <Text style={s.empty}>No claims logged yet. Tap "Log claim" to start tracking.</Text>
              </Card>
            )}
            {insTab === 'priorauth' && (
              <Card title="Prior Authorizations" action={<HeaderAction label="Add" color={color} />}>
                <Text style={s.empty}>No prior auths on file.</Text>
              </Card>
            )}
            {insTab === 'appeal' && (
              <Card title="Appeal Builder">
                <View style={s.guidanceBanner}>
                  <Text style={s.guidanceBannerTitle}>Build a denial appeal</Text>
                  <Text style={s.guidanceBannerSub}>Log a claim and prior auth first, then Aiden will help you draft a formal appeal letter.</Text>
                </View>
              </Card>
            )}
          </>
        )}

        {/* ── CHANGES ── */}
        {tab === 'changes' && (
          <>
            <TouchableOpacity onPress={() => setShowLogChange(true)}
              style={[s.bigBtn, { backgroundColor: color, marginBottom: 16 }]}>
              <Plus size={15} color="#fff" />
              <Text style={s.bigBtnText}>Log a change</Text>
            </TouchableOpacity>
            {changes.length === 0 ? (
              <EmptyState icon={Activity} title="No changes logged yet"
                body={`Record health updates, medication changes and incidents to build a timeline you can share with ${r.nickname}'s doctors.`}
                actionLabel="Log a change" onAction={() => setShowLogChange(true)} />
            ) : changes.map(c => (
              <View key={c.id} style={[s.card, { marginBottom: 10 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 5 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color, letterSpacing: 0.5, textTransform: 'uppercase' }}>{c.type}</Text>
                    <Text style={{ fontSize: 11, color: C.mutedLight, marginTop: 1 }}>{c.date}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeChange(c.id)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <Trash2 size={14} color={C.coral} />
                  </TouchableOpacity>
                </View>
                <Text style={{ fontSize: 13, color: C.text, lineHeight: 20 }}>{c.description}</Text>
              </View>
            ))}
          </>
        )}

        {/* ── DIGEST ── */}
        {tab === 'digest' && (
          <View style={s.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <View style={[s.iconBtn, { backgroundColor: lightColor, width: 40, height: 40 }]}>
                <Sparkles size={18} color={color} />
              </View>
              <View>
                <Text style={s.doctorName}>Family digest</Text>
                <Text style={s.doctorNote}>A summary for {r.nickname}'s care circle</Text>
              </View>
            </View>
            <View style={s.digestSection}>
              <Text style={s.digestLabel}>Upcoming appointments</Text>
              {upcomingAppts.slice(0, 3).map(a => (
                <Text key={a.id} style={s.digestItem}>• {a.title} — {a.date}{a.doctor ? ` with ${a.doctor}` : ''}</Text>
              ))}
              {upcomingAppts.length === 0 && <Text style={s.digestItem}>No upcoming appointments.</Text>}
            </View>
            <View style={s.digestSection}>
              <Text style={s.digestLabel}>Medications</Text>
              {r.medications.map((m, i) => <Text key={i} style={s.digestItem}>• {m}</Text>)}
            </View>
            {changes.length > 0 && (
              <View style={s.digestSection}>
                <Text style={s.digestLabel}>Recent changes</Text>
                {changes.slice(0, 3).map(c => (
                  <Text key={c.id} style={s.digestItem}>• {c.type}: {c.description}</Text>
                ))}
              </View>
            )}
            <TouchableOpacity style={[s.bigBtn, { backgroundColor: color, marginTop: 16 }]}>
              <Share2 size={15} color="#fff" />
              <Text style={s.bigBtnText}>Share digest</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── DOCUMENTS ── */}
        {tab === 'docs' && (
          <EmptyState
            icon={FileText}
            title="Documents coming soon"
            body="Upload wills, insurance cards, medical records and more. Document storage is coming to mobile."
          />
        )}

        {/* ── NOTES ── */}
        {tab === 'notes' && (
          <>
            <Card title="Important details"
              action={
                editingNotes
                  ? <HeaderAction label="Save" color={color} onPress={() => { update({ notes: notesDraft }); setEditingNotes(false); }} />
                  : <HeaderAction label="Edit" color={color} onPress={() => { setNotesDraft(r.notes ?? ''); setEditingNotes(true); }} />
              }>
              {editingNotes ? (
                <>
                  <TextInput
                    style={[s.notesInput, notesListening && { color: color }]}
                    value={notesListening ? notesInterim : notesDraft}
                    onChangeText={notesListening ? undefined : setNotesDraft}
                    editable={!notesListening}
                    multiline
                    placeholder={notesListening ? 'Listening…' : 'Add care notes, preferences, important reminders…'}
                    placeholderTextColor={notesListening ? color : C.mutedLight}
                    autoFocus
                  />
                  {notesVoiceAvailable && (
                    <TouchableOpacity
                      onPress={toggleNotesMic}
                      style={[ms2.micBtn, notesListening && { backgroundColor: color, borderColor: color }, { alignSelf: 'flex-end', marginTop: 8 }]}
                    >
                      {notesListening ? <MicOff size={14} color="#fff" /> : <Mic size={14} color={C.muted} />}
                    </TouchableOpacity>
                  )}
                </>
              ) : (
                <Text style={{ fontSize: 14, color: '#4a4038', lineHeight: 24, paddingTop: 4 }}>
                  {r.notes || <Text style={{ color: C.mutedLight }}>No notes yet. Tap Edit to add care notes.</Text>}
                </Text>
              )}
            </Card>

            <Card title="Contact info" action={<HeaderAction label="Edit" color={color} onPress={() => setShowEditProfile(true)} />}>
              {!!r.email && (
                <Row last={!r.address}>
                  <Text style={[s.doctorSpec, { color, width: 60 }]}>Email</Text>
                  <Text style={s.rowText}>{r.email}</Text>
                </Row>
              )}
              {!!r.address && (
                <Row last>
                  <Text style={[s.doctorSpec, { color, width: 60 }]}>Address</Text>
                  <Text style={s.rowText}>{r.address}</Text>
                </Row>
              )}
              {!r.email && !r.address && (
                <TouchableOpacity onPress={() => setShowEditProfile(true)} style={s.addRowBtn}>
                  <Plus size={13} color={color} />
                  <Text style={[s.addRowText, { color }]}>Add contact info</Text>
                </TouchableOpacity>
              )}
            </Card>

            <TouchableOpacity onPress={() => setShowRemove(true)} style={s.removeLink}>
              <Trash2 size={14} color={C.coral} />
              <Text style={s.removeLinkText}>Remove {r.nickname} from Aiden</Text>
            </TouchableOpacity>
          </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Shared sub-components ───────────────────────────────────────────────────

function Card({ title, children, action }) {
  return (
    <View style={[s.card, { marginBottom: 12 }]}>
      <View style={s.cardHeader}>
        <Text style={s.cardTitle}>{title}</Text>
        {action}
      </View>
      {children}
    </View>
  );
}

function Row({ children, last }) {
  return (
    <View style={[s.row, !last && s.rowBorder]}>
      {children}
    </View>
  );
}

function HeaderAction({ label, color, onPress }) {
  return (
    <TouchableOpacity onPress={onPress} style={{ marginTop: -6 }}>
      <Text style={{ fontSize: 12, fontWeight: '700', color }}>{label}</Text>
    </TouchableOpacity>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  backText: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600' },
  headerActions: { flexDirection: 'row', gap: 8 },
  headerBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  headerBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14 },
  avatar: { width: 68, height: 68, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 3, flexShrink: 0 },
  avatarText: { fontSize: 24, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  relationship: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 0.6 },
  heroName: { fontSize: 21, fontWeight: '900', color: '#fff', letterSpacing: -0.5, marginTop: 2 },
  heroMeta: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  heroAddress: { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  tabStrip: { paddingBottom: 0 },
  tabBtn: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabBtnActive: { borderBottomColor: '#fff' },
  tabLabel: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.5)' },
  tabLabelActive: { color: '#fff' },
  card: { backgroundColor: C.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.border },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 11, fontWeight: '800', color: C.mutedLight, letterSpacing: 0.6, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.bg },
  rowText: { fontSize: 14, color: C.text, fontWeight: '500', flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  doctorName: { fontSize: 14, fontWeight: '700', color: C.text },
  doctorSpec: { fontSize: 12, fontWeight: '600', marginTop: 1 },
  doctorNote: { fontSize: 11, color: C.mutedLight, marginTop: 2, lineHeight: 16 },
  iconBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  removeBox: { backgroundColor: '#fdf5f5', borderRadius: 12, padding: 12 },
  warningBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, backgroundColor: '#fffbeb', borderWidth: 1, borderColor: '#f0d06040', borderRadius: 8, padding: 8, marginBottom: 8 },
  warningText: { fontSize: 12, color: '#7a5a00', flex: 1, lineHeight: 16 },
  miniBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 8, paddingVertical: 8, borderWidth: 1 },
  empty: { fontSize: 13, color: C.mutedLight, textAlign: 'center', paddingVertical: 20 },
  trackBadge: { backgroundColor: C.bg, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  trackBadgeText: { fontSize: 11, fontWeight: '600', color: C.muted },
  guidanceBanner: { backgroundColor: '#ede8e5', borderRadius: 14, padding: 14 },
  guidanceBannerTitle: { fontSize: 14, fontWeight: '800', color: C.text },
  guidanceBannerSub: { fontSize: 12, color: C.muted, marginTop: 3 },
  insPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  insPillText: { fontSize: 12, fontWeight: '700' },
  bigBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderRadius: 14, paddingVertical: 14 },
  bigBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  digestSection: { backgroundColor: C.bg, borderRadius: 12, padding: 12, marginBottom: 10 },
  digestLabel: { fontSize: 11, fontWeight: '800', color: C.mutedLight, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 6 },
  digestItem: { fontSize: 13, color: C.text, lineHeight: 20 },
  removeLink: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: C.border },
  removeLinkText: { fontSize: 13, fontWeight: '600', color: C.coral },
  addRowBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 10 },
  addRowText: { fontSize: 13, fontWeight: '600' },
  inlineInput: { flex: 1, backgroundColor: C.bg, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, fontSize: 14, color: C.text },
  miniSaveBtn: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  notesInput: { fontSize: 14, color: C.text, lineHeight: 24, minHeight: 120, textAlignVertical: 'top', paddingTop: 4 },
});

const ms = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, maxHeight: '92%' },
  handle: { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 18, fontWeight: '800', color: C.text },
  label: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.5, marginBottom: 8 },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, color: C.text, marginBottom: 16 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: C.border },
  pillText: { fontSize: 13, fontWeight: '600' },
  saveBtn: { backgroundColor: C.rose, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 4, marginBottom: 8 },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});

const ms2 = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  iconWrap: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fdf0f0', alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 12 },
  title: { fontSize: 19, fontWeight: '900', color: C.text, textAlign: 'center', marginBottom: 10 },
  body: { fontSize: 13, color: C.muted, lineHeight: 20, textAlign: 'center', marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '700', color: C.text, marginBottom: 6 },
  input: { borderWidth: 1.5, borderRadius: 12, padding: 12, fontSize: 14, marginBottom: 14, color: C.text },
  btn: { borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginBottom: 10 },
  btnText: { fontSize: 15, fontWeight: '800' },
  cancel: { alignItems: 'center', paddingVertical: 8 },
  cancelText: { fontSize: 14, fontWeight: '700', color: C.muted },
  pill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  pillText: { fontSize: 12, fontWeight: '600' },
  micBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg, borderWidth: 1, borderColor: C.border },
  diffRow: { borderLeftWidth: 3, borderLeftColor: C.border, paddingLeft: 10, paddingVertical: 6, marginBottom: 6, backgroundColor: C.bg, borderRadius: 6 },
});
