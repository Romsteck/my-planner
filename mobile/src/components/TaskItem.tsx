import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Circle, CheckCircle2, Clock } from 'lucide-react-native'
import type { Task } from '../lib/types'
import { PRIORITY_COLORS } from '../lib/types'
import { useCompleteTask } from '../hooks/useTasks'

interface Props {
  task: Task
  onPress?: (task: Task) => void
}

export function TaskItem({ task, onPress }: Props) {
  const complete = useCompleteTask()
  const isDone = task.status === 'done'
  const priorityColor = PRIORITY_COLORS[task.priority || 'none']

  return (
    <TouchableOpacity
      style={[styles.container, isDone && styles.done]}
      onPress={() => onPress?.(task)}
      activeOpacity={0.7}
    >
      <TouchableOpacity
        style={styles.checkBtn}
        onPress={() => { if (!isDone) complete.mutate(task.id) }}
      >
        {isDone
          ? <CheckCircle2 size={22} color="#4ade80" />
          : <Circle size={22} color="#d1d5db" />
        }
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, isDone && styles.titleDone]} numberOfLines={1}>
          {task.title}
        </Text>
        <View style={styles.meta}>
          {task.priority && task.priority !== 'none' && (
            <View style={[styles.badge, { backgroundColor: priorityColor + '20' }]}>
              <Text style={[styles.badgeText, { color: priorityColor }]}>{task.priority}</Text>
            </View>
          )}
          {task.duration_min != null && (
            <View style={styles.metaItem}>
              <Clock size={12} color="#9ca3af" />
              <Text style={styles.metaText}>{task.duration_min}min</Text>
            </View>
          )}
          {task.due_time && (
            <Text style={styles.metaText}>{task.due_time}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  done: { opacity: 0.5 },
  checkBtn: { paddingTop: 1 },
  content: { flex: 1 },
  title: { fontSize: 14, fontWeight: '500', color: '#1f2937' },
  titleDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  metaText: { fontSize: 11, color: '#9ca3af' },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
})
