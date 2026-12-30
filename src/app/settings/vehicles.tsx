import React, { useCallback, useState } from 'react';
import { Alert, AlertButton, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { deleteUserVehicle, getUserVehicles, setActiveVehicle } from '@/lib/supabase';

type Vehicle = {
  id: string;
  brand_name: string;
  model_name: string;
  trim_name: string | null;
  is_active: boolean;
};

const CAR_COLORS = ['#F44336', '#2196F3', '#9FA8C4', '#FFC107', '#3F51B5', '#E0E0E0'];

export default function VehiclesScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const surface = useThemeColor({}, 'surface');
  const border = useThemeColor({}, 'border');

  const load = useCallback(() => {
    if (user) getUserVehicles(user.id).then(({ data }) => setVehicles(data as Vehicle[]));
  }, [user]);

  useFocusEffect(load);

  const confirmDelete = (v: Vehicle) =>
    Alert.alert('Delete vehicle', `Remove ${v.brand_name} ${v.model_name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const { error } = await deleteUserVehicle(v.id);
          if (error) return Alert.alert('Something went wrong', error.message);
          load();
        },
      },
    ]);

  const openActions = (v: Vehicle) => {
    const buttons: AlertButton[] = [];
    if (!v.is_active && user) {
      buttons.push({
        text: 'Set as active',
        onPress: async () => {
          await setActiveVehicle(user.id, v.id);
          load();
        },
      });
    }
    buttons.push({ text: 'Delete', style: 'destructive', onPress: () => confirmDelete(v) });
    buttons.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert(`${v.brand_name} ${v.model_name}`, undefined, buttons);
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={text} />
        </Pressable>
        <ThemedText style={styles.title}>My Vehicle</ThemedText>
        <Pressable onPress={() => router.push('/(onboarding)/select-brand')}>
          <Ionicons name="add" size={28} color={text} />
        </Pressable>
      </View>

      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <ThemedText style={styles.empty}>No vehicles yet. Tap + to add one.</ThemedText>
        }
        renderItem={({ item, index }) => (
          <Pressable
            style={[styles.card, { backgroundColor: surface, borderColor: border }]}
            onPress={() => openActions(item)}
          >
            <View style={[styles.carBox, { borderRightColor: border }]}>
              <Ionicons name="car-sport" size={34} color={CAR_COLORS[index % CAR_COLORS.length]} />
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.brand}>{item.brand_name}</ThemedText>
              <ThemedText style={styles.model}>
                {item.model_name}
                {item.trim_name ? `  ·  ${item.trim_name}` : ''}
              </ThemedText>
            </View>
            {item.is_active && (
              <View style={[styles.pill, { backgroundColor: green }]}>
                <ThemedText style={styles.pillText}>In Use</ThemedText>
              </View>
            )}
            <Ionicons name="chevron-forward" size={18} color={text} />
          </Pressable>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, marginBottom: 16 },
  title: { flex: 1, fontSize: 22, lineHeight: 28, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 20, gap: 14 },
  empty: { textAlign: 'center', opacity: 0.6, marginTop: 60 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 20, borderWidth: 1, padding: 14 },
  carBox: { width: 64, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRightWidth: 1 },
  brand: { fontSize: 17, fontWeight: '700' },
  model: { opacity: 0.6, marginTop: 4, fontSize: 13 },
  pill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 6 },
  pillText: { color: '#fff', fontSize: 11, fontWeight: '600' },
});