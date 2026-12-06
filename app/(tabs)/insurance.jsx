import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Phone, ChevronDown, ChevronUp, Shield } from 'lucide-react-native';
import { RECIPIENTS, INSURANCE_INFO, C, recipientColor, recipientLightColor } from '../../src/data/recipients';

const PLAN_DETAILS = {
  medicare: {
    memberId: 'MCR-4821-7739',
    groupNumber: 'GRP-001',
    deductible: '$0 / year (Part A)',
    outOfPocket: '$7,550 / year',
    copay: '$0 primary care, $20 specialist',
    coverageStart: '2020-01-01',
  },
  aetna: {
    memberId: 'AET-882-44219',
    groupNumber: 'GRP-MSP-77',
    deductible: '$200 / year',
    outOfPocket: '$2,000 / year',
    copay: '$0 (supplement)',
    coverageStart: '2021-03-01',
  },
  unitedhealth: {
    memberId: 'UHC-5531-20022',
    groupNumber: 'GRP-UHC-44',
    deductible: '$250 / year',
    outOfPocket: '$4,000 / year',
    copay: '$15 primary care, $35 specialist',
    coverageStart: '2019-07-01',
  },
};

function PlanCard({ planKey, expanded, onToggle }) {
  const plan = INSURANCE_INFO[planKey];
  const details = PLAN_DETAILS[planKey];
  if (!plan) return null;

  return (
    <View style={s.planCard}>
      <TouchableOpacity style={s.planHeader} onPress={onToggle} activeOpacity={0.75}>
        <View style={[s.planIcon, { backgroundColor: plan.color + '20' }]}>
          <Text style={s.planEmoji}>{plan.emoji}</Text>
        </View>
        <View style={s.planInfo}>
          <Text style={s.planName}>{plan.name}</Text>
          <Text style={s.planId}>Member ID: {details.memberId}</Text>
        </View>
        {expanded ? <ChevronUp size={18} color={C.muted} /> : <ChevronDown size={18} color={C.muted} />}
      </TouchableOpacity>

      {expanded && (
        <View style={s.planDetails}>
          <View style={s.divider} />
          <DetailRow label="Group Number" value={details.groupNumber} />
          <DetailRow label="Deductible" value={details.deductible} />
          <DetailRow label="Out-of-Pocket Max" value={details.outOfPocket} />
          <DetailRow label="Copay" value={details.copay} />
          <DetailRow label="Coverage Since" value={details.coverageStart} />
          <TouchableOpacity style={s.callBtn} onPress={() => Linking.openURL(`tel:${plan.phone.replace(/\D/g, '')}`)}>
            <Phone size={14} color={plan.color} />
            <Text style={[s.callBtnText, { color: plan.color }]}>Call {plan.phone}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

function DetailRow({ label, value }) {
  return (
    <View style={s.detailRow}>
      <Text style={s.detailLabel}>{label}</Text>
      <Text style={s.detailValue}>{value}</Text>
    </View>
  );
}

function RecipientSection({ recipient }) {
  const color = recipientColor(recipient.id);
  const lightColor = recipientLightColor(recipient.id);
  const [expanded, setExpanded] = useState({});

  function toggle(key) {
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <View style={s.section}>
      <View style={[s.sectionHeader, { backgroundColor: lightColor }]}>
        <View style={[s.sectionDot, { backgroundColor: color }]} />
        <Text style={[s.sectionName, { color }]}>{recipient.name}</Text>
      </View>
      {recipient.insurancePlans.map(key => (
        <PlanCard
          key={key}
          planKey={key}
          expanded={!!expanded[key]}
          onToggle={() => toggle(key)}
        />
      ))}
    </View>
  );
}

export default function InsuranceScreen() {
  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <Text style={s.title}>Insurance</Text>
      </View>
      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        {RECIPIENTS.map(r => <RecipientSection key={r.id} recipient={r} />)}
        <View style={s.tip}>
          <Shield size={16} color={C.muted} />
          <Text style={s.tipText}>Tap a plan to see details and member phone numbers</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  title: { fontSize: 24, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  section: { marginBottom: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 8 },
  sectionDot: { width: 8, height: 8, borderRadius: 4 },
  sectionName: { fontSize: 14, fontWeight: '700' },
  planCard: { backgroundColor: C.card, borderRadius: 14, marginBottom: 8, borderWidth: 1, borderColor: C.border, overflow: 'hidden' },
  planHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  planIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  planEmoji: { fontSize: 20 },
  planInfo: { flex: 1 },
  planName: { fontSize: 15, fontWeight: '700', color: C.text },
  planId: { fontSize: 12, color: C.muted, marginTop: 2 },
  planDetails: { paddingHorizontal: 14, paddingBottom: 14 },
  divider: { height: 1, backgroundColor: C.border, marginBottom: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  detailLabel: { fontSize: 13, color: C.muted },
  detailValue: { fontSize: 13, color: C.text, fontWeight: '500', textAlign: 'right', flex: 1, marginLeft: 16 },
  callBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 14 },
  callBtnText: { fontSize: 14, fontWeight: '600' },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.border, borderRadius: 12, padding: 12, marginTop: 4 },
  tipText: { fontSize: 12, color: C.muted, flex: 1 },
});
