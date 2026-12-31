import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// SecureStore items must be small, so the session is split into pieces
const SIZE = 600;
const safe = (key: string) => key.replace(/[^\w.-]/g, '_');

async function removeItem(key: string) {
  const k = safe(key);
  const count = Number(await SecureStore.getItemAsync(k)) || 0;
  await SecureStore.deleteItemAsync(k);
  for (let i = 0; i < count; i++) await SecureStore.deleteItemAsync(`${k}_${i}`);
  await AsyncStorage.removeItem(key);
}

async function setItem(key: string, value: string) {
  await removeItem(key);
  const k = safe(key);
  const count = Math.ceil(value.length / SIZE);
  for (let i = 0; i < count; i++) {
    await SecureStore.setItemAsync(`${k}_${i}`, value.slice(i * SIZE, (i + 1) * SIZE));
  }
  await SecureStore.setItemAsync(k, String(count));
}

async function getItem(key: string) {
  const k = safe(key);
  const count = Number(await SecureStore.getItemAsync(k));
  if (!count) {
    // Move a session saved by the old version, so nobody is logged out
    const old = await AsyncStorage.getItem(key);
    if (old) await setItem(key, old);
    return old;
  }
  const parts = await Promise.all(Array.from({ length: count }, (_, i) => SecureStore.getItemAsync(`${k}_${i}`)));
  return parts.some((p) => p === null) ? null : parts.join('');
}

export const secureStorage = { getItem, setItem, removeItem };