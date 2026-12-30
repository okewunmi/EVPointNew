import { DARK_MAP_STYLE } from '@/constants/MapStyle';
import { useAppTheme } from '@/context/ThemeContext';
import React, { useState, useEffect } from 'react';
import { ScrollView, Pressable, Image, StyleSheet, View, Share, ActivityIndicator } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useLocationPermission } from '@/hooks/useLocationPermission';
import { getStationDetail, getStationHours, getStationAmenities, isFavorited, toggleFavorite } from '@/lib/supabase';
import { getRoute } from '@/lib/route';
import ChargersTab from '@/components/station/ChargersTab';
import CheckInsTab from '@/components/station/CheckInsTab';
import ReviewsTab from '@/components/station/ReviewsTab';

const TABS = ['Info', 'Chargers', 'Check-ins', 'Reviews'] as const;

const AMENITY_ICONS: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  restrooms: 'human-male-female', 'lounge area': 'sofa', restaurant: 'silverware-fork-knife', 'wi-fi': 'wifi',
  entertainment: 'television-play', 'air for tyres': 'car-tire-alert', shops: 'storefront', maintenance: 'wrench',
};

export default function StationDetailScreen() {
  const { theme } = useAppTheme();
const { id, tab, data } = useLocalSearchParams<{ id: string; tab?: (typeof TABS)[number]; data?: string }>();
  const { user } = useAuth();
  const { coords } = useLocationPermission();
  const insets = useSafeAreaInsets();
const [station, setStation] = useState<any>(() => (data ? JSON.parse(data) : null));
  const [hours, setHours] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any[]>([]);
const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>(tab ?? 'Info');
  const [favorited, setFavorited] = useState(false);
  const [trip, setTrip] = useState<{ km: number; minutes: number } | null>(null);
  const [hoursOpen, setHoursOpen] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
const [toast, setToast] = useState('');
  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');
  const text = useThemeColor({}, 'text');
  const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');


  useEffect(() => {
    if (!id) return;
    getStationDetail(id).then(({ data }) => setStation(data));
    getStationHours(id).then(({ data }) => setHours(data ?? []));
    getStationAmenities(id).then(({ data }) => setAmenities(data ?? []));
    if (user) isFavorited(user.id, id).then(setFavorited);
  }, [id, user]);

  useEffect(() => {
    if (coords && station) getRoute(coords, station).then(setTrip).catch(() => setTrip(null));
  }, [coords?.latitude, coords?.longitude, station]);

  useEffect(() => {
  if (!toast) return;
  const timer = setTimeout(() => setToast(''), 2000);
  return () => clearTimeout(timer);
}, [toast]);

  const handleToggleFavorite = async () => {
  if (!user || !id) {
    setToast('Sign in to save stations');
    return;
  }
  await toggleFavorite(user.id, id, favorited);
  setFavorited(!favorited);
  setToast(favorited ? 'Removed from bookmarks' : 'Added to bookmarks!');
};


  if (!station) return (
  <ThemedView style={{ flex: 1, justifyContent: 'center' }}>
    <ActivityIndicator size="large" />
  </ThemedView>
);

  const status = station.status === 'available' ? 'Available' : station.status === 'in_use' ? 'In Use' : 'Unavailable';
  const rating = Number(station.rating) || 0;
  const point = { latitude: station.latitude, longitude: station.longitude };

  const roundBtn = (icon: keyof typeof Ionicons.glyphMap, onPress: () => void) => (
    <Pressable style={styles.iconCircle} onPress={onPress}>
      <Ionicons name={icon} size={22} color="#fff" />
    </Pressable>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: cardBg }}>
                    
          <Image
            source={
              station.image_url && !imageFailed
                ? { uri: station.image_url }
                : require('@/assets/images/changincar.jpg')
            }
            onError={() => setImageFailed(true)}
            style={styles.headerImage}
          />
          <View style={[styles.headerBar, { top: insets.top + 8 }]}>
            
            {roundBtn('arrow-back', () => router.back())}
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {roundBtn(favorited ? 'bookmark' : 'bookmark-outline', handleToggleFavorite)}
              {roundBtn('paper-plane-outline', () => Share.share({
                message: `${station.name}, ${station.address}\nhttps://maps.google.com/?q=${station.latitude},${station.longitude}`,
              }))}
            </View>
          </View>
          {!!toast && (
            <View style={{ position: 'absolute', top: insets.top + 70, alignSelf: 'center', backgroundColor: 'rgba(1,183,99,0.8)', borderColor: '#fff', borderWidth: 2, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12 }}>
              <ThemedText style={{ color: '#fff', fontWeight: '700' }}>{toast}</ThemedText>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <ThemedText style={styles.name}>{station.name}</ThemedText>
          <ThemedText style={styles.muted}>{station.city}, {station.address}</ThemedText>

          <View style={styles.row}>
            <ThemedText style={styles.bold}>{rating.toFixed(1)}</ThemedText>
            {[1, 2, 3, 4, 5].map((i) => (
              <Ionicons key={i} size={17} color="#FF9B21"
                name={rating >= i - 0.25 ? 'star' : rating >= i - 0.75 ? 'star-half' : 'star-outline'} />
            ))}
            <ThemedText style={styles.muted}>({station.review_count} reviews)</ThemedText>
          </View>

          <View style={[styles.row, { gap: 14 }]}>
            <View style={[styles.statusPill, { backgroundColor: status === 'Available' ? green : '#F9595F' }]}>
              <ThemedText style={styles.statusText}>{status}</ThemedText>
            </View>
            {trip && (
              <>
                <ThemedText style={styles.muted}>{trip.km.toFixed(1)} km</ThemedText>
                <ThemedText style={styles.muted}>{trip.minutes} mins</ThemedText>
              </>
            )}
          </View>

          <View style={[styles.actionRow, { borderColor: line }]}>
            <Pressable style={[styles.pill, { backgroundColor: green, borderColor: green }]}
              onPress={() => router.push({ pathname: '/directions/[id]', params: { id } })}>
              <Ionicons name="navigate" size={16} color="#fff" />
              <ThemedText style={[styles.bold, { color: '#fff' }]}>Get Direction</ThemedText>
            </Pressable>
            <Pressable style={[styles.pill, { borderColor: green }]} onPress={() => router.push('/route-planner')}>
              <ThemedText style={[styles.bold, { color: green }]}>Route Planner</ThemedText>
            </Pressable>
          </View>

          <View style={[styles.tabRow, { borderBottomColor: line }]}>
            {TABS.map((tab) => (
              <Pressable key={tab} onPress={() => setActiveTab(tab)}
                style={[styles.tab, { borderBottomColor: activeTab === tab ? green : 'transparent' }]}>
                <ThemedText style={activeTab === tab ? [styles.bold, { color: green }] : styles.muted}>{tab}</ThemedText>
              </Pressable>
            ))}
          </View>

          {activeTab === 'Info' && (
            <View>
              <ThemedText style={styles.section}>About</ThemedText>
              <ThemedText style={styles.about} numberOfLines={expanded ? undefined : 4}>{station.about}</ThemedText>
              {station.about?.length > 160 && (
                <Pressable onPress={() => setExpanded(!expanded)}>
                  <ThemedText style={{ color: green }}>{expanded ? 'Show less' : 'Read more...'}</ThemedText>
                </Pressable>
              )}

              <View style={[styles.card, { borderColor: line, marginTop: 16 }]}>
                {[['Parking', station.parking_type], ['Cost', station.cost_info]].map(([label, value]) => (
                  <View key={label} style={styles.infoRow}>
                    <ThemedText style={styles.muted}>{label}</ThemedText>
                    <ThemedText style={styles.bold}>{value}</ThemedText>
                  </View>
                ))}
              </View>

              {hours.length > 0 && (
                <View style={[styles.card, { borderColor: line }]}>
                  <Pressable style={styles.infoRow} onPress={() => setHoursOpen(!hoursOpen)}>
                    <ThemedText style={[styles.bold, { color: green }]}>
                      {station.open_24_hours ? 'Open 24 hours' : 'Hours'}
                    </ThemedText>
                    <Ionicons name={hoursOpen ? 'chevron-up' : 'chevron-down'} size={18} color={text} />
                  </Pressable>
                  {hoursOpen && hours.map((h) => (
                    <View key={h.id} style={styles.infoRow}>
                      <ThemedText>{h.day_of_week}</ThemedText>
                      <ThemedText style={styles.bold}>{h.open_time} - {h.close_time}</ThemedText>
                    </View>
                  ))}
                </View>
              )}

              {amenities.length > 0 && (
                <View style={[styles.card, { borderColor: line }]}>
                  <ThemedText style={styles.section}>Amenities</ThemedText>
                  <View style={styles.grid}>
                    {amenities.map((a) => (
                      <View key={a.id} style={styles.amenity}>
                        <MaterialCommunityIcons name={AMENITY_ICONS[a.amenity.toLowerCase()] ?? 'check-circle'} size={20} color={green} />
                        <ThemedText style={{ flex: 1 }}>{a.amenity}</ThemedText>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              <ThemedText style={styles.section}>Location</ThemedText>
              <ThemedText style={styles.muted}>{station.city}, {station.address}</ThemedText>
              <View style={styles.mapBox}>
                <MapView
                  key={theme}
                  userInterfaceStyle={theme}
                  customMapStyle={theme === 'dark' ? DARK_MAP_STYLE : []}
                  style={{ flex: 1 }} liteMode scrollEnabled={false} zoomEnabled={false}
                  initialRegion={{ ...point, latitudeDelta: 0.008, longitudeDelta: 0.008 }}>
                  <Marker coordinate={point} pinColor={green} />
                </MapView>
              </View>
            </View>
          )}

          {activeTab === 'Chargers' && <ChargersTab stationId={id} />}
          {activeTab === 'Check-ins' && <CheckInsTab stationId={id} />}
          {activeTab === 'Reviews' && (
            <ReviewsTab stationId={id} stationRating={station.rating} reviewCount={station.review_count} />
          )}
        </View>
      </ScrollView>

      <View style={[styles.bookBar, { borderTopColor: line, paddingBottom: insets.bottom + 12 }]}>
        <Pressable style={[styles.scanBtn, { backgroundColor: cardBg }]}>
          <Ionicons name="scan-outline" size={24} color={green} />
        </Pressable>
        <Pressable
          style={[styles.bookBtn, { backgroundColor: green }]}
          onPress={() => router.push({ pathname: '/book/[id]', params: { id } })}
        >
          <ThemedText style={[styles.bold, { color: '#fff' }]}>Book</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerImage: { width: '100%', height: 260 },
  headerBar: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  iconCircle: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20 },
  name: { fontSize: 24, lineHeight: 30, fontWeight: '700', marginBottom: 4 },
  muted: { opacity: 0.6, fontSize: 14 },
  bold: { fontWeight: '700', fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 10 },
  statusPill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  statusText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 16, paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1 },
  pill: { flex: 1, height: 40, borderRadius: 23, borderWidth: 2, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  tabRow: { flexDirection: 'row', borderBottomWidth: 1, marginTop: 8, marginBottom: 18 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderBottomWidth: 3 },
  section: { fontSize: 17, fontWeight: '700', marginBottom: 8 },
  about: { opacity: 0.75, lineHeight: 22 },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, marginBottom: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  amenity: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 8 },
  mapBox: { height: 160, borderRadius: 16, overflow: 'hidden', marginTop: 10 },
  bookBar: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1 },
  scanBtn: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  bookBtn: { flex: 1, height: 48, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});