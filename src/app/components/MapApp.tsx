import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useState, useRef, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { useBusSimulation } from '../hooks/useBusSimulation';
import { COLORS, CAMPUS_CENTER, DEFAULT_ZOOM } from '../constants';
import { FloatingTopBar } from './FloatingTopBar';
import { BusInfoSheet } from './BusInfoSheet';
import { StopInfoSheet } from './StopInfoSheet';
import { RouteListSheet } from './RouteListSheet';
import { RouteEditor } from './RouteEditor';
import { EmptyStateCard } from './EmptyStateCard';
import { ConnectionErrorBanner } from './ConnectionErrorBanner';
import { NotificationPreview } from './NotificationPreview';
import type { NotifData } from './NotificationPreview';
import type { BusState, Route, ActiveSheet } from '../types';

function getBusMarkerHtml(bus: BusState, route: Route): string {
  const pct = bus.seatsTaken / bus.seatsCapacity;
  const badgeBg = pct < 0.5 ? '#16A34A' : pct < 0.9 ? '#D97706' : '#DC2626';
  const badgeLabel = pct < 0.5 ? 'FREE' : pct < 0.9 ? 'FILLING' : 'FULL';
  const color = route.color;
  const opacity = bus.signalLost ? 0.4 : 1;
  const busSvg = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="2" fill="white" fill-opacity="0.9"/><path d="M2 10h20M7 5v14M17 5v14" stroke="${color}" stroke-width="1.5"/><circle cx="7" cy="19" r="1.5" fill="${color}"/><circle cx="17" cy="19" r="1.5" fill="${color}"/></svg>`;
  const badge = bus.signalLost
    ? `<span style="position:absolute;top:-8px;right:-8px;background:#9CA3AF;border-radius:8px;padding:2px 6px;font-size:10px;color:white;font-family:Inter,sans-serif">···</span>`
    : `<span style="position:absolute;top:-8px;right:-8px;background:${badgeBg};border-radius:8px;padding:2px 6px;font-size:10px;color:white;font-family:Inter,sans-serif;font-weight:600">${badgeLabel}</span>`;
  return `<div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;opacity:${opacity}">
    <div style="position:relative;background:${color};border-radius:14px;width:56px;height:36px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-shadow:0 2px 8px rgba(0,0,0,0.22)">
      ${badge}${busSvg}
      <span style="font-size:10px;font-weight:600;color:white;line-height:1;font-family:Inter,sans-serif">${route.name}</span>
    </div>
    <div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid ${color};margin-top:-1px"></div>
  </div>`;
}

function stopIconHtml(label: number, color: string, size: number, highlighted: boolean): string {
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:${highlighted ? 3 : 2}px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 6px rgba(0,0,0,0.25);cursor:pointer;font-family:Inter,sans-serif;font-weight:700;font-size:${size > 28 ? 13 : 11}px;color:white;line-height:1">${label}</div>`;
}

interface BusMarkerData {
  marker: L.Marker;
  rafId: number | null;
  currentPos: { lat: number; lng: number };
  statusKey: string;
}
interface EditStop { lat: number; lng: number }
interface RouteLayer { polyline: L.Polyline; stopMarkers: L.Marker[] }

interface MapAppProps {
  routes: Route[];
  noBuses: boolean;
  connectionError: boolean;
  showNotification: boolean;
  signalLostBusId: string | null;
  onDismissNotification: () => void;
  onToggleNoBuses: () => void;
  onToggleConnectionError: () => void;
  onToggleSignalLost: () => void;
  onShowNotification: () => void;
}

export function MapApp({
  routes,
  noBuses, connectionError, showNotification, signalLostBusId,
  onDismissNotification, onToggleNoBuses, onToggleConnectionError,
  onToggleSignalLost, onShowNotification,
}: MapAppProps) {
  const mapDivRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const busMarkersRef = useRef<Map<string, BusMarkerData>>(new Map());
  const routeLayersRef = useRef<Map<string, RouteLayer>>(new Map());
  const stopMarkersRef = useRef<Map<string, { marker: L.Marker; idx: number; color: string }>>(new Map());

  const [isEditMode, setIsEditMode] = useState(false);
  const [editStops, setEditStops] = useState<EditStop[]>([]);
  const editMarkersRef = useRef<L.Marker[]>([]);
  const editPolylineRef = useRef<L.Polyline | null>(null);
  const isEditModeRef = useRef(false);
  useEffect(() => { isEditModeRef.current = isEditMode; }, [isEditMode]);
  const prevHighlightRef = useRef<string | null>(null);

  const buses = useBusSimulation(routes, true, noBuses, signalLostBusId);

  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [highlightedStopId, setHighlightedStopId] = useState<string | null>(null);
  const [notifiedStops, setNotifiedStops] = useState<Set<string>>(new Set());
  const [showEmptyState, setShowEmptyState] = useState(false);

  // Push notification state
  const [busNotif, setBusNotif] = useState<NotifData | null>(null);
  const [showBusNotif, setShowBusNotif] = useState(false);
  const firedNotifsRef = useRef<Set<string>>(new Set());

  const handleBusClickRef = useRef((busId: string) => { setActiveSheet({ type: 'bus', busId }); setHighlightedStopId(null); });
  const handleStopClickRef = useRef((stopId: string) => { setActiveSheet({ type: 'stop', stopId }); setHighlightedStopId(stopId); });
  const handleCloseSheetRef = useRef(() => { setActiveSheet(null); setHighlightedStopId(null); });

  // ── Initialize map ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;

    const map = L.map(mapDivRef.current, {
      center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
      zoomSnap: 0.5,
      wheelPxPerZoomLevel: 80,
    });

    requestAnimationFrame(() => map.invalidateSize());

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 20,
      keepBuffer: 4,
      updateWhenZooming: false,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (isEditModeRef.current) {
        const { lat, lng } = e.latlng;
        setEditStops(prev => [...prev, { lat, lng }]);
      } else {
        handleCloseSheetRef.current();
      }
    });

    mapRef.current = map;

    return () => {
      busMarkersRef.current.forEach(d => { if (d.rafId !== null) cancelAnimationFrame(d.rafId); d.marker.remove(); });
      busMarkersRef.current.clear();
      routeLayersRef.current.forEach(l => { l.polyline.remove(); l.stopMarkers.forEach(m => m.remove()); });
      routeLayersRef.current.clear();
      stopMarkersRef.current.clear();
      map.remove();
      mapRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Sync route layers ────────────────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const incomingIds = new Set(routes.map(r => r.id));

    routeLayersRef.current.forEach((layer, routeId) => {
      if (!incomingIds.has(routeId)) {
        layer.polyline.remove();
        layer.stopMarkers.forEach(m => m.remove());
        stopMarkersRef.current.forEach((_, stopId) => {
          if (stopId.startsWith(routeId)) stopMarkersRef.current.delete(stopId);
        });
        routeLayersRef.current.delete(routeId);
      }
    });

    routes.forEach(route => {
      if (routeLayersRef.current.has(route.id)) return;

      const polyline = L.polyline(
        route.waypoints.map(w => [w.lat, w.lng] as [number, number]),
        { color: route.color, weight: 5, opacity: 0.8 }
      ).addTo(map);

      const stopMarkers: L.Marker[] = route.stops.map((stop, idx) => {
        const icon = L.divIcon({
          className: '',
          html: stopIconHtml(idx + 1, route.color, 26, false),
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        const marker = L.marker([stop.lat, stop.lng], { icon, zIndexOffset: 50 }).addTo(map);
        marker.on('click', e => {
          L.DomEvent.stopPropagation(e);
          if (!isEditModeRef.current) handleStopClickRef.current(stop.id);
        });
        stopMarkersRef.current.set(stop.id, { marker, idx, color: route.color });
        return marker;
      });

      routeLayersRef.current.set(route.id, { polyline, stopMarkers });
    });
  }, [routes]);

  // ── Rebuild edit markers ─────────────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    editMarkersRef.current.forEach(m => m.remove());
    editMarkersRef.current = [];
    if (editPolylineRef.current) { editPolylineRef.current.remove(); editPolylineRef.current = null; }

    if (!isEditMode || editStops.length === 0) return;

    editStops.forEach((stop, idx) => {
      const isLast = idx === editStops.length - 1;
      const icon = L.divIcon({
        className: '',
        html: `<div style="position:relative;width:30px;height:30px;border-radius:50%;background:#1d4ed8;border:2.5px solid white;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);cursor:pointer;font-family:Inter,sans-serif;font-weight:700;font-size:12px;color:white;line-height:1;${isLast ? 'outline:3px solid rgba(29,78,216,0.35);' : ''}">${idx + 1}<span style="position:absolute;top:-6px;right:-6px;width:14px;height:14px;border-radius:50%;background:#DC2626;border:1.5px solid white;display:flex;align-items:center;justify-content:center;font-size:9px;line-height:1">✕</span></div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      const m = L.marker([stop.lat, stop.lng], { icon, zIndexOffset: 200 }).addTo(map);
      m.on('click', e => {
        L.DomEvent.stopPropagation(e);
        setEditStops(prev => prev.filter((_, i) => i !== idx));
      });
      editMarkersRef.current.push(m);
    });

    if (editStops.length >= 2) {
      editPolylineRef.current = L.polyline(
        editStops.map(s => [s.lat, s.lng] as [number, number]),
        { color: '#1d4ed8', weight: 4, opacity: 0.85, dashArray: '8 6' }
      ).addTo(map);
    }
  }, [editStops, isEditMode]);

  // ── Edit helpers ─────────────────────────────────────────────────────────────
  const clearEditLayer = useCallback(() => setEditStops([]), []);
  const handleExitEditMode = useCallback(() => { setIsEditMode(false); setEditStops([]); }, []);
  const handleEnterEditMode = useCallback(() => { setIsEditMode(true); setActiveSheet(null); setHighlightedStopId(null); }, []);
  const handleUndoEditStop = useCallback(() => { setEditStops(prev => prev.slice(0, -1)); }, []);
  const handleDeleteEditStop = useCallback((index: number) => { setEditStops(prev => prev.filter((_, i) => i !== index)); }, []);

  // ── Cursor ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    const container = mapRef.current?.getContainer();
    if (container) container.style.cursor = isEditMode ? 'crosshair' : '';
  }, [isEditMode]);

  // ── Bus markers ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const liveIds = new Set(buses.map(b => b.id));
    busMarkersRef.current.forEach((data, busId) => {
      if (!liveIds.has(busId)) {
        if (data.rafId !== null) cancelAnimationFrame(data.rafId);
        data.marker.remove();
        busMarkersRef.current.delete(busId);
      }
    });

    buses.forEach(bus => {
      const route = routes.find(r => r.id === bus.routeId);
      if (!route) return;
      const existing = busMarkersRef.current.get(bus.id);
      if (!existing) {
        const icon = L.divIcon({ className: '', html: getBusMarkerHtml(bus, route), iconSize: [76, 54], iconAnchor: [38, 54] });
        const marker = L.marker([bus.lat, bus.lng], { icon, zIndexOffset: 100 }).addTo(map);
        marker.on('click', e => { L.DomEvent.stopPropagation(e); if (!isEditModeRef.current) handleBusClickRef.current(bus.id); });
        busMarkersRef.current.set(bus.id, { marker, rafId: null, currentPos: { lat: bus.lat, lng: bus.lng }, statusKey: '' });
      } else {
        const newStatusKey = `${bus.seatsTaken}/${bus.seatsCapacity}|${bus.signalLost}`;
        if (newStatusKey !== existing.statusKey) {
          existing.marker.setIcon(L.divIcon({ className: '', html: getBusMarkerHtml(bus, route), iconSize: [76, 54], iconAnchor: [38, 54] }));
          existing.statusKey = newStatusKey;
        }
        const from = { ...existing.currentPos };
        const target = { lat: bus.lat, lng: bus.lng };
        if (from.lat === target.lat && from.lng === target.lng) return;
        const startTime = performance.now();
        if (existing.rafId !== null) cancelAnimationFrame(existing.rafId);
        const tick = (now: number) => {
          const t = Math.min((now - startTime) / 800, 1);
          const ease = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
          const pos = { lat: from.lat + (target.lat - from.lat) * ease, lng: from.lng + (target.lng - from.lng) * ease };
          existing.currentPos = pos;
          existing.marker.setLatLng([pos.lat, pos.lng]);
          if (t < 1) { existing.rafId = requestAnimationFrame(tick); } else { existing.rafId = null; }
        };
        existing.rafId = requestAnimationFrame(tick);
      }
    });
  }, [buses, routes]);

  // ── Auto push notifications for notified stops ───────────────────────────────
  useEffect(() => {
    if (notifiedStops.size === 0) return;

    for (const bus of buses) {
      if (!bus.online || bus.signalLost) continue;
      const route = routes.find(r => r.id === bus.routeId);
      if (!route) continue;

      for (const stopId of notifiedStops) {
        const key = `${bus.id}:${stopId}`;
        if (firedNotifsRef.current.has(key)) continue;

        const stopIdx = route.stops.findIndex(s => s.id === stopId);
        if (stopIdx === -1) continue;
        const nextStopIdx = route.stops.findIndex(s => s.id === bus.nextStopId);
        if (nextStopIdx === -1 || nextStopIdx > stopIdx) continue;

        let eta = bus.nextStopEtaSeconds;
        for (let i = nextStopIdx; i < stopIdx; i++) {
          eta += route.stops[i]?.estimatedSecondsToNext ?? 60;
        }

        if (eta <= 120) {
          firedNotifsRef.current.add(key);
          const stop = route.stops[stopIdx];
          setBusNotif({ routeName: route.name, stopName: stop.name, etaSeconds: eta });
          setShowBusNotif(true);
          setTimeout(() => setShowBusNotif(false), 6000);
          return;
        }
      }
    }
  }, [buses, notifiedStops, routes]);

  // ── Stop highlight ────────────────────────────────────────────────────────────
  const setStopMarkerStyle = useCallback((stopId: string, highlighted: boolean) => {
    const entry = stopMarkersRef.current.get(stopId);
    if (!entry) return;
    const size = highlighted ? 32 : 26;
    entry.marker.setIcon(L.divIcon({
      className: '',
      html: stopIconHtml(entry.idx + 1, entry.color, size, highlighted),
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
    }));
  }, []);

  useEffect(() => {
    if (prevHighlightRef.current && prevHighlightRef.current !== highlightedStopId) {
      setStopMarkerStyle(prevHighlightRef.current, false);
    }
    if (highlightedStopId) setStopMarkerStyle(highlightedStopId, true);
    prevHighlightRef.current = highlightedStopId;
  }, [highlightedStopId, setStopMarkerStyle]);

  // ── Callbacks ────────────────────────────────────────────────────────────────
  const handleBusClick = useCallback((busId: string) => { setActiveSheet({ type: 'bus', busId }); setHighlightedStopId(null); }, []);
  handleBusClickRef.current = handleBusClick;

  const handleStopClick = useCallback((stopId: string) => { setActiveSheet({ type: 'stop', stopId }); setHighlightedStopId(stopId); }, []);
  handleStopClickRef.current = handleStopClick;

  const handleCloseSheet = useCallback(() => { setActiveSheet(null); setHighlightedStopId(null); }, []);
  handleCloseSheetRef.current = handleCloseSheet;

  const handleToggleNotify = useCallback((stopId: string) => {
    setNotifiedStops(prev => {
      const next = new Set(prev);
      if (next.has(stopId)) {
        next.delete(stopId);
        // Clear fired cache for this stop so it can re-trigger if re-subscribed
        firedNotifsRef.current.forEach(key => { if (key.endsWith(`:${stopId}`)) firedNotifsRef.current.delete(key); });
      } else {
        next.add(stopId);
      }
      return next;
    });
  }, []);

  const handleRecenter = useCallback(() => {
    mapRef.current?.flyTo([CAMPUS_CENTER.lat, CAMPUS_CENTER.lng], DEFAULT_ZOOM, { duration: 0.6 });
  }, []);

  const handleRouteSelect = useCallback((route: Route) => {
    handleCloseSheet();
    if (!mapRef.current || route.stops.length === 0) return;
    const bounds = L.latLngBounds(route.stops.map(s => [s.lat, s.lng] as [number, number]));
    mapRef.current.fitBounds(bounds, { padding: [80, 80], maxZoom: 17, animate: true });
  }, [handleCloseSheet]);

  useEffect(() => {
    if (noBuses) { const t = setTimeout(() => setShowEmptyState(true), 5000); return () => clearTimeout(t); }
    setShowEmptyState(false);
  }, [noBuses]);

  useEffect(() => {
    if (activeSheet?.type === 'bus' && !buses.some(b => b.id === activeSheet.busId)) handleCloseSheet();
  }, [buses, activeSheet, handleCloseSheet]);

  const allStops = routes.flatMap(r => r.stops);
  const selectedBus = activeSheet?.type === 'bus' ? (buses.find(b => b.id === activeSheet.busId) ?? null) : null;
  const selectedStop = activeSheet?.type === 'stop' ? (allStops.find(s => s.id === activeSheet.stopId) ?? null) : null;

  const visibleNotif = showBusNotif || showNotification;
  const notifData = showBusNotif ? busNotif ?? undefined : undefined;

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <div ref={mapDivRef} style={{ position: 'absolute', inset: 0, zIndex: 1 }} />

      <FloatingTopBar
        busCount={buses.length}
        onOpenRoutes={() => { if (!isEditMode) setActiveSheet({ type: 'routes' }); }}
        onRecenter={handleRecenter}
        isEditMode={isEditMode}
        onToggleEditMode={isEditMode ? handleExitEditMode : handleEnterEditMode}
        noBuses={noBuses}
        connectionError={connectionError}
        signalLostBusId={signalLostBusId}
        onToggleNoBuses={onToggleNoBuses}
        onToggleConnectionError={onToggleConnectionError}
        onToggleSignalLost={onToggleSignalLost}
        onShowNotification={onShowNotification}
      />

      <AnimatePresence>
        {connectionError && <ConnectionErrorBanner key="conn-error" />}
      </AnimatePresence>
      <AnimatePresence>
        {showEmptyState && noBuses && !activeSheet && !isEditMode && <EmptyStateCard key="empty" />}
      </AnimatePresence>
      <AnimatePresence>
        {visibleNotif && (
          <NotificationPreview
            key="notif"
            notification={notifData}
            onDismiss={() => { setShowBusNotif(false); onDismissNotification(); }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isEditMode && (
          <RouteEditor
            key="route-editor"
            stops={editStops}
            onUndo={handleUndoEditStop}
            onClear={clearEditLayer}
            onDeleteStop={handleDeleteEditStop}
            onClose={handleExitEditMode}
          />
        )}
      </AnimatePresence>

      {!isEditMode && (
        <AnimatePresence>
          {activeSheet?.type === 'bus' && selectedBus && (
            <BusInfoSheet key="bus-sheet" bus={selectedBus} route={routes.find(r => r.id === selectedBus.routeId)!} onClose={handleCloseSheet} />
          )}
          {activeSheet?.type === 'stop' && selectedStop && (
            <StopInfoSheet key="stop-sheet" stop={selectedStop} buses={buses} routes={routes}
              notified={notifiedStops.has(selectedStop.id)} onToggleNotify={() => handleToggleNotify(selectedStop.id)} onClose={handleCloseSheet} />
          )}
          {activeSheet?.type === 'routes' && (
            <RouteListSheet key="routes-sheet" routes={routes} buses={buses} onRouteSelect={handleRouteSelect} onClose={handleCloseSheet} />
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
