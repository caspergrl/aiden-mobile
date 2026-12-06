import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Switch, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Calendar, Activity, RefreshCw, Unlink, Type, Eye, Zap, ChevronRight } from 'lucide-react-native';
import { C } from '../src/data/recipients';

// ── Shared components ──────────────────────────────────────────────────────────

function TabStrip({ active, onChange }) {
  return (
    <View style={s.tabStrip}>
      {['Integrations', 'Accessibility'].map(t => (
        <TouchableOpacity key={t} style={[s.tab, active === t && s.tabActive]} onPress={() => onChange(t)}>
          <Text style={[s.tabText, active === t && s.tabTextActive]}>{t}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function SectionCard({ children }) {
  return <View style={s.card}>{children}</View>;
}

function RowDivider() {
  return <View style={s.divider} />;
}

// ── Integrations tab ───────────────────────────────────────────────────────────

function IntegrationRow({ icon: Icon, iconColor, title, description, connected, onConnect, onDisconnect, onSync, syncing }) {
  return (
    <View style={s.integrationRow}>
      <View style={[s.integrationIcon, { backgroundColor: iconColor + '20' }]}>
        <Icon size={18} color={iconColor} />
      </View>
      <View style={s.integrationBody}>
        <View style={s.integrationTop}>
          <Text style={s.integrationTitle}>{title}</Text>
          {connected && (
            <View style={s.connectedBadge}>
              <Text style={s.connectedText}>Connected</Text>
            </View>
          )}
        </View>
        <Text style={s.integrationDesc}>{description}</Text>
        {connected ? (
          <View style={s.integrationActions}>
            <TouchableOpacity style={s.syncBtn} onPress={onSync} disabled={syncing}>
              <RefreshCw size={13} color={C.text} />
              <Text style={s.syncBtnText}>{syncing ? 'Syncing…' : 'Sync now'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.disconnectBtn} onPress={onDisconnect}>
              <Unlink size={13} color={C.muted} />
              <Text style={s.disconnectBtnText}>Disconnect</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={s.connectBtn} onPress={onConnect}>
            <Text style={s.connectBtnText}>Connect</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function IntegrationsTab() {
  const [gcalConnected, setGcalConnected] = useState(false);
  const [epicConnected, setEpicConnected] = useState(false);
  const [gcalSyncing, setGcalSyncing] = useState(false);
  const [epicSyncing, setEpicSyncing] = useState(false);

  function handleConnectGcal() {
    // TODO: wire up expo-auth-session OAuth for Google Calendar
    setGcalConnected(true);
  }

  function handleSyncGcal() {
    setGcalSyncing(true);
    setTimeout(() => setGcalSyncing(false), 1500);
  }

  function handleConnectEpic() {
    // TODO: wire up expo-auth-session OAuth for Epic MyChart
    setEpicConnected(true);
  }

  function handleSyncEpic() {
    setEpicSyncing(true);
    setTimeout(() => setEpicSyncing(false), 1500);
  }

  return (
    <View>
      <Text style={s.sectionLabel}>CALENDAR</Text>
      <SectionCard>
        <IntegrationRow
          icon={Calendar}
          iconColor="#4285f4"
          title="Google Calendar"
          description="Pull upcoming events from your Google Calendar. Nothing is written back."
          connected={gcalConnected}
          onConnect={handleConnectGcal}
          onDisconnect={() => setGcalConnected(false)}
          onSync={handleSyncGcal}
          syncing={gcalSyncing}
        />
      </SectionCard>

      <Text style={s.sectionLabel}>HEALTH RECORDS</Text>
      <SectionCard>
        <IntegrationRow
          icon={Activity}
          iconColor="#c06060"
          title="Epic MyChart"
          description="Pull upcoming appointments from Epic MyChart accounts. Nothing is written back."
          connected={epicConnected}
          onConnect={handleConnectEpic}
          onDisconnect={() => setEpicConnected(false)}
          onSync={handleSyncEpic}
          syncing={epicSyncing}
        />
      </SectionCard>

      <View style={s.infoBox}>
        <Text style={s.infoText}>Connections are stored securely on your device. Aiden never stores your calendar or health credentials.</Text>
      </View>
    </View>
  );
}

// ── Accessibility tab ──────────────────────────────────────────────────────────

function AccessibilityRow({ label, description, children, last }) {
  return (
    <>
      <View style={s.a11yRow}>
        <View style={s.a11yMeta}>
          <Text style={s.a11yLabel}>{label}</Text>
          {description && <Text style={s.a11yDesc}>{description}</Text>}
        </View>
        <View style={s.a11yControl}>{children}</View>
      </View>
      {!last && <RowDivider />}
    </>
  );
}

function PillGroup({ options, value, onChange }) {
  return (
    <View style={s.pillGroup}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt.value}
          style={[s.pill, value === opt.value && s.pillActive]}
          onPress={() => onChange(opt.value)}
        >
          <Text style={[s.pillText, value === opt.value && s.pillTextActive]}>{opt.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

function AccessibilityTab() {
  const [textSize, setTextSize] = useState('default');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  return (
    <View>
      <Text style={s.sectionLabel}>TEXT</Text>
      <SectionCard>
        <AccessibilityRow label="Text size" description="Scales text and UI elements proportionally.">
          <PillGroup
            value={textSize}
            onChange={setTextSize}
            options={[
              { value: 'default', label: 'Default' },
              { value: 'large', label: 'Large' },
              { value: 'larger', label: 'Larger' },
            ]}
          />
        </AccessibilityRow>
      </SectionCard>

      <Text style={s.sectionLabel}>DISPLAY</Text>
      <SectionCard>
        <AccessibilityRow label="High contrast" description="Increases color saturation and contrast ratios.">
          <Switch
            value={highContrast}
            onValueChange={setHighContrast}
            trackColor={{ false: C.border, true: C.rose }}
            thumbColor="#fff"
          />
        </AccessibilityRow>
        <RowDivider />
        <AccessibilityRow label="Reduce motion" description="Disables transitions and animations." last>
          <Switch
            value={reduceMotion}
            onValueChange={setReduceMotion}
            trackColor={{ false: C.border, true: C.rose }}
            thumbColor="#fff"
          />
        </AccessibilityRow>
      </SectionCard>

      <View style={s.infoBox}>
        <Text style={s.infoText}>iOS system accessibility settings (Display & Text Size, Motion) also apply throughout Aiden.</Text>
        <TouchableOpacity onPress={() => Linking.openURL('app-settings:')}>
          <Text style={[s.infoText, { color: C.rose, marginTop: 4 }]}>Open iOS Settings →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Main screen ────────────────────────────────────────────────────────────────

export default function SettingsScreen() {
  const router = useRouter();
  const [tab, setTab] = useState('Integrations');

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity style={s.back} onPress={() => router.back()} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <ChevronLeft size={22} color={C.text} />
          <Text style={s.backText}>Back</Text>
        </TouchableOpacity>
        <Text style={s.title}>Settings</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={s.profileRow}>
        <View style={s.profileAvatar}>
          <Text style={s.profileInitials}>HR</Text>
        </View>
        <View>
          <Text style={s.profileName}>Holly Reynolds</Text>
          <Text style={s.profileEmail}>hollydesignsit@gmail.com</Text>
        </View>
        <ChevronRight size={16} color={C.mutedLight} style={{ marginLeft: 'auto' }} />
      </View>

      <TabStrip active={tab} onChange={setTab} />

      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        {tab === 'Integrations' && <IntegrationsTab />}
        {tab === 'Accessibility' && <AccessibilityTab />}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, width: 60 },
  backText: { fontSize: 16, color: C.text },
  title: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '700', color: C.text },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 16, marginBottom: 16, backgroundColor: C.card, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: C.border },
  profileAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.rose, alignItems: 'center', justifyContent: 'center' },
  profileInitials: { fontSize: 16, fontWeight: '900', color: '#fff' },
  profileName: { fontSize: 15, fontWeight: '700', color: C.text },
  profileEmail: { fontSize: 12, color: C.muted, marginTop: 2 },
  tabStrip: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 16, backgroundColor: C.border, borderRadius: 10, padding: 3 },
  tab: { flex: 1, borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  tabActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } },
  tabText: { fontSize: 13, fontWeight: '600', color: C.muted },
  tabTextActive: { color: C.text },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 40 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: C.muted, letterSpacing: 0.6, marginBottom: 6, marginTop: 4 },
  card: { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.border, marginBottom: 16, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: C.border, marginLeft: 16 },
  integrationRow: { flexDirection: 'row', gap: 12, padding: 14 },
  integrationIcon: { width: 40, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 },
  integrationBody: { flex: 1 },
  integrationTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  integrationTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  integrationDesc: { fontSize: 13, color: C.muted, lineHeight: 18, marginBottom: 10 },
  connectedBadge: { backgroundColor: '#edf7f2', borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  connectedText: { fontSize: 11, fontWeight: '700', color: '#3a7a5a' },
  integrationActions: { flexDirection: 'row', gap: 8 },
  syncBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1, backgroundColor: C.bg, borderRadius: 9, paddingVertical: 9, paddingHorizontal: 12, borderWidth: 1, borderColor: C.border },
  syncBtnText: { fontSize: 13, fontWeight: '600', color: C.text },
  disconnectBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.bg, borderRadius: 9, paddingVertical: 9, paddingHorizontal: 12, borderWidth: 1, borderColor: C.border },
  disconnectBtnText: { fontSize: 13, color: C.muted },
  connectBtn: { backgroundColor: C.rose, borderRadius: 9, paddingVertical: 9, alignItems: 'center' },
  connectBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  a11yRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: 14, gap: 12 },
  a11yMeta: { flex: 1 },
  a11yLabel: { fontSize: 15, fontWeight: '600', color: C.text, marginBottom: 2 },
  a11yDesc: { fontSize: 12, color: C.muted, lineHeight: 17 },
  a11yControl: { alignItems: 'flex-end', flexShrink: 0 },
  pillGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  pill: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: C.border },
  pillActive: { backgroundColor: C.rose },
  pillText: { fontSize: 12, fontWeight: '600', color: C.muted },
  pillTextActive: { color: '#fff' },
  infoBox: { backgroundColor: C.border, borderRadius: 12, padding: 12, marginBottom: 8 },
  infoText: { fontSize: 12, color: C.muted, lineHeight: 17 },
});
