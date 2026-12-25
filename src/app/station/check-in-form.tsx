import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

const WAITS = ['30 minutes', '1 hour', '2 hours'];
const PROBLEMS = ['Could Not Activate', 'Charger Broken', 'Station Closed', 'Other'];

export default function CheckInForm() {
  const { stationId, type, label } = useLocalSearchParams<{ stationId: string; type: string; label: string }>();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [index, setIndex] = useState(0);
  const [comment, setComment] = useState('');
  const [kw, setKw] = useState('');
  const [choice, setChoice] = useState('');
  const [saving, setSaving] = useState(false);
  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');
  const text = useThemeColor({}, 'text');

  useEffect(() => {
    if (!user) return;
    supabase.from('user_vehicles').select('*').eq('user_id', user.id).then(({ data }) =>
      // The car marked "In Use" comes first
      setVehicles((data ?? []).sort((a, b) => Number(b.is_active) - Number(a.is_active)))
    );
  }, [user]);

  const v = vehicles[index];
  const vehicle = v ? `${v.brand_name} ${v.model_name}` : null;
  const options = type === 'waiting' ? WAITS : type === 'could_not_charge' ? PROBLEMS : [];

  const submit = async () => {
    if (!user) return Alert.alert('Sign in to check in');
    setSaving(true);
    const { error } = await supabase.from('check_ins').insert({
      station_id: stationId, user_id: user.id, check_in_type: type, vehicle, comment: comment.trim(),
      max_kw: type === 'charging_now' && kw ? Number(kw) : null,
      wait_duration: type === 'waiting' ? choice || null : null,
      problem_type: type === 'could_not_charge' ? choice || null : null,
    });
    setSaving(false);
    if (error) return Alert.alert('Could not check in', error.message);
    router.back();
  };

  const input = [styles.input, { color: text, borderBottomColor: green }];

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={[styles.row, { paddingHorizontal: 20 }]}>
        <Pressable onPress={() => router.back()}><Ionicons name="arrow-back" size={26} color={text} /></Pressable>
        <ThemedText style={styles.title}>{label}</ThemedText>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
        <ThemedText style={styles.bold}>Vehicle</ThemedText>
        <View style={[styles.row, styles.card, { backgroundColor: cardBg }]}>
          <Ionicons name="car-sport" size={34} color={green} />
          <ThemedText style={{ flex: 1 }}>{vehicle ?? 'No vehicle added'}</ThemedText>
          <Pressable onPress={() => (vehicles.length > 1 ? setIndex((index + 1) % vehicles.length) : router.push('/vehicle'))}>
            <ThemedText style={[styles.bold, { color: green }]}>Change</ThemedText>
          </Pressable>
        </View>
        <ThemedText style={styles.bold}>Comment</ThemedText>
        <TextInput multiline value={comment} onChangeText={setComment} style={input}
          placeholder="Share what happened" placeholderTextColor="#999" />
        {type === 'charging_now' && (
          <>
            <ThemedText style={styles.bold}>Max kW</ThemedText>
            <TextInput value={kw} onChangeText={(t) => setKw(t.replace(/\D/g, ''))} keyboardType="number-pad" style={input} />
          </>
        )}
        {options.length > 0 && (
          <>
            <ThemedText style={styles.bold}>{type === 'waiting' ? 'I’ll be here for' : 'Problem'}</ThemedText>
            <View style={[styles.row, { flexWrap: 'wrap', gap: 8 }]}>
              {options.map((o) => (
                <Pressable key={o} onPress={() => setChoice(o)}
                  style={[styles.chip, { borderColor: green, backgroundColor: choice === o ? green : 'transparent' }]}>
                  <ThemedText style={choice === o ? { color: '#fff' } : undefined}>{o}</ThemedText>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </ScrollView>
      <Pressable disabled={saving} onPress={submit}
        style={[styles.button, { backgroundColor: green, opacity: saving ? 0.5 : 1, marginBottom: insets.bottom + 16 }]}>
        <ThemedText style={[styles.bold, { color: '#fff' }]}>Submit</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  bold: { fontWeight: '700' },
  card: { padding: 18, borderRadius: 18 },
  input: { borderBottomWidth: 1, fontSize: 16, paddingVertical: 8 },
  chip: { borderWidth: 1, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8 },
  button: { height: 54, borderRadius: 27, marginHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
});