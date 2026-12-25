import React, { useCallback, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase, getStationCheckIns } from '@/lib/supabase';

const TYPES = [
  { key: 'charging_now', label: 'Charging Now', icon: 'battery-charging', color: '#01B763' },
  { key: 'waiting', label: 'Waiting', icon: 'time', color: '#335080' },
  { key: 'successfully_charged', label: 'Successfully Charged', icon: 'add-circle', color: '#01B763' },
  { key: 'could_not_charge', label: 'Could Not Charge', icon: 'remove-circle', color: '#F9595F' },
  { key: 'comment', label: 'Leave a Comment', icon: 'chatbubble', color: '#2196F3' },
] as const;

export default function CheckInsTab({ stationId }: { stationId: string }) {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const cardBg = useThemeColor({}, 'card');
  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

  useFocusEffect(
    useCallback(() => {
      supabase.from('check_ins').select('*, profiles(full_name, avatar_url)')
        .eq('station_id', stationId).order('created_at', { ascending: false })
        .then(async ({ data, error }) => {
          // Falls back to no names if check_ins has no link to profiles
          setItems((error ? (await getStationCheckIns(stationId)).data : data) ?? []);
        });
    }, [stationId])
  );

  return (
    <View>
      {items.length === 0 && <ThemedText style={styles.muted}>No check-ins yet.</ThemedText>}
      {items.map((item) => {
        const type = TYPES.find((t) => t.key === item.check_in_type) ?? TYPES[4];
        const date = new Date(item.created_at);
        return (
          <View key={item.id} style={[styles.item, { borderBottomColor: line }]}>
            <View style={styles.row}>
              <Ionicons name={type.icon} size={40} color={type.color} />
              {item.profiles?.avatar_url
                ? <Image source={{ uri: item.profiles.avatar_url }} style={styles.avatar} />
                : <Ionicons name="person-circle" size={46} color="#999" />}
              <View style={{ flex: 1 }}>
                <ThemedText style={styles.bold}>{item.profiles?.full_name ?? 'Driver'}</ThemedText>
                <ThemedText style={styles.muted}>{item.vehicle}</ThemedText>
              </View>
              <ThemedText style={[styles.muted, { textAlign: 'right' }]}>
                {date.toDateString() === new Date().toDateString() ? 'Today' : date.toLocaleDateString()}
                {'\n'}{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </ThemedText>
            </View>
            {!!item.comment && <ThemedText>{item.comment}</ThemedText>}
          </View>
        );
      })}

      <Pressable style={[styles.button, { backgroundColor: green }]} onPress={() => setOpen(true)}>
        <ThemedText style={styles.buttonText}>Check-in</ThemedText>
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <ThemedView style={styles.sheet}>
            <ThemedText style={styles.title}>Check-in</ThemedText>
            {TYPES.map((t) => (
              <Pressable key={t.key} style={[styles.row, styles.option, { backgroundColor: cardBg }]}
                onPress={() => {
                  setOpen(false);
                  router.push({ pathname: '/station/check-in-form', params: { stationId, type: t.key, label: t.label } });
                }}>
                <Ionicons name={t.icon} size={30} color={t.color} />
                <ThemedText style={[styles.bold, { flex: 1 }]}>{t.label}</ThemedText>
                <Ionicons name="chevron-forward" size={20} color={text} />
              </Pressable>
            ))}
          </ThemedView>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { paddingVertical: 14, gap: 10, borderBottomWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23 },
  bold: { fontWeight: '700' },
  muted: { opacity: 0.6, fontSize: 13 },
  button: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: '700' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 36, gap: 12 },
  title: { textAlign: 'center', fontSize: 20, fontWeight: '700' },
  option: { padding: 16, borderRadius: 16 },
});