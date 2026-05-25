import React, { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View, TextInput, TouchableOpacity, useColorScheme } from 'react-native';
import { useTasks } from '../application/useTasks';
import { useSync } from '../application/useSync';
import { TaskItem } from './TaskItem';
import { EmptyState } from '../../../components/ui/EmptyState';
import { useSyncStore } from '../../../store/syncStore';
import { useUiStore } from '../../../store/uiStore';
import { PercentageBar } from './PercentageBar'; // Añade la importación del componente

export const TaskList = () => {
  const { tasks, completedPercentage, addTask } = useTasks();
  const { sync } = useSync();
  const isSyncing = useSyncStore((state) => state.isSyncing);
  const filter = useUiStore((state) => state.filter);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    sync();
  }, []);

  const handleAddTask = () => {
    if (newTaskTitle.trim()) {
      addTask(newTaskTitle);
      setNewTaskTitle('');
    }
  };

  const renderTopInfo = () => {
    if (filter === 'all') {
      return <PercentageBar percentage={completedPercentage} />;
    }

    const count = tasks.length;
    let label = '';
    
    if (filter === 'completed') {
      label = count === 1 ? '1 tarea completada' : `${count} tareas completadas`;
    } else {
      label = count === 1 ? '1 tarea pendiente' : `${count} tareas pendientes`;
    }

    return (
      <View style={[styles.countContainer, isDark && styles.countContainerDark]}>
        <Text style={styles.countText}>{label}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderTopInfo()}
      
      <View style={styles.inputContainer}>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          placeholder="Añadir nueva tarea..."
          placeholderTextColor={isDark ? '#888' : '#C7C7CC'}
          value={newTaskTitle}
          onChangeText={setNewTaskTitle}
          onSubmitEditing={handleAddTask}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddTask}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskItem task={item} />}
        ListEmptyComponent={<EmptyState />}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isSyncing} onRefresh={sync} />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  countContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countContainerDark: {
    backgroundColor: '#1E1E1E',
  },
  countText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#333',
  },
  inputDark: {
    backgroundColor: '#1E1E1E',
    borderColor: '#333',
    color: '#FFF',
  },
  addButton: {
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    width: 52,
    borderRadius: 8,
    marginLeft: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  list: {
    flexGrow: 1,
  },
});
