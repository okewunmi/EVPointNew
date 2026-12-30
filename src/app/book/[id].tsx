import React, { useCallback, useEffect, useState } from 'react';
import { Alert, BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { useAuth } from '@/context/AuthContext';
import { getStationChargers, getStationDetail, supabase } from '@/lib/supabase';

// Maps a row from the chargers table
const chargerInfo = (c: any) => ({
  type: String(c.connector_type ?? c.type ?? 'Charger'),
  current: c.power_type as string | undefined,
  power: c.max_kw as number | undefined,
});

const plugIcon = (type: string) => {
  const t = type.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (t.includes('tesla')) return 'ev-plug-tesla';
  if (t.includes('chademo')) return 'ev-plug-chademo';
  if (t.includes('ccs1')) return 'ev-plug-ccs1';
  if (t.includes('ccs')) return 'ev-plug-ccs2';
  if (t.includes('type1') || t.includes('j1772')) return 'ev-plug-type1';
  return 'ev-plug-type2';
};

const TIMES = Array.from({ length: 48 }, (_, i) => i * 30); // minutes after midnight
const HOURS = [1, 2, 3, 4];
const TITLES = ['Select Your Vehicle', 'Select Charger', 'Booking', 'Review Summary'];

const timeLabel = (m: number) =>
  `${Math.floor(m / 60) % 12 || 12}:${m % 60 ? '30' : '00'} ${m < 720 ? 'AM' : 'PM'}`;
const hourLabel = (h: number) => `${h} ${h === 1 ? 'Hour' : 'Hours'}`;

export default function BookingScreen() {
  const { id, chargerId } = useLocalSearchParams<{ id: string; chargerId?: string }>();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [chargers, setChargers] = useState<any[]>([]);
  const [step, setStep] = useState(0);
  const [station, setStation] = useState<any>(null);
  const [vehicle, setVehicle] = useState(0);
  const [charger, setCharger] = useState(0);
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState<Date | null>(null);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [time, setTime] = useState<number | null>(null);
  const [hours, setHours] = useState(1);
  const [open, setOpen] = useState<'time' | 'hours' | null>(null);

  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');
  const text = useThemeColor({}, 'text');
  const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

  useEffect(() => {
    if (!id) return;
    getStationDetail(id).then(({ data }) => setStation(data));
    getStationChargers(id).then(({ data }) => {
      setChargers(data ?? []);
      const chosen = (data ?? []).findIndex((c: any) => c.id === chargerId);
      if (chosen >= 0) setCharger(chosen);
    });
  }, [id]);

  // Reloads after returning from Add Vehicle
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      supabase.from('user_vehicles').select('*').eq('user_id', user.id)
        .then(({ data }) => setVehicles(data ?? []));
    }, [user])
  );

  const back = () => (step ? setStep(step - 1) : router.back());

  // Android back button goes to the previous step
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!step) return false;
      setStep(step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isPast = (d: Date, m: number) => d.getTime() + m * 60000 < Date.now();
  const offset = (month.getDay() + 6) % 7; // week starts Monday
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const moveMonth = (n: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const ready =
    step === 0 ? !!vehicles[vehicle]
    : step === 1 ? !!chargers[charger]
    : step !== 2 || (date !== null && time !== null && !isPast(date, time));

  const card = [styles.card, { backgroundColor: cardBg, borderColor: line }];
  const radio = (on: boolean) => (
    <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={26} color={green} />
  );

  const vehicleRow = (i: number, onPress?: () => void) => {
    const v = vehicles[i];
    if (!v) return null;
    return (
      <Pressable key={v.id} style={card} onPress={onPress}>
        <MaterialCommunityIcons name="car-sports" size={44} color={green} />
        <View style={{ flex: 1 }}>
          <ThemedText style={styles.big}>{v.brand_name}</ThemedText>
          <ThemedText style={styles.muted}>{[v.model_name, v.trim_name].filter(Boolean).join(' · ')}</ThemedText>
        </View>
        {onPress && radio(vehicle === i)}
      </Pressable>
    );
  };

  const chargerRow = (i: number, onPress?: () => void) => {
    const c = chargers[i];
    if (!c) return null;
    const { type, current, power } = chargerInfo(c);
    return (
      <Pressable key={c.id} style={card} onPress={onPress}>
        <View style={{ flex: 1, gap: 8 }}>
          <ThemedText style={styles.muted}>{[type, current].filter(Boolean).join(' · ')}</ThemedText>
          <MaterialCommunityIcons name={plugIcon(type)} size={34} color={text} />
        </View>
        <View>
          <ThemedText style={styles.muted}>Max. power</ThemedText>
          <ThemedText style={styles.big}>{power != null ? `${power} kW` : 'Not listed'}</ThemedText>
        </View>
        {onPress && radio(charger === i)}
      </Pressable>
    );
  };

  const dropdown = (key: 'time' | 'hours', label: string, options: number[], format: (n: number) => string, pick: (n: number) => void) => (
    <View>
      <Pressable style={[styles.select, { borderBottomColor: green }]} onPress={() => setOpen(open === key ? null : key)}>
        <ThemedText style={styles.big}>{label}</ThemedText>
        <Ionicons name={open === key ? 'chevron-up' : 'chevron-down'} size={20} color={text} />
      </Pressable>
      {open === key && (
        <View style={styles.chips}>
          {options.map((n) => (
            <Pressable key={n} style={[styles.chip, { borderColor: green }]} onPress={() => { pick(n); setOpen(null); }}>
              <ThemedText>{format(n)}</ThemedText>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );

  const summary = (label: string, value: string) => (
    <View style={styles.summaryRow}>
      <ThemedText style={styles.muted}>{label}</ThemedText>
      <ThemedText style={styles.bold}>{value}</ThemedText>
    </View>
  );

  const amount = Number(chargers[charger]?.price_per_hour ?? 0) * hours;

  const next = async () => {
    if (step < 3) return setStep(step + 1);
    if (!user) return Alert.alert('Sign in to book');
    const v = vehicles[vehicle];
    setSaving(true);
    const { data, error } = await supabase.from('bookings').insert({
      station_id: id,
      charger_id: chargers[charger].id,
      vehicle: [v.brand_name, v.model_name].filter(Boolean).join(' '),
      starts_at: new Date(date!.getTime() + time! * 60000).toISOString(),
      hours,
    }).select('id').single();
    setSaving(false);
    if (error) {
      // 23P01: the database found an overlapping booking
      return Alert.alert('Could not book', error.code === '23P01' ? 'That charger is already booked at this time.' : error.message);
    }
    router.replace({ pathname: '/payment/[id]', params: { id: data.id } });
  };

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={styles.header}>
        <Pressable onPress={back}><Ionicons name="arrow-back" size={26} color={text} /></Pressable>
        <ThemedText style={[styles.title, { flex: 1 }]}>{TITLES[step]}</ThemedText>
        {step === 0 && (
          <Pressable onPress={() => router.push('/vehicle/add')}>
            <Ionicons name="add" size={32} color={text} />
          </Pressable>
        )}
      </View>

      <ScrollView key={step} contentContainerStyle={styles.content}>
        {step === 0 && vehicles.map((_, i) => vehicleRow(i, () => setVehicle(i)))}
        {step === 0 && vehicles.length === 0 && <ThemedText style={styles.muted}>No vehicles found. Add one to your account first.</ThemedText>}
        {step === 1 && chargers.map((_, i) => chargerRow(i, () => setCharger(i)))}
        {step === 1 && chargers.length === 0 && <ThemedText style={styles.muted}>No chargers listed for this station.</ThemedText>}

        {step === 2 && (
          <>
            <ThemedText style={styles.bold}>Select Date</ThemedText>
            <View style={[styles.calendar, { backgroundColor: cardBg, borderColor: line }]}>
              <View style={styles.monthRow}>
                <ThemedText style={[styles.big, { flex: 1 }]}>
                  {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </ThemedText>
                <Pressable disabled={month <= today} onPress={() => moveMonth(-1)} style={{ opacity: month <= today ? 0.3 : 1 }}>
                  <Ionicons name="caret-back" size={22} color={text} />
                </Pressable>
                <Pressable onPress={() => moveMonth(1)}><Ionicons name="caret-forward" size={22} color={green} /></Pressable>
              </View>
              <View style={styles.grid}>
                {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
                  <View key={d} style={styles.day}><ThemedText style={styles.bold}>{d}</ThemedText></View>
                ))}
                {Array.from({ length: offset }, (_, i) => <View key={`blank${i}`} style={styles.day} />)}
                {Array.from({ length: days }, (_, i) => {
                  const d = new Date(month.getFullYear(), month.getMonth(), i + 1);
                  const on = date?.getTime() === d.getTime();
                  return (
                    <Pressable key={i} disabled={d < today} style={styles.day} onPress={() => { setDate(d); setTime(null); }}>
                      <View style={[styles.dayCircle, on && { backgroundColor: green }]}>
                        <ThemedText style={{ color: on ? '#fff' : text, opacity: d < today ? 0.3 : 1 }}>{i + 1}</ThemedText>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <ThemedText style={styles.bold}>Select Arrival Time</ThemedText>
            {dropdown('time', time === null ? 'Choose a time' : timeLabel(time),
              date ? TIMES.filter((m) => !isPast(date, m)) : [], timeLabel, setTime)}
            {!date && <ThemedText style={styles.muted}>Pick a date first.</ThemedText>}
            <ThemedText style={styles.bold}>Select Charging Duration</ThemedText>
            {dropdown('hours', hourLabel(hours), HOURS, hourLabel, setHours)}
          </>
        )}

        {step === 3 && (
          <>
            <ThemedText style={styles.bold}>Vehicle</ThemedText>
            {vehicleRow(vehicle)}
            <ThemedText style={styles.bold}>Charging Station</ThemedText>
            <View style={card}>
              <MaterialCommunityIcons name="ev-station" size={36} color={green} />
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.big}>{station?.name}</ThemedText>
                <ThemedText style={styles.muted}>{station?.city}, {station?.address}</ThemedText>
              </View>
            </View>
            <ThemedText style={styles.bold}>Charger</ThemedText>
            {chargerRow(charger)}
            <View style={[styles.calendar, { backgroundColor: cardBg, borderColor: line }]}>
              {summary('Booking Date', date?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) ?? '')}
              {summary('Time of Arrival', time === null ? '' : timeLabel(time))}
              {summary('Charging Duration', hourLabel(hours))}
              {summary('Amount', amount > 0 ? `₦${amount.toLocaleString()}` : 'No price set')}
            </View>
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: line, paddingBottom: insets.bottom + 16 }]}>
        <Pressable disabled={!ready || saving} onPress={next} style={[styles.button, { backgroundColor: green, opacity: ready && !saving ? 1 : 0.5 }]}>
          <ThemedText style={[styles.bold, { color: '#fff' }]}>{step < 3 ? 'Continue' : saving ? 'Booking…' : 'Confirm and Pay'}</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20, paddingBottom: 12 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  content: { padding: 20, gap: 16 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18, borderRadius: 18, borderWidth: 1 },
  big: { fontSize: 18, fontWeight: '700' },
  bold: { fontWeight: '700' },
  muted: { opacity: 0.6, fontSize: 14 },
  calendar: { padding: 12, borderRadius: 18, borderWidth: 1 },
  monthRow: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  day: { width: '14.28%', height: 40, alignItems: 'center', justifyContent: 'center' },
  dayCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  select: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 8 },
  footer: { paddingHorizontal: 20, paddingTop: 16, borderTopWidth: 1 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
});