import React from 'react';
import { Linking, View } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import Screen from '@/components/Screen';
import MenuRow from '@/components/MenuRow';
import { ThemedText } from '@/components/ThemedText';
import { SUPPORT } from '@/constants/Support';
import { useThemeColor } from '@/hooks/useThemeColor';

export default function AboutScreen() {
  const green = useThemeColor({}, 'button');
  return (
    <Screen title="About EVPoint">
      <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
        <Ionicons name="flash" size={80} color={green} />
        <ThemedText style={{ fontSize: 20, fontWeight: '700' }}>EVPoint v{Constants.expoConfig?.version}</ThemedText>
      </View>
      <View style={{ paddingHorizontal: 20 }}>
        <MenuRow label="Privacy Policy" onPress={() => router.push('/settings/privacy')} />
        <MenuRow label="Help & Feedback" onPress={() => router.push('/settings/help')} />
        {!!SUPPORT.Website && <MenuRow label="Visit Our Website" onPress={() => Linking.openURL(SUPPORT.Website)} />}
      </View>
    </Screen>
  );
}