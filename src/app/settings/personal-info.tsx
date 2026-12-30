import React, { useCallback, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { getProfile, upsertProfile } from '@/lib/supabase';

const GENDERS = ['Male', 'Female', 'Other'];

// The database stores 1995-12-27, the screen shows 12/27/1995
const toDisplay = (iso?: string | null) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
};
const toIso = (display: string) => {
  const [m, d, y] = display.split('/');
  return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
};

function Field({ label, ...props }: TextInputProps & { label: string }) {
  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  return (
    <View style={{ marginTop: 18 }}>
      <ThemedText style={styles.label}>{label}</ThemedText>
      <TextInput
        placeholderTextColor="#999"
        {...props}
        style={[styles.input, { color: text, borderBottomColor: green }, props.editable === false && { opacity: 0.6 }]}
      />
    </View>
  );
}

export default function PersonalInfoScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: '', phone: '', gender: '', dob: '', street_address: '', country: '',
  });

  const green = useThemeColor({}, 'button');
  const text = useThemeColor({}, 'text');
  const border = useThemeColor({}, 'border');

  const load = useCallback(() => {
    if (!user) return;
    getProfile(user.id).then(({ data }) => {
      if (!data) return;
      setAvatarUrl(data.avatar_url);
      setForm({
        full_name: data.full_name ?? '',
        phone: data.phone ?? '',
        gender: data.gender ?? '',
        dob: toDisplay(data.date_of_birth),
        street_address: data.street_address ?? '',
        country: data.country ?? '',
      });
    });
  }, [user]);

  useFocusEffect(load);

  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!user) return;
    if (!form.full_name.trim()) return Alert.alert('Name is required');
    if (form.dob && !/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(form.dob)) {
      return Alert.alert('Use the date format MM/DD/YYYY');
    }

    setSaving(true);
    const { error } = await upsertProfile(user.id, {
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      // Leave gender and date undefined when empty so an existing value is never overwritten with ''
      gender: form.gender || undefined,
      date_of_birth: form.dob ? toIso(form.dob) : undefined,
      street_address: form.street_address.trim(),
      country: form.country.trim(),
    });
    setSaving(false);

    if (error) return Alert.alert('Something went wrong', error.message);
    setEditing(false);
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={text} />
        </Pressable>
        <ThemedText style={styles.title}>Personal Info</ThemedText>
        <Pressable
          onPress={() => {
            if (editing) load(); // discard unsaved changes
            setEditing(!editing);
          }}
        >
          <Ionicons name={editing ? 'close' : 'create-outline'} size={24} color={text} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
      >
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: green, alignItems: 'center', justifyContent: 'center' }]}>
            <ThemedText style={styles.avatarInitial}>{form.full_name[0]?.toUpperCase() ?? '?'}</ThemedText>
          </View>
        )}

        <Field label="Full Name" value={form.full_name} onChangeText={set('full_name')} editable={editing} />
        <Field
          label="Phone Number"
          value={form.phone}
          onChangeText={set('phone')}
          editable={editing}
          keyboardType="phone-pad"
          placeholder="+234 800 000 0000"
        />
        <Field label="Email" value={user?.email ?? ''} editable={false} />

        <ThemedText style={[styles.label, { marginTop: 18 }]}>Gender</ThemedText>
        <View style={styles.chips}>
          {GENDERS.map((g) => {
            const selected = form.gender === g;
            return (
              <Pressable
                key={g}
                disabled={!editing}
                onPress={() => set('gender')(g)}
                style={[
                  styles.chip,
                  { borderColor: selected ? green : border },
                  selected && { backgroundColor: green },
                ]}
              >
                <ThemedText style={{ color: selected ? '#fff' : text }}>{g}</ThemedText>
              </Pressable>
            );
          })}
        </View>

        <Field
          label="Date of Birth"
          value={form.dob}
          onChangeText={set('dob')}
          editable={editing}
          placeholder="MM/DD/YYYY"
          keyboardType="numbers-and-punctuation"
        />
        <Field label="Street Address" value={form.street_address} onChangeText={set('street_address')} editable={editing} />
        <Field label="Country" value={form.country} onChangeText={set('country')} editable={editing} />
      </ScrollView>

      {editing && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16, borderTopColor: border }]}>
          <Pressable style={[styles.saveBtn, { backgroundColor: green }]} onPress={handleSave} disabled={saving}>
            <ThemedText style={styles.saveText}>{saving ? 'Saving…' : 'Save'}</ThemedText>
          </Pressable>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, marginBottom: 12 },
  title: { flex: 1, fontSize: 22, lineHeight: 28, fontWeight: '700' },
  avatar: { width: 110, height: 110, borderRadius: 55, alignSelf: 'center', marginVertical: 12 },
  avatarInitial: { color: '#fff', fontSize: 40, fontWeight: '700' },
  label: { fontSize: 14, fontWeight: '600' },
  input: { borderBottomWidth: 1, paddingVertical: 10, fontSize: 16, fontWeight: '500' },
  chips: { flexDirection: 'row', gap: 10, marginTop: 10 },
  chip: { borderWidth: 1, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 18 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, borderTopWidth: 1 },
  saveBtn: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  saveText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});