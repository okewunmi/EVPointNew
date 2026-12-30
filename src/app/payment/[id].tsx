import React, { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

export default function PaymentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [booking, setBooking] = useState<any>(null);
  const [account, setAccount] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');

  const load = useCallback(async () => {
    const { data } = await supabase.from('bookings').select('*').eq('id', id).single();
    setBooking(data);
    if (data) {
      const res = await supabase.from('station_accounts').select('*').eq('station_id', data.station_id).maybeSingle();
      setAccount(res.data);
    }
  }, [id]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  const upload = async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (picked.canceled || !user) return;
    setBusy(true);
    try {
      const file = picked.assets[0];
      const body = await (await fetch(file.uri)).arrayBuffer();
      const path = `${user.id}/${booking.id}-${Date.now()}.jpg`;
      const sent = await supabase.storage.from('receipts').upload(path, body, { contentType: file.mimeType ?? 'image/jpeg' });
      if (sent.error) throw sent.error;
      const saved = await supabase.rpc('submit_receipt', { booking: booking.id, path });
      if (saved.error) throw saved.error;
      await load();
    } catch (e: any) {
      Alert.alert('Upload failed', e.message);
    }
    setBusy(false);
  };

  if (!booking) return <ThemedView style={{ flex: 1 }} />;

  const line = (label: string, value?: string) => (
    <ThemedView style={[styles.card, { backgroundColor: cardBg }]}>
      <ThemedText style={{ opacity: 0.6 }}>{label}</ThemedText>
      <ThemedText selectable style={styles.value}>{value}</ThemedText>
    </ThemedView>
  );
  const canUpload = !!account && ['awaiting_payment', 'rejected', 'expired'].includes(booking.status);

  return (
    <ThemedView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText style={styles.title}>Pay by bank transfer</ThemedText>
        {line('Booking reference (use as transfer narration)', booking.reference)}
        {line('Amount', `₦${Number(booking.amount).toLocaleString()}`)}
        {account ? (
          <>
            {line('Bank', account.bank_name)}
            {line('Account name', account.account_name)}
            {line('Account number (press and hold to copy)', account.account_number)}
          </>
        ) : <ThemedText>This station has no payment account yet. Do not pay.</ThemedText>}
        {line('Status', booking.status.replace('_', ' '))}
        {booking.status === 'awaiting_payment' && <ThemedText>Pay and upload your receipt within 1 hour, or the slot may be released.</ThemedText>}
        {booking.status === 'rejected' && <ThemedText>The station rejected this receipt. Contact them or upload the correct one.</ThemedText>}
        {booking.status === 'expired' && <ThemedText>This booking expired. Upload a receipt only if you have already paid.</ThemedText>}
        {canUpload && (
          <Pressable disabled={busy} onPress={upload} style={[styles.button, { backgroundColor: green, opacity: busy ? 0.5 : 1 }]}>
            <ThemedText style={styles.white}>{busy ? 'Uploading…' : 'Upload receipt'}</ThemedText>
          </Pressable>
        )}
        <Pressable onPress={() => router.back()}><ThemedText style={{ textAlign: 'center' }}>Close</ThemedText></Pressable>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingTop: 60, gap: 12 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  card: { padding: 14, borderRadius: 14 },
  value: { fontSize: 18, fontWeight: '700', textTransform: 'none' },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  white: { color: '#fff', fontWeight: '700' },
});