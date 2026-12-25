import React, { useState, useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { getStationChargers } from '@/lib/supabase';

const plug = (type = '') => {
  const t = type.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (t.includes('tesla')) return 'ev-plug-tesla';
  if (t.includes('chademo')) return 'ev-plug-chademo';
  if (t.includes('ccs1')) return 'ev-plug-ccs1';
  if (t.includes('ccs')) return 'ev-plug-ccs2';
  return t.includes('type1') ? 'ev-plug-type1' : 'ev-plug-type2';
};

export default function ChargersTab({ stationId }: { stationId: string }) {
  const [chargers, setChargers] = useState<any[]>([]);
  const cardBg = useThemeColor({}, 'card');
  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

  useEffect(() => {
    getStationChargers(stationId).then(({ data }) => setChargers(data ?? []));
  }, [stationId]);

  return (
    <View style={{ gap: 16 }}>
      {chargers.length === 0 && <ThemedText style={styles.muted}>No chargers listed yet.</ThemedText>}
      {chargers.map((c) => {
        const status = c.status === 'available' ? 'Available' : c.status === 'in_use' ? 'In Use' : 'Unavailable';
        const color = status === 'Available' ? green : '#F9595F';
        return (
          <View key={c.id} style={[styles.card, { backgroundColor: cardBg, borderLeftColor: green }]}>
            <View style={[styles.row, styles.divider, { borderBottomColor: line }]}>
              <ThemedText style={styles.muted}>{c.hours}</ThemedText>
              <ThemedText style={{ color, fontWeight: '700' }}>{status} ●</ThemedText>
            </View>
            <View style={[styles.row, styles.divider, { borderBottomColor: line }]}>
              <View style={{ flex: 1, gap: 8 }}>
                <ThemedText style={styles.muted}>{c.connector_type} · {c.power_type}</ThemedText>
                <MaterialCommunityIcons name={plug(c.connector_type)} size={34} color={text} />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.muted}>Max. power</ThemedText>
                <ThemedText style={styles.kw}>{c.max_kw} kW</ThemedText>
              </View>
            </View>
            <Pressable
              style={[styles.button, { backgroundColor: green }]}
              onPress={() => router.push({ pathname: '/book/[id]', params: { id: stationId, chargerId: c.id } })}
            >
              <ThemedText style={styles.buttonText}>Book</ThemedText>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderLeftWidth: 4, padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  divider: { borderBottomWidth: 1, paddingBottom: 12, marginBottom: 12 },
  muted: { opacity: 0.6, fontSize: 14 },
  kw: { fontSize: 24, lineHeight: 30, fontWeight: '700' },
  button: { height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});