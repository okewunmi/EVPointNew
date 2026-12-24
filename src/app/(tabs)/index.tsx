// import React, { useState, useEffect, useRef } from 'react';
// import { Pressable, StyleSheet, View, FlatList, Image } from 'react-native';
// import MapView, { Marker } from 'react-native-maps';
// import { router } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
// import { ThemedView } from '@/components/ThemedView';
// import { ThemedText } from '@/components/ThemedText';
// import { useThemeColor } from '@/hooks/useThemeColor';
// import { getNearbyStations } from '@/lib/supabase';
// import { getDistanceKm } from '@/lib/geo';
// import { useLocationPermission } from '@/hooks/useLocationPermission';
// import EnableLocationModal from '@/components/EnableLocationModal';
// import StationPreviewCard from '@/components/StationPreviewCard';

// type Station = {
//   id: string;
//   name: string;
//   address: string;
//   city: string;
//   status: string;
//   latitude: number;
//   longitude: number;
//   rating: number;
//   review_count: number;
// };

// const REGIONS = {
//   Lagos: { latitude: 6.5244, longitude: 3.3792, latitudeDelta: 0.4, longitudeDelta: 0.4 },
//   Abuja: { latitude: 9.0765, longitude: 7.3986, latitudeDelta: 0.3, longitudeDelta: 0.3 },
// };
// const DEFAULT_REGION = REGIONS.Lagos;

// export default function HomeScreen() {
//   const [stations, setStations] = useState<Station[]>([]);
//   const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
//   const [selectedStation, setSelectedStation] = useState<Station | null>(null);
//   const mapRef = useRef<MapView>(null);

//   const { showModal, setShowModal, coords, requestPermission } = useLocationPermission();

//   const cardBg = useThemeColor({}, 'card');
//   const buttonColor = useThemeColor({}, 'button');
//   const borderColor = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

//   useEffect(() => {
//     getNearbyStations().then(({ data }) => setStations(data ?? []));
//   }, []);

//   useEffect(() => {
//   if (coords) recenterMap();
// }, [coords]);

//   const region = coords
//     ? { latitude: coords.latitude, longitude: coords.longitude, latitudeDelta: 0.05, longitudeDelta: 0.05 }
//     : DEFAULT_REGION;

//   const recenterMap = () => {
//     if (coords && mapRef.current) {
//       mapRef.current.animateToRegion({ ...coords, latitudeDelta: 0.02, longitudeDelta: 0.02 });
//     }
//   };

//   return (
//     <ThemedView style={styles.container}>
//       {viewMode === 'map' ? (
//         <>
//           <MapView ref={mapRef} style={StyleSheet.absoluteFill} initialRegion={region}>
//             {coords && (
//               <Marker coordinate={coords}>
//                 <View style={styles.userAvatarWrap}>
//                   <Image source={require('@/assets/images/icon.png')} style={styles.userAvatar} />
//                 </View>
//               </Marker>
//             )}
//             {stations.map((station) => (
//               <Marker
//                 key={station.id}
//                 coordinate={{ latitude: station.latitude, longitude: station.longitude }}
//                 onPress={() => setSelectedStation(station)}
//               >
//                 <View
//                   style={[
//                     styles.pin,
//                     { backgroundColor: station.status === 'available' ? buttonColor : '#E53935' },
//                   ]}
//                 >
//                   <Ionicons name="flash" size={16} color="#fff" />
//                 </View>
//               </Marker>
//             ))}
//           </MapView>

//           <View style={styles.searchOverlay}>
//             <Pressable style={[styles.searchBox, { backgroundColor: cardBg }]} onPress={() => router.push('/search')}>
            
//               <Ionicons name="search" size={20} color="#999" />
//               <ThemedText style={{ marginLeft: 8, opacity: 0.5 }}>Search station</ThemedText>
//             </Pressable>
//             <Pressable style={[styles.iconBtn, { backgroundColor: cardBg }]} onPress={() => router.push('/filter')}>
//               <Ionicons name="options-outline" size={22} color={buttonColor} />
//             </Pressable>
//           </View>
// {/* <View style={{ position: 'absolute', top: 115, left: 16, flexDirection: 'row', gap: 8 }}>
//   {(['Lagos', 'Abuja'] as const).map((name) => (
//     <Pressable
//       key={name}
//       style={{ backgroundColor: cardBg, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 }}
//       onPress={() => mapRef.current?.animateToRegion(REGIONS[name])}
//     >
//       <ThemedText>{name}</ThemedText>
//     </Pressable>
//   ))}
// </View> */}

//           <View style={styles.mapControls}>
//             <Pressable style={[styles.controlBtn, { backgroundColor: buttonColor }]} onPress={() => setViewMode('list')}>
//               <Ionicons name="list" size={20} color="#fff" />
//             </Pressable>
//             <Pressable style={[styles.controlBtn, { backgroundColor: buttonColor }]} onPress={() => router.push('/route-planner')}>
//               <Ionicons name="git-network-outline" size={20} color="#fff" />
//             </Pressable>
//             <Pressable style={[styles.controlBtn, { backgroundColor: buttonColor }]} onPress={recenterMap}>
//               <Ionicons name="locate" size={20} color="#fff" />
//             </Pressable>
//           </View>

//           {selectedStation && (
//             <View style={styles.previewWrap}>
//               <StationPreviewCard
//                 station={selectedStation}
//                 distanceKm={coords ? getDistanceKm(coords.latitude, coords.longitude, selectedStation.latitude, selectedStation.longitude) : undefined}
//                 etaMin={7}
//                 onClose={() => setSelectedStation(null)}
//               />
//             </View>
//           )}
//         </>
//       ) : (
//         <View style={styles.listContainer}>
//           <View style={styles.searchRow}>
//             <Pressable style={[styles.searchBox, { backgroundColor: cardBg, flex: 1 }]} onPress={() => router.push('/search')}>
//               <Ionicons name="search" size={20} color="#999" />
//               <ThemedText style={{ marginLeft: 8, opacity: 0.5 }}>Search station</ThemedText>
//             </Pressable>
//             <Pressable style={[styles.iconBtn, { backgroundColor: cardBg }]} onPress={() => setViewMode('map')}>
//               <Ionicons name="map-outline" size={22} color={buttonColor} />
//             </Pressable>
//           </View>

//           <FlatList
//             data={stations}
//             keyExtractor={(item) => item.id}
//             renderItem={({ item }) => (
//               <Pressable
//                 style={[styles.row, { borderBottomColor: borderColor }]}
//                 onPress={() => router.push({ pathname: '/station/[id]', params: { id: item.id } })}
//               >
//                 <View style={[styles.rowPin, { backgroundColor: item.status === 'available' ? buttonColor : '#E53935' }]}>
//                   <Ionicons name="flash" size={18} color="#fff" />
//                 </View>
//                 <View style={{ flex: 1 }}>
//                   <ThemedText style={styles.stationName}>{item.name}</ThemedText>
//                   <ThemedText style={styles.stationAddress}>{item.city}, {item.address}</ThemedText>
//                 </View>
//                 <Ionicons name="chevron-forward" size={20} />
//               </Pressable>
//             )}
//           />
//         </View>
//       )}

//       <EnableLocationModal visible={showModal} onEnable={requestPermission} onCancel={() => setShowModal(false)} />
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1
//   },
//   searchOverlay: {
//     position: 'absolute',
//     top: 50,
//     left: 16,
//     right: 16,
//     flexDirection: 'row',
//     gap: 10,
  
//   },
//   searchRow: {
//     flexDirection: 'row',
//     gap: 10,
//     paddingTop: 50,
//     paddingHorizontal: 16,
//     marginBottom: 16,

//   },
//   searchBox: {
//     flex: 1,
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderRadius: 12,
//     paddingHorizontal: 14,
//     paddingVertical: 14,
    
    
//   },
//   iconBtn: {
//     width: 52,
//     height: 52,
//     borderRadius: 12,
//     alignItems: 'center',
//     justifyContent: 'center'
//   },
//   pin: {
//     width: 34,
//     height: 34,
//     borderRadius: 17,
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 2,
//     borderColor: '#fff'
//   },
//   userAvatarWrap: {
//     width: 46,
//     height: 46,
//     borderRadius: 23,
//     borderWidth: 3,
//     borderColor: '#fff',
//     overflow: 'hidden',
//   },
//   userAvatar: {
//     width: '100%',
//     height: '100%'
//   },
//   mapControls: {
//     position: 'absolute',
//     bottom: 100,
//     right: 16,
//     gap: 10
//   },
//   controlBtn: {
//     width: 46,
//     height: 46,
//     borderRadius: 23,
//     alignItems: 'center',
//     justifyContent: 'center'
//   },
//   previewWrap: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0
//   },
//   listContainer: { 
//     flex: 1, 
//     paddingHorizontal: 16 
//   },
//   row: { 
//     flexDirection: 'row', 
//     alignItems: 'center', 
//     gap: 12, 
//     paddingVertical: 14, 
//     borderBottomWidth: 1 
//   },
//   rowPin: { 
//     width: 44, 
//     height: 44, 
//     borderRadius: 22, 
//     alignItems: 'center', 
//     justifyContent: 'center' 
//   },
//   stationName: { 
//     fontWeight: '700', 
//     fontSize: 15 
//   },
//   stationAddress: { 
//     opacity: 0.6, 
//     fontSize: 13, 
//     marginTop: 2 
//   },
// });







import React, { useState, useEffect, useRef } from 'react';
import { Platform, Pressable, StyleSheet, View, FlatList, Image } from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { getNearbyStations } from '@/lib/supabase';
import { getDistanceKm } from '@/lib/geo';
import { useLocationPermission } from '@/hooks/useLocationPermission';
import EnableLocationModal from '@/components/EnableLocationModal';
import StationPreviewCard from '@/components/StationPreviewCard';

type Station = {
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

// Used only until the user's location is known
const DEFAULT_REGION = { latitude: 6.5244, longitude: 3.3792, latitudeDelta: 0.2, longitudeDelta: 0.2 };

// Shows roads and street names, hides shops, landmarks and transit (Google Maps)
const ROADS_ONLY_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#cbffe3' }] },
  // { elementType: 'geometry', stylers: [{ color: '#e0ffef' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', stylers: [{ visibility: 'off' }] },
  { featureType: 'landscape.man_made', elementType: 'geometry.stroke', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9AA5A0' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#C5E8F0' }] },
];

const RED = '#F9595F';

function StationPin({ color }: { color: string }) {
  return (
    <View style={styles.pinWrap}>
      <View style={[styles.pinTail, { backgroundColor: color }]} />
      <View style={[styles.pinHead, { backgroundColor: color }]}>
        <MaterialCommunityIcons name="ev-station" size={22} color="#fff" />
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const [stations, setStations] = useState<Station[]>([]);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('list');
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();

  const { showModal, setShowModal, coords, requestPermission } = useLocationPermission();

  const background = useThemeColor({}, 'background');
  const fieldBg = useThemeColor({}, 'card');
  const green = useThemeColor({}, 'button');
  const borderColor = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

  useEffect(() => {
    getNearbyStations().then(({ data }) => setStations(data ?? []));
  }, []);

  const distanceTo = (s: Station) =>
    coords ? getDistanceKm(coords.latitude, coords.longitude, s.latitude, s.longitude) : undefined;

  // Nearest first once we know where the user is
  const sortedStations = coords
    ? [...stations].sort((a, b) => distanceTo(a)! - distanceTo(b)!)
    : stations;

  const recenterMap = () => {
    if (!coords) {
      requestPermission();
      return;
    }
    mapRef.current?.animateToRegion({ ...coords, latitudeDelta: 0.02, longitudeDelta: 0.02 });
  };

  // The location can arrive after the map has loaded
  useEffect(() => {
    if (coords) recenterMap();
  }, [coords]);

  const AMBER = '#F5A623';

const pinColor = (s: Station) =>
  s.status === 'available' ? green : s.status === 'in_use' ? AMBER : RED;

  const searchBar = (
    <View style={styles.searchRow}>
      <Pressable style={[styles.searchBox, { backgroundColor: fieldBg }]} onPress={() => router.push('/search')}>
        <Ionicons name="search-outline" size={20} color="#999" />
        <ThemedText style={styles.searchText}>Search station</ThemedText>
      </Pressable>
      <Pressable style={[styles.filterBtn, { backgroundColor: fieldBg }]} onPress={() => router.push('/filter')}>
        <Ionicons name="options-outline" size={24} color={green} />
      </Pressable>
    </View>
  );

  const fab = (icon: keyof typeof Ionicons.glyphMap, onPress: () => void) => (
    <Pressable style={[styles.fab, { backgroundColor: green }]} onPress={onPress}>
      <Ionicons name={icon} size={24} color="#fff" />
    </Pressable>
  );

  return (
    <ThemedView style={styles.container}>
      {viewMode === 'map' ? (
        <>
          <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFill}
            initialRegion={coords ? { ...coords, latitudeDelta: 0.02, longitudeDelta: 0.02 } : DEFAULT_REGION}
            customMapStyle={Platform.OS === 'android' ? ROADS_ONLY_STYLE : undefined}
            showsPointsOfInterests={false}
            showsBuildings={false}
            toolbarEnabled={false}
          >
            {coords && (
              <>
                <Circle center={coords} radius={650} strokeWidth={0} fillColor="rgba(1,183,99,0.10)" />
                <Circle center={coords} radius={300} strokeWidth={0} fillColor="rgba(1,183,99,0.12)" />
                <Marker coordinate={coords} anchor={{ x: 0.5, y: 0.5 }}>
                  <View style={styles.avatarWrap}>
                    <Image source={require('@/assets/images/current-location.png')} style={styles.avatar} />
                    
                  </View>
                </Marker>
              </>
            )}
            {stations.map((station) => (
              <Marker
                key={station.id}
                coordinate={{ latitude: station.latitude, longitude: station.longitude }}
                anchor={{ x: 0.5, y: 1 }}
                onPress={() => setSelectedStation(station)}
              >
                <StationPin color={pinColor(station)} />
              </Marker>
            ))}
          </MapView>

          <View style={[styles.searchCard, { top: insets.top + 12, backgroundColor: background }]}>
            {searchBar}
          </View>

          {/* {selectedStation ? (
            <View style={styles.previewWrap}>
              <StationPreviewCard
                station={selectedStation}
                distanceKm={distanceTo(selectedStation)}
                etaMin={7}
                onClose={() => setSelectedStation(null)}
              />
            </View>
          ) : (
            <View style={styles.fabRow}>
              {fab('list', () => setViewMode('list'))}
              {fab('git-network-outline', () => router.push('/route-planner'))}
              {fab('locate', recenterMap)}
            </View>
          )} */}

          <View style={styles.bottomArea}>
            <View style={styles.mapFabRow}>
              {fab('list', () => setViewMode('list'))}
              {fab('git-network-outline', () => router.push('/route-planner'))}
              {fab('locate', recenterMap)}
            </View>

            {selectedStation && (
              <StationPreviewCard
                station={selectedStation}
                distanceKm={distanceTo(selectedStation)}
                onDirections={() => router.push({ pathname: '/directions/[id]', params: { id: selectedStation.id } })}
                onClose={() => setSelectedStation(null)}
              />
            )}
          </View>
        </>
      ) : (
        <View style={[styles.listContainer, { paddingTop: insets.top + 16 }]}>
          {searchBar}
          <FlatList
            data={sortedStations}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingTop: 8, paddingBottom: 90 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={<ThemedText style={styles.empty}>No stations to show yet</ThemedText>}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.row, { borderBottomColor: borderColor }]}
                onPress={() => router.push({ pathname: '/station/[id]', params: { id: item.id } })}
              >
                <StationPin color={pinColor(item)} />
                <View style={{ flex: 1 }}>
                  <ThemedText style={styles.stationName} numberOfLines={1}>{item.name}</ThemedText>
                  <ThemedText style={styles.stationAddress} numberOfLines={1}>{item.city}, {item.address}</ThemedText>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#777" />
              </Pressable>
            )}
          />
          <View style={styles.fabRow}>
            {fab('map', () => setViewMode('map'))}
            {fab('git-network-outline', () => router.push('/route-planner'))}
          </View>
        </View>
      )}

      <EnableLocationModal visible={showModal} onEnable={requestPermission} onCancel={() => setShowModal(false)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    padding: 8,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  searchRow: { flexDirection: 'row', gap: 10 },
  searchBox: {
    flex: 1,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  searchText: { 
    marginLeft: 10, 
    opacity: 0.5 
  },
  filterBtn: { 
    width: 52,
     height: 52, 
     borderRadius: 14, 
     alignItems: 'center', 
     justifyContent: 'center' 
    },
  pinWrap: { 
    width: 44, 
    height: 52, 
    alignItems: 'center' 
  },
  pinHead: { 
    width: 44, 
    height: 44, 
    borderRadius: 22, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  pinTail: { 
    position: 'absolute',
    bottom: 5, 
    width: 18, 
    height: 18, 
    transform: [{ rotate: '45deg' }] 
  },
  avatarWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: '#fff',
    overflow: 'hidden',
  },
  avatar: { 
    width: '100%', 
    height: '100%' 
  },
  fabRow: { 
    position: 'absolute', 
    right: 16, 
    bottom: 20, 
    flexDirection: 'row', 
    gap: 12 
  },
  fab: { 
    width: 52, 
    height: 52, 
    borderRadius: 26, 
    alignItems: 'center', 
    justifyContent: 'center', 
    elevation: 4 
  },
  previewWrap: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0 
  },
  listContainer: { 
    flex: 1, 
    paddingHorizontal: 16 
  },
  row: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 16, 
    paddingVertical: 14, 
    borderBottomWidth: 1 
  },
  stationName: { 
    fontWeight: '700', 
    fontSize: 16 
  },
  stationAddress: { 
    opacity: 0.6, 
    fontSize: 13, 
    marginTop: 2 
  },
  empty: { 
    textAlign: 'center', 
    opacity: 0.5, 
    marginTop: 40 
  },
  bottomArea: { position: 'absolute', left: 0, right: 0, bottom: 0 },
mapFabRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, paddingHorizontal: 16, marginBottom: 16 },
});