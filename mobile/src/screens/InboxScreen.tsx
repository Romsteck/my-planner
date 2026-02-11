import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native'
import { format } from 'date-fns'
import { Calendar, Trash2 } from 'lucide-react-native'
import { useInboxTasks, useUpdateTask, useDeleteTask } from '../hooks/useTasks'
import { TaskItem } from '../components/TaskItem'
import { QuickCapture } from '../components/QuickCapture'

export function InboxScreen() {
  const { data: tasks = [], isLoading, refetch } = useInboxTasks()
  const update = useUpdateTask()
  const remove = useDeleteTask()

  const scheduleToday = (id: number) => {
    const today = format(new Date(), 'yyyy-MM-dd')
    update.mutate({ id, data: { due_date: today, is_inbox: false } as any })
  }

  const handleDelete = (id: number, title: string) => {
    Alert.alert('Supprimer', `Supprimer "${title}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => remove.mutate(id) },
    ])
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Inbox</Text>
        {tasks.length > 0 && (
          <View style={styles.count}>
            <Text style={styles.countText}>{tasks.length}</Text>
          </View>
        )}
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={styles.taskWrap}>
              <TaskItem task={item} />
            </View>
            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => scheduleToday(item.id)}>
                <Calendar size={18} color="#818cf8" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.id, item.title)}>
                <Trash2 size={18} color="#f87171" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        refreshing={isLoading}
        onRefresh={refetch}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Inbox vide</Text>
            <Text style={styles.emptyHint}>Bien joue !</Text>
          </View>
        }
      />

      <QuickCapture />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fafafa' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827' },
  count: { backgroundColor: '#f3f4f6', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 },
  countText: { fontSize: 13, fontWeight: '600', color: '#6b7280' },
  list: { paddingHorizontal: 16, paddingBottom: 80 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  taskWrap: { flex: 1 },
  actions: { flexDirection: 'column', gap: 4 },
  actionBtn: { padding: 6, borderRadius: 8, backgroundColor: '#f9fafb' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyText: { fontSize: 16, color: '#9ca3af' },
  emptyHint: { fontSize: 13, color: '#d1d5db', marginTop: 4 },
})
