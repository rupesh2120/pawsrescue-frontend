export type Location = { lat: number; lon: number; label: string };
export type Vet = Location & { id: string; name: string; address: string; phone?: string; image?: string; category: string; distance: number };
export async function searchLocations(query: string, signal: AbortSignal): Promise<Location[]> {
  const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5&lang=en`, { signal: AbortSignal.any([signal, AbortSignal.timeout(35000)]) });
  if (!response.ok) throw new Error('Address search is unavailable. Please try again.');
  const data: { features: { geometry: { coordinates: number[] }; properties: Record<string, string> }[] } = await response.json();
  return data.features.map(({ geometry, properties: p }) => ({ lat: geometry.coordinates[1], lon: geometry.coordinates[0], label: [...new Set([p.name, p.street, p.city, p.state, p.country].filter(Boolean))].join(', ') }));
}
export async function findVets(location: Location, signal: AbortSignal): Promise<Vet[]> {
  const query = `[out:json][timeout:25];nwr["amenity"="veterinary"](around:15000,${location.lat},${location.lon});out center tags;`;
  const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(35000)]) });
  if (!response.ok) throw new Error('Vet listings are temporarily unavailable. Please try again.');
  const data: { elements: { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags: Record<string, string> }[]; remark?: string } = await response.json();
  if (data.remark) throw new Error('The listing service is busy. Please try again.');
  return data.elements.flatMap(e => {
    const lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (lat === undefined || lon === undefined) return [];
    const t = e.tags;
    const category = /government|public/i.test(t['operator:type'] || t.ownership || '') || /\b(government|govt)\b/i.test(t.name || '') ? 'Government' : /private/i.test(t['operator:type'] || t.ownership || '') ? 'Private' : 'Unspecified';
    const rad = Math.PI / 180;
    const a = Math.sin((lat - location.lat) * rad / 2) ** 2 + Math.cos(location.lat * rad) * Math.cos(lat * rad) * Math.sin((lon - location.lon) * rad / 2) ** 2;
    return [{ id: `${e.type}-${e.id}`, lat, lon, label: t.name || 'Veterinary clinic', name: t.name || 'Veterinary clinic', address: t['addr:full'] || [t['addr:housenumber'], t['addr:street'], t['addr:suburb'], t['addr:city'], t['addr:postcode']].filter(Boolean).join(', ') || 'Street address unavailable · view location on map', phone: t.phone || t['contact:phone'], image: t.image?.startsWith('https://') ? t.image : undefined, category, distance: 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) }];
  }).sort((a, b) => a.distance - b.distance);
}
