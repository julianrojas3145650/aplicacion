import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';

interface AvatarViewProps {
  name: string;
  style?: StyleProp<ViewStyle>;
}

export const AvatarView: React.FC<AvatarViewProps> = ({ name, style }) => {
  const safeName = name || "";
  const parts = safeName.trim().split(/\s+/);
  
  let initials = "??";
  if (parts.length >= 2) {
    initials = `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
  } else if (parts.length > 0 && parts[0] !== "") {
    initials = parts[0].substring(0, 2).toUpperCase();
  }

  // Deterministic color generation based on string hash
  let hash = 0;
  for (let i = 0; i < safeName.length; i++) {
    hash = safeName.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const hue = Math.abs(hash % 360);
  const backgroundColor = `hsl(${hue}, 60%, 45%)`; // Approximating the HSV 0.6, 0.9

  return (
    <View style={[styles.container, { backgroundColor }, style]}>
      <Text style={styles.text} numberOfLines={1} adjustsFontSizeToFit>
        {initials}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 1000, // Large number ensures it's circular if width=height
    overflow: 'hidden',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});
