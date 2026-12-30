import React from 'react';
import { ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '@/components/Screen';
import MenuRow from '@/components/MenuRow';
import { useThemeColor } from '@/hooks/useThemeColor';

const LATER = ['French', 'Spanish', 'Arabic', 'Mandarin'];

export default function LanguageScreen() {
  const green = useThemeColor({}, 'button');
  return (
    <Screen title="Language">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20 }}>
        <MenuRow label="English (US)" right={<Ionicons name="checkmark" size={22} color={green} />} />
        {LATER.map((l) => <MenuRow key={l} label={l} value="Coming soon" />)}
      </ScrollView>
    </Screen>
  );
}