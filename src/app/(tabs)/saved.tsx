// import React, { useState, useEffect, useCallback } from 'react';
// import { FlatList, Pressable, StyleSheet, View } from 'react-native';
// import { router, useFocusEffect } from 'expo-router';
// import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { ThemedView } from '@/components/ThemedView';
// import { ThemedText } from '@/components/ThemedText';
// import { useAuth } from '@/context/AuthContext';
// import { useThemeColor } from '@/hooks/useThemeColor';
// import { useLocationPermission } from '@/hooks/useLocationPermission';
// import { getFavoriteStations } from '@/lib/supabase';

// type SavedStation = {
//   id: string; name: string; address: string; city: string; status: string;
//   latitude: number; longitude: number; rating: number; review_count: number; charger_count: number;
// };

// const PLUGS = ['ev-plug-ccs1', 'ev-plug-ccs2', 'ev-plug-chademo', 'ev-plug-tesla', 'ev-plug-type1', 'ev-plug-type2'] as const;

// export default function BookmarksScreen() {
//   const { user } = useAuth();
//   const { coords } = useLocationPermission();
//   const insets = useSafeAreaInsets();
//   const [stations, setStations] = useState<SavedStation[]>([]);
//   const [trips, setTrips] = useState<Record<string, { km: number; minutes: number }>>({});
//   const [loading, setLoading] = useState(true);
//   const [toast, setToast] = useState('');

//   const green = useThemeColor({}, 'button');
//   const cardBg = useThemeColor({}, 'card');
//   const text = useThemeColor({}, 'text');
//   const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

//   // Reload on every focus so removed bookmarks disappear
//   useFocusEffect(
//     useCallback(() => {
//       if (!user) return setLoading(false);
//       getFavoriteStations(user.id).then(({ data }) => {
//         setStations((data as any) ?? []);
//         setLoading(false);
//       });
//     }, [user])
//   );

//   // One request for the distance and time to every saved station (OSRM demo server)
//   useEffect(() => {
//     if (!coords || stations.length === 0) return;
//     const points = [coords, ...stations].map((p) => `${p.longitude},${p.latitude}`).join(';');
//     fetch(`https://router.project-osrm.org/table/v1/driving/${points}?sources=0&annotations=distance,duration`)
//       .then((res) => res.json())
//       .then((data) => {
//         const next: typeof trips = {};
//         stations.forEach((s, i) => {
//           const metres = data.distances?.[0]?.[i + 1];
//           const seconds = data.durations?.[0]?.[i + 1];
//           if (metres != null && seconds != null) next[s.id] = { km: metres / 1000, minutes: Math.ceil(seconds / 60) };
//         });
//         setTrips(next);
//       })
//       .catch(() => setTrips({}));
//   }, [coords?.latitude, coords?.longitude, stations]);

//   const openStation = (id: string, tab?: string) =>
//     router.push({ pathname: '/station/[id]', params: tab ? { id, tab } : { id } });

//   return (
//     <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
//       <View style={styles.header}>
//         <View style={[styles.logo, { backgroundColor: green }]}>
//           <Ionicons name="flash" size={18} color="#fff" />
//         </View>
//         <ThemedText style={styles.title}>Saved</ThemedText>
//         <Pressable onPress={() => router.push('/search')}>
//           <Ionicons name="search-outline" size={28} color={text} />
//         </Pressable>
//       </View>

//       <FlatList
//         data={stations}
//         keyExtractor={(item) => item.id}
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={styles.list}
//         ListEmptyComponent={loading ? null : (
//           <View style={styles.empty}>
//             <Ionicons name="bookmark-outline" size={60} color={line} />
//             <ThemedText style={styles.name}>No saved stations yet</ThemedText>
//             <ThemedText style={styles.emptyText}>Tap the bookmark icon on a station to save it here.</ThemedText>
//           </View>
//         )}
//         renderItem={({ item }) => {
//           const rating = Number(item.rating) || 0;
//           const status = item.status === 'available' ? 'Available' : item.status === 'in_use' ? 'In Use' : 'Unavailable';
//           const trip = trips[item.id];
//           return (
//             <View style={[styles.card, { backgroundColor: cardBg, borderColor: line }]}>
//               <View style={styles.cardHeader}>
//                 <View style={{ flex: 1 }}>
//                   <ThemedText style={styles.name} numberOfLines={1}>{item.name}</ThemedText>
//                   <ThemedText style={styles.muted} numberOfLines={1}>{item.city}, {item.address}</ThemedText>
//                 </View>
//                 <Pressable
//                   style={[styles.directionBtn, { backgroundColor: green }]}
//                   onPress={() => router.push({ pathname: '/directions/[id]', params: { id: item.id } })}
//                 >
//                   <Ionicons name="navigate" size={24} color="#fff" />
//                 </Pressable>
//               </View>

//               <View style={styles.row}>
//                 <ThemedText style={styles.bold}>{rating.toFixed(1)}</ThemedText>
//                 {[1, 2, 3, 4, 5].map((i) => (
//                   <Ionicons key={i} size={17} color="#FF9B21"
//                     name={rating >= i - 0.25 ? 'star' : rating >= i - 0.75 ? 'star-half' : 'star-outline'} />
//                 ))}
//                 <ThemedText style={styles.muted}>({item.review_count} reviews)</ThemedText>
//               </View>

//               <View style={[styles.row, styles.meta]}>
//                 <View style={[styles.statusPill, { backgroundColor: status === 'Available' ? green : '#F9595F' }]}>
//                   <ThemedText style={styles.statusText}>{status}</ThemedText>
//                 </View>
//                 {trip && (
//                   <>
//                     <ThemedText style={styles.muted}>{trip.km.toFixed(1)} km</ThemedText>
//                     <ThemedText style={styles.muted}>{trip.minutes} mins</ThemedText>
//                   </>
//                 )}
//               </View>

//               {item.charger_count > 0 && (
//                 <Pressable style={[styles.chargers, { borderTopColor: line }]} onPress={() => openStation(item.id, 'Chargers')}>
//                   <View style={styles.plugs}>
//                     {PLUGS.slice(0, item.charger_count).map((name) => (
//                       <MaterialCommunityIcons key={name} name={name} size={24} color="#777" />
//                     ))}
//                   </View>
//                   <ThemedText style={[styles.bold, { color: green }]}>
//                     {item.charger_count} {item.charger_count === 1 ? 'charger' : 'chargers'}
//                   </ThemedText>
//                   <Ionicons name="chevron-forward" size={18} color={green} />
//                 </Pressable>
//               )}

//               <View style={[styles.actions, { borderTopColor: line }]}>
//                 <Pressable style={[styles.btn, { borderColor: green }]} onPress={() => openStation(item.id)}>
//                   <ThemedText style={[styles.bold, { color: green }]}>View</ThemedText>
//                 </Pressable>
//                 <Pressable style={[styles.btn, { borderColor: green, backgroundColor: green }]}>
//                   <ThemedText style={[styles.bold, { color: '#fff' }]}>Book</ThemedText>
//                 </Pressable>
//               </View>
//             </View>
//           );
//         }}
//       />
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, marginBottom: 16 },
//   logo: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
//   title: { flex: 1, fontSize: 24, lineHeight: 30, fontWeight: '700' },
//   list: { paddingHorizontal: 20, paddingBottom: 20, gap: 18 },
//   empty: { alignItems: 'center', gap: 12, marginTop: 80, paddingHorizontal: 30 },
//   emptyText: { textAlign: 'center', opacity: 0.6 },
//   card: { borderRadius: 20, borderWidth: 1, padding: 18 },
//   cardHeader: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
//   name: { fontSize: 18, fontWeight: '700' },
//   muted: { opacity: 0.6, fontSize: 14 },
//   bold: { fontWeight: '700', fontSize: 14 },
//   directionBtn: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', elevation: 4 },
//   row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
//   meta: { gap: 14, marginTop: 14, marginBottom: 14 },
//   statusPill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
//   statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
//   chargers: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, paddingVertical: 12 },
//   plugs: { flex: 1, flexDirection: 'row', gap: 8 },
//   actions: { flexDirection: 'row', gap: 12, borderTopWidth: 1, paddingTop: 14 },
//   btn: { flex: 1, height: 46, borderRadius: 23, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
// });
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
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, marginBottom: 16 },
  logo: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 22, lineHeight: 28, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 20, gap: 16 },
  empty: { alignItems: 'center', gap: 12, marginTop: 80, paddingHorizontal: 30 },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptyText: { textAlign: 'center', opacity: 0.6 },
});