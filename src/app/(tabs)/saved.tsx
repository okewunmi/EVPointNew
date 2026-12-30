
import React, { useState, useEffect, useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import StationCard, { StationCardData } from '@/components/StationCard';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useLocationPermission } from '@/hooks/useLocationPermission';
import { getFavoriteStations } from '@/lib/supabase';

type SavedStation = StationCardData & { latitude: number; longitude: number };

export default function SavedScreen() {
  const { user } = useAuth();
  const { coords } = useLocationPermission();
  const insets = useSafeAreaInsets();
  const [stations, setStations] = useState<SavedStation[]>([]);
  const [trips, setTrips] = useState<Record<string, { km: number; minutes: number }>>({});
  const [loading, setLoading] = useState(true);

  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const line = useThemeColor({}, 'border');

  // Reload on every focus so removed bookmarks disappear
  useFocusEffect(
    useCallback(() => {
      if (!user) return setLoading(false);
      getFavoriteStations(user.id).then(({ data }) => {
        setStations((data as any) ?? []);
        setLoading(false);
      });
    }, [user])
  );

  // One request for the distance and time to every saved station (OSRM demo server)
  useEffect(() => {
    if (!coords || stations.length === 0) return;
    const points = [coords, ...stations].map((p) => `${p.longitude},${p.latitude}`).join(';');
    fetch(`https://router.project-osrm.org/table/v1/driving/${points}?sources=0&annotations=distance,duration`)
      .then((res) => res.json())
      .then((data) => {
        const next: typeof trips = {};
        stations.forEach((s, i) => {
          const metres = data.distances?.[0]?.[i + 1];
          const seconds = data.durations?.[0]?.[i + 1];
          if (metres != null && seconds != null) next[s.id] = { km: metres / 1000, minutes: Math.ceil(seconds / 60) };
        });
        setTrips(next);
      })
      .catch(() => setTrips({}));
  }, [coords?.latitude, coords?.longitude, stations]);

  const openStation = (id: string, tab?: string) =>
    router.push({ pathname: '/station/[id]', params: tab ? { id, tab } : { id } });

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: green }]}>
          <Ionicons name="flash" size={18} color="#fff" />
        </View>
        <ThemedText style={styles.title}>Saved</ThemedText>
        <Pressable onPress={() => router.push('/search')}>
          <Ionicons name="search-outline" size={24} color={text} />
        </Pressable>
      </View>

      <FlatList
        data={stations}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          loading ? null : (
            <View style={styles.empty}>
              <Ionicons name="bookmark-outline" size={60} color={line} />
              <ThemedText style={styles.emptyTitle}>No saved stations yet</ThemedText>
              <ThemedText style={styles.emptyText}>Tap the bookmark icon on a station to save it here.</ThemedText>
            </View>
          )
        }
        renderItem={({ item }) => (
          <StationCard
            station={item}
            km={trips[item.id]?.km}
            minutes={trips[item.id]?.minutes}
            onView={() => openStation(item.id)}
            onBook={() => openStation(item.id, 'Chargers')}
            onDirections={() => router.push({ pathname: '/directions/[id]', params: { id: item.id } })}
            onChargers={() => openStation(item.id, 'Chargers')}
          />
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, marginBottom: 28 },
  logo: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 20, lineHeight: 28, fontWeight: '500' },
  list: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  empty: { alignItems: 'center', gap: 12, marginTop: 80, paddingHorizontal: 30 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptyText: { textAlign: 'center', opacity: 0.6 },
});