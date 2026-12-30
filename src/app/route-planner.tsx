
import React, { useEffect, useState } from 'react';
import { TextInput, Pressable, StyleSheet, View, FlatList } from 'react-native';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useLocationPermission } from '@/hooks/useLocationPermission';
import { searchStations } from '@/lib/supabase';

type Place = { id: string; name: string; detail: string; latitude: number; longitude: number; isStation?: boolean };
type Field = 'from' | 'to';

// Any address or landmark (OpenStreetMap data), nearest results favoured
async function searchPlaces(q: string, near?: { latitude: number; longitude: number } | null): Promise<Place[]> {
  const bias = near ? `&lat=${near.latitude}&lon=${near.longitude}` : '';
  const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6${bias}`);
  const data = await res.json();
  return (data.features ?? []).map((f: any, i: number) => {
    const p = f.properties;
    return {
      id: `place-${p.osm_id}-${i}`,
      name: p.name ?? p.street ?? q,
      detail: [p.street, p.city, p.state, p.country].filter(Boolean).join(', '),
      longitude: f.geometry.coordinates[0],
      latitude: f.geometry.coordinates[1],
    };
  });
}

export default function RoutePlannerScreen() {
  const { coords } = useLocationPermission();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState({ from: '', to: '' });
  const [picked, setPicked] = useState<{ from?: Place; to?: Place }>({});
  const [field, setField] = useState<Field>('from');
  const [results, setResults] = useState<Place[]>([]);
  const green = useThemeColor({}, 'button');
  const color = useThemeColor({}, 'text');
  const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

  const query = picked[field] ? '' : text[field].trim();

  useEffect(() => {
    setResults([]);
    if (query.length < 2) return;
    let current = true;
    // Wait until typing pauses
    const timer = setTimeout(async () => {
      const [stations, places] = await Promise.all([
        searchStations(query).then(({ data }) => (data ?? []).slice(0, 4).map((s: any) => ({
          ...s, detail: `${s.city}, ${s.address}`, isStation: true,
        }))),
        searchPlaces(query, coords).catch(() => []),
      ]);
      if (current) setResults([...stations, ...places]);
    }, 400);
    return () => { current = false; clearTimeout(timer); };
  }, [query]);

  const choose = (place: Place) => {
    setPicked((p) => ({ ...p, [field]: place }));
    setText((t) => ({ ...t, [field]: place.name }));
  };

  const mine: Place | null = coords
    ? { id: 'me', name: 'My current location', detail: 'Use GPS', latitude: coords.latitude, longitude: coords.longitude }
    : null;
  const list = !picked[field] && mine ? [mine, ...results] : results;

  const search = () => {
    const { from, to } = picked;
    if (!from || !to) return;
    router.push({
      pathname: '/route-result',
      params: { fromLat: from.latitude, fromLng: from.longitude, toLat: to.latitude, toLng: to.longitude },
    });
  };

  const ready = !!picked.from && !!picked.to;

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={26} color={color} /></Pressable>
        <ThemedText style={styles.title}>Route Search</ThemedText>
      </View>

      {(['from', 'to'] as const).map((f) => (
        <View key={f}>
          <ThemedText style={styles.label}>{f === 'from' ? 'From' : 'To'}</ThemedText>
          <View style={[styles.inputRow, { borderColor: green }]}>
            <TextInput
              value={text[f]}
              onFocus={() => setField(f)}
              onChangeText={(t) => {
                setField(f);
                setText((v) => ({ ...v, [f]: t }));
                setPicked((p) => ({ ...p, [f]: undefined }));
              }}
              placeholder={f === 'from' ? 'Choose Starting Point' : 'Choose Destination'}
              placeholderTextColor="#999"
              style={[styles.input, { color }]}
            />
            <Ionicons name="location" size={22} color={green} />
          </View>
        </View>
      ))}

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable style={[styles.row, { borderBottomColor: line }]} onPress={() => choose(item)}>
            <MaterialCommunityIcons
              name={item.isStation ? 'ev-station' : item.id === 'me' ? 'crosshairs-gps' : 'map-marker'}
              size={30} color={green} />
            <View style={{ flex: 1 }}>
              <ThemedText style={styles.bold} numberOfLines={1}>{item.name}</ThemedText>
              <ThemedText style={styles.detail} numberOfLines={1}>{item.detail}</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={18} color={color} />
          </Pressable>
        )}
      />

      <Pressable disabled={!ready} onPress={search}
        style={[styles.button, { backgroundColor: green, opacity: ready ? 1 : 0.5, marginBottom: insets.bottom + 16 }]}>
        <ThemedText style={[styles.bold, { color: '#fff' }]}>Search</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 8 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  label: { fontWeight: '700', marginTop: 16, marginBottom: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1 },
  input: { flex: 1, fontSize: 17, paddingVertical: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1 },
  bold: { fontWeight: '700' },
  detail: { opacity: 0.6, fontSize: 13 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});