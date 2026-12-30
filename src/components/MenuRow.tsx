import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';

type Props = {
  icon?: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
};

export default function MenuRow({ icon, label, value, onPress, right, danger }: Props) {
  const text = useThemeColor({}, 'text');
  const color = danger ? '#F75555' : text;

  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.row}>
      {icon && <Ionicons name={icon} size={22} color={color} />}
      <ThemedText style={[styles.label, { color }]}>{label}</ThemedText>
      {value ? <ThemedText style={styles.value}>{value}</ThemedText> : null}
      {right ?? (onPress && !danger ? <Ionicons name="chevron-forward" size={18} color={text} /> : null)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14 },
  label: { flex: 1, fontSize: 16, fontWeight: '600' },
  value: { fontSize: 14, opacity: 0.7 },
});