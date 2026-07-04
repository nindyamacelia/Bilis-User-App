import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { X, Clock, Gauge } from 'lucide-react';
import { SeatBadge, formatEta } from './SeatBadge';
import { COLORS } from '../constants';
import type { BusState, Route } from '../types';

function useEtaCountdown(etaSeconds: number, timestamp: number) {
  const [eta, setEta] = useState(etaSeconds);

  useEffect(() => {
    const tick = () => {
      const elapsed = (Date.now() - timestamp) / 1000;
      setEta(Math.max(0, Math.round(etaSeconds - elapsed)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [etaSeconds, timestamp]);

  return eta;
}

interface BusInfoSheetProps {
  bus: BusState;
  route: Route;
  onClose: () => void;
}

export function BusInfoSheet({ bus, route, onClose }: BusInfoSheetProps) {
  const etaSeconds = useEtaCountdown(bus.nextStopEtaSeconds, bus.timestamp);
  const nextStop = route.stops.find(s => s.id === bus.nextStopId);

  const nextStopIdx = route.stops.findIndex(s => s.id === bus.nextStopId);
  const upcomingStops = nextStopIdx >= 0 ? route.stops.slice(nextStopIdx + 1) : [];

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
      <div style={{ padding: '20px 24px 16px', borderBottom: `1px solid ${COLORS.border}`, flexShrink: 0, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: route.color, flexShrink: 0 }} />
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Info Bus</span>
          </div>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 18, color: COLORS.textPrimary, margin: 0, lineHeight: 1.3 }}>
            {route.fullName}
          </p>
        </div>
        <button onClick={onClose} style={{ background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
          <X size={16} color={COLORS.textSecondary} />
        </button>
      </div>

      <div style={{ overflowY: 'auto', flex: 1, padding: '20px 24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <SeatBadge taken={bus.seatsTaken} capacity={bus.seatsCapacity} />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textSecondary }}>
            {bus.seatsTaken} / {bus.seatsCapacity} kursi terisi
          </span>
          <div style={{ flex: 1 }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <Gauge size={14} color={COLORS.textSecondary} />
            <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textSecondary }}>{bus.speedKmh} km/h</span>
          </div>
        </div>

        <div style={{ height: 1, background: COLORS.border, marginBottom: 20 }} />

        {nextStop && (
          <div style={{ background: COLORS.primaryLight, borderRadius: 12, padding: 16, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
            <Clock size={20} color={COLORS.primary} style={{ flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 2px' }}>Halte berikutnya</p>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, fontSize: 16, color: COLORS.textPrimary, margin: 0 }}>{nextStop.name}</p>
            </div>
            <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 28, color: etaSeconds < 60 ? COLORS.success : COLORS.primary, flexShrink: 0 }}>
              {formatEta(etaSeconds)}
            </span>
          </div>
        )}

        {upcomingStops.length > 0 && (
          <>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>Halte Selanjutnya</p>
            <div style={{ border: `1px solid ${COLORS.border}`, borderRadius: 10, overflow: 'hidden' }}>
              {upcomingStops.map((stop, idx) => {
                const accumulatedEta = etaSeconds + (nextStop?.estimatedSecondsToNext ?? 60) * (idx + 1);
                return (
                  <div key={stop.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: idx < upcomingStops.length - 1 ? `1px solid ${COLORS.border}` : 'none' }}>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textPrimary }}>{stop.name}</span>
                    <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13, color: COLORS.primary }}>{formatEta(accumulatedEta)}</span>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}
