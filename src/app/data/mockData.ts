import type { Route, Stop } from '../types';

const ID = 'route-1782990405094';

export const DEFAULT_STOPS: Stop[] = [
  { id: `${ID}-stop-0`,  name: 'Fakultas Sains dan Teknologi',       lat: -6.30607,  lng: 106.752619, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-1`,  name: 'Fakultas Ekonomi dan Bisnis',        lat: -6.306651, lng: 106.752589, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-2`,  name: 'Perpustakaan Fakultas Usuluddin',    lat: -6.306932, lng: 106.753382, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-3`,  name: 'Fakultas Dakwah dan Ilmu Komunikasi',lat: -6.307055, lng: 106.753703, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-4`,  name: 'Fakultas Syariah dan Hukum',         lat: -6.307007, lng: 106.754195, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-5`,  name: 'Fakultas Ilmu Tarbiyah dan Keguruan',lat: -6.307236, lng: 106.755131, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-6`,  name: 'Pintu Doraemon',                     lat: -6.307481, lng: 106.755506, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-7`,  name: 'Fakultas Dirasat Islamiyah',         lat: -6.306207, lng: 106.756257, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-8`,  name: 'Halte Triguna',                      lat: -6.30597,  lng: 106.755975, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-9`,  name: 'Student Center',                     lat: -6.30613,  lng: 106.754905, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-10`, name: 'Halte Cangkir',                      lat: -6.306461, lng: 106.754388, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-11`, name: 'Fakultas Syariah dan Hukum 2',       lat: -6.306538, lng: 106.754101, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-12`, name: 'Fakultas Dakwah dan Ilmu Komunikasi 2', lat: -6.306527, lng: 106.753715, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-13`, name: 'Perpustakaan Utama UIN',             lat: -6.306261, lng: 106.753452, routeIds: [ID], estimatedSecondsToNext: 60 },
  { id: `${ID}-stop-14`, name: 'Pusat Laboratorium Terpadu',         lat: -6.30597,  lng: 106.753155, routeIds: [ID], estimatedSecondsToNext: 60 },
];

export const DEFAULT_ROUTES: Route[] = [
  {
    id: ID,
    name: 'Bus Listrik UIN',
    fullName: 'Bus Listrik UIN — Fakultas Sains dan Teknologi → Pusat Laboratorium Terpadu',
    color: '#3B82F6',
    stops: DEFAULT_STOPS,
    waypoints: [
      ...DEFAULT_STOPS.map(s => ({ lat: s.lat, lng: s.lng })),
      { lat: DEFAULT_STOPS[0].lat, lng: DEFAULT_STOPS[0].lng }, // loop back to stop 1
    ],
  },
];
