import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { useUiStore, FilterType } from '../../../store/uiStore';

export const FilterBar = () => {
  const { filter, setFilter } = useUiStore();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const renderButton = (type: FilterType, label: string) => {
    const isActive = filter === type;
    return (
      <TouchableOpacity
        style={[
          styles.button, 
          isDark && styles.buttonDark,
          isActive && styles.buttonActive
        ]}
        onPress={() => setFilter(type)}
      >
        <Text style={[
          styles.text, 
          isDark && styles.textDark,
          isActive && styles.textActive
        ]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      {renderButton('all', 'Todas')}
      {renderButton('pending', 'Pendientes')}
      {renderButton('completed', 'Completadas')}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    justifyContent: 'space-around',
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#1E1E1E',
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  buttonDark: {
    backgroundColor: '#333',
  },
  buttonActive: {
    backgroundColor: '#007AFF',
  },
  text: {
    fontSize: 14,
    color: '#333',
  },
  textDark: {
    color: '#DDD',
  },
  textActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
