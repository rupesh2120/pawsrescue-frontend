import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Heart, LoaderCircle, LocateFixed, MapPin, Navigation, Phone, Search, Stethoscope } from 'lucide-react';
import { findVets, searchLocations, type Location, type Vet } from '../services/vets';

export function VetCarePage() {
  const [location, setLocation] = useState<Location>({ lat: 28.6139, lon: 77.209, label: 'New Delhi, India' });
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [vets, setVets] = useState<Vet[]>([]);
  const [loading, setLoading] = useState(true);
  const [radius, setRadius] = useState(15);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All care');
  const [retry, setRetry] = useState(0);
  const [active, setActive] = useState(-1);
  const geoRequest = useRef(0);
  useEffect(() => {
    const controller = new AbortController();
    findVets(location, controller.signal).then(result => { if (!controller.signal.aborted) { setVets(result.vets); setRadius(result.radius); } }).catch(e => { if (!controller.signal.aborted) setError(e.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [location, retry]);
  useEffect(() => {
    const controller = new AbortController();
    if (query.trim().length < 3) return;
    const timer = setTimeout(() => {
      searchLocations(query.trim(), controller.signal).then(results => { if (controller.signal.aborted) return; setSuggestions(results); if (!results.length) setSearchError('No matching addresses. Try a city or postcode.'); }).catch(e => { if (!controller.signal.aborted) setSearchError(e.message); }).finally(() => { if (!controller.signal.aborted) setSearching(false); });
    }, 400);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);
  function choose(next: Location) { setRadius(15); setLoading(true); setError(''); setVets([]); setSearching(false); setSearchError(''); setActive(-1); geoRequest.current++; setLocating(false); setLocation(next); setQuery(''); setSuggestions([]); setFilter('All care'); }
  function locate() {
    if (!navigator.geolocation) { setSearchError('Your browser does not support location. Search an address instead.'); return; }
    const request = ++geoRequest.current;
    setLocating(true); setSearchError('');
    navigator.geolocation.getCurrentPosition(position => {
      if (request !== geoRequest.current) return;
      choose({ lat: position.coords.latitude, lon: position.coords.longitude, label: 'your current location' });
    }, () => { if (request === geoRequest.current) { setLocating(false); setSearchError('Unable to access your location. Allow location access or search an address.'); } }, { timeout: 12000, maximumAge: 60000 });
  }
  const visible = vets.filter(v => filter === 'All care' || v.category === filter);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`veterinary clinics near ${location.lat},${location.lon}`)}`;
  return <main className="care-page">
    <section className="care-hero"><div className="care-shell"><span className="care-eyebrow"><Stethoscope size={16} /> HERE FOR THEIR HEALTH</span><h1>Little paws.<br /><span>The right care.</span></h1><p>Find a helping hand for the ones who can’t ask.<br />Discover veterinary clinics and animal hospitals near you.</p><div className="care-hero-note"><Heart size={18} /> Because every animal deserves care.</div></div><div className="care-hero-art" aria-hidden="true"><Stethoscope /><span>Care is a kind of love.</span></div></section>
    <div className="care-shell care-content"><section className="care-search-panel" aria-label="Find veterinary care"><div className="care-search-row"><button className="care-location" onClick={locate} disabled={locating}>{locating ? <LoaderCircle className="animate-spin" size={19} /> : <LocateFixed size={19} />}{locating ? 'Locating…' : 'Current Location'}</button><span className="care-search-or">or</span><div className="care-autocomplete"><Search size={20} /><input aria-label="Search a city, area or address" role="combobox" aria-autocomplete="list" aria-expanded={suggestions.length > 0} aria-controls="address-suggestions" aria-activedescendant={active >= 0 ? `address-${active}` : undefined} placeholder="Search a city, area or address" value={query} onChange={e => { setQuery(e.target.value); setSuggestions([]); setActive(-1); setSearchError(''); setSearching(e.target.value.trim().length >= 3); }} onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => Math.min(i + 1, suggestions.length - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => Math.max(i - 1, 0)); } if (e.key === 'Enter' && suggestions[active >= 0 ? active : 0]) { e.preventDefault(); choose(suggestions[active >= 0 ? active : 0]); } if (e.key === 'Escape') setSuggestions([]); }} />{searching && <LoaderCircle size={18} className="animate-spin" />}{suggestions.length > 0 && <ul id="address-suggestions" role="listbox" className="care-suggestions">{suggestions.map((s, i) => <li key={`${s.lat}-${s.lon}`} role="option" id={`address-${i}`} aria-selected={active === i}><button className={active === i ? 'selected' : ''} onClick={() => choose(s)}><MapPin size={17} />{s.label}</button></li>)}</ul>}</div></div><p className="care-search-caption"><MapPin size={14} /> {loading ? 'Searching near' : `Searched within ${radius} km of`} {location.label}{!loading && radius > 15 ? ' · expanded because no listings were found within 15 km' : ''}</p>{searchError && <p role="status" className="care-error">{searchError}</p>}</section>
    <section className="care-results"><div className="care-results-heading"><div><span className="care-eyebrow">A HELPING HAND, CLOSE BY</span><h2>Care in your neighbourhood</h2><p aria-live="polite">{loading ? 'Finding nearby veterinary care…' : error ? 'Clinic search unavailable' : `${visible.length} ${visible.length === 1 ? 'clinic' : 'clinics'} found · nearest first`}</p></div><div className="care-filters" aria-label="Clinic type">{['All care', 'Private', 'Government'].map(f => <button key={f} aria-pressed={filter === f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>{f}</button>)}</div></div>
    {loading ? <div className="care-grid" role="status" aria-label="Loading clinics">{[1, 2, 3].map(n => <div className="care-skeleton animate-pulse" key={n}><div /><span /><span /></div>)}</div> : error ? <div className="care-empty" role="alert"><Stethoscope /><h3>We couldn’t load nearby clinics</h3><p>{error}</p><button className="care-location" onClick={() => { setLoading(true); setError(''); setVets([]); setRetry(n => n + 1); }}>Try again</button><a href={maps} target="_blank" rel="noopener noreferrer">Search on Google Maps <ArrowUpRight size={16} /></a></div> : !visible.length ? <div className="care-empty"><Search /><h3>{filter === 'All care' ? 'No clinics found in this directory' : `No clinics confirmed as ${filter.toLowerCase()}`}</h3><p>{filter === 'All care' ? 'This directory may be incomplete. Clinics may still exist nearby; try another area or search Google Maps.' : 'Ownership is not available for every clinic. Check All care to see unclassified clinics too.'}</p>{filter !== 'All care' && <button className="care-location" onClick={() => setFilter('All care')}>Show all care</button>}<a href={maps} target="_blank" rel="noopener noreferrer">Explore Google Maps <ArrowUpRight size={16} /></a></div> : <div className="care-grid">{visible.map(v => <article className="care-card" key={v.id}><div className="care-card-image"><img src={v.image || '/vet-placeholder.svg'} alt={v.image ? v.name : 'Illustration of a paw — clinic photo unavailable'} loading="lazy" onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = '/vet-placeholder.svg'; }} /><span>{v.category === 'Unspecified' ? 'Veterinary care' : `${v.category} clinic`}</span></div><div className="care-card-body"><div className="care-distance"><MapPin size={13} /> {v.distance.toFixed(1)} km away</div><h3>{v.name}</h3><p className="care-address"><MapPin size={16} />{v.address}</p><div className="care-card-footer">{v.phone ? <a href={`tel:${v.phone.split(';')[0].replace(/[^+\d]/g, '')}`}><Phone size={16} />{v.phone}</a> : <span className="care-no-phone"><Phone size={15} /> Contact unavailable</span>}<a className="care-directions" aria-label={`Directions to ${v.name}`} href={`https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lon}`} target="_blank" rel="noopener noreferrer"><Navigation size={17} /><span>Directions</span></a></div></div></article>)}</div>}
    <div className="care-data-note"><p translate="no" style={{ fontFamily: 'sans-serif', fontWeight: 400, fontSize: 14, color: '#5E5E5E', whiteSpace: 'nowrap', letterSpacing: 'normal' }}>Google Maps</p>{vets.flatMap(v => v.attributions || []).filter((a, i, all) => all.findIndex(other => other.provider === a.provider && other.providerURI === a.providerURI) === i).map(a => <p key={`${a.provider}-${a.providerURI}`}>{a.providerURI?.startsWith('https://') ? <a href={a.providerURI} target="_blank" rel="noopener noreferrer">{a.provider}</a> : a.provider}</p>)}<p>Up to 20 nearby listings from Google Maps. Both government and private clinics can appear; ownership is only labelled when stated in the listing name. Unclassified clinics remain in All care. Please confirm services and availability with the clinic.</p><p>Location suggestions by <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> via Photon. Google Maps features are subject to <a href="https://maps.google.com/help/terms_maps.html" target="_blank" rel="noopener noreferrer">Google Maps terms</a> and <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">privacy policy</a>.</p></div></section>
    <aside className="care-kindness"><Heart /><div><h3>A small act of care can change a whole life.</h3><p>Help a street animal reach a vet. Be the reason they get another chance.</p></div></aside></div>
  </main>;
}
