export interface LatLng {
  lat: number;
  lng: number;
}

export interface Stop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  routeIds: string[];
  estimatedSecondsToNext: number;
}

export interface Route {
  id: string;
  name: string;
  fullName: string;
  color: string;
  stops: Stop[];
  waypoints: LatLng[];
}

export interface BusState {
  id: string;
  routeId: string;
  lat: number;
  lng: number;
  speedKmh: number;
  seatsTaken: number;
  seatsCapacity: number;
  nextStopId: string;
  nextStopEtaSeconds: number;
  waypointIndex: number;
  progress: number;
  signalLost: boolean;
  online: boolean;
  timestamp: number;
}

export type SeatStatus = 'AVAILABLE' | 'FILLING_UP' | 'FULL';

export type ActiveSheet =
  | { type: 'bus'; busId: string }
  | { type: 'stop'; stopId: string }
  | { type: 'routes' }
  | null;
