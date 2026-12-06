import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ChevronLeft, Phone, Plus, Trash2, AlertCircle,
  Clock, Check, Sparkles, Activity, Share2,
} from 'lucide-react-native';
import {
  RECIPIENTS, DOCTORS, APPOINTMENTS, INSURANCE_INFO, CAREGIVING_RECS,
  C, recipientColor, recipientLightColor, initials, todayISO,
} from '../../src/data/recipients';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'guidance', label: 'Guidance' },
  { id: 'insurance', label: 'Insurance' },
  { id: 'changes', label: 'Changes' },
  { id: 'digest', label: 'Digest' },
  { id: 'notes', label: 'Notes' },
];

const INS_TABS = [
  { id: 'refills', label: 'Refills' },
  { id: 'claims', label: 'Claims' },
  { id: 'priorauth', label: 'Prior Auth' },
  { id: 'appeal', label: 'Appeal' },
];

// ─── Remove Confirm Modal ────────────────────────────────────────────────────

function RemoveConfirmModal({ r, visible, onClose, onConfirm }) {
  const [typed, setTyped] = useState('');
  const confirmed = typed.trim().toLowerCase() === r.name.trim().toLowerCase();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={ms.overlay}>
        <View style={ms.sheet}>
          <View style={ms.iconWrap}>
            <Trash2 size={24} color={C.coral} />
          </View>
          <Text style={ms.title}>Remove {r.nickname}?</Text>
          <Text style={ms.body}>
            This will permanently delete <Text style={{ fontWeight: '700' }}>{r.name}</Text> and all their information — appointments, doctors, and history. This cannot be undone.
          </Text>
          <Text style={ms.label}>Type <Text style={{ fontWeight: '800' }}>{r.name}</Text> to confirm</Text>
          <TextInput
            value={typed}
            onChangeText={setTyped}
            placeholder={r.name}
            style={[ms.input, { borderColor: confirmed ? C.sage : C.border, backgroundColor: confirmed ? '#f0f7f2' : '#fff' }]}
            autoCorrect={false}
          />
          <TouchableOpacity
            style={[ms.btn, { backgroundColor: confirmed ? C.coral : C.border }]}
            onPress={() => { if (confirmed) { onConfirm(); onClose(); } }}
            disabled={!confirmed}
          >
            <Text style={[ms.btnText, { color: confirmed ? '#fff' : C.muted }]}>Permanently remove</Text>
          </TouchableOpacity>
          <TouchableOpacity style={ms.cancel} onPress={onClose}>
            <Text style={ms.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Log Change Modal ────────────────────────────────────────────────────────

const CHANGE_TYPES = ['Health update', 'Medication change', 'Incident', 'Move / location change', 'Other'];

function LogChangeModal({ visible, onClose, onSave, color }) {
  const [type, setType] = useState('Health update');
  const [desc, setDesc] = useState('');
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={ms.overlay}>
        <View style={ms.sheet}>
          <Text style={ms.title}>Log a change</Text>
          <Text style={ms.label}>Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {CHANGE_TYPES.map(t => (
                <TouchableOpacity key={t} onPress={() => setType(t)}
                  style={[ms.pill, { backgroundColor: type === t ? color : 'transparent', borderColor: type === t ? color : C.border }]}>
                  <Text style={[ms.pillText, { color: type === t ? '#fff' : C.muted }]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          <Text style={ms.label}>Description</Text>
          <TextInput
            value={desc}
            onChangeText={setDesc}
            placeholder="What happened?"
            multiline
            numberOfLines={4}
            style={[ms.input, { height: 100, textAlignVertical: 'top', paddingTop: 10 }]}
          />
          <TouchableOpacity
            style={[ms.btn, { backgroundColor: desc.trim() ? color : C.border }]}
            onPress={() => {
              if (!desc.trim()) return;
              onSave({ type, description: desc, date: todayISO() });
              setDesc('');
              setType('Health update');
              onClose();
            }}
          >
            <Text style={[ms.btnText, { color: desc.trim() ? '#fff' : C.muted }]}>Save change</Text>
          </TouchableOpacity>
          <TouchableOpacity style={ms.cancel} onPress={onClose}>
            <Text style={ms.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Profile Screen ──────────────────────────────────────────────────────────

export default function RecipientProfile() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const r = RECIPIENTS.find(rec => rec.id === Number(id));

  const [tab, setTab] = useState('overview');
  const [insTab, setInsTab] = useState('refills');
  const [removingDoctor, setRemovingDoctor] = useState(null);
  const [showRemove, setShowRemove] = useState(false);
  const [showLogChange, setShowLogChange] = useState(false);
  const [changes, setChanges] = useState([]);

  if (!r) return null;

  const color = recipientColor(r.id);
  const lightColor = recipientLightColor(r.id);
  const myDoctors = DOCTORS.filter(d => d.recipientId === r.id);
  const myAppts = APPOINTMENTS.filter(a => a.recipientId === r.id);
  const upcomingAppts = myAppts.filter(a => a.date >= todayISO());

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: color }} edges={['top']}>
      <RemoveConfirmModal r={r} visible={showRemove} onClose={() => setShowRemove(false)} onConfirm={() => router.back()} />
      <LogChangeModal visible={showLogChange} onClose={() => setShowLogChange(false)} color={color}
        onSave={c => setChanges(prev => [{ id: Date.now(), ...c }, ...prev])} />

      {/* Colored header */}
      <View style={{ backgroundColor: color }}>
        <View style={s.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
            <ChevronLeft size={22} color="rgba(255,255,255,0.9)" />
            <Text style={s.backText}>Back</Text>
          </TouchableOpacity>
          <View style={s.headerActions}>
            <TouchableOpacity onPress={() => setShowLogChange(true)} style={s.headerBtn}>
              <Plus size={13} color="#fff" />
              <Text style={s.headerBtnText}>Log a change</Text>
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
            <Text style={s.heroMeta}>Age {r.age} · {r.dob}</Text>
          </View>
        </View>

        {/* Tab strip */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabStrip} contentContainerStyle={{ paddingHorizontal: 4 }}>
          {TABS.map(t => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)} style={[s.tabBtn, tab === t.id && s.tabBtnActive]}>
              <Text style={[s.tabLabel, tab === t.id && s.tabLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Content */}
      <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <>
            <Card title="Conditions">
              {r.conditions.map((cond, i) => (
                <Row key={i} last={i === r.conditions.length - 1}>
                  <View style={[s.dot, { backgroundColor: color }]} />
                  <Text style={s.rowText}>{cond}</Text>
                </Row>
              ))}
            </Card>

            <Card title="Medications">
              {r.medications.map((m, i) => (
                <Row key={i} last={i === r.medications.length - 1}>
                  <View style={[s.dot, { backgroundColor: C.peach }]} />
                  <Text style={s.rowText}>{m}</Text>
                </Row>
              ))}
            </Card>

            <Card title="Care team" action={<HeaderAction label="Add" color={color} />}>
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
                        <TouchableOpacity onPress={() => setRemovingDoctor(null)} style={[s.miniBtn, { backgroundColor: C.coral, borderColor: C.coral }]}>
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
                        <TouchableOpacity onPress={() => setRemovingDoctor(d.id)} style={[s.iconBtn, { backgroundColor: '#fdf5f5' }]}>
                          <Trash2 size={13} color={C.coral} />
                        </TouchableOpacity>
                        <TouchableOpacity style={[s.iconBtn, { backgroundColor: lightColor }]}>
                          <Phone size={13} color={color} />
                        </TouchableOpacity>
                      </View>
                    </Row>
                  )}
                </View>
              ))}
            </Card>

            <Card title="Upcoming appointments" action={<HeaderAction label="Add" color={color} />}>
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
              <View style={[s.card, { alignItems: 'center', paddingVertical: 32 }]}>
                <Activity size={28} color={C.mutedLight} />
                <Text style={[s.doctorName, { marginTop: 10, textAlign: 'center' }]}>No changes logged yet</Text>
                <Text style={[s.doctorNote, { textAlign: 'center', marginTop: 4 }]}>Record health updates, medication changes, and incidents to build a timeline you can share with doctors.</Text>
              </View>
            ) : changes.map(c => (
              <View key={c.id} style={[s.card, { marginBottom: 10 }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color, letterSpacing: 0.5, textTransform: 'uppercase' }}>{c.type}</Text>
                  <Text style={{ fontSize: 11, color: C.mutedLight }}>{c.date}</Text>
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
              {r.medications.map((m, i) => (
                <Text key={i} style={s.digestItem}>• {m}</Text>
              ))}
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

        {/* ── NOTES ── */}
        {tab === 'notes' && (
          <>
            <Card title="Important details" action={<HeaderAction label="Edit" color={color} />}>
              <Text style={{ fontSize: 14, color: '#4a4038', lineHeight: 24, paddingTop: 4 }}>{r.notes}</Text>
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
  avatar: { width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center', borderWidth: 3, flexShrink: 0 },
  avatarText: { fontSize: 24, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
  relationship: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '700', letterSpacing: 0.6 },
  heroName: { fontSize: 21, fontWeight: '900', color: '#fff', letterSpacing: -0.5, marginTop: 2 },
  heroMeta: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  tabStrip: { paddingBottom: 0 },
  tabBtn: { paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabBtnActive: { borderBottomColor: '#fff' },
  tabLabel: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.5)', whiteSpace: 'nowrap' },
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
});

const ms = StyleSheet.create({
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
});
