import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, TextInput, View } from 'react-native';
import Screen from '@/components/Screen';
import MenuRow from '@/components/MenuRow';
import { ThemedText } from '@/components/ThemedText';
import { SUPPORT } from '@/constants/Support';
import { useThemeColor } from '@/hooks/useThemeColor';

const FAQ = [
  ['What is EVPoint?', 'An app for finding EV charging stations and booking a charger.'],
  ['How can I make a station booking?', 'Open a station, choose your vehicle, charger, date and time, then confirm.'],
  ['How do I pay?', 'By bank transfer. Upload your receipt and the station will review it.'],
  ['Can I cancel a booking?', 'If you have already paid, contact the station to cancel and arrange a refund.'],
  ['How can I log out?', 'Go to Account and tap Logout.'],
];

export default function HelpScreen() {
  const [tab, setTab] = useState<'FAQ' | 'Contact us'>('FAQ');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState('');
  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const border = useThemeColor({}, 'border');
  const links = Object.entries(SUPPORT).filter(([, url]) => url);
  const card = { borderWidth: 1, borderColor: border, borderRadius: 16, paddingHorizontal: 16 };

  return (
    <Screen title="Help Center">
      <View style={{ flexDirection: 'row', paddingHorizontal: 20 }}>
        {(['FAQ', 'Contact us'] as const).map((t) => (
          <Pressable key={t} onPress={() => setTab(t)}
            style={{ flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: tab === t ? green : border }}>
            <ThemedText style={{ color: tab === t ? green : '#9E9E9E', fontWeight: '600' }}>{t}</ThemedText>
          </Pressable>
        ))}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: 20, gap: 14 }}>
        {tab === 'FAQ' ? (
          <>
            <TextInput value={query} onChangeText={setQuery} placeholder="Search" placeholderTextColor="#999" style={[card, { height: 48, color: text }]} />
            {FAQ.filter(([q]) => q.toLowerCase().includes(query.trim().toLowerCase())).map(([q, a]) => (
              <Pressable key={q} style={[card, { paddingVertical: 16, gap: 10 }]} onPress={() => setOpen(open === q ? '' : q)}>
                <ThemedText style={{ fontWeight: '700' }}>{q}</ThemedText>
                {open === q && <ThemedText>{a}</ThemedText>}
              </Pressable>
            ))}
          </>
        ) : links.length ? (
          links.map(([label, url]) => (
            <View key={label} style={card}><MenuRow label={label} onPress={() => Linking.openURL(url)} /></View>
          ))
        ) : <ThemedText>Contact details are coming soon.</ThemedText>}
      </ScrollView>
    </Screen>
  );
}