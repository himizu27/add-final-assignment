import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors, shadow } from '../utils/theme';

interface Props {
  onPress: () => void;
}

export default function FAB({ onPress }: Props) {
  return (
    <TouchableOpacity style={[styles.fab, shadow.card]} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.icon}>＋</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 36,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  icon: {
    fontSize: 28,
    color: '#fff',
    lineHeight: 32,
  },
});
