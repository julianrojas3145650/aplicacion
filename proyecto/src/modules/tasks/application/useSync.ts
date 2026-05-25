import { fetchTodos } from '../../../services/api';
import { database } from '../../../database';
import Task from '../../../database/models/Task';
import { useSyncStore } from '../../../store/syncStore';

export const useSync = () => {
  const isSyncing = useSyncStore((state) => state.isSyncing);
  const setIsSyncing = useSyncStore((state) => state.setIsSyncing);
  const setErrorMessage = useSyncStore((state) => state.setErrorMessage);
  const setLastSyncAt = useSyncStore((state) => state.setLastSyncAt);

  const sync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    setErrorMessage(null);

    try {
      const apiTasks = await fetchTodos();
      
      await database.write(async () => {
        const tasksCollection = database.get<Task>('tasks');
        
        const localTasks = await tasksCollection.query().fetch();
        const localTaskMap = new Map<number, Task>();
        localTasks.forEach(t => {
          if (t.remoteId) localTaskMap.set(t.remoteId, t);
        });

        const batchOperations: any[] = [];

        for (const apiTask of apiTasks) {
          const localTask = localTaskMap.get(apiTask.id);

          if (localTask) {
            // Merge logic: Si isDirty es true, NO sobreescribir los cambios locales con datos de la API.
            if (!localTask.isDirty) {
              batchOperations.push(
                localTask.prepareUpdate(t => {
                  t.title = apiTask.todo;
                  t.completed = apiTask.completed;
                  t.userId = apiTask.userId;
                  t.syncedAt = Date.now();
                })
              );
            }
          } else {
            batchOperations.push(
              tasksCollection.prepareCreate(t => {
                t.remoteId = apiTask.id;
                t.title = apiTask.todo;
                t.completed = apiTask.completed;
                t.userId = apiTask.userId;
                t.isDirty = false;
                t.syncedAt = Date.now();
              })
            );
          }
        }

        await database.batch(...batchOperations);
      });

      setLastSyncAt(Date.now());
    } catch (error: any) {
      // Resiliencia: Simplemente guardamos el error sin lanzar excepción
      setErrorMessage(error.message || 'Error syncing');
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    sync,
  };
};
