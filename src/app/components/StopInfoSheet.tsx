import { motion } from 'motion/react';
import { Bell, X } from 'lucide-react';
import { SeatBadge } from './SeatBadge';
import { COLORS } from '../constants';
import type { BusState, Route, Stop } from '../types';

function getBusesApproaching(buses: BusState[], stopId: string, routes: Route[]) {
  const result: { bus: BusState; route: Route; etaSeconds: number }[] = [];

  for (const bus of buses) {
    if (!bus.online || bus.signalLost) continue;
    const route = routes.find(r => r.id === bus.routeId);
    if (!route) continue;
    const stopIdx = route.stops.findIndex(s => s.id === stopId);
    if (stopIdx === -1) continue;

    const nextStopIdx = route.stops.findIndex(s => s.id === bus.nextStopId);

    if (nextStopIdx <= stopIdx) {
      let eta = bus.nextStopEtaSeconds;
      for (let i = nextStopIdx; i < stopIdx; i++) {
        eta += route.stops[i].estimatedSecondsToNext;
      }
      result.push({ bus, route, etaSeconds: eta });
    }
  }

  return result.sort((a, b) => a.etaSeconds - b.etaSeconds);
}

interface StopInfoSheetProps {
  stop: Stop;
  buses: BusState[];
  routes: Route[];
  notified: boolean;
  onToggleNotify: () => void;
  onClose: () => void;
}

export function StopInfoSheet({ stop, buses, routes, notified, onToggleNotify, onClose }: StopInfoSheetProps) {
  const approaching = getBusesApproaching(buses, stop.id, routes);

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
      style={{
        position: 'absolute',
        top: 64,
        right: 0,
        bottom: 0,
        width: 380,
        background: COLORS.surface,
        borderLeft: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 30,
        boxShadow: '-4px 0 24px rgba(0,0,0,0.08)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '20px 24px 16px',
          borderBottom: `1px solid ${COLORS.border}`,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div style={{ flex: 1 }}>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Info Halte
          </span>
          <p
            style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontWeight: 700,
              fontSize: 18,
              color: COLORS.textPrimary,
              margin: '4px 0 0',
              lineHeight: 1.3,
            }}
          >
            {stop.name}
          </p>
        </div>
        <button
          onClick={onClose}
          style={{
            background: COLORS.surface2,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 8,
            width: 32,
            height: 32,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <X size={16} color={COLORS.textSecondary} />
        </button>
      </div>

      {/* Scrollable content */}
      <div style={{ overflowY: 'auto', flex: 1, padding: '20px 24px 32px' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
          Bus Mendekat
        </p>

        {approaching.length === 0 ? (
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textDisabled, margin: '0 0 20px' }}>
            Tidak ada bus menuju halte ini.
          </p>
        ) : (
          <div style={{ border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: 'hidden', marginBottom: 20 }}>
            {approaching.map(({ bus, route, etaSeconds }, idx) => {
              const isArriving = etaSeconds < 60;
              return (
                <div
                  key={bus.id}
                  style={{
                    padding: '14px 16px',
                    borderBottom: idx < approaching.length - 1 ? `1px solid ${COLORS.border}` : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 12, height: 12, borderRadius: '50%', background: route.color, flexShrink: 0 }} />
                      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14, color: COLORS.textPrimary }}>
                        {route.name}
                      </span>
                    </div>
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: 600,
                        fontSize: 13,
                        color: isArriving ? 'white' : COLORS.primary,
                        background: isArriving ? COLORS.success : COLORS.primaryLight,
                        borderRadius: 8,
                        padding: '3px 10px',
                      }}
                    >
                      {isArriving ? 'Tiba sekarang' : `${Math.floor(etaSeconds / 60)} menit`}
                    </span>
                  </div>
                  <div style={{ paddingLeft: 20 }}>
                    <SeatBadge taken={bus.seatsTaken} capacity={bus.seatsCapacity} small />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div style={{ height: 1, background: COLORS.border, marginBottom: 20 }} />

        {/* Notify toggle */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Bell size={18} color={COLORS.primary} />
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textPrimary }}>
                Notifikasi saat bus tiba
              </span>
            </div>
            <button
              onClick={onToggleNotify}
              style={{
                width: 44,
                height: 26,
                borderRadius: 13,
                background: notified ? COLORS.primary : '#D1D5DB',
                border: 'none',
                padding: 3,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: notified ? 'flex-end' : 'flex-start',
                transition: 'background 0.18s',
                flexShrink: 0,
              }}
            >
              <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
            </button>
          </div>
          {notified && (
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: '8px 0 0 28px' }}>
              Kami akan mengingatkan 2 menit sebelum bus tiba.
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
