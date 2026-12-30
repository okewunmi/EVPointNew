import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Image, Modal, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

// For station admins: check receipts, then confirm or reject
export default function StationBookingsScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<any[]>([]);
  const [receipt, setReceipt] = useState<string | null>(null);
  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');

  const load = useCallback(async () => {
    if (!user) return;
    const admin = await supabase.from('station_admins').select('station_id').eq('user_id', user.id);
    const ids = (admin.data ?? []).map((a) => a.station_id);
    const { data, error } = await supabase.from('bookings').select('*, stations(name)')
      .in('station_id', ids).in('status', ['submitted', 'confirmed'])
      .order('created_at', { ascending: false });
    if (error) Alert.alert('Could not load payments', error.message);
    setItems(data ?? []);
  }, [user]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const view = async (path: string) => {
    const { data, error } = await supabase.storage.from('receipts').createSignedUrl(path, 300);
    if (error) return Alert.alert('Could not open receipt', error.message);
    setReceipt(data.signedUrl);
  };

  const review = (b: any, approve: boolean) =>
    Alert.alert(approve ? 'Confirm payment?' : 'Reject receipt?',
      approve ? `Check your bank statement shows ₦${Number(b.amount).toLocaleString()} for ${b.reference}.` : b.reference, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: approve ? 'Confirm' : 'Reject',
        onPress: async () => {
          const { error } = await supabase.rpc('review_booking', { booking: b.id, approve });
          if (error) Alert.alert('Could not update', error.message);
          load();
        },
      },
    ]);

  const button = (label: string, color: string, onPress: () => void) => (
    <Pressable style={[styles.button, { backgroundColor: color }]} onPress={onPress}>
      <ThemedText style={styles.white}>{label}</ThemedText>
    </Pressable>
  );

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <Pressable onPress={() => router.back()}><ThemedText>Back</ThemedText></Pressable>
        <ThemedText style={styles.title}>Station Payments</ThemedText>
      </View>
      <FlatList data={items} keyExtractor={(b) => b.id} contentContainerStyle={{ padding: 20, gap: 12 }}
        ListEmptyComponent={<ThemedText>No receipts yet.</ThemedText>}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: cardBg }]}>
            <ThemedText style={styles.bold} selectable>{item.reference} · ₦{Number(item.amount).toLocaleString()}</ThemedText>
            <ThemedText>{item.stations?.name} · {item.vehicle}</ThemedText>
            <ThemedText>{new Date(item.starts_at).toLocaleString()} · {item.status}</ThemedText>
            <View style={styles.actions}>
              {button('Receipt', '#687076', () => view(item.receipt_path))}
              {item.status === 'submitted' && button('Confirm', green, () => review(item, true))}
              {item.status === 'submitted' && button('Reject', '#F9595F', () => review(item, false))}
            </View>
          </View>
        )} />
      <Modal visible={!!receipt} transparent onRequestClose={() => setReceipt(null)}>
        <Pressable style={styles.modal} onPress={() => setReceipt(null)}>
          {receipt && <Image source={{ uri: receipt }} style={{ flex: 1 }} resizeMode="contain" />}
          <ThemedText style={[styles.white, { textAlign: 'center' }]}>Tap to close</ThemedText>
        </Pressable>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700', marginTop: 8 },
  card: { padding: 14, borderRadius: 14, gap: 4 },
  bold: { fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  button: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18 },
  white: { color: '#fff', fontWeight: '700' },
  modal: { flex: 1, backgroundColor: '#000', padding: 24 },
});