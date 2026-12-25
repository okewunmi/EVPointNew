import { useEffect, useState, useSyncExternalStore } from 'react';
import { supabase } from '@/lib/supabase';

export const POWER = [2, 7, 22, 50, 100, 150];
export const TIERS = [[4.5, 5.1], [4, 4.5], [3.5, 4], [3, 3.5]];

export const DEFAULT_FILTERS = {
  useLocation: true,
  plugs: [] as string[],
  power: [0, POWER.length - 1],
  access: null as 'available' | 'in_use' | null,
  cost: null as 'fee' | 'free' | null,
  activation: [] as string[],
  tier: null as number | null,
  traffic: false,
  mapType: 'standard' as 'standard' | 'satellite' | 'hybrid',
};
export type Filters = typeof DEFAULT_FILTERS;

// Small shared store: the filter screen writes, the home screen reads
let current = DEFAULT_FILTERS;
const listeners = new Set<() => void>();
export const getFilters = () => current;
export const setFilters = (next: Filters) => {
  current = next;
  listeners.forEach((l) => l());
};
export const useFilters = () =>
  useSyncExternalStore((l) => {
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, getFilters);

const plugKey = (type = '') => {
  const t = type.toLowerCase().replace(/[^a-z0-9]/g, '');
  return ['tesla', 'chademo', 'ccs1', 'ccs2', 'type1'].find((k) => t.includes(k)) ?? (t.includes('j1772') ? 'type1' : 'type2');
};

export function useFilteredStations<T extends Record<string, any>>(stations: T[]) {
  const f = useFilters();
  const [chargers, setChargers] = useState<any[]>([]);

  useEffect(() => {
    supabase.from('chargers').select('station_id, connector_type, max_kw').then(({ data }) => setChargers(data ?? []));
  }, [f]);

  const needsCharger = f.plugs.length > 0 || f.power[0] > 0 || f.power[1] < POWER.length - 1;
  const max = f.power[1] === POWER.length - 1 ? Infinity : POWER[f.power[1]];

  return stations.filter((s) => {
    if (f.access && s.status !== f.access) return false;
    if (f.cost && /free/i.test(s.cost_info ?? '') !== (f.cost === 'free')) return false;
    if (f.tier != null && !(Number(s.rating) >= TIERS[f.tier][0] && Number(s.rating) < TIERS[f.tier][1])) return false;
    if (f.activation.length && !f.activation.some((a) => s.activation_types?.includes(a))) return false;
    return !needsCharger || chargers.some((c) =>
      c.station_id === s.id &&
      (!f.plugs.length || f.plugs.includes(plugKey(c.connector_type))) &&
      c.max_kw >= POWER[f.power[0]] && c.max_kw <= max);
  });
}