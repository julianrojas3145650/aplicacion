import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Modal, TouchableOpacity, Image, useColorScheme, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import Task from '../../../database/models/Task';
import { Checkbox } from '../../../components/ui/Checkbox';
import { useTasks } from '../application/useTasks';

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const { toggleTask, editTask, deleteTask } = useTasks();
  const [showModal, setShowModal] = useState(false);
  const [pendingPhotoUri, setPendingPhotoUri] = useState<string | null>(null);
  const [isViewingPhoto, setIsViewingPhoto] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleToggle = async () => {
    // Si la tarea ya está completada, permitir desmarcarla directamente
    if (task.completed) {
      toggleTask(task);
      return;
    }

    // Solicitar permiso de cámara
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert(
        'Permisos requeridos', 
        'Necesitas otorgar permisos de cámara para completar esta tarea.'
      );
      return;
    }

    // Abrir cámara
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.5,
    });

    // Si el usuario tomó una foto (no canceló)
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPendingPhotoUri(result.assets[0].uri);
      setShowModal(true);
    }
  };

  const confirmCompletion = () => {
    setShowModal(false);
    toggleTask(task, pendingPhotoUri || undefined);
    setPendingPhotoUri(null);
  };

  const cancelCompletion = () => {
    setShowModal(false);
    setPendingPhotoUri(null);
  };

  const handleEditSave = () => {
    editTask(task, editTitle);
    setIsEditing(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar Tarea',
      '¿Estás seguro de que deseas eliminar esta tarea permanentemente?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => deleteTask(task) }
      ]
    );
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Checkbox
        checked={task.completed}
        onPress={handleToggle}
      />
      <View style={styles.contentContainer}>
        {isEditing ? (
          <TextInput
            style={[styles.editInput, isDark && styles.editInputDark]}
            value={editTitle}
            onChangeText={setEditTitle}
            onSubmitEditing={handleEditSave}
            autoFocus
            onBlur={handleEditSave}
          />
        ) : (
          <Text style={[styles.title, isDark && styles.titleDark, task.completed && styles.titleCompleted]}>
            {task.title}
          </Text>
        )}
        {task.completed && task.photoUri && (
          <TouchableOpacity onPress={() => setIsViewingPhoto(true)}>
            <Image source={{ uri: task.photoUri }} style={styles.photoPreview} />
          </TouchableOpacity>
        )}
      </View>
      
      {!isEditing && (
        <View style={styles.actionsContainer}>
          <TouchableOpacity onPress={() => { setEditTitle(task.title); setIsEditing(true); }} style={styles.actionButton}>
            <Ionicons name="pencil" size={20} color={isDark ? '#AAA' : '#666'} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
            <Ionicons name="trash" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      )}

      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={cancelCompletion}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDark && styles.modalContentDark]}>
            <Text style={[styles.modalTitle, isDark && styles.modalTitleDark]}>Confirmar Tarea</Text>
            <Text style={[styles.modalMessage, isDark && styles.modalMessageDark]}>¿Seguro que completaste la tarea?</Text>
            
            {pendingPhotoUri && (
              <Image source={{ uri: pendingPhotoUri }} style={styles.modalPhotoPreview} />
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButtonCancel, isDark && styles.modalButtonCancelDark]} 
                onPress={cancelCompletion}
              >
                <Text style={[styles.buttonTextCancel, isDark && styles.buttonTextCancelDark]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalButtonConfirm} 
                onPress={confirmCompletion}
              >
                <Text style={styles.buttonTextConfirm}>Sí, Completada</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isViewingPhoto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsViewingPhoto(false)}
      >
        <View style={styles.fullPhotoOverlay}>
          <TouchableOpacity 
            style={styles.fullPhotoCloseButton} 
            onPress={() => setIsViewingPhoto(false)}
          >
            <Text style={styles.fullPhotoCloseText}>Cerrar</Text>
          </TouchableOpacity>
          {task.photoUri && (
            <Image 
              source={{ uri: task.photoUri }} 
              style={styles.fullPhoto} 
              resizeMode="contain" 
            />
          )}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  title: {
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  containerDark: {
    backgroundColor: '#1E1E1E',
    borderBottomColor: '#333',
  },
  titleDark: {
    color: '#FFFFFF',
  },
  contentContainer: {
    flex: 1,
    marginLeft: 12,
  },
  photoPreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginTop: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  actionButton: {
    padding: 8,
  },
  editInput: {
    fontSize: 16,
    color: '#333',
    padding: 0,
    borderBottomWidth: 1,
    borderBottomColor: '#007AFF',
  },
  editInputDark: {
    color: '#FFF',
    borderBottomColor: '#0A84FF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
  },
  modalContentDark: {
    backgroundColor: '#2C2C2E',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  modalTitleDark: {
    color: '#FFF',
  },
  modalMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalMessageDark: {
    color: '#AAA',
  },
  modalPhotoPreview: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  modalButtonCancel: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  modalButtonCancelDark: {
    backgroundColor: '#3A3A3C',
  },
  modalButtonConfirm: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 8,
    backgroundColor: '#007AFF',
    alignItems: 'center',
  },
  buttonTextCancel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  buttonTextCancelDark: {
    color: '#FFF',
  },
  buttonTextConfirm: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  fullPhotoOverlay: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullPhotoCloseButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  fullPhotoCloseText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fullPhoto: {
    width: '100%',
    height: '80%',
  },
});
