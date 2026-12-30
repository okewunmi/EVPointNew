// import React, { useEffect, useRef, useState } from 'react';
// import { Image, Pressable, StyleSheet, View } from 'react-native';
// import MapView, { Marker, Polyline } from 'react-native-maps';
// import * as Location from 'expo-location';
// import { router, useLocalSearchParams } from 'expo-router';
// import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { ThemedView } from '@/components/ThemedView';
// import { ThemedText } from '@/components/ThemedText';
// import EnableLocationModal from '@/components/EnableLocationModal';
// import { useLocationPermission } from '@/hooks/useLocationPermission';
// import { useThemeColor } from '@/hooks/useThemeColor';
// import { getStationDetail } from '@/lib/supabase';
// import { getRoute, LatLng } from '@/lib/route';

// export default function DirectionsScreen() {
//   const { id } = useLocalSearchParams<{ id: string }>();
//   const { coords, showModal, setShowModal, requestPermission } = useLocationPermission();
//   const [station, setStation] = useState<any>(null);
//   const [route, setRoute] = useState<Awaited<ReturnType<typeof getRoute>> | null>(null);
//   const [driving, setDriving] = useState(false);
//   const [position, setPosition] = useState<(LatLng & { heading: number }) | null>(null);
//   const [error, setError] = useState('');
//   const mapRef = useRef<MapView>(null);
//   const insets = useSafeAreaInsets();
//   const green = useThemeColor({}, 'button');
//   const text = useThemeColor({}, 'text');
//   const me = position ?? coords;

//   useEffect(() => {
//     if (id) getStationDetail(id).then(({ data }) => setStation(data));
//   }, [id]);

//   useEffect(() => {
//     if (!coords || !station) return;
//     getRoute(coords, station)
//       .then(setRoute)
//       .catch(() => setError('Could not load the route. Check your connection, then go back and try again.'));
//   }, [coords?.latitude, coords?.longitude, station]);

//   const fit = () =>
//     route && mapRef.current?.fitToCoordinates(route.points, {
//       edgePadding: { top: 120, right: 60, bottom: 80, left: 60 },
//       animated: true,
//     });

//   useEffect(() => { fit(); }, [route]);

//   // Follow the user while driving
//   useEffect(() => {
//     if (!driving) return;
//     let sub: Location.LocationSubscription | undefined;
//     let stopped = false;
//     Location.watchPositionAsync(
//       { accuracy: Location.Accuracy.High, distanceInterval: 5 },
//       ({ coords: c }) => {
//         const next = { latitude: c.latitude, longitude: c.longitude, heading: c.heading ?? 0 };
//         setPosition(next);
//         mapRef.current?.animateCamera({ center: next, zoom: 17 });
//       }
//     ).then((s) => (stopped ? s.remove() : (sub = s)));
//     return () => { stopped = true; sub?.remove(); };
//   }, [driving]);

//   const recenter = () => {
//     if (!me) return requestPermission();
//     if (driving) mapRef.current?.animateCamera({ center: me, zoom: 17 });
//     else fit();
//   };

//   if (!station) return <ThemedView style={{ flex: 1 }} />;

//   return (
//     <ThemedView style={{ flex: 1 }}>
//       {!driving && (
//         <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
//           <Pressable onPress={() => router.back()}>
//             <Ionicons name="arrow-back" size={26} color={text} />
//           </Pressable>
//           <ThemedText style={styles.title}>Get Direction</ThemedText>
//         </View>
//       )}

//       <View style={{ flex: 1 }}>
//         <MapView
//           ref={mapRef}
//           style={StyleSheet.absoluteFill}
//           initialRegion={{ latitude: station.latitude, longitude: station.longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
//           onMapReady={fit}
//           showsPointsOfInterests={false}
//           toolbarEnabled={false}
//         >
//           {route && <Polyline coordinates={route.points} strokeColor={green} strokeWidth={6} />}
//           <Marker key={route ? 'eta' : 'pin'} coordinate={station} anchor={{ x: 0.5, y: 1 }}>
//             <View style={{ alignItems: 'center', width: 150 }}>
//               {route && !driving && (
//                 <View style={[styles.bubble, { backgroundColor: green }]}>
//                   <ThemedText style={styles.bubbleText}>{route.km.toFixed(1)} km ({route.minutes} mins)</ThemedText>
//                 </View>
//               )}
//               <View style={[styles.pin, { backgroundColor: green }]}>
//                 <MaterialCommunityIcons name="ev-station" size={22} color="#fff" />
//               </View>
//             </View>
//           </Marker>
//           {me && (
//             <Marker coordinate={me} anchor={{ x: 0.5, y: 0.5 }} flat rotation={driving ? position?.heading ?? 0 : 0}>
//               {driving ? (
//                 <View style={[styles.pin, { backgroundColor: '#F9595F' }]}>
//                   <Ionicons name="navigate" size={22} color="#fff" style={{ transform: [{ rotate: '-45deg' }] }} />
//                 </View>
//               ) : (
//                 <Image source={require('@/assets/images/current-location.png')} style={styles.avatar} />
//               )}
//             </Marker>
//           )}
//         </MapView>

//         {driving && (
//           <Pressable style={[styles.back, { top: insets.top + 12 }]} onPress={() => setDriving(false)}>
//             <Ionicons name="chevron-back" size={24} color="#111" />
//           </Pressable>
//         )}
//         <Pressable style={[styles.fab, { backgroundColor: green }]} onPress={recenter}>
//           <Ionicons name="locate" size={24} color="#fff" />
//         </Pressable>
//       </View>

//       {!driving && (
//         <View style={{ padding: 20, paddingBottom: insets.bottom + 16 }}>
//           {!!error && <ThemedText style={styles.error}>{error}</ThemedText>}
//           <Pressable
//             style={[styles.start, { backgroundColor: green, opacity: route ? 1 : 0.5 }]}
//             disabled={!route}
//             onPress={() => setDriving(true)}
//           >
//             <ThemedText style={styles.startText}>Start</ThemedText>
//           </Pressable>
//         </View>
//       )}

//       <EnableLocationModal visible={showModal} onEnable={requestPermission} onCancel={() => setShowModal(false)} />
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20, paddingBottom: 16 },
//   title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
//   bubble: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18, borderBottomLeftRadius: 4, marginBottom: 4 },
//   bubbleText: { color: '#fff', fontSize: 13, fontWeight: '600' },
//   pin: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
//   avatar: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, borderColor: '#fff' },
//   back: { position: 'absolute', left: 16, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 4 },
//   fab: { position: 'absolute', right: 16, bottom: 20, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', elevation: 4 },
//   error: { textAlign: 'center', marginBottom: 8 },
//   start: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
//   startText: { color: '#fff', fontWeight: '700', fontSize: 16 },
// });

import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DARK_MAP_STYLE } from '@/constants/MapStyle';
import { useAppTheme } from '@/context/ThemeContext';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import EnableLocationModal from '@/components/EnableLocationModal';
import { useLocationPermission } from '@/hooks/useLocationPermission';
import { useThemeColor } from '@/hooks/useThemeColor';
import { getStationDetail } from '@/lib/supabase';
import { getRoute, LatLng } from '@/lib/route';

export default function DirectionsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coords, showModal, setShowModal, requestPermission } = useLocationPermission();
  const [station, setStation] = useState<any>(null);
  const [route, setRoute] = useState<Awaited<ReturnType<typeof getRoute>> | null>(null);
  const [driving, setDriving] = useState(false);
  const [position, setPosition] = useState<(LatLng & { heading: number }) | null>(null);
  const [error, setError] = useState('');
  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();
  const { theme } = useAppTheme();
  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const me = position ?? coords;

  useEffect(() => {
    if (id) getStationDetail(id).then(({ data }) => setStation(data));
  }, [id]);

  useEffect(() => {
    if (!coords || !station) return;
    getRoute(coords, station)
      .then(setRoute)
      .catch(() => setError('Could not load the route. Check your connection, then go back and try again.'));
  }, [coords?.latitude, coords?.longitude, station]);

  const fit = () =>
    route && mapRef.current?.fitToCoordinates(route.points, {
      edgePadding: { top: 120, right: 60, bottom: 80, left: 60 },
      animated: true,
    });

  useEffect(() => { fit(); }, [route]);

  // Follow the user while driving
  useEffect(() => {
    if (!driving) return;
    let sub: Location.LocationSubscription | undefined;
    let stopped = false;
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 5 },
      ({ coords: c }) => {
        const next = { latitude: c.latitude, longitude: c.longitude, heading: c.heading ?? 0 };
        setPosition(next);
        mapRef.current?.animateCamera({ center: next, zoom: 17 });
      }
    ).then((s) => (stopped ? s.remove() : (sub = s)));
    return () => { stopped = true; sub?.remove(); };
  }, [driving]);

  const recenter = () => {
    if (!me) return requestPermission();
    if (driving) mapRef.current?.animateCamera({ center: me, zoom: 17 });
    else fit();
  };

  if (!station) return <ThemedView style={{ flex: 1 }} />;

  return (
    <ThemedView style={{ flex: 1 }}>
      {!driving && (
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color={text} />
          </Pressable>
          <ThemedText style={styles.title}>Get Direction</ThemedText>
        </View>
      )}

      <View style={{ flex: 1 }}>
        <MapView
          key={theme}
          ref={mapRef}
          userInterfaceStyle={theme}
          customMapStyle={theme === 'dark' ? DARK_MAP_STYLE : []}
          style={StyleSheet.absoluteFill}
          initialRegion={{ latitude: station.latitude, longitude: station.longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }}
          onMapReady={fit}
          showsPointsOfInterests={false}
          toolbarEnabled={false}
        >
          {route && <Polyline coordinates={route.points} strokeColor={green} strokeWidth={6} />}
          <Marker key={route ? 'eta' : 'pin'} coordinate={station} anchor={{ x: 0.5, y: 1 }}>
            <View style={{ alignItems: 'center', width: 150 }}>
              {route && !driving && (
                <View style={[styles.bubble, { backgroundColor: green }]}>
                  <ThemedText style={styles.bubbleText}>{route.km.toFixed(1)} km ({route.minutes} mins)</ThemedText>
                </View>
              )}
              <View style={[styles.pin, { backgroundColor: green }]}>
                <MaterialCommunityIcons name="ev-station" size={22} color="#fff" />
              </View>
            </View>
          </Marker>
          {me && (
            <Marker coordinate={me} anchor={{ x: 0.5, y: 0.5 }} flat rotation={driving ? position?.heading ?? 0 : 0}>
              {driving ? (
                <View style={[styles.pin, { backgroundColor: '#F9595F' }]}>
                  <Ionicons name="navigate" size={22} color="#fff" style={{ transform: [{ rotate: '-45deg' }] }} />
                </View>
              ) : (
                <Image source={require('@/assets/images/current-location.png')} style={styles.avatar} />
              )}
            </Marker>
          )}
        </MapView>

        {driving && (
          <Pressable style={[styles.back, { top: insets.top + 12 }]} onPress={() => setDriving(false)}>
            <Ionicons name="chevron-back" size={24} color="#111" />
          </Pressable>
        )}
        <Pressable style={[styles.fab, { backgroundColor: green }]} onPress={recenter}>
          <Ionicons name="locate" size={24} color="#fff" />
        </Pressable>
      </View>

      {!driving && (
        <View style={{ padding: 20, paddingBottom: insets.bottom + 16 }}>
          {!!error && <ThemedText style={styles.error}>{error}</ThemedText>}
          <Pressable
            style={[styles.start, { backgroundColor: green, opacity: route ? 1 : 0.5 }]}
            disabled={!route}
            onPress={() => setDriving(true)}
          >
            <ThemedText style={styles.startText}>Start</ThemedText>
          </Pressable>
        </View>
      )}

      <EnableLocationModal visible={showModal} onEnable={requestPermission} onCancel={() => setShowModal(false)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  bubble: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 18, borderBottomLeftRadius: 4, marginBottom: 4 },
  bubbleText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  pin: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatar: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, borderColor: '#fff' },
  back: { position: 'absolute', left: 16, width: 48, height: 48, borderRadius: 24, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 4 },
  fab: { position: 'absolute', right: 16, bottom: 20, width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  error: { textAlign: 'center', marginBottom: 8 },
  start: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  startText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});