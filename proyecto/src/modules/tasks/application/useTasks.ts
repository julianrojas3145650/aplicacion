import { useEffect, useState } from 'react';
import { Q } from '@nozbe/watermelondb';
import Task from '../../../database/models/Task';
import { useUiStore } from '../../../store/uiStore';
import { database } from '../../../database';


export const useTasks = () => {
  const filter = useUiStore((state) => state.filter);
  const tasksCollection = database.get<Task>('tasks');

  const [tasks, setTasks] = useState<Task[]>([]);
  const [completedPercentage, setCompletedPercentage] = useState<number>(0);

  useEffect(() => {
    let qArgs: Q.Clause[] = [];
    if (filter === 'completed') {
      qArgs.push(Q.where('completed', true));
    } else if (filter === 'pending') {
      qArgs.push(Q.where('completed', false));
    }
    
    const query = tasksCollection.query(...qArgs);
    // Usamos observeWithColumns para que reaccione cuando cambia el estado 'completed'
    // incluso si la lista de tareas en sí no cambia de tamaño (como ocurre en 'Todas')
    const subscription = query.observeWithColumns(['completed']).subscribe(records => {
      setTasks(records);

      // Calcular el porcentaje de tareas completadas localmente
      const totalTasks = records.length;
      const completedTasks = records.filter(t => t.completed).length;
      const percentage = (totalTasks === 0) ? 0 : (completedTasks / totalTasks) * 100;
      setCompletedPercentage(percentage);
    });
    
    return () => subscription.unsubscribe();
  }, [filter]);

  const toggleTask = async (task: Task, photoUri?: string) => {
    await database.write(async () => {
      await task.update((t) => {
        t.completed = !t.completed;
        if (photoUri) {
          t.photoUri = photoUri;
        } else if (!t.completed) {
          t.photoUri = undefined;
        }
        t.isDirty = true; // Mantén el isDirty para que las sincronice correctamente
      });
    });
  };

  const addTask = async (title: string) => {
    if (!title.trim()) return;
    await database.write(async () => {
      await tasksCollection.create((t) => {
        t.title = title.trim();
        t.completed = false;
        t.isDirty = true;
      });
    });
  };

  const editTask = async (task: Task, newTitle: string) => {
    if (!newTitle.trim()) return;
    await database.write(async () => {
      await task.update((t) => {
        t.title = newTitle.trim();
        t.isDirty = true;
      });
    });
  };

  const deleteTask = async (task: Task) => {
    await database.write(async () => {
      await task.markAsDeleted();
    });
  };

  return {
    tasks,
    completedPercentage, // Añade esto para devolver el porcentaje de completitud
    toggleTask,
    addTask,
    editTask,
    deleteTask,
  };
};
