import { motion } from 'motion/react';
import { X, MapPin } from 'lucide-react';
import { COLORS } from '../constants';
import type { Route, BusState } from '../types';

interface RouteListSheetProps {
  routes: Route[];
  buses: BusState[];
  onRouteSelect: (route: Route) => void;
  onClose: () => void;
}

export function RouteListSheet({ routes, buses, onRouteSelect, onClose }: RouteListSheetProps) {
  return (
    <motion.div
      initial={{ x: '-100%' }}
      animate={{ x: 0 }}
      exit={{ x: '-100%' }}
      transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
      style={{
        position: 'absolute',
        top: 64,
        left: 0,
        bottom: 0,
        width: 340,
        background: COLORS.surface,
        borderRight: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 30,
        boxShadow: '4px 0 24px rgba(0,0,0,0.08)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 24px 16px',
          borderBottom: `1px solid ${COLORS.border}`,
          flexShrink: 0,
        }}
      >
        <div>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Layanan Shuttle
          </span>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 20, color: COLORS.textPrimary, margin: '4px 0 0' }}>
            Semua Rute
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
          }}
        >
          <X size={16} color={COLORS.textSecondary} />
        </button>
      </div>

      {/* Route cards */}
      <div style={{ overflowY: 'auto', flex: 1, padding: '16px 20px 32px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {routes.map(route => {
            const activeBuses = buses.filter(b => b.routeId === route.id && b.online);
            const isActive = activeBuses.length > 0;

            return (
              <motion.div
                key={route.id}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.1 }}
                onClick={() => onRouteSelect(route)}
                style={{
                  background: COLORS.surface,
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 12,
                  padding: 16,
                  cursor: 'pointer',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
                }}
              >
                {/* Route name row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      background: `${route.color}18`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <div style={{ width: 14, height: 14, borderRadius: '50%', background: route.color }} />
                  </div>
                  <div>
                    <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, color: COLORS.textPrimary, margin: 0 }}>
                      {route.name}
                    </p>
                    <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>
                      {route.stops.length} halte
                    </p>
                  </div>
                  <div style={{ flex: 1 }} />
                  {/* Active indicator */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    {isActive ? (
                      <>
                        <motion.div
                          animate={{ scale: [1, 1.4, 1] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                          style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS.success }}
                        />
                        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.success, fontWeight: 600 }}>
                          {activeBuses.length} bus
                        </span>
                      </>
                    ) : (
                      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textDisabled }}>
                        Tidak aktif
                      </span>
                    )}
                  </div>
                </div>

                {/* Full route name */}
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: '0 0 10px', paddingLeft: 46 }}>
                  {route.fullName.replace(`${route.name} — `, '')}
                </p>

                {/* Stops pills */}
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', paddingLeft: 46 }}>
                  {route.stops.map((stop, idx) => (
                    <div key={stop.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      {idx > 0 && <span style={{ color: COLORS.textDisabled, fontSize: 10 }}>→</span>}
                      <span
                        style={{
                          fontFamily: 'Inter, sans-serif',
                          fontSize: 11,
                          color: COLORS.textSecondary,
                          background: COLORS.surface2,
                          border: `1px solid ${COLORS.border}`,
                          borderRadius: 6,
                          padding: '3px 8px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {stop.name.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Tap hint */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 10, paddingLeft: 46 }}>
                  <MapPin size={11} color={COLORS.textDisabled} />
                  <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textDisabled }}>
                    Klik untuk lihat di peta
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
