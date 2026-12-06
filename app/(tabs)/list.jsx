import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Circle, Plus, X, ClipboardList } from 'lucide-react-native';
import { RECIPIENTS, C, recipientColor } from '../../src/data/recipients';

const INITIAL_TASKS = [
  { id: 't1', recipientId: 1, text: 'Pick up Metformin refill from CVS', done: false, priority: 'high' },
  { id: 't2', recipientId: 1, text: 'Call Dr. Chen to confirm Dec 15 appointment', done: false, priority: 'normal' },
  { id: 't3', recipientId: 1, text: 'Order medical alert bracelet', done: true, priority: 'normal' },
  { id: 't4', recipientId: 2, text: 'Set up pill organizer for the week', done: false, priority: 'high' },
  { id: 't5', recipientId: 2, text: 'Install grab bar in bathroom', done: false, priority: 'high' },
  { id: 't6', recipientId: 2, text: 'Schedule PT appointment with Dr. Santos referral', done: false, priority: 'normal' },
];

const PRIORITY_COLORS = { high: '#c85858', normal: C.muted };

function AddTaskModal({ visible, onClose, onAdd }) {
  const [text, setText] = useState('');
  const [recipientId, setRecipientId] = useState(1);
  const [priority, setPriority] = useState('normal');

  function submit() {
    if (!text.trim()) return;
    onAdd({ text: text.trim(), recipientId, priority });
    setText('');
    setRecipientId(1);
    setPriority('normal');
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={ms.backdrop} activeOpacity={1} onPress={onClose} />
      <View style={ms.sheet}>
        <View style={ms.handle} />
        <View style={ms.row}>
          <Text style={ms.title}>Add task</Text>
          <TouchableOpacity onPress={onClose}><X size={20} color={C.muted} /></TouchableOpacity>
        </View>
        <TextInput
          style={ms.input}
          placeholder="What needs to be done?"
          placeholderTextColor={C.mutedLight}
          value={text}
          onChangeText={setText}
          multiline
          autoFocus
        />
        <Text style={ms.label}>For</Text>
        <View style={ms.pills}>
          {RECIPIENTS.map(r => {
            const color = recipientColor(r.id);
            const active = recipientId === r.id;
            return (
              <TouchableOpacity
                key={r.id}
                style={[ms.pill, active ? { backgroundColor: color } : { borderColor: color, borderWidth: 1 }]}
                onPress={() => setRecipientId(r.id)}
              >
                <Text style={[ms.pillText, { color: active ? '#fff' : color }]}>{r.nickname || r.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={ms.label}>Priority</Text>
        <View style={ms.pills}>
          {['normal', 'high'].map(p => (
            <TouchableOpacity
              key={p}
              style={[ms.pill, priority === p ? { backgroundColor: PRIORITY_COLORS[p] } : { borderColor: PRIORITY_COLORS[p], borderWidth: 1 }]}
              onPress={() => setPriority(p)}
            >
              <Text style={[ms.pillText, { color: priority === p ? '#fff' : PRIORITY_COLORS[p] }]}>{p.charAt(0).toUpperCase() + p.slice(1)}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={ms.addBtn} onPress={submit}>
          <Text style={ms.addBtnText}>Add task</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function TaskRow({ task, onToggle }) {
  const color = recipientColor(task.recipientId);
  const recipient = RECIPIENTS.find(r => r.id === task.recipientId);
  return (
    <TouchableOpacity style={[s.taskRow, task.done && s.taskDone]} onPress={onToggle} activeOpacity={0.7}>
      {task.done
        ? <CheckCircle2 size={22} color={C.sage} />
        : <Circle size={22} color={task.priority === 'high' ? PRIORITY_COLORS.high : C.mutedLight} />
      }
      <View style={s.taskBody}>
        <Text style={[s.taskText, task.done && s.taskTextDone]}>{task.text}</Text>
        <Text style={[s.taskMeta, { color }]}>{recipient?.nickname || recipient?.name}</Text>
      </View>
      {task.priority === 'high' && !task.done && (
        <View style={s.urgentBadge}><Text style={s.urgentText}>Urgent</Text></View>
      )}
    </TouchableOpacity>
  );
}

export default function TasksScreen() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState('todo');

  const todo = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);
  const displayed = filter === 'todo' ? todo : done;

  function toggle(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }

  function addTask({ text, recipientId, priority }) {
    const id = 't' + Date.now();
    setTasks(prev => [{ id, recipientId, text, done: false, priority }, ...prev]);
    setShowAdd(false);
  }

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <Text style={s.title}>Tasks</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowAdd(true)}>
          <Plus size={14} color="#fff" />
          <Text style={s.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={s.filterRow}>
        {['todo', 'done'].map(f => (
          <TouchableOpacity key={f} style={[s.filterPill, filter === f && s.filterPillActive]} onPress={() => setFilter(f)}>
            <Text style={[s.filterText, filter === f && s.filterTextActive]}>
              {f === 'todo' ? `To do (${todo.length})` : `Done (${done.length})`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={s.scroll} contentContainerStyle={s.content}>
        {displayed.length === 0 && (
          <View style={s.empty}>
            <ClipboardList size={40} color={C.mutedLight} />
            <Text style={s.emptyText}>{filter === 'todo' ? 'All caught up!' : 'Nothing completed yet'}</Text>
          </View>
        )}
        {displayed.map(t => <TaskRow key={t.id} task={t} onToggle={() => toggle(t.id)} />)}
      </ScrollView>

      <AddTaskModal visible={showAdd} onClose={() => setShowAdd(false)} onAdd={addTask} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  title: { fontSize: 24, fontWeight: '900', color: C.text, letterSpacing: -0.5 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.rose, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  filterPill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: C.border },
  filterPillActive: { backgroundColor: C.rose },
  filterText: { fontSize: 13, fontWeight: '600', color: C.muted },
  filterTextActive: { color: '#fff' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 32 },
  taskRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: C.border },
  taskDone: { opacity: 0.6 },
  taskBody: { flex: 1 },
  taskText: { fontSize: 15, color: C.text, fontWeight: '500', lineHeight: 20 },
  taskTextDone: { textDecorationLine: 'line-through', color: C.muted },
  taskMeta: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  urgentBadge: { backgroundColor: '#fde8e8', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  urgentText: { fontSize: 11, color: '#c85858', fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 15, color: C.muted },
});

const ms = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36 },
  handle: { width: 36, height: 4, backgroundColor: C.border, borderRadius: 2, alignSelf: 'center', marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 18, fontWeight: '800', color: C.text },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, color: C.text, minHeight: 80, textAlignVertical: 'top', marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: C.muted, letterSpacing: 0.5, marginBottom: 8 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pill: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  pillText: { fontSize: 13, fontWeight: '600' },
  addBtn: { backgroundColor: C.rose, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  addBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
