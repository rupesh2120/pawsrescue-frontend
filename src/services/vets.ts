import { bounded, loadPlaces } from './googlePlaces';
export type Location = { lat: number; lon: number; label: string };
export type Vet = Location & { id: string; name: string; address: string; phone?: string; image?: string; category: string; distance: number; attributions?: { provider: string; providerURI?: string }[] };
export async function searchLocations(query: string, signal: AbortSignal): Promise<Location[]> {
  const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5&lang=en`, { signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]) });
  if (!response.ok) throw new Error('Address search is unavailable. Please try again.');
  const data: { features: { geometry: { coordinates: number[] }; properties: Record<string, string> }[] } = await response.json();
  return data.features.map(({ geometry, properties: p }) => ({ lat: geometry.coordinates[1], lon: geometry.coordinates[0], label: [...new Set([p.name, p.street, p.city, p.state, p.country].filter(Boolean))].join(', ') }));
}
export async function findVets(location: Location, signal: AbortSignal): Promise<{ vets: Vet[]; radius: number }> {
  signal.throwIfAborted();
  if (!Number.isFinite(location.lat) || !Number.isFinite(location.lon) || Math.abs(location.lat) > 90 || Math.abs(location.lon) > 180) {
    throw new Error('Invalid location. Please choose another address.');
  }
  // Prevent a late first response from starting another billable request after the deadline.
  signal = AbortSignal.any([signal, AbortSignal.timeout(12000)]);
  return bounded((async () => {
    const { Place, SearchNearbyRankPreference } = await loadPlaces();
    signal.throwIfAborted();
    const search = (radius: number) => Place.searchNearby({
      fields: ['id', 'displayName', 'formattedAddress', 'location', 'nationalPhoneNumber', 'attributions'],
      locationRestriction: { center: { lat: location.lat, lng: location.lon }, radius: radius * 1000 },
      includedTypes: ['veterinary_care'],
      maxResultCount: 20,
      rankPreference: SearchNearbyRankPreference.DISTANCE,
    });
    let radius = 15;
    let { places } = await search(radius);
    signal.throwIfAborted();
    if (!places.length) {
      radius = 50;
      ({ places } = await search(radius));
      signal.throwIfAborted();
    }
    const seen = new Set<string>();
    const vets: Vet[] = [];
    for (const place of places) {
      if (!place.location || seen.has(place.id)) continue;
      seen.add(place.id);
      const lat = place.location.lat(), lon = place.location.lng();
      const name = place.displayName || 'Veterinary clinic';
      // Google does not supply ownership. Only label it when explicitly stated in the name.
      const category = /\b(government|govt|municipal)\b/i.test(name) ? 'Government' : /\bprivate\b/i.test(name) ? 'Private' : 'Unspecified';
      const rad = Math.PI / 180;
      const a = Math.min(1, Math.sin((lat - location.lat) * rad / 2) ** 2 + Math.cos(location.lat * rad) * Math.cos(lat * rad) * Math.sin((lon - location.lon) * rad / 2) ** 2);
      vets.push({ id: place.id, lat, lon, label: name, name, address: place.formattedAddress || 'View location on Google Maps', phone: place.nationalPhoneNumber, category, distance: 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)), attributions: place.attributions });
    }
    return { vets: vets.sort((a, b) => a.distance - b.distance), radius };
  })().catch(error => {
    if (signal.aborted) throw signal.reason;
    if (error instanceof Error && /configured|connect to Google/.test(error.message)) throw error;
    throw new Error('Google Places is unavailable. Please retry or use Google Maps below.');
  }), signal);
}
