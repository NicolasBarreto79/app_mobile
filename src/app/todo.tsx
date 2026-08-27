import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TodoItem from '@/components/todo-item';
import { type TodoFilter, usePersistentTodos } from '@/hooks/use-persistent-todos';

const FILTERS: Array<{ label: string; value: TodoFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Completed', value: 'completed' },
];

function configureLayoutAnimation() {
  try {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  } catch {
    // LayoutAnimation is optional on web and unsupported environments.
  }
}

export default function TodoScreen() {
  const [draftTitle, setDraftTitle] = useState('');
  const [filter, setFilter] = useState<TodoFilter>('all');
  const [inputMessage, setInputMessage] = useState<string | null>(null);
  const {
    todos,
    isHydrated,
    notice,
    addTodo,
    clearNotice,
    deleteTodo,
    toggleTodo,
    updateTodoTitle,
  } = usePersistentTodos();

  useEffect(() => {
    if (Platform.OS === 'android') {
      UIManager.setLayoutAnimationEnabledExperimental?.(true);
    }
  }, []);

  const completedCount = useMemo(
    () => todos.reduce((count, todo) => count + (todo.completed ? 1 : 0), 0),
    [todos],
  );
  const visibleTodos = useMemo(
    () =>
      todos.filter((todo) => {
        if (filter === 'active') {
          return !todo.completed;
        }
        if (filter === 'completed') {
          return todo.completed;
        }
        return true;
      }),
    [filter, todos],
  );

  const handleAdd = useCallback(() => {
    if (draftTitle.trim().length === 0) {
      setInputMessage('Enter a task before adding it.');
      return;
    }

    if (addTodo(draftTitle)) {
      setDraftTitle('');
      setInputMessage(null);
    }
  }, [addTodo, draftTitle]);

  const handleToggle = useCallback(
    (id: string) => {
      configureLayoutAnimation();
      toggleTodo(id);
    },
    [toggleTodo],
  );

  const handleDelete = useCallback(
    (id: string) => {
      configureLayoutAnimation();
      deleteTodo(id);
    },
    [deleteTodo],
  );

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.title}>To-Do</Text>
        <Text style={styles.description}>A persistent local task list for Practice 02.</Text>

        <View style={styles.addCard}>
          <TextInput
            accessibilityLabel="New task title"
            editable={isHydrated}
            onChangeText={(text) => {
              setDraftTitle(text);
              setInputMessage(null);
            }}
            onSubmitEditing={handleAdd}
            placeholder={isHydrated ? 'What needs to be done?' : 'Loading saved tasks…'}
            returnKeyType="done"
            style={styles.addInput}
            value={draftTitle}
          />
          <Pressable
            accessibilityLabel="Add task"
            accessibilityRole="button"
            accessibilityState={{ disabled: !isHydrated }}
            disabled={!isHydrated}
            onPress={handleAdd}
            style={({ pressed }) => [styles.addButton, !isHydrated && styles.disabledButton, pressed && styles.pressed]}>
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        </View>
        {inputMessage ? (
          <Text accessibilityLiveRegion="polite" style={styles.errorMessage}>
            {inputMessage}
          </Text>
        ) : null}
        {notice ? (
          <Pressable accessibilityLabel="Dismiss storage notice" accessibilityRole="button" onPress={clearNotice} style={styles.notice}>
            <Text accessibilityLiveRegion="polite" style={styles.noticeText}>
              {notice}
            </Text>
          </Pressable>
        ) : null}

        <Text accessibilityLiveRegion="polite" style={styles.counts}>
          {todos.length} total · {completedCount} completed
        </Text>
        <View accessibilityRole="tablist" style={styles.filters}>
          {FILTERS.map(({ label, value }) => {
            const selected = filter === value;
            return (
              <Pressable
                key={value}
                accessibilityLabel={`Show ${label.toLowerCase()} tasks`}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setFilter(value)}
                style={({ pressed }) => [styles.filterButton, selected && styles.selectedFilterButton, pressed && styles.pressed]}>
                <Text style={[styles.filterButtonText, selected && styles.selectedFilterButtonText]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>

        <FlatList
          contentContainerStyle={visibleTodos.length === 0 ? styles.emptyListContent : styles.listContent}
          data={visibleTodos}
          keyboardShouldPersistTaps="handled"
          keyExtractor={(todo) => todo.id}
          ListEmptyComponent={
            <Text accessibilityLiveRegion="polite" style={styles.emptyState}>
              {isHydrated ? 'No tasks in this view.' : 'Loading your saved tasks…'}
            </Text>
          }
          renderItem={({ item }) => (
            <TodoItem
              onDelete={handleDelete}
              onToggle={handleToggle}
              onUpdateTitle={updateTodoTitle}
              todo={item}
            />
          )}
          style={styles.list}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: '#f6f8fb', flex: 1 },
  content: { alignSelf: 'center', flex: 1, maxWidth: 600, paddingHorizontal: 20, paddingTop: 20, width: '100%' },
  title: { color: '#162235', fontSize: 30, fontWeight: '800', textAlign: 'center' },
  description: { color: '#52657a', fontSize: 16, lineHeight: 23, marginTop: 6, textAlign: 'center' },
  addCard: { flexDirection: 'row', gap: 10, marginTop: 22 },
  addInput: { backgroundColor: '#ffffff', borderColor: '#8294aa', borderRadius: 12, borderWidth: 1, color: '#182230', flex: 1, fontSize: 16, minHeight: 48, paddingHorizontal: 14 },
  addButton: { alignItems: 'center', backgroundColor: '#1d5b93', borderRadius: 12, justifyContent: 'center', minHeight: 48, paddingHorizontal: 20 },
  addButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '800' },
  disabledButton: { backgroundColor: '#9aa9b9' },
  pressed: { opacity: 0.76 },
  errorMessage: { color: '#b42318', fontSize: 14, marginTop: 8 },
  notice: { backgroundColor: '#fff5d6', borderColor: '#d9a441', borderRadius: 10, borderWidth: 1, marginTop: 12, padding: 10 },
  noticeText: { color: '#6b4500', fontSize: 14, lineHeight: 20 },
  counts: { color: '#263648', fontSize: 15, fontVariant: ['tabular-nums'], fontWeight: '700', marginTop: 20, textAlign: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12, marginTop: 12 },
  filterButton: { alignItems: 'center', borderColor: '#71839a', borderRadius: 20, borderWidth: 1, justifyContent: 'center', minHeight: 44, minWidth: 88, paddingHorizontal: 14 },
  selectedFilterButton: { backgroundColor: '#1d5b93', borderColor: '#1d5b93' },
  filterButtonText: { color: '#263648', fontSize: 15, fontWeight: '700' },
  selectedFilterButtonText: { color: '#ffffff' },
  list: { flex: 1 },
  listContent: { gap: 10, paddingBottom: 112 },
  emptyListContent: { flexGrow: 1, justifyContent: 'center', paddingBottom: 112 },
  emptyState: { color: '#64748b', fontSize: 16, paddingHorizontal: 12, textAlign: 'center' },
});
