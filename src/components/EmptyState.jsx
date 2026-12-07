import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';
import { Plus } from 'lucide-react-native';
import { C } from '../data/recipients';

function EmptyArt({ Icon, size = 140 }) {
  const h = size * 0.75;
  const cx = size / 2;
  const cy = h / 2;
  const r = size * 0.325;

  return (
    <View style={{ width: size, height: h, alignSelf: 'center', marginBottom: 20 }}>
      <Svg width={size} height={h} viewBox={`0 0 ${size} ${h}`}>
        {/* Soft rose background circle */}
        <Circle cx={cx} cy={cy} r={r} fill={C.roseLight || '#fdf0ef'} />
        {/* White card */}
        <Rect x={cx - 22} y={cy - 20} width={44} height={40} rx={10} fill="#fff" />
        {/* Peach accent dot top-right */}
        <Circle cx={cx + 24} cy={cy - 20} r={7} fill={C.peach} opacity={0.85} />
        {/* Blue accent dot bottom-left */}
        <Circle cx={cx - 22} cy={cy + 20} r={5.5} fill={C.blue} opacity={0.6} />
        {/* Sparkles */}
        <Circle cx={cx - 32} cy={cy - 24} r={2.5} fill={C.rose} opacity={0.4} />
        <Circle cx={cx + 36} cy={cy - 20} r={1.8} fill={C.sage} opacity={0.5} />
        <Circle cx={cx + 40} cy={cy + 8} r={2} fill={C.peach} opacity={0.5} />
        <Circle cx={cx - 36} cy={cy + 14} r={1.6} fill={C.blue} opacity={0.4} />
      </Svg>
      {Icon && (
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Icon size={size * 0.17} color={C.rose} strokeWidth={1.8} />
        </View>
      )}
    </View>
  );
}

export default function EmptyState({ icon, title, body, actionLabel, onAction, ActionIcon = Plus }) {
  return (
    <View style={s.wrap}>
      <EmptyArt Icon={icon} />
      <Text style={s.title}>{title}</Text>
      {body && <Text style={s.body}>{body}</Text>}
      {actionLabel && onAction && (
        <TouchableOpacity style={s.btn} onPress={onAction} activeOpacity={0.8}>
          <ActionIcon size={15} color="#fff" />
          <Text style={s.btnText}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', paddingHorizontal: 32, paddingVertical: 48 },
  title: { fontSize: 20, fontWeight: '800', color: C.text, letterSpacing: -0.3, textAlign: 'center', marginBottom: 10 },
  body: { fontSize: 14, color: C.muted, lineHeight: 21, textAlign: 'center', marginBottom: 28, maxWidth: 300 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.rose, borderRadius: 14, paddingHorizontal: 24, paddingVertical: 13, shadowColor: C.rose, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  btnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
