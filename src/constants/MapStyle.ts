// Google Maps (Android) dark style. iOS uses its own dark map.
export const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#1F222A' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#A7ABB3' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1F222A' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#353840' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17222B' }] },
];