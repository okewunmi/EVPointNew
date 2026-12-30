
// import React, { useCallback, useState } from 'react';
// import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
// import { router, useFocusEffect } from 'expo-router';
// import { Ionicons } from '@expo/vector-icons';
// import { useSafeAreaInsets } from 'react-native-safe-area-context';
// import { ThemedView } from '@/components/ThemedView';
// import { ThemedText } from '@/components/ThemedText';
// import MenuRow from '@/components/MenuRow';
// import { useAuth } from '@/context/AuthContext';
// import { useAppTheme } from '@/context/ThemeContext';
// import { useThemeColor } from '@/hooks/useThemeColor';
// import { getProfile } from '@/lib/supabase';

// const soon = () => Alert.alert('Coming soon');

// export default function AccountScreen() {
//   const { user, signOut } = useAuth();
//   const { theme, setPreference } = useAppTheme();
//   const insets = useSafeAreaInsets();
//   const [profile, setProfile] = useState<any>(null);
//   const [confirmLogout, setConfirmLogout] = useState(false);

//   const green = useThemeColor({}, 'button');
//   const border = useThemeColor({}, 'border');

//   useFocusEffect(
//     useCallback(() => {
//       if (user) getProfile(user.id).then(({ data }) => setProfile(data));
//     }, [user])
//   );

//   const handleLogout = async () => {
//     setConfirmLogout(false);
//     await signOut();
//     router.replace('/(auth)/sign-in');
//   };

//   const name = profile?.full_name ?? 'Your name';
//   const subtitle = profile?.phone ?? user?.email ?? '';

//   return (
//     <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
//       <View style={styles.header}>
//         <View style={[styles.logo, { backgroundColor: green }]}>
//           <Ionicons name="flash" size={18} color="#fff" />
//         </View>
//         <ThemedText style={styles.title}>Account</ThemedText>
//       </View>

//       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
//         <Pressable style={styles.profileRow} onPress={() => router.push('/settings/personal-info')}>
//           {profile?.avatar_url ? (
//             <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
//           ) : (
//             <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: green }]}>
//               <ThemedText style={styles.avatarInitial}>{name[0]?.toUpperCase()}</ThemedText>
//             </View>
//           )}
//           <View style={{ flex: 1 }}>
//             <ThemedText style={styles.name}>{name}</ThemedText>
//             <ThemedText style={styles.subtitle}>{subtitle}</ThemedText>
//           </View>
//           <Ionicons name="chevron-forward" size={20} color={border} />
//         </Pressable>

//         <View style={[styles.divider, { backgroundColor: border }]} />
//         <MenuRow icon="car-outline" label="My Vehicle" onPress={() => router.push('/settings/vehicles')} />

//         <View style={[styles.divider, { backgroundColor: border }]} />
//         <MenuRow icon="person-outline" label="Personal Info" onPress={() => router.push('/settings/personal-info')} />
//         <MenuRow icon="shield-checkmark-outline" label="Security" onPress={soon} />
//         <MenuRow icon="list-outline" label="Language" value="English (US)" onPress={soon} />
//         <MenuRow
//           icon="eye-outline"
//           label="Dark Mode"
//           right={
//             <Switch
//               value={theme === 'dark'}
//               onValueChange={(on) => setPreference(on ? 'dark' : 'light')}
//               trackColor={{ true: green, false: border }}
//               thumbColor="#fff"
//             />
//           }
//         />

//         <View style={[styles.divider, { backgroundColor: border }]} />
//         <MenuRow icon="document-text-outline" label="Help Center" onPress={soon} />
//         <MenuRow icon="lock-closed-outline" label="Privacy Policy" onPress={soon} />
//         <MenuRow icon="information-circle-outline" label="About EVPoint" onPress={soon} />
//         <MenuRow icon="log-out-outline" label="Logout" danger onPress={() => setConfirmLogout(true)} />
//       </ScrollView>

//       <Modal visible={confirmLogout} transparent animationType="slide" onRequestClose={() => setConfirmLogout(false)}>
//         <Pressable style={styles.overlay} onPress={() => setConfirmLogout(false)}>
//           <Pressable onPress={(e) => e.stopPropagation()}>
//             <ThemedView style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
//               <ThemedText style={styles.sheetTitle}>Logout</ThemedText>
//               <View style={[styles.divider, { backgroundColor: border }]} />
//               <ThemedText style={styles.sheetText}>Are you sure you want to log out?</ThemedText>
//               <View style={styles.sheetButtons}>
//                 <Pressable style={[styles.sheetBtn, { backgroundColor: green + '1F' }]} onPress={() => setConfirmLogout(false)}>
//                   <ThemedText style={[styles.sheetBtnText, { color: green }]}>Cancel</ThemedText>
//                 </Pressable>
//                 <Pressable style={[styles.sheetBtn, { backgroundColor: green }]} onPress={handleLogout}>
//                   <ThemedText style={[styles.sheetBtnText, { color: '#fff' }]}>Yes, Logout</ThemedText>
//                 </Pressable>
//               </View>
//             </ThemedView>
//           </Pressable>
//         </Pressable>
//       </Modal>
//     </ThemedView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, marginBottom: 12 },
//   logo: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
//   title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
//   content: { paddingHorizontal: 20, paddingBottom: 20 },
//   profileRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14 },
//   avatar: { width: 72, height: 72, borderRadius: 36 },
//   avatarFallback: { alignItems: 'center', justifyContent: 'center' },
//   avatarInitial: { color: '#fff', fontSize: 28, fontWeight: '700' },
//   name: { fontSize: 18, fontWeight: '700' },
//   subtitle: { opacity: 0.6, marginTop: 4 },
//   divider: { height: 1, marginVertical: 8 },
//   overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
//   sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24 },
//   sheetTitle: { textAlign: 'center', color: '#F75555', fontSize: 20, fontWeight: '700', marginBottom: 12 },
//   sheetText: { textAlign: 'center', fontSize: 16, fontWeight: '600', marginVertical: 20 },
//   sheetButtons: { flexDirection: 'row', gap: 12 },
//   sheetBtn: { flex: 1, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
//   sheetBtnText: { fontWeight: '700', fontSize: 15 },
// });


import React, { useCallback, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import MenuRow from '@/components/MenuRow';
import { useAuth } from '@/context/AuthContext';
import { useAppTheme } from '@/context/ThemeContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { getProfile, supabase } from '@/lib/supabase';

const soon = () => Alert.alert('Coming soon');

export default function AccountScreen() {
  const { user, signOut } = useAuth();
  const { theme, setPreference } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<any>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const green = useThemeColor({}, 'button');
  const border = useThemeColor({}, 'border');

  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      getProfile(user.id).then(({ data }) => setProfile(data));
      // Station admins also get the receipt review screen
      supabase.from('station_admins').select('station_id').eq('user_id', user.id).limit(1)
        .then(({ data }) => setIsAdmin(!!data?.length));
    }, [user])
  );

  const handleLogout = async () => {
    setConfirmLogout(false);
    await signOut();
    router.replace('/(auth)/sign-in');
  };

  const name = profile?.full_name ?? 'Your name';
  const subtitle = profile?.phone ?? user?.email ?? '';

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: green }]}>
          <Ionicons name="flash" size={18} color="#fff" />
        </View>
        <ThemedText style={styles.title}>Account</ThemedText>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Pressable style={styles.profileRow} onPress={() => router.push('/settings/personal-info')}>
          {profile?.avatar_url ? (
            <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: green }]}>
              <ThemedText style={styles.avatarInitial}>{name[0]?.toUpperCase()}</ThemedText>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <ThemedText style={styles.name}>{name}</ThemedText>
            <ThemedText style={styles.subtitle}>{subtitle}</ThemedText>
          </View>
          <Ionicons name="chevron-forward" size={20} color={border} />
        </Pressable>

        <View style={[styles.divider, { backgroundColor: border }]} />
        <MenuRow icon="car-outline" label="My Vehicle" onPress={() => router.push('/settings/vehicles')} />
        <MenuRow icon="receipt-outline" label="My Bookings & Payments" onPress={() => router.push('/booking')} />
        {isAdmin && (
          <MenuRow icon="checkmark-done-outline" label="Station Payments" onPress={() => router.push('/station-bookings')} />
        )}

        <View style={[styles.divider, { backgroundColor: border }]} />
        <MenuRow icon="person-outline" label="Personal Info" onPress={() => router.push('/settings/personal-info')} />
        <MenuRow icon="shield-checkmark-outline" label="Security" onPress={soon} />
        <MenuRow icon="list-outline" label="Language" value="English (US)" onPress={soon} />
        <MenuRow
          icon="eye-outline"
          label="Dark Mode"
          right={
            <Switch
              value={theme === 'dark'}
              onValueChange={(on) => setPreference(on ? 'dark' : 'light')}
              trackColor={{ true: green, false: border }}
              thumbColor="#fff"
            />
          }
        />

        <View style={[styles.divider, { backgroundColor: border }]} />
        <MenuRow icon="document-text-outline" label="Help Center" onPress={soon} />
        <MenuRow icon="lock-closed-outline" label="Privacy Policy" onPress={soon} />
        <MenuRow icon="information-circle-outline" label="About EVPoint" onPress={soon} />
        <MenuRow icon="log-out-outline" label="Logout" danger onPress={() => setConfirmLogout(true)} />
      </ScrollView>

      <Modal visible={confirmLogout} transparent animationType="slide" onRequestClose={() => setConfirmLogout(false)}>
        <Pressable style={styles.overlay} onPress={() => setConfirmLogout(false)}>
          <Pressable onPress={(e) => e.stopPropagation()}>
            <ThemedView style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
              <ThemedText style={styles.sheetTitle}>Logout</ThemedText>
              <View style={[styles.divider, { backgroundColor: border }]} />
              <ThemedText style={styles.sheetText}>Are you sure you want to log out?</ThemedText>
              <View style={styles.sheetButtons}>
                <Pressable style={[styles.sheetBtn, { backgroundColor: green + '1F' }]} onPress={() => setConfirmLogout(false)}>
                  <ThemedText style={[styles.sheetBtnText, { color: green }]}>Cancel</ThemedText>
                </Pressable>
                <Pressable style={[styles.sheetBtn, { backgroundColor: green }]} onPress={handleLogout}>
                  <ThemedText style={[styles.sheetBtnText, { color: '#fff' }]}>Yes, Logout</ThemedText>
                </Pressable>
              </View>
            </ThemedView>
          </Pressable>
        </Pressable>
      </Modal>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, marginBottom: 12 },
  logo: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  content: { paddingHorizontal: 20, paddingBottom: 20 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14 },
  avatar: { width: 72, height: 72, borderRadius: 36 },
  avatarFallback: { alignItems: 'center', justifyContent: 'center' },
  avatarInitial: { color: '#fff', fontSize: 28, fontWeight: '700' },
  name: { fontSize: 18, fontWeight: '700' },
  subtitle: { opacity: 0.6, marginTop: 4 },
  divider: { height: 1, marginVertical: 8 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24 },
  sheetTitle: { textAlign: 'center', color: '#F75555', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  sheetText: { textAlign: 'center', fontSize: 16, fontWeight: '600', marginVertical: 20 },
  sheetButtons: { flexDirection: 'row', gap: 12 },
  sheetBtn: { flex: 1, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  sheetBtnText: { fontWeight: '700', fontSize: 15 },
});