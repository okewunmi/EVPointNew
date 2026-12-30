import React, { useCallback, useState } from 'react';
import { Alert,FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import CancelSheet, { canCancel } from '@/components/CancelSheet';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

const TABS = ['Upcoming', 'Completed', 'Cancelled'] as const;
type Tab = (typeof TABS)[number];

const RED = '#F75555';
const ORANGE = '#F5A623';

// The database has no "completed" status, so the tab depends on status and end time
const tabFor = (b: any): Tab => {
  const ended = new Date(b.starts_at).getTime() + b.hours * 3600000 < Date.now();
  if (b.status === 'cancelled' || b.status === 'expired') return 'Cancelled';
  if (!ended || b.status === 'submitted') return 'Upcoming'; // submitted: still waiting for the station
  return b.status === 'confirmed' ? 'Completed' : 'Cancelled';
};

const plugIcon = (type = '') => {
  const t = type.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (t.includes('tesla')) return 'ev-plug-tesla';
  if (t.includes('chademo')) return 'ev-plug-chademo';
  if (t.includes('ccs1')) return 'ev-plug-ccs1';
  if (t.includes('ccs')) return 'ev-plug-ccs2';
  if (t.includes('type1') || t.includes('j1772')) return 'ev-plug-type1';
  return 'ev-plug-type2';
};

export default function MyBookingsScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<any[]>([]);
  const [tab, setTab] = useState<Tab>('Upcoming');
  const [search, setSearch] = useState<string | null>(null); // null: search box hidden
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelId, setCancelId] = useState<string | null>(null);

  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const surface = useThemeColor({}, 'surface');
  const border = useThemeColor({}, 'border');

  useFocusEffect(useCallback(() => {
    if (!user) return;
    supabase.from('bookings')
      .select('*, stations(name, city, address), chargers(connector_type, max_kw)')
      .eq('user_id', user.id)
      .order('starts_at', { ascending: false })
      .then(({ data, error }) => {
        setError(error?.message ?? '');
        if (data) setItems(data);
        setLoading(false);
      });
  }, [user]));

  const query = (search ?? '').trim().toLowerCase();
  const shown = items.filter((b) => tabFor(b) === tab && (b.stations?.name ?? '').toLowerCase().includes(query));
  if (tab === 'Upcoming') shown.reverse(); // soonest first

  const badge = (b: any) => {
    if (tabFor(b) === 'Completed') return { label: 'Completed', color: green };
    if (tabFor(b) === 'Cancelled') return { label: b.status === 'expired' ? 'Expired' : 'Cancelled', color: RED };
    if (b.status === 'confirmed') return { label: 'Confirmed', color: green };
    if (b.status === 'submitted') return { label: 'Under review', color: ORANGE };
    if (b.status === 'rejected') return { label: 'Rejected', color: RED };
    return { label: 'Awaiting payment', color: ORANGE };
  };

  const button = (label: string, filled: boolean, onPress: () => void) => (
    <Pressable onPress={onPress} style={[styles.button, { borderColor: green, backgroundColor: filled ? green : 'transparent' }]}>
      <ThemedText style={[styles.bold, { color: filled ? '#fff' : green }]}>{label}</ThemedText>
    </Pressable>
  );

  const column = (label: string, children: React.ReactNode, first = false) => (
    <View style={[styles.column, !first && { borderLeftWidth: 1, borderLeftColor: border }]}>
      <ThemedText numberOfLines={1} style={styles.label}>{label}</ThemedText>
      {children}
    </View>
  );

  const value = (v: string) => (
    <ThemedText numberOfLines={1} adjustsFontSizeToFit style={styles.value}>{v}</ThemedText>
  );

  const card = ({ item }: { item: any }) => {
    const start = new Date(item.starts_at);
    const { label, color } = badge(item);
    const current = tabFor(item);
    const divider = <View style={{ height: 1, backgroundColor: border }} />;

    return (
      <View style={[styles.card, { backgroundColor: surface, borderColor: border }]}>
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <ThemedText style={styles.bold}>
              {start.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
            </ThemedText>
            <ThemedText style={styles.bold}>
              {start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
            </ThemedText>
          </View>
          <View style={[styles.badge, { backgroundColor: color }]}>
            <ThemedText style={styles.badgeText}>{label}</ThemedText>
          </View>
        </View>
        {divider}

        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <ThemedText style={styles.name}>{item.stations?.name}</ThemedText>
            <ThemedText style={styles.label}>
              {[item.stations?.city, item.stations?.address].filter(Boolean).join(', ')}
            </ThemedText>
          </View>
          <Pressable accessibilityLabel="Directions" style={[styles.navigate, { backgroundColor: green, shadowColor: green }]}
            onPress={() => router.push({ pathname: '/directions/[id]', params: { id: item.station_id } })}>
            <Ionicons name="navigate" size={24} color="#fff" />
          </Pressable>
        </View>
        {divider}

        <View style={{ flexDirection: 'row' }}>
          {column(item.chargers?.connector_type ?? 'Charger',
            <MaterialCommunityIcons name={plugIcon(item.chargers?.connector_type)} size={28} color={text} />, true)}
          {column('Max. power', value(item.chargers?.max_kw != null ? `${item.chargers.max_kw} kW` : '–'))}
          {column('Duration', value(`${item.hours} ${item.hours === 1 ? 'hour' : 'hours'}`))}
          {column('Amount', value(`₦${Number(item.amount).toLocaleString()}`))}
        </View>
        {divider}

        <View style={{ flexDirection: 'row', gap: 12 }}>
          {/* {current === 'Upcoming' && canCancel(item.status) && button('Cancel Booking', false, () => setCancelId(item.id))} */}
          {current === 'Upcoming' && button('Cancel Booking', false, () =>
            canCancel(item.status)
              ? setCancelId(item.id)
              : Alert.alert('Payment already sent', 'Please contact the station to cancel and arrange a refund.'))}
          {button('View', current === 'Upcoming', () => router.push({ pathname: '/booking-details/[id]', params: { id: item.id } }))}
          {current === 'Completed' && button('Book Again', true, () =>
            router.push({ pathname: '/book/[id]', params: { id: item.station_id, chargerId: item.charger_id } }))}
        </View>
      </View>
    );
  };

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={[styles.row, { paddingHorizontal: 20 }]}>
        <View style={[styles.logo, { backgroundColor: green }]}>
          <Ionicons name="flash" size={18} color="#fff" />
        </View>
        <ThemedText style={styles.title}>My Booking</ThemedText>
        <Pressable accessibilityLabel="Search" hitSlop={12} onPress={() => setSearch(search === null ? '' : null)}>
          <Ionicons name={search === null ? 'search-outline' : 'close'} size={28} color={text} />
        </Pressable>
      </View>

      {search !== null && (
        <TextInput autoFocus value={search} onChangeText={setSearch} placeholder="Search by station name"
          placeholderTextColor="#9E9E9E" style={[styles.input, { color: text, borderColor: border }]} />
      )}

      <View style={styles.tabs}>
        {TABS.map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, { borderBottomColor: tab === t ? green : border }]}>
            <ThemedText style={[styles.tabText, { color: tab === t ? green : '#9E9E9E' }]}>{t}</ThemedText>
          </Pressable>
        ))}
      </View>

      {!!error && <ThemedText style={styles.error}>Could not load bookings: {error}</ThemedText>}

      <FlatList data={shown} keyExtractor={(b) => b.id} renderItem={card}
        contentContainerStyle={{ padding: 20, gap: 20 }}
        ListEmptyComponent={
          <ThemedText style={{ textAlign: 'center', opacity: 0.6 }}>
            {loading ? 'Loading…' : query ? 'No matching bookings.' : `No ${tab.toLowerCase()} bookings.`}
          </ThemedText>
        } />
      <CancelSheet id={cancelId} onClose={() => setCancelId(null)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontSize: 24, lineHeight: 30, fontWeight: '700' },
  input: { marginHorizontal: 20, marginTop: 12, height: 44, borderWidth: 1, borderRadius: 12, paddingHorizontal: 14 },
  tabs: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 16 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 3 },
  tabText: { fontSize: 17, fontWeight: '600' },
  card: { borderWidth: 1, borderRadius: 24, padding: 18, gap: 16 },
  bold: { fontWeight: '700' },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 8 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  name: { fontSize: 19, lineHeight: 25, fontWeight: '700' },
  label: { fontSize: 13, lineHeight: 20, opacity: 0.6 },
  navigate: {
    width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center',
    shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  column: { flex: 1, paddingHorizontal: 8, gap: 6 },
  value: { fontSize: 16, fontWeight: '700' },
  button: { flex: 1, height: 44, borderRadius: 22, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  error: { color: RED, paddingHorizontal: 20, paddingTop: 12 },
});