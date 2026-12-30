import React from 'react';
import { ScrollView } from 'react-native';
import Screen from '@/components/Screen';
import { ThemedText } from '@/components/ThemedText';

// DRAFT: check this against what you really do with data, and get it reviewed, before release
const SECTIONS = [
  ['Information we collect', 'Your name, email and phone number. Profile details you choose to add, such as photo, gender, date of birth, address and country. Your vehicles, bookings and payment receipts. Your location, when you allow it.'],
  ['How we use it', 'To sign you in, show stations and directions, manage bookings and check payments.'],
  ['Who sees it', 'Station staff see the booking and receipt details they need. Our service providers process data to run the app.'],
  ['Your choices', 'You can edit your profile in the app and turn off location access in your phone settings. Contact us through the Help Center to ask for your data to be deleted.'],
];

export default function PrivacyScreen() {
  return (
    <Screen title="Privacy Policy">
      <ScrollView contentContainerStyle={{ padding: 20, gap: 8 }}>
        {SECTIONS.map(([heading, body]) => (
          <React.Fragment key={heading}>
            <ThemedText style={{ fontSize: 18, fontWeight: '700', marginTop: 12 }}>{heading}</ThemedText>
            <ThemedText>{body}</ThemedText>
          </React.Fragment>
        ))}
      </ScrollView>
    </Screen>
  );
}