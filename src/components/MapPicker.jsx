'use client';

/**
 * Full-screen map picker mirroring the app's select-location screen.
 * - Google Maps JS API used only for map rendering (tiles + pan/zoom).
 * - Geocoding + Places routed through /api/maps/* (server-side key, no CORS).
 * - Debounced idle handler prevents flickering.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, LocateFixed, MapPin, Navigation, Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { loadGoogleMaps } from '@/lib/googleMaps';
import { friendlyMessage } from '@/lib/friendlyError';

const GMAPS_KEY      = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ?? '';
const DEFAULT_CENTER = { lat: 28.6139, lng: 77.2090 };
const GEOCODE_DEBOUNCE = 600; // ms after map stops moving before geocoding
const MOVE_THRESHOLD   = 0.0001; // ~10 m — skip geocode if pin barely moved

export default function MapPicker({ onConfirm, confirmLabel = 'Confirm Location', bottomSlot }) {
  const router    = useRouter();
  const mapDivRef = useRef(null);
  const mapRef    = useRef(null);
  const idleTimer = useRef(null);
  const lastGeocodedRef = useRef(null);
  // Holds the user's GPS location once resolved, so the map opens centered on
  // where they actually are instead of the New Delhi fallback.
  const initialCoordsRef = useRef(null);

  const [mapsReady, setMapsReady]         = useState(false);
  const [geocoding, setGeocoding]         = useState(false);
  const [confirming, setConfirming]       = useState(false);
  const [fullAddress, setFullAddress]     = useState('');
  const [shortAddress, setShortAddress]   = useState('');
  const [parsedAddr, setParsedAddr]       = useState({});
  const [center, setCenter]               = useState(DEFAULT_CENTER);
  const [query, setQuery]                 = useState('');
  const [predictions, setPredictions]     = useState([]);
  const [showPredictions, setShowPredictions] = useState(false);
  const [err, setErr]                     = useState('');
  const debounceRef = useRef(null);

  /* ── Server-side proxied reverse geocode ── */
  const reverseGeocode = useCallback(async (lat, lng) => {
    const last = lastGeocodedRef.current;
    if (last && Math.abs(last.lat - lat) < MOVE_THRESHOLD && Math.abs(last.lng - lng) < MOVE_THRESHOLD) return;

    setGeocoding(true);
    try {
      const res  = await fetch(`/api/maps/geocode?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      if (data.status === 'OK' && data.results[0]) {
        lastGeocodedRef.current = { lat, lng };
        setFullAddress(data.results[0].formatted_address);
        const comps = data.results[0].address_components;

        const get = (...types) => comps.find(c => types.some(t => c.types.includes(t)))?.long_name ?? '';

        const locality = get('sublocality_level_1', 'sublocality', 'neighborhood');
        const city     = get('locality', 'administrative_area_level_2');
        const state    = get('administrative_area_level_1');
        const zip      = comps.find(c => c.types.includes('postal_code'))?.long_name ?? '';
        const street   = get('route', 'sublocality_level_2');

        setShortAddress([locality, city].filter(Boolean).join(', ') || data.results[0].formatted_address.split(',')[0]);
        setParsedAddr({ locality, city, state, zip, street });
      }
    } catch { /* silent */ }
    finally { setGeocoding(false); }
  }, []);

  /* ── Server-side proxied Places autocomplete ── */
  const searchPlaces = useCallback(async (text) => {
    if (text.length < 3) { setPredictions([]); return; }
    try {
      const res  = await fetch(`/api/maps/places?input=${encodeURIComponent(text)}`);
      const data = await res.json();
      if (data.status === 'OK') setPredictions(data.predictions.slice(0, 5));
      else setPredictions([]);
    } catch { setPredictions([]); }
  }, []);

  /* ── Select prediction → get place details → pan map ── */
  const selectPrediction = useCallback(async (pred) => {
    setQuery(pred.description);
    setPredictions([]);
    setShowPredictions(false);
    try {
      const res  = await fetch(`/api/maps/place-details?place_id=${pred.place_id}`);
      const data = await res.json();
      if (data.status === 'OK') {
        const { lat, lng } = data.result.geometry.location;
        mapRef.current?.panTo({ lat, lng });
        mapRef.current?.setZoom(16);
      }
    } catch { /* silent */ }
  }, []);

  /* ── Load SDK once, then init map ── */
  useEffect(() => {
    loadGoogleMaps(GMAPS_KEY)
      .then(() => setMapsReady(true))
      .catch(() => setErr('Failed to load map'));
  }, []);

  /* ── Center on the user's current location on open (GPS) ── */
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const c = { lat: coords.latitude, lng: coords.longitude };
        initialCoordsRef.current = c;
        // If the map is already up, recenter; otherwise init will use this.
        if (mapRef.current) {
          mapRef.current.panTo(c);
          mapRef.current.setZoom(16);
        }
      },
      () => { /* denied / unavailable → keep the default center */ },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  }, []);

  useEffect(() => {
    if (!mapsReady || !mapDivRef.current) return;
    const maps = window.google.maps;

    const start = initialCoordsRef.current || DEFAULT_CENTER;
    const map = new maps.Map(mapDivRef.current, {
      center: start,
      zoom: initialCoordsRef.current ? 16 : 15,
      disableDefaultUI: true,
      zoomControl: true,
      clickableIcons: false,
      gestureHandling: 'greedy',
    });
    mapRef.current = map;

    // Debounced idle: only geocode after map has been still for GEOCODE_DEBOUNCE ms
    map.addListener('idle', () => {
      clearTimeout(idleTimer.current);
      idleTimer.current = setTimeout(() => {
        const c   = map.getCenter();
        const lat = c.lat();
        const lng = c.lng();
        setCenter({ lat, lng });
        reverseGeocode(lat, lng);
      }, GEOCODE_DEBOUNCE);
    });

    reverseGeocode(start.lat, start.lng);
  }, [mapsReady, reverseGeocode]);

  /* ── Query debounce ── */
  function onQueryChange(text) {
    setQuery(text);
    setShowPredictions(true);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchPlaces(text), 300);
  }

  /* ── GPS ── */
  function goToCurrent() {
    navigator.geolocation?.getCurrentPosition(({ coords }) => {
      mapRef.current?.panTo({ lat: coords.latitude, lng: coords.longitude });
      mapRef.current?.setZoom(16);
    });
  }

  /* ── Confirm ── */
  async function handleConfirm() {
    if (!fullAddress) { setErr('Move the map to pick a location'); return; }
    setConfirming(true); setErr('');
    try {
      await onConfirm({ lat: center.lat, lng: center.lng, fullAddress, shortAddress, parsedAddr });
    } catch (e) {
      setErr(friendlyMessage(e));
      setConfirming(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-bg">

        {/* ── Map ── */}
        <div className="relative flex-1 min-h-0">
          <div ref={mapDivRef} className="w-full h-full" />

          {/* Fixed center pin */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex flex-col items-center" style={{ marginTop: '-40px' }}>
              <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shadow-lg">
                <MapPin size={20} color="white" fill="white" strokeWidth={2} />
              </div>
              <div className="w-2 h-2 rounded-full bg-primary-d mt-0.5" />
            </div>
          </div>

          {/* Map loading state */}
          {!mapsReady && (
            <div className="absolute inset-0 bg-bg flex flex-col items-center justify-center gap-3 text-ink-3">
              <MapPin size={40} className="text-primary" />
              <p className="text-sm font-medium">Loading map…</p>
            </div>
          )}

          {/* Top controls */}
          <div className="absolute top-4 left-4 right-4 flex items-center gap-2 z-10">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center shrink-0 hover:bg-line-2 transition-colors"
            >
              <ArrowLeft size={20} strokeWidth={2.2} />
            </button>

            <div className="flex-1 relative">
              <div className="flex items-center gap-2 bg-white rounded-xl shadow-md px-3 h-10">
                <Search size={15} className="text-ink-4 shrink-0" />
                <input
                  value={query}
                  onChange={(e) => onQueryChange(e.target.value)}
                  onFocus={() => setShowPredictions(true)}
                  placeholder="Search area, street, landmark…"
                  className="flex-1 outline-none text-[14px] bg-transparent placeholder:text-ink-4"
                />
                {query && (
                  <button onClick={() => { setQuery(''); setPredictions([]); }} className="text-ink-4 hover:text-ink transition-colors">
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Predictions dropdown */}
              {showPredictions && predictions.length > 0 && (
                <div className="absolute top-full mt-1.5 left-0 right-0 bg-white rounded-xl shadow-xl border border-line overflow-hidden z-20">
                  {predictions.map((p) => (
                    <button
                      key={p.place_id}
                      onMouseDown={() => selectPrediction(p)}
                      className="w-full text-left flex items-center gap-3 px-3 py-3 hover:bg-line-2 border-b border-line last:border-0"
                    >
                      <MapPin size={14} className="text-ink-3 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold truncate">{p.structured_formatting.main_text}</p>
                        <p className="text-[11.5px] text-ink-3 truncate">{p.structured_formatting.secondary_text}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={goToCurrent}
              title="Use my current location"
              aria-label="Use my current location"
              className="h-10 pl-3 pr-3.5 rounded-full bg-primary text-white shadow-md flex items-center gap-1.5 shrink-0 hover:bg-primary-l transition-colors"
              style={{ boxShadow: 'inset 0 -2px 0 var(--color-primary-d), 0 4px 12px rgba(0,0,0,0.15)' }}
            >
              <LocateFixed size={17} strokeWidth={2.4} />
              <span className="text-[13px] font-bold hidden sm:inline">Locate me</span>
            </button>
          </div>
        </div>

        {/* ── Bottom card ── */}
        <div className="bg-white border-t border-line px-5 pt-4 pb-6 shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-tint flex items-center justify-center shrink-0 mt-0.5">
              <Navigation size={15} className="text-primary" strokeWidth={2.2} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[15px] text-ink truncate">
                {geocoding ? 'Locating…' : (shortAddress || 'Move the map to select')}
              </p>
              <p className="text-[12.5px] text-ink-3 mt-0.5 line-clamp-2 leading-relaxed">
                {geocoding ? 'Getting address…' : (fullAddress || '')}
              </p>
            </div>
          </div>

          {bottomSlot}

          {err && <p className="text-red-600 text-[13px] mb-3">{err}</p>}

          <button
            onClick={handleConfirm}
            disabled={confirming || geocoding || !fullAddress}
            className="w-full h-[52px] rounded-[14px] bg-primary text-white font-extrabold text-[15px] disabled:opacity-60 hover:bg-[#154d18] transition-colors"
            style={{ boxShadow: 'inset 0 -2px 0 #0F3D13' }}
          >
            {confirming ? 'Checking…' : confirmLabel}
          </button>
        </div>
      </div>
  );
}
