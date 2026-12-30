import { DARK_MAP_STYLE } from '@/constants/MapStyle';
import { useAppTheme } from '@/context/ThemeContext';
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useThemeColor } from "@/hooks/useThemeColor";
import { getRoute, LatLng } from "@/lib/route";
import { getNearbyStations } from "@/lib/supabase";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Rough distance in km from a point to the route line
function kmFromRoute(p: LatLng, points: LatLng[]) {
  const kx = 111 * Math.cos((p.latitude * Math.PI) / 180);
  let best = Infinity;
  for (let i = 1; i < points.length; i++) {
    const ax = (points[i - 1].longitude - p.longitude) * kx,
      ay = (points[i - 1].latitude - p.latitude) * 111;
    const dx = (points[i].longitude - p.longitude) * kx - ax,
      dy = (points[i].latitude - p.latitude) * 111 - ay;
    const t = Math.max(
      0,
      Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)),
    );
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

export default function RouteResultScreen() {
  const { theme } = useAppTheme();
  const p = useLocalSearchParams<{
    fromLat: string;
    fromLng: string;
    toLat: string;
    toLng: string;
  }>();
  const from = { latitude: Number(p.fromLat), longitude: Number(p.fromLng) };
  const to = { latitude: Number(p.toLat), longitude: Number(p.toLng) };
  const [route, setRoute] = useState<Awaited<
    ReturnType<typeof getRoute>
  > | null>(null);
  const [stations, setStations] = useState<any[]>([]);
  const [driving, setDriving] = useState(false);
  const [me, setMe] = useState<LatLng | null>(null);
  const [message, setMessage] = useState("Finding route…");
  const mapRef = useRef<MapView>(null);
  const insets = useSafeAreaInsets();
  const green = useThemeColor({}, "button");
  const color = useThemeColor({}, "text");

  useEffect(() => {
    getRoute(from, to)
      .then(async (r) => {
        setRoute(r);
        const { data } = await getNearbyStations();
        setStations(
          (data ?? []).filter((s: any) => kmFromRoute(s, r.points) <= 1),
        );
      })
      .catch(() =>
        setMessage(
          "No driving route found. Check your connection or try other places.",
        ),
      );
  }, []);

  const fit = () =>
    route &&
    mapRef.current?.fitToCoordinates(route.points, {
      edgePadding: { top: 100, right: 60, bottom: 80, left: 60 },
      animated: true,
    });
  useEffect(() => {
    fit();
  }, [route]);

  // After Start, follow the phone's GPS
  useEffect(() => {
    if (!driving) return;
    let sub: Location.LocationSubscription | undefined;
    let stopped = false;
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 5 },
      ({ coords }) => {
        const next = { latitude: coords.latitude, longitude: coords.longitude };
        setMe(next);
        mapRef.current?.animateCamera({ center: next, zoom: 17 });
      },
    )
      .then((s) => (stopped ? s.remove() : (sub = s)))
      .catch(() => setDriving(false));
    return () => {
      stopped = true;
      sub?.remove();
    };
  }, [driving]);

  return (
    <ThemedView style={{ flex: 1 }}>
      {!driving && (
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={26} color={color} />
          </Pressable>
          <ThemedText style={styles.title}>Route Search</ThemedText>
        </View>
      )}

      <View style={{ flex: 1 }}>
        <MapView
          key={theme}
          userInterfaceStyle={theme}
          customMapStyle={theme === 'dark' ? DARK_MAP_STYLE : []}
         
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          onMapReady={fit}
          toolbarEnabled={false}
          initialRegion={{ ...from, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
        >
          {route && (
            <Polyline
              coordinates={route.points}
              strokeColor={green}
              strokeWidth={6}
            />
          )}
          <Marker coordinate={to} anchor={{ x: 0.2, y: 1 }}>
            <MaterialCommunityIcons
              name="flag-checkered"
              size={40}
              color="#111"
            />
          </Marker>
          {stations.map((s) => (
            <Marker
              key={s.id}
              coordinate={s}
              onPress={() =>
                router.push({ pathname: "/station/[id]", params: { id: s.id } })
              }
            >
              <View
                style={[
                  styles.pin,
                  {
                    backgroundColor:
                      s.status === "available" ? green : "#F9595F",
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="ev-station"
                  size={22}
                  color="#fff"
                />
              </View>
            </Marker>
          ))}
          <Marker coordinate={me ?? from} anchor={{ x: 0.5, y: 0.5 }}>
            <View
              style={[
                styles.pin,
                { backgroundColor: driving ? "#F9595F" : "#2196F3" },
              ]}
            >
              <Ionicons
                name={driving ? "car-sport" : "person"}
                size={22}
                color="#fff"
              />
            </View>
          </Marker>
        </MapView>

        {!driving && route && (
          <View style={[styles.badge, { backgroundColor: green }]}>
            <ThemedText style={styles.white}>
              {route.km.toFixed(1)} km ({route.minutes} mins) ·{" "}
              {stations.length} EV points
            </ThemedText>
          </View>
        )}
        {driving && (
          <Pressable
            style={[styles.back, { top: insets.top + 12 }]}
            onPress={() => setDriving(false)}
          >
            <Ionicons name="chevron-back" size={24} color="#111" />
          </Pressable>
        )}
        <Pressable
          style={[styles.fab, { backgroundColor: green }]}
          onPress={() =>
            driving && me
              ? mapRef.current?.animateCamera({ center: me, zoom: 17 })
              : fit()
          }
        >
          <Ionicons name="locate" size={24} color="#fff" />
        </Pressable>
      </View>

      {!driving && (
        <View style={{ padding: 20, paddingBottom: insets.bottom + 16 }}>
          <Pressable
            disabled={!route}
            onPress={() => setDriving(true)}
            style={[
              styles.start,
              { backgroundColor: green, opacity: route ? 1 : 0.5 },
            ]}
          >
            <ThemedText style={styles.white}>
              {route ? "Start" : message}
            </ThemedText>
          </Pressable>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  title: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  pin: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 14,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  white: { color: "#fff", fontWeight: "700", textAlign: "center" },
  back: {
    position: "absolute",
    left: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  fab: {
    position: "absolute",
    right: 16,
    bottom: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  start: {
    minHeight: 54,
    borderRadius: 27,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});