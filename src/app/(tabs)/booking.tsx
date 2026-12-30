// import { ThemedText } from '@/components/ThemedText';
// import { ThemedView } from '@/components/ThemedView';

// export default function Stations() {
//   return (
//     <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
//       <ThemedText type="title">booking</ThemedText>
//     </ThemedView>
//   );
// }
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

export default function MyBookingsScreen() {
  const { user } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  useFocusEffect(useCallback(() => {
    if (!user) return;
    supabase.from('bookings').select('*, stations(name)').eq('user_id', user.id)
      .order('created_at', { ascending: false }).then(({ data }) => setItems(data ?? []));
  }, [user]));

  return (
    <ThemedView style={{ flex: 1, paddingTop: 60 }}>
      <FlatList data={items} keyExtractor={(b) => b.id} contentContainerStyle={{ padding: 20, gap: 20 }}
        ListEmptyComponent={<ThemedText>No bookings yet.</ThemedText>}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push({ pathname: '/payment/[id]', params: { id: item.id } })}>
            <ThemedText style={{ fontWeight: '700' }}>{item.stations?.name}</ThemedText>
            <ThemedText>{item.reference} · {new Date(item.starts_at).toLocaleString()}</ThemedText>
            <ThemedText style={{ opacity: 0.6 }}>₦{Number(item.amount).toLocaleString()} · {item.status.replace('_', ' ')}</ThemedText>
          </Pressable>
        )} />
    </ThemedView>
  );
}