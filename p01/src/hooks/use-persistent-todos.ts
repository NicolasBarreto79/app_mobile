import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = '@demo-01/todos:v1';
const STORAGE_VERSION = 1;

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export type TodoFilter = 'all' | 'active' | 'completed';

export type StoredTodosV1 = {
  version: 1;
  tasks: Todo[];
};

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseStoredTodos(value: unknown): Todo[] | null {
  if (!isRecord(value) || value.version !== STORAGE_VERSION || !Array.isArray(value.tasks)) {
    return null;
  }

  const seenIds = new Set<string>();
  const tasks: Todo[] = [];

  for (const task of value.tasks) {
    if (
      !isRecord(task) ||
      typeof task.id !== 'string' ||
      task.id.length === 0 ||
      typeof task.title !== 'string' ||
      typeof task.completed !== 'boolean'
    ) {
      return null;
    }

    const title = task.title.trim();
    if (title.length === 0 || seenIds.has(task.id)) {
      return null;
    }

    seenIds.add(task.id);
    tasks.push({ id: task.id, title, completed: task.completed });
  }

  return tasks;
}

function createStoredTodos(tasks: Todo[]): StoredTodosV1 {
  return { version: STORAGE_VERSION, tasks };
}

export function usePersistentTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const todosRef = useRef<Todo[]>([]);
  const hydratedRef = useRef(false);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());
  const idCounterRef = useRef(0);

  const queueWrite = useCallback((nextTodos: Todo[]) => {
    const payload = JSON.stringify(createStoredTodos(nextTodos));

    writeQueueRef.current = writeQueueRef.current
      .catch(() => undefined)
      .then(async () => {
        try {
          await AsyncStorage.setItem(STORAGE_KEY, payload);
        } catch {
          setNotice('Your changes are saved in this session, but could not be stored on this device.');
        }
      });
  }, []);

  const commitTodos = useCallback(
    (nextTodos: Todo[]) => {
      todosRef.current = nextTodos;
      setTodos(nextTodos);

      if (hydratedRef.current) {
        queueWrite(nextTodos);
      }
    },
    [queueWrite],
  );

  useEffect(() => {
    let isMounted = true;

    const hydrate = async () => {
      let restoredTodos: Todo[] = [];
      let hydrationNotice: string | null = null;

      try {
        const storedValue = await AsyncStorage.getItem(STORAGE_KEY);

        if (storedValue !== null) {
          try {
            const parsedTodos = parseStoredTodos(JSON.parse(storedValue));
            if (parsedTodos === null) {
              hydrationNotice = 'Saved tasks could not be restored. Starting with an empty list.';
            } else {
              restoredTodos = parsedTodos;
            }
          } catch {
            hydrationNotice = 'Saved tasks could not be restored. Starting with an empty list.';
          }
        }
      } catch {
        hydrationNotice = 'Saved tasks could not be read. Starting with an empty list.';
      }

      if (!isMounted) {
        return;
      }

      todosRef.current = restoredTodos;
      hydratedRef.current = true;
      setTodos(restoredTodos);
      setNotice(hydrationNotice);
      setIsHydrated(true);
    };

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  const createId = useCallback(() => {
    const existingIds = new Set(todosRef.current.map((todo) => todo.id));
    let id: string;

    do {
      idCounterRef.current += 1;
      id = `${Date.now().toString(36)}-${idCounterRef.current.toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;
    } while (existingIds.has(id));

    return id;
  }, []);

  const addTodo = useCallback(
    (title: string) => {
      const trimmedTitle = title.trim();

      if (!hydratedRef.current || trimmedTitle.length === 0) {
        return false;
      }

      commitTodos([
        ...todosRef.current,
        { id: createId(), title: trimmedTitle, completed: false },
      ]);
      return true;
    },
    [commitTodos, createId],
  );

  const toggleTodo = useCallback(
    (id: string) => {
      if (!hydratedRef.current || !todosRef.current.some((todo) => todo.id === id)) {
        return false;
      }

      commitTodos(
        todosRef.current.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo,
        ),
      );
      return true;
    },
    [commitTodos],
  );

  const updateTodoTitle = useCallback(
    (id: string, title: string) => {
      const trimmedTitle = title.trim();

      if (
        !hydratedRef.current ||
        trimmedTitle.length === 0 ||
        !todosRef.current.some((todo) => todo.id === id)
      ) {
        return false;
      }

      commitTodos(
        todosRef.current.map((todo) =>
          todo.id === id ? { ...todo, title: trimmedTitle } : todo,
        ),
      );
      return true;
    },
    [commitTodos],
  );

  const deleteTodo = useCallback(
    (id: string) => {
      if (!hydratedRef.current || !todosRef.current.some((todo) => todo.id === id)) {
        return false;
      }

      commitTodos(todosRef.current.filter((todo) => todo.id !== id));
      return true;
    },
    [commitTodos],
  );

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  return {
    todos,
    isHydrated,
    notice,
    addTodo,
    toggleTodo,
    updateTodoTitle,
    deleteTodo,
    clearNotice,
  };
}
