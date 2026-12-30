import React from 'react';
import { Alert, View } from 'react-native';
import Screen from '@/components/Screen';
import MenuRow from '@/components/MenuRow';
import { ThemedText } from '@/components/ThemedText';
import { supabase } from '@/lib/supabase';

export default function SecurityScreen() {
  const signOutOthers = () =>
    Alert.alert('Sign out other devices?', 'You will stay signed in on this one.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: async () => {
        const { error } = await supabase.auth.signOut({ scope: 'others' });
        Alert.alert(error ? error.message : 'Other devices have been signed out');
      } },
    ]);

  return (
    <Screen title="Security">
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <ThemedText>You sign in with Google or an email code, so there is no password to change.</ThemedText>
        <MenuRow icon="phone-portrait-outline" label="Sign out other devices" onPress={signOutOthers} />
      </View>
    </Screen>
  );
}