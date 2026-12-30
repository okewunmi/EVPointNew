import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function Screen({ title, children }: { title: string; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const text = useThemeColor({}, 'text');
  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 16, paddingBottom: insets.bottom }}>
      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={() => router.back()}><Ionicons name="arrow-back" size={24} color={text} /></Pressable>
        <ThemedText style={styles.title}>{title}</ThemedText>
      </View>
      {children}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
});