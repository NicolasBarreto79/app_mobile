import { memo, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { type Todo } from '@/hooks/use-persistent-todos';

const DOUBLE_TAP_DELAY_MS = 250;

type TodoItemProps = {
  todo: Todo;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onUpdateTitle: (id: string, title: string) => boolean;
};

function TodoItem({ todo, onDelete, onToggle, onUpdateTitle }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(todo.title);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const toggleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);
  const suppressNextPressRef = useRef(false);
  const preserveEditOnBlurRef = useRef(false);

  useEffect(() => {
    return () => {
      if (toggleTimerRef.current !== null) {
        clearTimeout(toggleTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  const beginEditing = () => {
    if (toggleTimerRef.current !== null) {
      clearTimeout(toggleTimerRef.current);
      toggleTimerRef.current = null;
    }

    setDraftTitle(todo.title);
    setValidationMessage(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraftTitle(todo.title);
    setValidationMessage(null);
    setIsEditing(false);
  };

  const saveEditing = () => {
    if (onUpdateTitle(todo.id, draftTitle)) {
      setIsEditing(false);
      setValidationMessage(null);
      return;
    }

    setValidationMessage('Enter a task title before saving.');
  };

  const handleEditBlur = () => {
    if (preserveEditOnBlurRef.current) {
      preserveEditOnBlurRef.current = false;
      return;
    }

    cancelEditing();
  };

  const handleSavePressIn = () => {
    preserveEditOnBlurRef.current = true;
    saveEditing();
  };

  const handleCancelPressIn = () => {
    preserveEditOnBlurRef.current = true;
    cancelEditing();
  };

  const confirmDelete = () => {
    Alert.alert('Delete task?', `Remove “${todo.title}” from your list?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => onDelete(todo.id) },
    ]);
  };

  const handleLongPress = () => {
    suppressNextPressRef.current = true;
    if (!isEditing) {
      confirmDelete();
    }
  };

  const handlePress = () => {
    if (isEditing) {
      return;
    }

    if (suppressNextPressRef.current) {
      suppressNextPressRef.current = false;
      return;
    }

    if (toggleTimerRef.current !== null) {
      clearTimeout(toggleTimerRef.current);
      toggleTimerRef.current = null;
      beginEditing();
      return;
    }

    toggleTimerRef.current = setTimeout(() => {
      toggleTimerRef.current = null;
      onToggle(todo.id);
    }, DOUBLE_TAP_DELAY_MS);
  };

  if (isEditing) {
    return (
      <View style={styles.editCard}>
        <TextInput
          ref={inputRef}
          accessibilityLabel={`Edit task: ${todo.title}`}
          autoFocus
          onBlur={handleEditBlur}
          onChangeText={(text) => {
            setDraftTitle(text);
            setValidationMessage(null);
          }}
          onSubmitEditing={saveEditing}
          returnKeyType="done"
          style={styles.editInput}
          value={draftTitle}
        />
        {validationMessage ? (
          <Text accessibilityLiveRegion="polite" style={styles.validationMessage}>
            {validationMessage}
          </Text>
        ) : null}
        <View style={styles.editActions}>
          <Pressable accessibilityLabel="Save task title" accessibilityRole="button" onPressIn={handleSavePressIn} style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Save</Text>
          </Pressable>
          <Pressable accessibilityLabel="Cancel task editing" accessibilityRole="button" onPressIn={handleCancelPressIn} style={styles.secondaryActionButton}>
            <Text style={styles.secondaryActionButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityActions={[
        { name: 'activate', label: 'Toggle completion' },
        { name: 'magicTap', label: 'Edit task' },
        { name: 'longpress', label: 'Delete task' },
      ]}
      accessibilityLabel={`${todo.title}, ${todo.completed ? 'completed' : 'active'}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: todo.completed }}
      delayLongPress={400}
      onAccessibilityAction={(event) => {
        switch (event.nativeEvent.actionName) {
          case 'magicTap':
            beginEditing();
            break;
          case 'longpress':
            confirmDelete();
            break;
          default:
            onToggle(todo.id);
        }
      }}
      onLongPress={handleLongPress}
      onPress={handlePress}
      style={({ pressed }) => [styles.row, todo.completed && styles.completedRow, pressed && styles.pressed]}>
      <View pointerEvents="none" style={[styles.checkbox, todo.completed && styles.completedCheckbox]}>
        {todo.completed ? <Text style={styles.checkmark}>✓</Text> : null}
      </View>
      <Text numberOfLines={2} style={[styles.title, todo.completed && styles.completedTitle]}>
        {todo.title}
      </Text>
      <Text accessibilityElementsHidden style={styles.hint}>
        Tap to toggle
      </Text>
    </Pressable>
  );
}

export default memo(TodoItem);

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#d7dce5',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  completedRow: { backgroundColor: '#f1f8f2', borderColor: '#9bc7a1' },
  pressed: { opacity: 0.72 },
  checkbox: {
    alignItems: 'center',
    borderColor: '#52657a',
    borderRadius: 12,
    borderWidth: 2,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  completedCheckbox: { backgroundColor: '#267447', borderColor: '#267447' },
  checkmark: { color: '#ffffff', fontSize: 15, fontWeight: '800', lineHeight: 18 },
  title: { color: '#182230', flex: 1, fontSize: 16, lineHeight: 22 },
  completedTitle: { color: '#52657a', textDecorationLine: 'line-through' },
  hint: { color: '#64748b', fontSize: 12 },
  editCard: {
    backgroundColor: '#ffffff',
    borderColor: '#4c78a8',
    borderRadius: 14,
    borderWidth: 2,
    gap: 10,
    padding: 12,
  },
  editInput: {
    borderColor: '#8294aa',
    borderRadius: 10,
    borderWidth: 1,
    color: '#182230',
    fontSize: 16,
    minHeight: 44,
    paddingHorizontal: 12,
  },
  validationMessage: { color: '#b42318', fontSize: 14 },
  editActions: { flexDirection: 'row', gap: 10 },
  actionButton: {
    alignItems: 'center',
    backgroundColor: '#1d5b93',
    borderRadius: 10,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
  actionButtonText: { color: '#ffffff', fontSize: 15, fontWeight: '700' },
  secondaryActionButton: {
    alignItems: 'center',
    borderColor: '#52657a',
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
  },
  secondaryActionButtonText: { color: '#263648', fontSize: 15, fontWeight: '700' },
});
