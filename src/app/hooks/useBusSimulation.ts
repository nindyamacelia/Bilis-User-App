import { useState, useEffect, useRef } from 'react';
import type { BusState, Route } from '../types';

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function getPosAlongWaypoints(waypoints: { lat: number; lng: number }[], wpIdx: number, progress: number) {
  const from = waypoints[Math.min(wpIdx, waypoints.length - 1)];
  const to = waypoints[Math.min(wpIdx + 1, waypoints.length - 1)];
  return {
    lat: lerp(from.lat, to.lat, progress),
    lng: lerp(from.lng, to.lng, progress),
  };
}

function advanceBus(bus: BusState, route: Route): BusState {
  const waypoints = route.waypoints;
  const stops = route.stops;

  if (waypoints.length < 2 || stops.length < 2) return bus;

  let newProgress = bus.progress + 0.35;
  let newWpIdx = bus.waypointIndex;

  if (newProgress >= 1) {
    newProgress -= 1;
    newWpIdx++;
    if (newWpIdx >= waypoints.length - 1) {
      newWpIdx = 0;
      newProgress = 0;
    }
  }

  const pos = getPosAlongWaypoints(waypoints, newWpIdx, newProgress);

  const totalWp = Math.max(waypoints.length - 1, 1);
  const stopWpIndices = stops.map((_, i) => Math.round((i / Math.max(stops.length - 1, 1)) * totalWp));

  let nextStopArrIdx = stops.length - 1;
  for (let i = 0; i < stopWpIndices.length; i++) {
    if (stopWpIndices[i] > newWpIdx || (stopWpIndices[i] === newWpIdx && newProgress < 0.7)) {
      nextStopArrIdx = i;
      break;
    }
  }

  const waypointsToNext = Math.max(0, stopWpIndices[nextStopArrIdx] - newWpIdx - newProgress);
  const etaSeconds = Math.max(8, Math.round(waypointsToNext * 8));

  const seatDelta = Math.random() < 0.3 ? (Math.random() < 0.55 ? 1 : -1) : 0;

  return {
    ...bus,
    lat: pos.lat,
    lng: pos.lng,
    waypointIndex: newWpIdx,
    progress: newProgress,
    nextStopId: stops[nextStopArrIdx]?.id ?? bus.nextStopId,
    nextStopEtaSeconds: etaSeconds,
    seatsTaken: Math.max(0, Math.min(bus.seatsCapacity, bus.seatsTaken + seatDelta)),
    speedKmh: 18 + Math.round(Math.random() * 14),
    timestamp: Date.now(),
  };
}

function createBusesForRoute(route: Route): BusState[] {
  if (route.waypoints.length < 2 || route.stops.length < 2) return [];

  const count = route.waypoints.length >= 4 ? 2 : 1;
  const buses: BusState[] = [];

  for (let i = 0; i < count; i++) {
    const wpIdx = i === 0 ? 0 : Math.floor(route.waypoints.length / 2);
    const pos = route.waypoints[Math.min(wpIdx, route.waypoints.length - 1)];
    const nextStopIdx = Math.min(i === 0 ? 1 : Math.floor(route.stops.length / 2) + 1, route.stops.length - 1);

    buses.push({
      id: `bus-${route.id}-${i}`,
      routeId: route.id,
      lat: pos.lat,
      lng: pos.lng,
      speedKmh: 18 + Math.round(Math.random() * 14),
      seatsTaken: Math.floor(Math.random() * 15),
      seatsCapacity: 20,
      nextStopId: route.stops[nextStopIdx].id,
      nextStopEtaSeconds: 30 + Math.round(Math.random() * 90),
      waypointIndex: wpIdx,
      progress: Math.random() * 0.6,
      signalLost: false,
      online: true,
      timestamp: Date.now(),
    });
  }

  return buses;
}

export function useBusSimulation(
  routes: Route[],
  active: boolean,
  noBuses: boolean,
  signalLostBusId: string | null,
) {
  const [buses, setBuses] = useState<BusState[]>([]);
  const routesRef = useRef<Route[]>(routes);
  useEffect(() => { routesRef.current = routes; }, [routes]);

  // Spawn / remove buses when routes change
  useEffect(() => {
    if (noBuses) { setBuses([]); return; }

    setBuses(prev => {
      const currentRouteIds = new Set(routes.map(r => r.id));
      const kept = prev.filter(b => currentRouteIds.has(b.routeId));
      const existingRouteIds = new Set(kept.map(b => b.routeId));

      const spawned: BusState[] = [];
      for (const route of routes) {
        if (!existingRouteIds.has(route.id)) {
          spawned.push(...createBusesForRoute(route));
        }
      }
      return [...kept, ...spawned];
    });
  }, [routes, noBuses]);

  // Signal lost
  useEffect(() => {
    setBuses(prev => prev.map(b => ({ ...b, signalLost: b.id === signalLostBusId })));
  }, [signalLostBusId]);

  // Simulation tick — 3 s interval
  useEffect(() => {
    if (!active || noBuses) return;
    const interval = setInterval(() => {
      setBuses(prev => prev.map(bus => {
        if (!bus.online || bus.signalLost) return bus;
        const route = routesRef.current.find(r => r.id === bus.routeId);
        if (!route) return bus;
        return advanceBus(bus, route);
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, [active, noBuses]);

  return buses;
}
