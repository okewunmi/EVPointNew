import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useThemeColor } from '@/hooks/useThemeColor';

// Cancelling is only offered before money has been sent
export const canCancel = (status: string) => status === 'awaiting_payment' || status === 'rejected';

export default function CancelSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const green = useThemeColor({}, 'button');
  return (
    <Modal visible={!!id} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <ThemedView style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
        <ThemedText style={styles.title}>Cancel Booking</ThemedText>
        <ThemedText style={styles.question}>Are you sure you want to cancel the booking?</ThemedText>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Pressable style={[styles.button, { backgroundColor: 'rgba(1,183,99,0.1)' }]} onPress={onClose}>
            <ThemedText style={{ color: green, fontWeight: '700' }}>No, Don’t Cancel</ThemedText>
          </Pressable>
          <Pressable style={[styles.button, { backgroundColor: green }]} onPress={() => {
            onClose();
            router.push({ pathname: '/cancel-booking/[id]', params: { id: id! } });
          }}>
            <ThemedText style={{ color: '#fff', fontWeight: '700' }}>Yes, Cancel</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { padding: 24, gap: 20, borderTopLeftRadius: 32, borderTopRightRadius: 32 },
  title: { color: '#F75555', fontSize: 22, lineHeight: 28, fontWeight: '700', textAlign: 'center' },
  question: { fontSize: 18, lineHeight: 26, fontWeight: '600', textAlign: 'center' },
  button: { flex: 1, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
});