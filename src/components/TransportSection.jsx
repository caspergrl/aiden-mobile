import { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Share, Linking } from 'react-native';
import { Car, Plus, X, ExternalLink } from 'lucide-react-native';
import { C } from '../data/recipients';

export const MOBILITY_OPTIONS = [
  { value: 'none',       label: 'No special requirements' },
  { value: 'walker',     label: 'Uses a walker or cane' },
  { value: 'wheelchair', label: 'Requires wheelchair-accessible vehicle' },
  { value: 'companion',  label: 'Needs a companion during travel' },
];

export const TRANSPORT_SERVICES = {
  none: [
    { name: 'Uber',            desc: 'Book a ride on demand or schedule in advance.',                url: 'https://www.uber.com' },
    { name: 'Lyft',            desc: 'Schedule rides up to 7 days ahead.',                          url: 'https://www.lyft.com' },
    { name: 'GoGoGrandparent', desc: 'Rideshare by phone — no smartphone required. 1-855-464-6872.', url: 'https://gogograndparent.com' },
  ],
  walker: [
    { name: 'Uber',            desc: 'Standard rideshare — can accommodate a folded walker.',       url: 'https://www.uber.com' },
    { name: 'Lyft',            desc: 'Standard rideshare — schedule in advance.',                   url: 'https://www.lyft.com' },
    { name: 'GoGoGrandparent', desc: 'Phone-based rideshare — 1-855-464-6872.',                     url: 'https://gogograndparent.com' },
    { name: 'NEMT',            desc: 'Non-emergency medical transport — often covered by Medicare/Medicaid.', url: 'https://www.nadtc.org/resources/' },
  ],
  wheelchair: [
    { name: 'Uber WAV',          desc: 'Wheelchair-accessible vehicles via Uber.',                  url: 'https://www.uber.com/us/en/ride/uberwav/' },
    { name: 'Lyft Wheelchair',   desc: 'Wheelchair-accessible vehicles via Lyft.',                  url: 'https://www.lyft.com/accessibility' },
    { name: 'NEMT',              desc: 'Medical transport — often covered by Medicare/Medicaid.',   url: 'https://www.nadtc.org/resources/' },
    { name: 'Local paratransit', desc: 'ADA paratransit — contact your local transit agency or dial 211.', url: 'https://www.nadtc.org/about/what-is-transportation/' },
  ],
  companion: [
    { name: 'GoGoGrandparent',   desc: 'Supports companion travel — 1-855-464-6872.',              url: 'https://gogograndparent.com' },
    { name: 'NEMT',              desc: 'Medical transport with companion seating available.',        url: 'https://www.nadtc.org/resources/' },
    { name: 'Eldercare Locator', desc: 'Find local senior transport services — 1-800-677-1116.',    url: 'https://eldercare.acl.gov' },
  ],
};

export const DURATION_OPTIONS = ['30 min', '1 hour', '1.5 hours', '2 hours', '2–3 hours', '3+ hours'];

export const EMPTY_TRANSPORT = {
  needed: false, mobilityNeeds: 'none', duration: '', notes: '', customProvider: null,
};

export function detectMobility(conditions = []) {
  const c = conditions.map(s => s.toLowerCase()).join(' ');
  if (/wheelchair|cerebral palsy|multiple sclerosis|paraplegia|amputat/.test(c)) return 'wheelchair';
  if (/alzheimer|dementia|down syndrome|cognitive|memory/.test(c)) return 'companion';
  if (/parkinson|stroke|arthritis|osteo|hip fracture|walker|cane|fall risk/.test(c)) return 'walker';
  return 'none';
}

function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
function isPhone(v) { return /^\+?[\d\s\-().]{7,}$/.test(v.trim()); }

function fmtDate(ds) {
  if (!ds) return '';
  const [y, m, d] = ds.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function buildMessage({ apptDetails, transport }) {
  if (!apptDetails) return '';
  const providerName = transport.customProvider?.name || 'Transportation Provider';
  const mobilityLabel = MOBILITY_OPTIONS.find(m => m.value === transport.mobilityNeeds)?.label;
  const lines = [
    `Hi ${providerName},`,
    '',
    `I'm arranging transportation for the following medical appointment and would like to confirm availability.`,
    '',
  ];
  if (apptDetails.recipientName) lines.push(`Patient: ${apptDetails.recipientName}`);
  if (apptDetails.date)          lines.push(`Date: ${fmtDate(apptDetails.date)}`);
  if (apptDetails.time)          lines.push(`Time: ${apptDetails.time}`);
  if (transport.duration)        lines.push(`Approximate duration: ${transport.duration}`);
  if (apptDetails.location)      lines.push(`Location: ${apptDetails.location}`);
  if (apptDetails.doctor)        lines.push(`Doctor / Provider: ${apptDetails.doctor}`);
  if (mobilityLabel && transport.mobilityNeeds !== 'none') lines.push(`Mobility requirements: ${mobilityLabel}`);
  if (transport.notes)           lines.push(`Notes: ${transport.notes}`);
  lines.push('', 'Please confirm this booking at your earliest convenience.', '', 'Sent via Aiden');
  return lines.join('\n');
}

// ── Send panel ───────────────────────────────────────────────────────────────

function SendPanel({ transport, apptDetails }) {
  const contact = transport.customProvider?.contact?.trim() || '';
  const msg = buildMessage({ apptDetails, transport });
  const useEmail = isEmail(contact);
  const usePhone = isPhone(contact) && !useEmail;

  function sendEmail() {
    const subject = encodeURIComponent(`Transportation Request: ${apptDetails?.title || 'Appointment'}`);
    const body = encodeURIComponent(msg);
    Linking.openURL(`mailto:${contact}?subject=${subject}&body=${body}`);
  }

  function sendSMS() {
    const body = encodeURIComponent(msg);
    Linking.openURL(`sms:${contact.replace(/\s/g, '')}?body=${body}`);
  }

  function shareMessage() {
    Share.share({ message: msg, title: `Transportation Request: ${apptDetails?.title || 'Appointment'}` });
  }

  return (
    <View style={sp.wrap}>
      <Text style={sp.previewLabel}>Message to send</Text>
      <View style={sp.preview}>
        <Text style={sp.previewText}>{msg}</Text>
      </View>
      <View style={sp.actions}>
        {useEmail && (
          <TouchableOpacity style={[sp.btn, sp.emailBtn]} onPress={sendEmail}>
            <Text style={[sp.btnText, { color: '#3060a0' }]}>Send email</Text>
          </TouchableOpacity>
        )}
        {usePhone && (
          <TouchableOpacity style={[sp.btn, sp.smsBtn]} onPress={sendSMS}>
            <Text style={[sp.btnText, { color: '#3a6e58' }]}>Send text</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[sp.btn, sp.shareBtn]} onPress={shareMessage}>
          <Text style={[sp.btnText, { color: C.muted }]}>Share…</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
// apptDetails: optional { title, date, time, location, doctor, recipientName }

export default function TransportSection({ transport, onChange, conditions = [], apptDetails }) {
  const suggested = detectMobility(conditions);
  const services = TRANSPORT_SERVICES[transport.mobilityNeeds] || TRANSPORT_SERVICES.none;
  const cp = transport.customProvider;

  function setCP(patch) {
    onChange({ ...transport, customProvider: { ...(cp || { name: '', contact: '' }), ...patch } });
  }

  const isPresetDuration = DURATION_OPTIONS.includes(transport.duration);
  const customDuration = isPresetDuration ? '' : transport.duration;

  return (
    <View style={t.wrap}>
      {/* Yes / No toggle */}
      <View style={t.headerRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Car size={14} color={C.muted} />
          <Text style={t.sectionTitle}>Transportation needed</Text>
        </View>
        <View style={t.yesNo}>
          {['No', 'Yes'].map(opt => {
            const active = opt === 'Yes' ? transport.needed : !transport.needed;
            return (
              <TouchableOpacity
                key={opt}
                style={[t.yesNoBtn, active && t.yesNoBtnActive]}
                onPress={() => onChange(
                  opt === 'Yes'
                    ? { needed: true, mobilityNeeds: suggested, duration: '', notes: '', customProvider: null }
                    : EMPTY_TRANSPORT
                )}
              >
                <Text style={[t.yesNoText, active && t.yesNoTextActive]}>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {transport.needed && (
        <>
          {/* Mobility needs */}
          <Text style={t.label}>Mobility needs</Text>
          {MOBILITY_OPTIONS.map(opt => {
            const active = transport.mobilityNeeds === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[t.radioRow, active && t.radioRowActive]}
                onPress={() => onChange({ ...transport, mobilityNeeds: opt.value })}
              >
                <View style={[t.radio, active && t.radioActive]}>
                  {active && <View style={t.radioDot} />}
                </View>
                <Text style={[t.radioText, active && { fontWeight: '700', color: C.text }]}>{opt.label}</Text>
                {opt.value === suggested && !active && (
                  <View style={t.suggestedBadge}>
                    <Text style={t.suggestedText}>suggested</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          {/* Services */}
          <Text style={[t.label, { marginTop: 14 }]}>Transport options</Text>
          {services.map(svc => (
            <TouchableOpacity
              key={svc.name}
              style={t.serviceRow}
              onPress={() => Linking.openURL(svc.url)}
              activeOpacity={0.7}
            >
              <View style={{ flex: 1 }}>
                <Text style={t.serviceName}>{svc.name}</Text>
                <Text style={t.serviceDesc}>{svc.desc}</Text>
              </View>
              <ExternalLink size={13} color={C.rose} />
            </TouchableOpacity>
          ))}

          {/* Duration */}
          <Text style={[t.label, { marginTop: 14 }]}>Appointment duration</Text>
          <View style={t.pills}>
            {DURATION_OPTIONS.map(opt => {
              const active = transport.duration === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  style={[t.pill, active && t.pillActive]}
                  onPress={() => onChange({ ...transport, duration: active ? '' : opt })}
                >
                  <Text style={[t.pillText, active && t.pillTextActive]}>{opt}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <TextInput
            style={t.input}
            value={customDuration}
            onChangeText={v => onChange({ ...transport, duration: v })}
            placeholder="Other duration…"
            placeholderTextColor={C.mutedLight}
          />

          {/* Notes */}
          <Text style={[t.label, { marginTop: 8 }]}>Notes</Text>
          <TextInput
            style={t.input}
            value={transport.notes}
            onChangeText={v => onChange({ ...transport, notes: v })}
            placeholder="e.g. Needs 30 min notice, pick-up from main entrance"
            placeholderTextColor={C.mutedLight}
          />

          {/* Custom provider */}
          <View style={t.providerHeader}>
            <Text style={t.label}>Your own provider</Text>
            {cp ? (
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
                onPress={() => onChange({ ...transport, customProvider: null })}
              >
                <X size={12} color={C.muted} />
                <Text style={{ fontSize: 12, color: C.muted, fontWeight: '600' }}>Remove</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={t.addProviderBtn}
                onPress={() => onChange({ ...transport, customProvider: { name: '', contact: '' } })}
              >
                <Plus size={11} color={C.muted} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: C.muted }}>Add provider</Text>
              </TouchableOpacity>
            )}
          </View>

          {cp && (
            <View style={t.providerCard}>
              <Text style={t.inputLabel}>Provider name</Text>
              <TextInput
                style={t.input}
                value={cp.name}
                onChangeText={v => setCP({ name: v })}
                placeholder="e.g. City Medical Transport"
                placeholderTextColor={C.mutedLight}
              />
              <Text style={t.inputLabel}>Email or phone</Text>
              <TextInput
                style={t.input}
                value={cp.contact}
                onChangeText={v => setCP({ contact: v })}
                placeholder="dispatch@transport.com or (555) 200-1000"
                placeholderTextColor={C.mutedLight}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {apptDetails && cp.contact?.trim() && (
                <SendPanel transport={transport} apptDetails={apptDetails} />
              )}
              {apptDetails && !cp.contact?.trim() && (
                <Text style={t.hint}>Add an email or phone number to send appointment details to this provider.</Text>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}

const t = StyleSheet.create({
  wrap: { backgroundColor: C.bg, borderRadius: 12, padding: 14, marginBottom: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: C.text },
  yesNo: { flexDirection: 'row', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  yesNoBtn: { paddingHorizontal: 14, paddingVertical: 5, backgroundColor: '#fff' },
  yesNoBtnActive: { backgroundColor: C.rose },
  yesNoText: { fontSize: 12, fontWeight: '700', color: C.muted },
  yesNoTextActive: { color: '#fff' },
  label: { fontSize: 11, fontWeight: '700', color: C.mutedLight, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8, marginTop: 14 },
  inputLabel: { fontSize: 11, fontWeight: '700', color: C.mutedLight, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 6 },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5, borderColor: C.border, backgroundColor: '#fff', marginBottom: 6 },
  radioRowActive: { borderColor: C.rose, backgroundColor: '#fdf5f5' },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: C.border, alignItems: 'center', justifyContent: 'center' },
  radioActive: { borderColor: C.rose },
  radioDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.rose },
  radioText: { flex: 1, fontSize: 13, color: C.muted },
  suggestedBadge: { backgroundColor: C.border, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  suggestedText: { fontSize: 10, color: C.muted },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 6 },
  serviceName: { fontSize: 13, fontWeight: '700', color: C.text },
  serviceDesc: { fontSize: 12, color: C.muted, marginTop: 1, lineHeight: 16 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  pill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1.5, borderColor: C.border, backgroundColor: '#fff' },
  pillActive: { borderColor: C.rose, backgroundColor: '#fdf5f5' },
  pillText: { fontSize: 12, fontWeight: '500', color: C.muted },
  pillTextActive: { fontWeight: '700', color: C.rose },
  input: { backgroundColor: '#fff', borderRadius: 10, padding: 12, fontSize: 14, color: C.text, marginBottom: 8 },
  providerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 },
  addProviderBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.border, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  providerCard: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginTop: 8 },
  hint: { fontSize: 12, color: C.mutedLight, marginTop: 8, lineHeight: 17 },
});

const sp = StyleSheet.create({
  wrap: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border },
  previewLabel: { fontSize: 11, fontWeight: '700', color: C.mutedLight, letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 8 },
  preview: { backgroundColor: C.bg, borderRadius: 10, padding: 10, marginBottom: 10, maxHeight: 140, overflow: 'hidden' },
  previewText: { fontSize: 12, color: C.text, lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 8 },
  btn: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10, paddingVertical: 10 },
  emailBtn: { backgroundColor: '#eef3fb' },
  smsBtn: { backgroundColor: '#eef6f1' },
  shareBtn: { backgroundColor: C.bg },
  btnText: { fontSize: 13, fontWeight: '700' },
});
