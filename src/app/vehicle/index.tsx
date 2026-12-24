import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

export default function MyVehiclesScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');
  const text = useThemeColor({}, 'text');

  const load = useCallback(() => {
    if (!user) return;
    supabase.from('user_vehicles').select('*').eq('user_id', user.id).then(({ data, error }) => {
      if (error) Alert.alert('Could not load vehicles', error.message);
      setVehicles(data ?? []);
    });
  }, [user]);
  useFocusEffect(load);

  const setInUse = async (id: string) => {
    const table = () => supabase.from('user_vehicles');
    const first = await table().update({ is_active: false }).eq('user_id', user!.id);
    const error = first.error ?? (await table().update({ is_active: true }).eq('id', id)).error;
    if (error) Alert.alert('Could not update', error.message);
    load();
  };

  const remove = (v: any) =>
    Alert.alert('Remove vehicle?', `${v.brand_name} ${v.model_name}`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove', style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.from('user_vehicles').delete().eq('id', v.id);
          if (error) Alert.alert('Could not remove', error.message);
          load();
        },
      },
    ]);

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={26} color={text} /></Pressable>
        <ThemedText style={styles.title}>My Vehicle</ThemedText>
        <Pressable onPress={() => router.push('/vehicle/add')}><Ionicons name="add" size={32} color={text} /></Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        {vehicles.length === 0 && <ThemedText style={{ textAlign: 'center' }}>No vehicles yet. Tap + to add one.</ThemedText>}
        {vehicles.map((v) => (
          // Swipe left to reveal delete
          <ScrollView key={v.id} horizontal showsHorizontalScrollIndicator={false}
            snapToOffsets={[0, 80]} decelerationRate="fast" style={styles.swipe}>
            <Pressable style={[styles.card, { width: width - 40, backgroundColor: cardBg }]} onPress={() => setInUse(v.id)}>
              <MaterialCommunityIcons name="car-sports" size={44} color={green} />
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.name}>{v.brand_name}</ThemedText>
                <ThemedText style={{ opacity: 0.6 }}>{[v.model_name, v.trim_name].filter(Boolean).join(' · ')}</ThemedText>
              </View>
              {v.is_active && (
                <View style={[styles.badge, { backgroundColor: green }]}>
                  <ThemedText style={styles.badgeText}>In Use</ThemedText>
                </View>
              )}
              <Ionicons name="chevron-forward" size={20} color={text} />
            </Pressable>
            <Pressable style={styles.delete} onPress={() => remove(v)}>
              <Ionicons name="trash" size={24} color="#fff" />
            </Pressable>
          </ScrollView>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20 },
  title: { flex: 1, fontSize: 22, lineHeight: 28, fontWeight: '700' },
  swipe: { borderRadius: 18, flexGrow: 0 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18 },
  name: { fontSize: 18, fontWeight: '700' },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#fff', fontSize: 12 },
  delete: { width: 80, backgroundColor: '#F9595F', alignItems: 'center', justifyContent: 'center' },
});