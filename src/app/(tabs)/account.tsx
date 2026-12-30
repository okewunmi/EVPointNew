// import React from 'react';
// import { ThemedView } from '@/components/ThemedView';
// import { ThemedText } from '@/components/ThemedText';

// export default function Stations() {
//   return (
//     <ThemedView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
//       <ThemedText type="title">account</ThemedText>
//     </ThemedView>
//   );
// }

import React, { useCallback, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { getProfile, supabase } from '@/lib/supabase';

export default function AccountScreen() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const color = useThemeColor({}, 'text');
  useFocusEffect(useCallback(() => {
    if (user) getProfile(user.id).then(({ data }) => setProfile(data));
  }, [user]));

  const row = (icon: keyof typeof Ionicons.glyphMap, label: string, onPress: () => void, tint = color) => (
    <Pressable style={styles.row} onPress={onPress}>
      <Ionicons name={icon} size={24} color={tint} />
      <ThemedText style={[styles.label, { color: tint }]}>{label}</ThemedText>
      <Ionicons name="chevron-forward" size={20} color={tint} />
    </Pressable>
  );
  const logout = () => Alert.alert('Logout', 'Are you sure you want to log out?', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Yes, Logout', style: 'destructive', onPress: () => { supabase.auth.signOut(); } },
  ]);

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Account</ThemedText>
      <View style={styles.row}>
        {profile?.avatar_url
          ? <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
          : <Ionicons name="person-circle" size={72} color="#999" />}
        <View style={{ flex: 1 }}>
          <ThemedText style={styles.label}>{profile?.full_name ?? 'Your name'}</ThemedText>
          <ThemedText style={{ opacity: 0.6 }}>{profile?.email ?? user?.email}</ThemedText>
        </View>
      </View>
      {row('car-outline', 'My Vehicle', () => router.push('/vehicle'))}
      {row('receipt-outline', 'My Bookings & Payments', () => router.push('/booking'))}
      {row('log-out-outline', 'Logout', logout, '#F9595F')}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 16 },
  label: { flex: 1, fontSize: 17, fontWeight: '700' },
  avatar: { width: 72, height: 72, borderRadius: 36 },
});