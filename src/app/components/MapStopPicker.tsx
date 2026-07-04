import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import { X, Trash2, MapPin, Check } from 'lucide-react';
import { COLORS, CAMPUS_CENTER, DEFAULT_ZOOM } from '../constants';

export interface PickedStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface MapStopPickerProps {
  routeColor: string;
  initialStops?: PickedStop[];
  onConfirm: (stops: PickedStop[]) => void;
  onClose: () => void;
}

function makeMarkerHtml(label: number | string, color: string, dimmed = false) {
  return `<div style="display:flex;flex-direction:column;align-items:center;opacity:${dimmed ? 0.5 : 1}">
    <div style="width:28px;height:28px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center">
      <span style="font-family:Inter,sans-serif;font-weight:700;font-size:11px;color:white">${label}</span>
    </div>
    <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid ${color};margin-top:-1px"></div>
  </div>`;
}

export function MapStopPicker({ routeColor, initialStops = [], onConfirm, onClose }: MapStopPickerProps) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const polylineRef = useRef<L.Polyline | null>(null);

  const [stops, setStops] = useState<PickedStop[]>(initialStops);
  const [nameErrors, setNameErrors] = useState<Record<string, boolean>>({});
  const stopsRef = useRef(stops);
  useEffect(() => { stopsRef.current = stops; }, [stops]);

  // ── Init map ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;

    const map = L.map(mapDivRef.current, {
      center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
      zoom: DEFAULT_ZOOM,
      zoomControl: true,
      attributionControl: false,
    });

    requestAnimationFrame(() => map.invalidateSize());

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const current = stopsRef.current;
      const newStop: PickedStop = {
        id: crypto.randomUUID(),
        name: '',
        lat: parseFloat(e.latlng.lat.toFixed(6)),
        lng: parseFloat(e.latlng.lng.toFixed(6)),
      };
      setStops(prev => [...prev, newStop]);
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // ── Sync markers & polyline whenever stops change ─────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Clear polyline
    polylineRef.current?.remove();
    polylineRef.current = null;

    stops.forEach((stop, idx) => {
      const icon = L.divIcon({
        html: makeMarkerHtml(idx + 1, routeColor),
        className: '',
        iconSize: [28, 35],
        iconAnchor: [14, 35],
      });
      const marker = L.marker([stop.lat, stop.lng], { icon }).addTo(map);
      markersRef.current.push(marker);
    });

    if (stops.length > 1) {
      polylineRef.current = L.polyline(
        stops.map(s => [s.lat, s.lng] as [number, number]),
        { color: routeColor, weight: 3, opacity: 0.7, dashArray: '6 4' }
      ).addTo(map);
    }
  }, [stops, routeColor]);

  const updateName = (id: string, name: string) => {
    setStops(prev => prev.map(s => s.id === id ? { ...s, name } : s));
    setNameErrors(prev => ({ ...prev, [id]: false }));
  };

  const removeStop = (id: string) => {
    setStops(prev => prev.filter(s => s.id !== id));
  };

  const handleConfirm = () => {
    const errors: Record<string, boolean> = {};
    stops.forEach(s => { if (!s.name.trim()) errors[s.id] = true; });
    if (Object.keys(errors).length > 0) { setNameErrors(errors); return; }
    onConfirm(stops);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1100, display: 'flex', flexDirection: 'column', background: COLORS.surface }}>
      {/* Top bar */}
      <div style={{ height: 56, background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12, flexShrink: 0 }}>
        <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${COLORS.border}`, background: COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <X size={16} color={COLORS.textSecondary} />
        </button>
        <div style={{ flex: 1 }}>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 16, color: COLORS.textPrimary, margin: 0 }}>Pilih Halte dari Peta</p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>Klik pada peta untuk menambahkan halte</p>
        </div>
        <button
          onClick={handleConfirm}
          style={{ height: 38, paddingInline: 20, borderRadius: 10, border: 'none', background: COLORS.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <Check size={15} color="white" />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: 'white' }}>Selesai ({stops.length})</span>
        </button>
      </div>

      {/* Body: map + side panel */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Map */}
        <div ref={mapDivRef} style={{ flex: 1, position: 'relative' }} />

        {/* Side panel */}
        <div style={{ width: 300, borderLeft: `1px solid ${COLORS.border}`, display: 'flex', flexDirection: 'column', background: COLORS.surface }}>
          <div style={{ padding: '14px 16px', borderBottom: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, margin: 0 }}>Daftar Halte</p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: '2px 0 0' }}>Klik peta → beri nama halte</p>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px 12px' }}>
            {stops.length === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 40, gap: 10 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: COLORS.primaryLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={22} color={COLORS.primary} />
                </div>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', margin: 0 }}>
                  Klik pada peta untuk menambahkan halte pertama
                </p>
              </div>
            )}

            {stops.map((stop, idx) => (
              <div
                key={stop.id}
                style={{ background: COLORS.surface2, borderRadius: 10, padding: '10px 12px', marginBottom: 8, border: `1px solid ${nameErrors[stop.id] ? COLORS.danger : COLORS.border}` }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <div style={{ width: 22, height: 22, borderRadius: '50%', background: routeColor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 10, color: 'white' }}>{idx + 1}</span>
                  </div>
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, margin: 0, flex: 1, fontVariantNumeric: 'tabular-nums' }}>
                    {stop.lat.toFixed(5)}, {stop.lng.toFixed(5)}
                  </p>
                  <button onClick={() => removeStop(stop.id)} style={{ width: 24, height: 24, borderRadius: 6, border: `1px solid ${COLORS.border}`, background: COLORS.surface, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Trash2 size={12} color={COLORS.danger} />
                  </button>
                </div>
                <input
                  value={stop.name}
                  onChange={e => updateName(stop.id, e.target.value)}
                  placeholder="Nama halte..."
                  autoFocus={idx === stops.length - 1}
                  style={{ width: '100%', height: 32, borderRadius: 7, border: `1px solid ${nameErrors[stop.id] ? COLORS.danger : COLORS.border}`, padding: '0 8px', fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textPrimary, background: COLORS.surface, outline: 'none', boxSizing: 'border-box' }}
                />
                {nameErrors[stop.id] && (
                  <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.danger, margin: '3px 0 0' }}>Nama wajib diisi</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
