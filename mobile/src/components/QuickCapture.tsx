import { useState } from 'react'
import { View, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { Plus } from 'lucide-react-native'
import { parseQuickCapture } from '../lib/parse'
import { useCreateTask } from '../hooks/useTasks'

export function QuickCapture() {
  const [value, setValue] = useState('')
  const createTask = useCreateTask()

  const handleSubmit = () => {
    if (!value.trim()) return
    const task = parseQuickCapture(value)
    createTask.mutate(task, { onSuccess: () => setValue('') })
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.wrapper}
    >
      <View style={styles.container}>
        <Plus size={20} color="#9ca3af" />
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={setValue}
          onSubmitEditing={handleSubmit}
          placeholder='Nouvelle tache... ("demain ~30min !!")'
          placeholderTextColor="#9ca3af"
          returnKeyType="done"
        />
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
  },
  input: { flex: 1, fontSize: 14, color: '#1f2937' },
})
