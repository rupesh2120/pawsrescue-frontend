// Browser SDK keys are public. Restrict this key by website referrer AND API in Google Cloud.
export type GooglePlace = {
  id: string;
  displayName?: string;
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  location?: { lat(): number; lng(): number };
  attributions?: { provider: string; providerURI?: string }[];
};
type PlacesLibrary = {
  Place: { searchNearby(request: {
    fields: string[];
    locationRestriction: { center: { lat: number; lng: number }; radius: number };
    includedTypes: string[];
    maxResultCount: number;
    rankPreference: string;
  }): Promise<{ places: GooglePlace[] }> };
  SearchNearbyRankPreference: { DISTANCE: string };
};
type MapsGlobal = { maps: { importLibrary(name: string): Promise<PlacesLibrary> } };
let library: Promise<PlacesLibrary> | undefined;

export function loadPlaces(): Promise<PlacesLibrary> {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();
  if (!key) return Promise.reject(new Error('Nearby clinic search is not configured yet. Please use Google Maps below.'));
  if (library) return library;
  library = new Promise<PlacesLibrary>((resolve, reject) => {
    const host = window as typeof window & { google?: MapsGlobal; pawsVetMapsReady?: () => void };
    const script = document.createElement('script');
    const timer = window.setTimeout(() => fail(), 10000);
    const cleanup = () => { window.clearTimeout(timer); delete host.pawsVetMapsReady; };
    const fail = () => { cleanup(); script.remove(); reject(new Error('Could not connect to Google Maps. Please retry or use the map link below.')); };
    const ready = () => {
      if (!host.google) { fail(); return; }
      host.google.maps.importLibrary('places').then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
    };
    if (host.google?.maps.importLibrary) { ready(); return; }
    host.pawsVetMapsReady = ready;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&v=weekly&callback=pawsVetMapsReady`;
    script.async = true;
    script.onerror = fail;
    document.head.append(script);
  }).catch(error => { library = undefined; throw error; });
  return library;
}

// The SDK does not support AbortSignal. Stop waiting and ignore late SDK responses.
export function bounded<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const abort = () => { cleanup(); reject(signal.reason); };
    const timer = setTimeout(() => { cleanup(); reject(new Error('Clinic search took too long. Please retry or use Google Maps below.')); }, 12000);
    const cleanup = () => { clearTimeout(timer); signal.removeEventListener('abort', abort); };
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    work.then(value => { cleanup(); resolve(value); }, error => { cleanup(); reject(error); });
  });
}
