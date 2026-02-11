import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useTodayTasks } from '../hooks/useTasks'
import { api } from '../lib/api'
import { useQuery } from '@tanstack/react-query'
import { TaskItem } from '../components/TaskItem'
import { QuickCapture } from '../components/QuickCapture'

export function TodayScreen() {
  const today = format(new Date(), 'yyyy-MM-dd')
  const { data: tasks = [], isLoading, refetch } = useTodayTasks()
  const { data: plan } = useQuery({
    queryKey: ['daily-plan', today],
    queryFn: () => api.getDailyPlan(today),
  })
  const { data: blocks = [] } = useQuery({
    queryKey: ['time-blocks', today],
    queryFn: () => api.getTimeBlocks(today),
  })

  const dateLabel = format(new Date(), "EEEE d MMMM", { locale: fr })

  // Planned minutes
  const plannedMin = blocks.reduce((acc, b) => {
    const [sh, sm] = b.start_time.split(':').map(Number)
    const [eh, em] = b.end_time.split(':').map(Number)
    return acc + (eh * 60 + em) - (sh * 60 + sm)
  }, 0)
  const availMin = (plan?.available_hours || 8) * 60
  const pct = availMin > 0 ? Math.min(plannedMin / availMin, 1) : 0
  const overloaded = plannedMin > availMin

  const activeTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'cancelled')

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.dateLabel}>{dateLabel}</Text>
        {plan?.focus_goal ? (
          <Text style={styles.goal}>{plan.focus_goal}</Text>
        ) : null}
      </View>

      {/* Overload bar */}
      <View style={styles.barContainer}>
        <View style={styles.barTrack}>
          <View
            style={[
              styles.barFill,
              {
                width: `${pct * 100}%`,
                backgroundColor: overloaded ? '#f87171' : pct > 0.75 ? '#facc15' : '#818cf8',
              } as any,
            ]}
          />
        </View>
        <Text style={[styles.barLabel, overloaded && { color: '#ef4444' }]}>
          {Math.floor(plannedMin / 60)}h{plannedMin % 60 > 0 ? (plannedMin % 60).toString().padStart(2, '0') : ''} / {plan?.available_hours || 8}h
        </Text>
      </View>

      {/* Task list */}
      <FlatList
        data={activeTasks}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item }) => <TaskItem task={item} />}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        refreshing={isLoading}
        onRefresh={refetch}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucune tache pour aujourd'hui</Text>
            <Text style={styles.emptyHint}>Ajoute-en une ci-dessous</Text>
          </View>
        }
      />

      <QuickCapture />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  dateLabel: { fontSize: 22, fontWeight: '700', color: '#111827', textTransform: 'capitalize' },
  goal: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  barContainer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, marginBottom: 12 },
  barTrack: { flex: 1, height: 6, borderRadius: 3, backgroundColor: '#f3f4f6', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  barLabel: { fontSize: 11, fontWeight: '500', color: '#6b7280', fontVariant: ['tabular-nums'] },
  list: { paddingHorizontal: 16, paddingBottom: 80 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 14, color: '#9ca3af' },
  emptyHint: { fontSize: 12, color: '#d1d5db', marginTop: 4 },
})
