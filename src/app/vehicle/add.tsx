import React, { useEffect, useState } from 'react';
import { Alert, BackHandler, FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/context/AuthContext';
import { useThemeColor } from '@/hooks/useThemeColor';
import { addUserVehicle, getBrands, getModels, getTrims } from '@/lib/supabase';

type Item = { id: string; name: string };
const TITLES = ['Select Brand', 'Select Model', 'Trim', ''];

export default function AddVehicleScreen() {
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<Item[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const green = useThemeColor({}, 'button');
  const cardBg = useThemeColor({}, 'card');
  const text = useThemeColor({}, 'text');
  const line = useThemeColor({ light: '#eee', dark: '#2A2D36' }, 'icon');

  useEffect(() => {
    if (step === 3) return;
    let current = true;
    setItems([]);
    setLoading(true);
    const request = step === 0 ? getBrands() : step === 1 ? getModels(picked[0].id) : getTrims(picked[1].id);
    request.then(({ data, error }) => {
      if (!current) return;
      if (error) Alert.alert('Could not load the list', error.message);
      setItems(data ?? []);
      setLoading(false);
    });
    return () => { current = false; };
  }, [step]);

  const back = () => {
    if (!step) return router.back();
    setPicked(picked.slice(0, step - 1));
    setStep(step - 1);
    setQuery('');
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!step) return false;
      back();
      return true;
    });
    return () => sub.remove();
  }, [step, picked]);

  const choose = (item: Item) => {
    setPicked([...picked, item]);
    setStep(step + 1);
    setQuery('');
  };

  const save = async () => {
    if (!user) return Alert.alert('Sign in first');
    setSaving(true);
    const { error } = await addUserVehicle(user.id, picked[0].name, picked[1].name, picked[2]?.name ?? null);
    setSaving(false);
    if (error) return Alert.alert('Could not add vehicle', error.message);
    router.back();
  };

  return (
    <ThemedView style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={styles.header}>
        <Pressable onPress={back}><Ionicons name="arrow-back" size={26} color={text} /></Pressable>
        <ThemedText style={styles.title}>{TITLES[step]}</ThemedText>
      </View>

      {step < 3 ? (
        <>
          <TextInput value={query} onChangeText={setQuery} placeholder="Search" placeholderTextColor="#999"
            style={[styles.search, { backgroundColor: cardBg, color: text }]} />
          <FlatList
            data={items.filter((i) => i.name.toLowerCase().includes(query.trim().toLowerCase()))}
            keyExtractor={(i) => i.id}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 20 }}
            ListEmptyComponent={<ThemedText style={styles.empty}>{loading ? 'Loading…' : 'Nothing found'}</ThemedText>}
            ListFooterComponent={step === 2 && !loading && items.length === 0 ? (
              <Pressable onPress={() => setStep(3)}>
                <ThemedText style={[styles.empty, { color: green }]}>Continue without a trim</ThemedText>
              </Pressable>
            ) : null}
            renderItem={({ item }) => (
              <Pressable style={[styles.row, { borderBottomColor: line }]} onPress={() => choose(item)}>
                <ThemedText style={styles.item}>{item.name}</ThemedText>
                <Ionicons name="chevron-forward" size={20} color={text} />
              </Pressable>
            )}
          />
        </>
      ) : (
        <View style={styles.confirm}>
          <MaterialCommunityIcons name="car-sports" size={140} color={green} style={{ alignSelf: 'center' }} />
          <View style={[styles.card, { backgroundColor: cardBg, borderColor: line }]}>
            {picked.map((p) => <ThemedText key={p.id} style={styles.item}>{p.name}</ThemedText>)}
          </View>
          <Pressable disabled={saving} onPress={save}
            style={[styles.button, { backgroundColor: green, opacity: saving ? 0.5 : 1, marginBottom: insets.bottom + 16 }]}>
            <ThemedText style={styles.buttonText}>Add this Vehicle</ThemedText>
          </Pressable>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 18, paddingHorizontal: 20, paddingBottom: 16 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  search: { marginHorizontal: 20, borderRadius: 14, paddingHorizontal: 16, height: 52 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1 },
  item: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  empty: { textAlign: 'center', marginTop: 30 },
  confirm: { flex: 1, padding: 20, justifyContent: 'space-between' },
  card: { borderWidth: 1, borderRadius: 18, padding: 20, gap: 20 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
});