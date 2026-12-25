import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';

export type StationCardData = {
  id: string;
  name: string;
  address: string;
  city: string;
  status: string;
  rating: number;
  review_count: number;
  charger_count: number;
};

type Props = {
  station: StationCardData;
  km?: number;
  minutes?: number;
  onView: () => void;
  onBook: () => void;
  onDirections: () => void;
  onChargers: () => void;
};

// Placeholder plug icons by count. Later, map these from each charger's connector_type.
const PLUGS = [
  'ev-plug-ccs1',
  'ev-plug-ccs2',
  'ev-plug-chademo',
  'ev-plug-tesla',
  'ev-plug-type1',
  'ev-plug-type2',
] as const;

export default function StationCard({ station, km, minutes, onView, onBook, onDirections, onChargers }: Props) {
  const green = useThemeColor({}, 'button');
  const surface = useThemeColor({}, 'surface');
  const border = useThemeColor({}, 'border');

  const rating = Number(station.rating) || 0;
  const isAvailable = station.status === 'available';
  const statusLabel = isAvailable ? 'Available' : station.status === 'in_use' ? 'In Use' : 'Unavailable';

  return (
    <View style={[styles.card, { backgroundColor: surface, borderColor: border }]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <ThemedText style={styles.name} numberOfLines={1}>{station.name}</ThemedText>
          <ThemedText style={styles.muted} numberOfLines={1}>{station.city}, {station.address}</ThemedText>
        </View>
        <Pressable
          onPress={onDirections}
          style={[styles.directionBtn, { backgroundColor: green, shadowColor: green }]}
        >
          <Ionicons name="navigate" size={18} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.row}>
        <ThemedText style={styles.bold}>{rating.toFixed(1)}</ThemedText>
        {[1, 2, 3, 4, 5].map((i) => (
          <Ionicons
            key={i}
            size={13}
            color="#FF9B21"
            name={rating >= i - 0.25 ? 'star' : rating >= i - 0.75 ? 'star-half' : 'star-outline'}
          />
        ))}
        <ThemedText style={styles.muted}>({station.review_count} reviews)</ThemedText>
      </View>

      <View style={[styles.row, styles.meta]}>
        <View style={[styles.pill, { backgroundColor: isAvailable ? green : '#F9595F' }]}>
          <ThemedText style={styles.pillText}>{statusLabel}</ThemedText>
        </View>
        {km != null && minutes != null && (
          <>
            <View style={styles.metaItem}>
              <Ionicons name="location-sharp" size={14} color="#777" />
              <ThemedText style={styles.muted}>{km.toFixed(1)} km</ThemedText>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="car" size={14} color="#777" />
              <ThemedText style={styles.muted}>{minutes} mins</ThemedText>
            </View>
          </>
        )}
      </View>

      {station.charger_count > 0 && (
        <Pressable style={[styles.chargers, { borderTopColor: border }]} onPress={onChargers}>
          <View style={styles.plugs}>
            {PLUGS.slice(0, station.charger_count).map((name) => (
              <MaterialCommunityIcons key={name} name={name} size={18} color="#777" />
            ))}
          </View>
          <ThemedText style={[styles.bold, { color: green }]}>
            {station.charger_count} {station.charger_count === 1 ? 'charger' : 'chargers'}
          </ThemedText>
          <Ionicons name="chevron-forward" size={16} color={green} />
        </Pressable>
      )}

      <View style={[styles.actions, { borderTopColor: border }]}>
        <Pressable style={[styles.btn, { borderColor: green }]} onPress={onView}>
          <ThemedText style={[styles.btnText, { color: green }]}>View</ThemedText>
        </Pressable>
        <Pressable
          style={[
            styles.btn,
            { borderColor: isAvailable ? green : '#00904D', backgroundColor: isAvailable ? green : '#00904D' },
          ]}
          onPress={onBook}
        >
          <ThemedText style={[styles.btnText, { color: '#fff' }]}>Book</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 16 },
  header: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  name: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  muted: { opacity: 0.6, fontSize: 13 },
  bold: { fontWeight: '700', fontSize: 13 },
  directionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  meta: { gap: 14, marginTop: 12, marginBottom: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  pillText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  chargers: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, paddingVertical: 12 },
  plugs: { flex: 1, flexDirection: 'row', gap: 10 },
  actions: { flexDirection: 'row', gap: 12, borderTopWidth: 1, paddingTop: 14 },
  btn: { flex: 1, height: 40, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontWeight: '700', fontSize: 14 },
});