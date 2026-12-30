// import React from 'react';
// import { Pressable, StyleSheet, View } from 'react-native';
// import { router } from 'expo-router';
// import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
// import { ThemedView } from '@/components/ThemedView';
// import { ThemedText } from '@/components/ThemedText';
// import { useThemeColor } from '@/hooks/useThemeColor';

// type Props = {
//   station: {
//     id: string;
//     name: string;
//     address: string;
//     city: string;
//     status: string;
//     latitude: number;
//     longitude: number;
//     rating: number;
//     review_count: number;
//   };
//   distanceKm?: number;
//   etaMin?: number;
//   chargerCount?: number; // row is hidden until you pass real data
//   onClose: () => void;
//   onDirections: () => void;
// };

// const RED = '#F9595F';
// const DARK_GREEN = '#00914C';
// const PLUGS = ['ev-plug-ccs2', 'ev-plug-type2', 'ev-plug-chademo'] as const;

// export default function StationPreviewCard({ station, distanceKm, etaMin, chargerCount, onClose, onDirections }: Props) {
//   const green = useThemeColor({}, 'button');
//   const line = useThemeColor({ light: '#EEEEEE', dark: '#2A2D36' }, 'icon');
//   const rating = Number(station.rating) || 0;

//   const status =
//     station.status === 'available' ? 'Available' : station.status === 'in_use' ? 'In Use' : 'Unavailable';

//   // const openDetails = () => router.push({ pathname: '/station/[id]', params: { id: station.id } });
// const openDetails = () =>
//   router.push({ pathname: '/station/[id]', params: { id: station.id, data: JSON.stringify(station) } });

//   const starName = (i: number) =>
//     rating >= i - 0.25 ? 'star' : rating >= i - 0.75 ? 'star-half' : 'star-outline';

//   return (
//     <ThemedView style={styles.card}>
//       <Pressable style={styles.handleArea} onPress={onClose} accessibilityLabel="Close station preview">
//         <View style={[styles.handle, { backgroundColor: line }]} />
//       </Pressable>

//       <View style={styles.headerRow}>
//         <View style={{ flex: 1 }}>
//           <ThemedText style={styles.name} numberOfLines={1}>{station.name}</ThemedText>
//           <ThemedText style={styles.address} numberOfLines={1}>{station.city}, {station.address}</ThemedText>
//         </View>
//         <Pressable
//           style={[styles.directionBtn, { backgroundColor: green, shadowColor: green }]}
//           onPress={onDirections}
//           accessibilityLabel="Get directions"
//         >
//           <Ionicons name="navigate" size={24} color="#fff" />
//         </Pressable>
//       </View>

//       <View style={styles.ratingRow}>
//         <ThemedText style={styles.rating}>{rating.toFixed(1)}</ThemedText>
//         {[1, 2, 3, 4, 5].map((i) => (
//           <Ionicons key={i} name={starName(i)} size={17} color="#FF9B21" />
//         ))}
//         <ThemedText style={styles.muted}>({station.review_count} reviews)</ThemedText>
//       </View>

//       <View style={styles.metaRow}>
//         <View style={[styles.statusPill, { backgroundColor: status === 'Available' ? green : RED }]}>
//           <ThemedText style={styles.statusText}>{status}</ThemedText>
//         </View>
//         {distanceKm != null && (
//           <View style={styles.metaItem}>
//             <Ionicons name="location-sharp" size={17} color="#777" />
//             <ThemedText style={styles.muted}>{distanceKm.toFixed(1)} km</ThemedText>
//           </View>
//         )}
//         {etaMin != null && (
//           <View style={styles.metaItem}>
//             <Ionicons name="car-sport" size={17} color="#777" />
//             <ThemedText style={styles.muted}>{etaMin} mins</ThemedText>
//           </View>
//         )}
//       </View>

//       {chargerCount != null && (
//         <Pressable style={[styles.chargerRow, { borderTopColor: line }]} onPress={openDetails}>
//           <View style={styles.plugs}>
//             {PLUGS.slice(0, chargerCount).map((name) => (
//               <MaterialCommunityIcons key={name} name={name} size={24} color="#666" />
//             ))}
//           </View>
//           <ThemedText style={[styles.chargerText, { color: green }]}>
//             {chargerCount} {chargerCount === 1 ? 'charger' : 'chargers'}
//           </ThemedText>
//           <Ionicons name="chevron-forward" size={18} color={green} />
//         </Pressable>
//       )}

//       <View style={[styles.buttonRow, { borderTopColor: line }]}>
//         <Pressable style={[styles.btn, styles.viewBtn, { borderColor: green }]} onPress={openDetails}>
//           <ThemedText style={[styles.btnText, { color: green }]}>View</ThemedText>
//         </Pressable>
//         <Pressable style={[styles.btn, { backgroundColor: DARK_GREEN }]}>
//           <ThemedText style={[styles.btnText, { color: '#fff' }]}>Book</ThemedText>
//         </Pressable>
//       </View>
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   card: { marginHorizontal: 16, marginBottom: 12, borderRadius: 20, paddingHorizontal: 20, paddingBottom: 20, elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
//   handleArea: { alignItems: 'center', paddingVertical: 10 },
//   handle: { width: 36, height: 4, borderRadius: 2 },
//   headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
//   name: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
//   address: { opacity: 0.6, marginTop: 4, fontSize: 14 },
//   directionBtn: {
//     width: 45,
//     height: 45,
//     borderRadius: 35,
//     alignItems: 'center',
//     justifyContent: 'center',
//     elevation: 4,
//     shadowOpacity: 0.3,
//     shadowRadius: 8,
//     shadowOffset: { width: 0, height: 4 },
//   },
//   ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 8 },
//   rating: { fontWeight: '700', fontSize: 14, marginRight: 6 },
//   muted: { opacity: 0.6, fontSize: 14, marginLeft: 4 },
//   metaRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 14, marginBottom: 16 },
//   statusPill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
//   statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
//   metaItem: { flexDirection: 'row', alignItems: 'center' },
//   chargerRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, paddingVertical: 14, gap: 6 },
//   plugs: { flex: 1, flexDirection: 'row', gap: 8 },
//   chargerText: { fontWeight: '700', fontSize: 14 },
//   buttonRow: { flexDirection: 'row', gap: 12, borderTopWidth: 1, paddingTop: 16 },
//   btn: { flex: 1, height: 40, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
//   viewBtn: { borderWidth: 2 },
//   btnText: { fontWeight: '500', fontSize: 14 },
// });

import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

type Props = {
  station: {
    id: string;
    name: string;
    address: string;
    city: string;
    status: string;
    latitude: number;
    longitude: number;
    rating: number;
    review_count: number;
  };
  distanceKm?: number;
  etaMin?: number;
  onClose: () => void;
  onDirections: () => void;
};

const RED = '#F9595F';
const DARK_GREEN = '#00914C';
const plugIcon = (type = '') => {
  const t = type.toLowerCase();
  if (t.includes('chademo')) return 'ev-plug-chademo';
  if (t.includes('ccs')) return 'ev-plug-ccs2';
  if (t.includes('tesla')) return 'ev-plug-tesla';
  return 'ev-plug-type2';
};

export default function StationPreviewCard({ station, distanceKm, etaMin, onClose, onDirections }: Props) {
  const green = useThemeColor({}, 'button');
  const line = useThemeColor({ light: '#EEEEEE', dark: '#2A2D36' }, 'icon');
  const [chargers, setChargers] = useState<{ connector_type: string }[]>([]);
  useEffect(() => {
    setChargers([]);
    let stale = false;
    supabase.from('chargers').select('connector_type').eq('station_id', station.id)
      .then(({ data }) => { if (!stale) setChargers(data ?? []); });
    return () => { stale = true; };
  }, [station.id]);
  const rating = Number(station.rating) || 0;

  const status =
    station.status === 'available' ? 'Available' : station.status === 'in_use' ? 'In Use' : 'Unavailable';

  // const openDetails = () => router.push({ pathname: '/station/[id]', params: { id: station.id } });
const openDetails = () =>
  router.push({ pathname: '/station/[id]', params: { id: station.id, data: JSON.stringify(station) } });

  const starName = (i: number) =>
    rating >= i - 0.25 ? 'star' : rating >= i - 0.75 ? 'star-half' : 'star-outline';

  return (
    <ThemedView style={styles.card}>
      <Pressable style={styles.handleArea} onPress={onClose} accessibilityLabel="Close station preview">
        <View style={[styles.handle, { backgroundColor: line }]} />
      </Pressable>

      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <ThemedText style={styles.name} numberOfLines={1}>{station.name}</ThemedText>
          <ThemedText style={styles.address} numberOfLines={1}>{station.city}, {station.address}</ThemedText>
        </View>
        <Pressable
          style={[styles.directionBtn, { backgroundColor: green, shadowColor: green }]}
          onPress={onDirections}
          accessibilityLabel="Get directions"
        >
          <Ionicons name="navigate" size={24} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.ratingRow}>
        <ThemedText style={styles.rating}>{rating.toFixed(1)}</ThemedText>
        {[1, 2, 3, 4, 5].map((i) => (
          <Ionicons key={i} name={starName(i)} size={17} color="#FF9B21" />
        ))}
        <ThemedText style={styles.muted}>({station.review_count} reviews)</ThemedText>
      </View>

      <View style={styles.metaRow}>
        <View style={[styles.statusPill, { backgroundColor: status === 'Available' ? green : RED }]}>
          <ThemedText style={styles.statusText}>{status}</ThemedText>
        </View>
        {distanceKm != null && (
          <View style={styles.metaItem}>
            <Ionicons name="location-sharp" size={17} color="#777" />
            <ThemedText style={styles.muted}>{distanceKm.toFixed(1)} km</ThemedText>
          </View>
        )}
        {etaMin != null && (
          <View style={styles.metaItem}>
            <Ionicons name="car-sport" size={17} color="#777" />
            <ThemedText style={styles.muted}>{etaMin} mins</ThemedText>
          </View>
        )}
      </View>

      {chargers.length > 0 && (
        <Pressable style={[styles.chargerRow, { borderTopColor: line }]} onPress={openDetails}>
          <View style={styles.plugs}>
            {[...new Set(chargers.map((c) => plugIcon(c.connector_type)))].map((name) => (
              <MaterialCommunityIcons key={name} name={name} size={24} color="#999" />
            ))}
          </View>
          <ThemedText style={[styles.chargerText, { color: green }]}>
            {chargers.length} {chargers.length === 1 ? 'charger' : 'chargers'}
          </ThemedText>
          <Ionicons name="chevron-forward" size={18} color={green} />
        </Pressable>
      )}

      <View style={[styles.buttonRow, { borderTopColor: line }]}>
        <Pressable style={[styles.btn, styles.viewBtn, { borderColor: green }]} onPress={openDetails}>
          <ThemedText style={[styles.btnText, { color: green }]}>View</ThemedText>
        </Pressable>
        <Pressable style={[styles.btn, { backgroundColor: DARK_GREEN }]}
          onPress={() => router.push({ pathname: '/book/[id]', params: { id: station.id } })}>
          <ThemedText style={[styles.btnText, { color: '#fff' }]}>Book</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12, borderRadius: 20, paddingHorizontal: 20, paddingBottom: 20, elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  handleArea: { alignItems: 'center', paddingVertical: 10 },
  handle: { width: 36, height: 4, borderRadius: 2 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  name: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  address: { opacity: 0.6, marginTop: 4, fontSize: 14 },
  directionBtn: {
    width: 45,
    height: 45,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 8 },
  rating: { fontWeight: '700', fontSize: 14, marginRight: 6 },
  muted: { opacity: 0.6, fontSize: 14, marginLeft: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 14, marginBottom: 16 },
  statusPill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  metaItem: { flexDirection: 'row', alignItems: 'center' },
  chargerRow: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, paddingVertical: 14, gap: 6 },
  plugs: { flex: 1, flexDirection: 'row', gap: 8 },
  chargerText: { fontWeight: '700', fontSize: 14 },
  buttonRow: { flexDirection: 'row', gap: 12, borderTopWidth: 1, paddingTop: 16 },
  btn: { flex: 1, height: 40, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  viewBtn: { borderWidth: 2 },
  btnText: { fontWeight: '500', fontSize: 14 },
});