export type LatLng = { latitude: number; longitude: number };

// OSRM public demo server: for testing only
export async function getRoute(from: LatLng, to: LatLng) {
  const res = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${from.longitude},${from.latitude};${to.longitude},${to.latitude}?overview=full&geometries=geojson`
  );
  const best = (await res.json()).routes?.[0];
  if (!best) throw new Error('No route found');
  return {
    points: best.geometry.coordinates.map(([longitude, latitude]: number[]) => ({ latitude, longitude })) as LatLng[],
    km: best.distance / 1000,
    minutes: Math.ceil(best.duration / 60),
  };
}