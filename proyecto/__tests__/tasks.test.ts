import { database } from '../src/database';
import Task from '../src/database/models/Task';
import { useTasks } from '../src/modules/tasks/application/useTasks';
import { useSync } from '../src/modules/tasks/application/useSync';
import { useUiStore } from '../src/store/uiStore';
import { renderHook, act } from '@testing-library/react-native';
import { fetchTodos } from '../src/services/api';

jest.mock('../src/services/api', () => ({
  fetchTodos: jest.fn()
}));

describe('Tasks Module', () => {
  beforeEach(async () => {
    await database.write(async () => {
      const tasks = await database.get<Task>('tasks').query().fetch();
      for (const t of tasks) {
        await t.destroyPermanently();
      }
    });
    jest.clearAllMocks();
    useUiStore.setState({ filter: 'all' });
  });

  it('Test 1 - Toggle de tarea', async () => {
    let task!: Task;
    await database.write(async () => {
      task = await database.get<Task>('tasks').create(t => {
        t.title = 'Test';
        t.completed = false;
        t.isDirty = false;
        t.userId = 1;
        t.syncedAt = Date.now();
      });
    });

    const { result } = renderHook(() => useTasks());

    await act(async () => {
      await result.current.toggleTask(task);
    });

    const updatedTask = await database.get<Task>('tasks').find(task.id);
    expect(updatedTask.completed).toBe(true);
    expect(updatedTask.isDirty).toBe(true);

    await act(async () => {
      await result.current.toggleTask(updatedTask);
    });

    const revertedTask = await database.get<Task>('tasks').find(task.id);
    expect(revertedTask.completed).toBe(false);
    expect(revertedTask.isDirty).toBe(true);
  });

  it('Test 2 - Sincronización', async () => {
    const mockedFetch = fetchTodos as jest.Mock;
    mockedFetch.mockResolvedValueOnce([
      { id: 1, todo: 'API Task 1', completed: false, userId: 1 },
      { id: 2, todo: 'API Task 2', completed: true, userId: 1 },
    ]);

    await database.write(async () => {
      await database.get<Task>('tasks').create(t => {
        t.remoteId = 1;
        t.title = 'Local Modified Task';
        t.completed = true;
        t.isDirty = true;
        t.userId = 1;
        t.syncedAt = Date.now();
      });
    });

    const { result } = renderHook(() => useSync());

    await act(async () => {
      await result.current.sync();
    });

    const allTasks = await database.get<Task>('tasks').query().fetch();
    expect(allTasks).toHaveLength(2);

    const dirtyTask = allTasks.find(t => t.remoteId === 1);
    expect(dirtyTask?.title).toBe('Local Modified Task'); 

    const newTask = allTasks.find(t => t.remoteId === 2);
    expect(newTask?.title).toBe('API Task 2'); 

    mockedFetch.mockRejectedValueOnce(new Error('Network error'));
    await act(async () => {
      await result.current.sync();
    });
    
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });

  it('Test 3 - Filtrado', async () => {
    await database.write(async () => {
      await database.get<Task>('tasks').create(t => {
        t.title = 'Pending';
        t.completed = false;
        t.userId = 1;
        t.syncedAt = Date.now();
      });
      await database.get<Task>('tasks').create(t => {
        t.title = 'Completed';
        t.completed = true;
        t.userId = 1;
        t.syncedAt = Date.now();
      });
    });

    const { result } = renderHook(() => useTasks());

    await act(async () => {
      await new Promise(r => setTimeout(r, 100));
    });

    expect(result.current.tasks).toHaveLength(2);

    act(() => {
      useUiStore.setState({ filter: 'completed' });
    });
    await act(async () => {
      await new Promise(r => setTimeout(r, 100));
    });
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Completed');

    act(() => {
      useUiStore.setState({ filter: 'pending' });
    });
    await act(async () => {
      await new Promise(r => setTimeout(r, 100));
    });
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0].title).toBe('Pending');
  });
});
