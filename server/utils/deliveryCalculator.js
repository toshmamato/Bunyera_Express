export const RESTAURANT_COORDS = { lat: 41.2858, lng: 69.2036 };

export function calculateDistanceKm(lat1, lon1, lat2 = RESTAURANT_COORDS.lat, lon2 = RESTAURANT_COORDS.lng) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

export function calculateDeliveryFee(distanceKm) {
  const baseFee = 8000;
  if (distanceKm <= 2) return baseFee;
  const extraKm = Math.ceil(distanceKm - 2);
  return baseFee + extraKm * 2500;
}
