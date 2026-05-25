import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';

interface PercentageBarProps {
  percentage: number;
}

export const PercentageBar = ({ percentage }: PercentageBarProps) => {
  // Asegurar que el porcentaje esté entre 0 y 100
  const validPercentage = isNaN(percentage) ? 0 : Math.min(Math.max(percentage, 0), 100);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.textContainer}>
        <Text style={[styles.title, isDark && styles.titleDark]}>Progreso</Text>
        <Text style={styles.percentageText}>{validPercentage.toFixed(0)}%</Text>
      </View>
      <View style={[styles.track, isDark && styles.trackDark]}>
        <View style={[styles.bar, { width: `${validPercentage}%` }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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
  },
  containerDark: {
    backgroundColor: '#1E1E1E',
  },
  textContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  titleDark: {
    color: '#FFF',
  },
  percentageText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  track: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    overflow: 'hidden',
  },
  trackDark: {
    backgroundColor: '#333',
  },
  bar: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
});
