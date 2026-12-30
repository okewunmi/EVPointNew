import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import CancelSheet, { canCancel } from '@/components/CancelSheet';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

export default function BookingDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const surface = useThemeColor({}, 'surface');
  const border = useThemeColor({}, 'border');
  const [b, setB] = useState<any>(null);
  const [error, setError] = useState('');
  const [cancelId, setCancelId] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    supabase.from('bookings')
      .select('*, stations(name, city, address), chargers(connector_type, power_type, max_kw)')
      .eq('id', id).single()
      .then(({ data, error }) => { setB(data); setError(error?.message ?? ''); });
  }, [id]));

  const card = [styles.card, { backgroundColor: surface, borderColor: border }];
  const row = (label: string, value: string) => (
    <View style={styles.row}>
      <ThemedText style={styles.muted}>{label}</ThemedText>
      <ThemedText style={styles.bold}>{value}</ThemedText>
    </View>
  );
  const section = (title: string, main?: string, sub?: string) => (
    <>
      <ThemedText style={styles.bold}>{title}</ThemedText>
      <View style={card}>
        <ThemedText style={styles.bold}>{main}</ThemedText>
        {!!sub && <ThemedText style={styles.muted}>{sub}</ThemedText>}
      </View>
    </>
  );

  const start = b && new Date(b.starts_at);
  const open = b && start.getTime() + b.hours * 3600000 > Date.now();
  const unpaid = open && canCancel(b.status);
  const amount = b ? `₦${Number(b.amount).toLocaleString()}` : '';

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }}>
      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={() => router.back()}><Ionicons name="arrow-back" size={26} color={text} /></Pressable>
        <ThemedText style={styles.title}>Booking Details</ThemedText>
      </View>
      {!b ? <ThemedText style={{ padding: 20 }}>{error || 'Loading…'}</ThemedText> : (
        <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
          {section('Vehicle', b.vehicle)}
          {section('Charging Station', b.stations?.name, [b.stations?.city, b.stations?.address].filter(Boolean).join(', '))}
          <ThemedText style={styles.bold}>Charger</ThemedText>
          <View style={card}>
            {row([b.chargers?.connector_type, b.chargers?.power_type].filter(Boolean).join(' · '),
              b.chargers?.max_kw != null ? `${b.chargers.max_kw} kW` : '–')}
          </View>
          <View style={card}>
            {row('Booking Date', start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}
            {row('Time of Arrival', start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))}
            {row('Charging Duration', `${b.hours} ${b.hours === 1 ? 'Hour' : 'Hours'}`)}
          </View>
          <View style={card}>
            {row('Total Amount', amount)}
            {row('Reference', b.reference)}
            {row('Status', b.status.replace('_', ' '))}
          </View>
          {section('Payment Method', 'Bank transfer')}
        </ScrollView>
      )}
      {unpaid && (
        <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 20 }}>
          <Pressable style={[styles.button, { backgroundColor: 'rgba(1,183,99,0.1)' }]} onPress={() => setCancelId(b.id)}>
            <ThemedText style={[styles.bold, { color: green }]}>Cancel Booking</ThemedText>
          </Pressable>
          <Pressable style={[styles.button, { backgroundColor: green }]}
            onPress={() => router.push({ pathname: '/payment/[id]', params: { id: b.id } })}>
            <ThemedText style={[styles.bold, { color: '#fff' }]}>Pay Now</ThemedText>
          </Pressable>
        </View>
      )}
      <CancelSheet id={cancelId} onClose={() => setCancelId(null)} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  card: { padding: 16, gap: 10, borderRadius: 18, borderWidth: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  bold: { fontWeight: '700' },
  muted: { opacity: 0.6, fontSize: 14 },
  button: { flex: 1, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
});