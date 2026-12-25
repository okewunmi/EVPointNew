// import React from 'react';
// import { Pressable, StyleSheet, View } from 'react-native';
// import { router } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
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
//     rating: number;
//     review_count: number;
//   };
//   distanceKm?: number;
//   etaMin?: number;
//   onClose: () => void;
// };

// export default function StationPreviewCard({ station, distanceKm, etaMin, onClose }: Props) {
//   const buttonColor = useThemeColor({}, 'button');
//   const isAvailable = station.status === 'available';

//   return (
//     <ThemedView style={styles.card}>
//       <View style={styles.headerRow}>
//         <View style={{ flex: 1 }}>
//           <ThemedText style={styles.name}>{station.name}</ThemedText>
//           <ThemedText style={styles.address}>{station.city}, {station.address}</ThemedText>
//         </View>
//         <Pressable style={[styles.directionBtn, { backgroundColor: buttonColor }]}>
//           <Ionicons name="navigate" size={18} color="#fff" />
//         </Pressable>
//       </View>

//       <View style={styles.ratingRow}>
//         <ThemedText style={styles.rating}>{station.rating}</ThemedText>
//         {[1, 2, 3, 4, 5].map((i) => (
//           <Ionicons
//             key={i}
//             name={i <= Math.round(station.rating) ? 'star' : 'star-outline'}
//             size={14}
//             color="#F5A623"
//           />
//         ))}
//         <ThemedText style={styles.reviewCount}>({station.review_count} reviews)</ThemedText>
//       </View>

//       <View style={styles.metaRow}>
//         <View style={[styles.statusPill, { backgroundColor: isAvailable ? buttonColor : '#E53935' }]}>
//           <ThemedText style={styles.statusText}>{isAvailable ? 'Available' : 'In Use'}</ThemedText>
//         </View>
//         {distanceKm != null && (
//           <View style={styles.metaItem}>
//             <Ionicons name="location-outline" size={14} />
//             <ThemedText style={styles.metaText}>{distanceKm.toFixed(1)} km</ThemedText>
//           </View>
//         )}
//         {etaMin != null && (
//           <View style={styles.metaItem}>
//             <Ionicons name="car-outline" size={14} />
//             <ThemedText style={styles.metaText}>{etaMin} mins</ThemedText>
//           </View>
//         )}
//       </View>

//       <View style={styles.buttonRow}>
//         <Pressable
//           style={[styles.viewBtn, { borderColor: buttonColor }]}
//           onPress={() => router.push({ pathname: '/station/[id]', params: { id: station.id } })}
//         >
//           <ThemedText style={{ color: buttonColor, fontWeight: '600' }}>View</ThemedText>
//         </Pressable>
//         <Pressable style={[styles.bookBtn, { backgroundColor: buttonColor }]}>
//           <ThemedText style={styles.bookBtnText}>Book</ThemedText>
//         </Pressable>
//       </View>
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   card: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 30 },
//   headerRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
//   name: { fontSize: 18, fontWeight: '700' },
//   address: { opacity: 0.6, marginTop: 2 },
//   directionBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
//   ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 12 },
//   rating: { fontWeight: '700', marginRight: 4 },
//   reviewCount: { opacity: 0.6, marginLeft: 6, fontSize: 13 },
//   metaRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
//   statusPill: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 },
//   statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
//   metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
//   metaText: { fontSize: 13 },
//   buttonRow: { flexDirection: 'row', gap: 12 },
//   viewBtn: { flex: 1, borderWidth: 1.5, borderRadius: 30, paddingVertical: 14, alignItems: 'center' },
//   bookBtn: { flex: 1, borderRadius: 30, paddingVertical: 14, alignItems: 'center' },
//   bookBtnText: { color: '#fff', fontWeight: '600' },
// });


import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';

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
  chargerCount?: number; // row is hidden until you pass real data
  onClose: () => void;
  onDirections: () => void;
};

const RED = '#F9595F';
const DARK_GREEN = '#00914C';
const PLUGS = ['ev-plug-ccs2', 'ev-plug-type2', 'ev-plug-chademo'] as const;

export default function StationPreviewCard({ station, distanceKm, etaMin, chargerCount, onClose, onDirections }: Props) {
  const green = useThemeColor({}, 'button');
  const line = useThemeColor({ light: '#EEEEEE', dark: '#2A2D36' }, 'icon');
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

      {chargerCount != null && (
        <Pressable style={[styles.chargerRow, { borderTopColor: line }]} onPress={openDetails}>
          <View style={styles.plugs}>
            {PLUGS.slice(0, chargerCount).map((name) => (
              <MaterialCommunityIcons key={name} name={name} size={24} color="#666" />
            ))}
          </View>
          <ThemedText style={[styles.chargerText, { color: green }]}>
            {chargerCount} {chargerCount === 1 ? 'charger' : 'chargers'}
          </ThemedText>
          <Ionicons name="chevron-forward" size={18} color={green} />
        </Pressable>
      )}

      <View style={[styles.buttonRow, { borderTopColor: line }]}>
        <Pressable style={[styles.btn, styles.viewBtn, { borderColor: green }]} onPress={openDetails}>
          <ThemedText style={[styles.btnText, { color: green }]}>View</ThemedText>
        </Pressable>
        <Pressable style={[styles.btn, { backgroundColor: DARK_GREEN }]}>
          <ThemedText style={[styles.btnText, { color: '#fff' }]}>Book</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: { marginHorizontal: 16, marginBottom: 12, borderRadius: 24, paddingHorizontal: 20, paddingBottom: 20, elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 4 } },
  handleArea: { alignItems: 'center', paddingVertical: 10 },
  handle: { width: 36, height: 4, borderRadius: 2 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  name: { fontSize: 20, lineHeight: 26, fontWeight: '700' },
  address: { opacity: 0.6, marginTop: 4, fontSize: 14 },
  directionBtn: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', elevation: 6, shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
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
  btn: { flex: 1, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  viewBtn: { borderWidth: 2 },
  btnText: { fontWeight: '700', fontSize: 16 },
});