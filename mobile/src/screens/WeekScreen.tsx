import { View, Text, ScrollView, StyleSheet } from 'react-native'
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isToday } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useAllTasks } from '../hooks/useTasks'
import type { Task } from '../lib/types'
import { PRIORITY_COLORS } from '../lib/types'

export function WeekScreen() {
  const now = new Date()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const dateFrom = format(weekStart, 'yyyy-MM-dd')
  const dateTo = format(weekEnd, 'yyyy-MM-dd')

  const { data: tasks = [] } = useAllTasks({ date_from: dateFrom, date_to: dateTo })

  const tasksByDay: Record<string, Task[]> = {}
  for (const d of days) tasksByDay[format(d, 'yyyy-MM-dd')] = []
  for (const t of tasks) {
    if (t.due_date && tasksByDay[t.due_date]) tasksByDay[t.due_date].push(t)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Semaine</Text>
      <Text style={styles.subtitle}>
        {format(weekStart, 'd MMM', { locale: fr })} - {format(weekEnd, 'd MMM', { locale: fr })}
      </Text>

      {days.map((day) => {
        const key = format(day, 'yyyy-MM-dd')
        const dayTasks = (tasksByDay[key] || []).filter((t) => t.status !== 'done' && t.status !== 'cancelled')
        const today = isToday(day)

        return (
          <View key={key} style={[styles.dayCard, today && styles.dayCardToday]}>
            <View style={styles.dayHeader}>
              <Text style={[styles.dayName, today && styles.dayNameToday]}>
                {format(day, 'EEE', { locale: fr })}
              </Text>
              <View style={[styles.dayNum, today && styles.dayNumToday]}>
                <Text style={[styles.dayNumText, today && styles.dayNumTextToday]}>
                  {format(day, 'd')}
                </Text>
              </View>
            </View>
            {dayTasks.length > 0 ? (
              dayTasks.map((t) => (
                <View key={t.id} style={styles.miniTask}>
                  <View style={[styles.dot, { backgroundColor: PRIORITY_COLORS[t.priority || 'none'] }]} />
                  <Text style={styles.miniTitle} numberOfLines={1}>{t.title}</Text>
                  {t.duration_min != null && (
                    <Text style={styles.miniDur}>{t.duration_min}m</Text>
                  )}
                </View>
              ))
            ) : (
              <Text style={styles.emptyDay}>-</Text>
            )}
          </View>
        )
      })}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 30 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 13, color: '#9ca3af', marginBottom: 16 },
  dayCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    padding: 12,
    marginBottom: 8,
  },
  dayCardToday: { borderColor: '#c7d2fe', backgroundColor: '#eef2ff' },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  dayName: { fontSize: 11, fontWeight: '600', color: '#9ca3af', textTransform: 'uppercase' },
  dayNameToday: { color: '#4f46e5' },
  dayNum: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dayNumToday: { backgroundColor: '#6366f1' },
  dayNumText: { fontSize: 14, fontWeight: '600', color: '#374151' },
  dayNumTextToday: { color: '#fff' },
  miniTask: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  miniTitle: { flex: 1, fontSize: 13, color: '#374151' },
  miniDur: { fontSize: 11, color: '#9ca3af' },
  emptyDay: { textAlign: 'center', color: '#d1d5db', fontSize: 13, paddingVertical: 4 },
})
