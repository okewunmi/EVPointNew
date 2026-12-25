import React, { useRef, useState } from 'react';
import { ScrollView, Pressable, Switch, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { DEFAULT_FILTERS, Filters, getFilters, POWER, setFilters, TIERS } from '@/lib/filters';

const PLUGS = [
  ['ccs1', 'CCS1 · DC', 'ev-plug-ccs1'], ['ccs2', 'CCS2 · DC', 'ev-plug-ccs2'],
  ['chademo', 'CHAdeMO · DC', 'ev-plug-chademo'], ['tesla', 'Tesla (Plug) · AC/DC', 'ev-plug-tesla'],
  ['type1', 'J1772 (Type 1) · AC', 'ev-plug-type1'], ['type2', 'Mennekes (Type 2) · AC', 'ev-plug-type2'],
] as const;
const ACTIVATION = [['reservation', 'Reservation is Required'], ['rfid', 'RFID Card'], ['qr', 'QR Code']];
const TIER_LABELS = ['4.5 and above', '4.0 - 4.5', '3.5 - 4.0', '3.0 - 3.5'];
const MAP_TYPES = ['standard', 'satellite', 'hybrid'] as const;
const SECTIONS = ['Location', 'Charger Type', 'Charging Power', 'Access', 'Cost', 'Activation', 'Reviews', 'Map'];

export default function FilterScreen() {
  const [draft, setDraft] = useState<Filters>(getFilters);
  const [active, setActive] = useState(SECTIONS[0]);
  const scroll = useRef<ScrollView>(null);
  const offsets = useRef<Record<string, number>>({});
  const insets = useSafeAreaInsets();
  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');
  const text = useThemeColor({}, 'text');
  const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

  const set = (patch: Partial<Filters>) => setDraft((d) => ({ ...d, ...patch }));
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const section = (name: string, title: string, children: React.ReactNode) => (
    <View onLayout={(e) => { offsets.current[name] = e.nativeEvent.layout.y; }}
      style={[styles.section, { backgroundColor: cardBg, borderColor: line }]}>
      <ThemedText style={[styles.heading, { borderBottomColor: line }]}>{title}</ThemedText>
      {children}
    </View>
  );

  const row = (key: string, left: React.ReactNode, on: boolean, onPress: () => void, box = false) => (
    <Pressable key={key} style={styles.row} onPress={onPress}>
      <View style={styles.left}>{left}</View>
      <Ionicons size={24} color={green}
        name={box ? (on ? 'checkbox' : 'square-outline') : on ? 'radio-button-on' : 'radio-button-off'} />
    </Pressable>
  );

  const label = (s: string) => <ThemedText>{s}</ThemedText>;

  // Tapping a value moves the nearest handle there
  const pickPower = (i: number) => {
    const [lo, hi] = draft.power;
    set({ power: Math.abs(i - lo) <= Math.abs(i - hi) && i <= hi ? [i, hi] : [lo, i] });
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 12 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}><Ionicons name="close" size={28} color={text} /></Pressable>
        <ThemedText style={styles.title}>Filter</ThemedText>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {SECTIONS.map((s) => (
            <Pressable key={s} style={[styles.chip, { borderColor: green, backgroundColor: active === s ? green : 'transparent' }]}
              onPress={() => { setActive(s); scroll.current?.scrollTo({ y: offsets.current[s], animated: true }); }}>
              <ThemedText style={{ color: active === s ? '#fff' : green, fontWeight: '600' }}>{s}</ThemedText>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView ref={scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {section('Location', 'Location',
          <View style={styles.row}>
            {label('Use My Current Location')}
            <Switch value={draft.useLocation} onValueChange={(v) => set({ useLocation: v })} trackColor={{ true: green }} />
          </View>
        )}
        {section('Charger Type', 'Charger Type', PLUGS.map(([key, name, icon]) =>
          row(key, <><MaterialCommunityIcons name={icon} size={24} color={text} />{label(name)}</>,
            draft.plugs.includes(key), () => set({ plugs: toggle(draft.plugs, key) }), true)
        ))}
        {section('Charging Power', 'Charging Power (kW)',
          <View style={styles.slider}>
            {POWER.map((kw, i) => {
              const [lo, hi] = draft.power;
              const handle = i === lo || i === hi;
              return (
                <Pressable key={kw} style={styles.step} onPress={() => pickPower(i)}>
                  <View style={styles.track}>
                    <View style={[styles.half, { backgroundColor: i > lo && i <= hi ? green : line }]} />
                    <View style={[styles.half, { backgroundColor: i >= lo && i < hi ? green : line }]} />
                    {handle && <View style={[styles.handle, { borderColor: green }]} />}
                  </View>
                  <ThemedText style={styles.kw}>{i === POWER.length - 1 ? `${kw}+` : kw}</ThemedText>
                </Pressable>
              );
            })}
          </View>
        )}
        {section('Access', 'Access', (['available', 'in_use'] as const).map((v) =>
          row(v, <>
            <MaterialCommunityIcons name="ev-station" size={26} color={v === 'available' ? green : '#F9595F'} />
            {label(v === 'available' ? 'Available Stations' : 'In Use Stations')}
          </>, draft.access === v, () => set({ access: draft.access === v ? null : v }))
        ))}
        {section('Cost', 'Cost', (['fee', 'free'] as const).map((v) =>
          row(v, label(v === 'fee' ? 'Requires Fee' : 'Free'), draft.cost === v,
            () => set({ cost: draft.cost === v ? null : v }))
        ))}
        {section('Activation', 'Charger Activation Type', ACTIVATION.map(([key, name]) =>
          row(key, label(name), draft.activation.includes(key),
            () => set({ activation: toggle(draft.activation, key) }), true)
        ))}
        {section('Reviews', 'Reviews', TIERS.map(([min], i) =>
          row(TIER_LABELS[i], <>
            <View style={{ flexDirection: 'row' }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Ionicons key={n} size={17} color="#FF9B21"
                  name={min >= n ? 'star' : min >= n - 0.5 ? 'star-half' : 'star-outline'} />
              ))}
            </View>
            {label(TIER_LABELS[i])}
          </>, draft.tier === i, () => set({ tier: draft.tier === i ? null : i }))
        ))}
        {section('Map', 'Map', <>
          <View style={styles.row}>
            {label('Traffic')}
            <Switch value={draft.traffic} onValueChange={(v) => set({ traffic: v })} trackColor={{ true: green }} />
          </View>
          <Pressable style={styles.row}
            onPress={() => set({ mapType: MAP_TYPES[(MAP_TYPES.indexOf(draft.mapType) + 1) % MAP_TYPES.length] })}>
            {label('Map Type')}
            <ThemedText style={{ textTransform: 'capitalize' }}>{draft.mapType} ›</ThemedText>
          </Pressable>
        </>)}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: line, paddingBottom: insets.bottom + 16 }]}>
        <Pressable style={[styles.button, { backgroundColor: cardBg }]} onPress={() => setDraft(DEFAULT_FILTERS)}>
          <ThemedText style={{ color: green, fontWeight: '700' }}>Reset Filter</ThemedText>
        </Pressable>
        <Pressable style={[styles.button, { backgroundColor: green }]} onPress={() => { setFilters(draft); router.back(); }}>
          <ThemedText style={{ color: '#fff', fontWeight: '700' }}>Apply</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, marginBottom: 14 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  chips: { paddingHorizontal: 16, gap: 10, paddingBottom: 14 },
  chip: { borderWidth: 2, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6 },
  content: { paddingHorizontal: 16, paddingBottom: 16 },
  section: { borderWidth: 1, borderRadius: 18, padding: 16, marginBottom: 16 },
  heading: { fontSize: 17, fontWeight: '700', borderBottomWidth: 1, paddingBottom: 12, marginBottom: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  slider: { flexDirection: 'row', paddingTop: 8 },
  step: { flex: 1, alignItems: 'center' },
  track: { flexDirection: 'row', width: '100%', height: 24, alignItems: 'center', justifyContent: 'center' },
  half: { flex: 1, height: 5 },
  handle: { position: 'absolute', width: 22, height: 22, borderRadius: 11, borderWidth: 3, backgroundColor: '#fff' },
  kw: { fontSize: 13, marginTop: 6 },
  footer: { flexDirection: 'row', gap: 14, paddingHorizontal: 20, paddingTop: 14, borderTopWidth: 1 },
  button: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});