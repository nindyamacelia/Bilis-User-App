import React from 'react';
import { OverlayView } from '@react-google-maps/api';
import { motion } from 'motion/react';
import { useAnimatedPosition } from '../hooks/useAnimatedPosition';
import { SeatBadge } from './SeatBadge';
import type { BusState, Route } from '../types';

interface BusMarkerOverlayProps {
  bus: BusState;
  route: Route;
  onClick: () => void;
}

const MarkerContent = React.memo(function MarkerContent({
  bus,
  route,
  onClick,
}: BusMarkerOverlayProps) {
  const opacity = bus.signalLost ? 0.4 : 1;
  const color = route.color;

  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }}
      animate={{ scale: 1, opacity }}
      exit={{ scale: 0.7, opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      {/* Marker body */}
      <div
        style={{
          position: 'relative',
          background: color,
          borderRadius: 14,
          width: 56,
          height: 36,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          boxShadow: '0 2px 8px rgba(0,0,0,0.22)',
        }}
      >
        {/* Seat badge top-right */}
        <div style={{ position: 'absolute', top: -8, right: -10 }}>
          {bus.signalLost ? (
            <span
              style={{
                background: '#9CA3AF',
                borderRadius: 8,
                padding: '2px 6px',
                fontSize: 10,
                color: 'white',
                fontFamily: 'Inter, sans-serif',
              }}
            >
              ···
            </span>
          ) : (
            <SeatBadge taken={bus.seatsTaken} capacity={bus.seatsCapacity} small />
          )}
        </div>

        {/* Bus icon */}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <rect x="2" y="5" width="20" height="14" rx="2" fill="white" fillOpacity="0.9" />
          <path d="M2 10h20M7 5v14M17 5v14" stroke={color} strokeWidth="1.5" />
          <circle cx="7" cy="19" r="1.5" fill={color} />
          <circle cx="17" cy="19" r="1.5" fill={color} />
        </svg>

        {/* Route label */}
        <span
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: 'white',
            lineHeight: 1,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {route.name}
        </span>
      </div>

      {/* Pointer triangle */}
      <div
        style={{
          width: 0,
          height: 0,
          borderLeft: '7px solid transparent',
          borderRight: '7px solid transparent',
          borderTop: `9px solid ${color}`,
          marginTop: -1,
        }}
      />
    </motion.div>
  );
});

export function BusMarkerOverlay({ bus, route, onClick }: BusMarkerOverlayProps) {
  const animPos = useAnimatedPosition({ lat: bus.lat, lng: bus.lng });

  return (
    <OverlayView
      position={animPos}
      mapPaneName="overlayMouseTarget"
      getPixelPositionOffset={(w, h) => ({ x: -(w / 2), y: -h })}
    >
      <MarkerContent bus={bus} route={route} onClick={onClick} />
    </OverlayView>
  );
}
