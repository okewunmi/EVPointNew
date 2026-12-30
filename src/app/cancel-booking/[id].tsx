import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';
import { supabase } from '@/lib/supabase';

const REASONS = [
  'I encountered an unexpected circumstance', 'I had a schedule change',
  'I found an alternative charging option', 'Inconvenient location', "I'm having a technical problem",
  'High charging cost', 'Weather conditions', 'Lack of amenities', 'Unavailability of charging spot',
  'Parking availability', 'Others',
];

export default function CancelBookingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async () => {
    setBusy(true);
    const { error } = await supabase.rpc('cancel_booking', { booking: id, reason });
    setBusy(false);
    if (error) return Alert.alert('Could not cancel', error.message);
    setDone(true);
  };

  const button = (label: string, onPress: () => void, disabled = false) => (
    <Pressable disabled={disabled} onPress={onPress} style={[styles.button, { backgroundColor: green, opacity: disabled ? 0.5 : 1 }]}>
      <ThemedText style={{ color: '#fff', fontWeight: '700' }}>{label}</ThemedText>
    </Pressable>
  );

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }}>
      <View style={styles.header}>
        <Pressable hitSlop={12} onPress={() => router.back()}><Ionicons name="arrow-back" size={26} color={text} /></Pressable>
        <ThemedText style={styles.title}>Cancel Booking</ThemedText>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 22 }}>
        <ThemedText>Choose the reason for your cancellation:</ThemedText>
        {REASONS.map((r) => (
          <Pressable key={r} style={styles.option} onPress={() => setReason(r)}>
            <Ionicons name={reason === r ? 'radio-button-on' : 'radio-button-off'} size={26} color={green} />
            <ThemedText style={{ flex: 1 }}>{r}</ThemedText>
          </Pressable>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: 20 }}>{button(busy ? 'Cancelling…' : 'Submit', submit, !reason || busy)}</View>

      <Modal visible={done} transparent animationType="fade" onRequestClose={() => router.dismissTo('/booking')}>
        <View style={styles.backdrop}>
          <ThemedView style={styles.popup}>
            <Ionicons name="checkmark-circle" size={110} color={green} />
            <ThemedText style={[styles.title, { color: green, textAlign: 'center' }]}>Successful Cancellation!</ThemedText>
            <ThemedText style={{ textAlign: 'center' }}>Your booking has been successfully cancelled.</ThemedText>
            <View style={{ alignSelf: 'stretch' }}>{button('OK', () => router.dismissTo('/booking'))}</View>
          </ThemedView>
        </View>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  option: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, justifyContent: 'center', padding: 36, backgroundColor: 'rgba(0,0,0,0.5)' },
  popup: { alignItems: 'center', gap: 16, padding: 28, borderRadius: 40 },
});