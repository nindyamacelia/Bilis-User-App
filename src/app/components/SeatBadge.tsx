import type { SeatStatus } from '../types';

export function getSeatStatus(taken: number, capacity: number): SeatStatus {
  const pct = taken / capacity;
  if (pct < 0.5) return 'AVAILABLE';
  if (pct < 0.9) return 'FILLING_UP';
  return 'FULL';
}

export function formatEta(seconds: number): string {
  if (seconds < 60) return 'Arriving now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${minutes % 60}m`;
}

const STATUS_MAP = {
  AVAILABLE: { label: 'AVAILABLE', bg: '#DCFCE7', color: '#16A34A' },
  FILLING_UP: { label: 'FILLING UP', bg: '#FEF3C7', color: '#D97706' },
  FULL: { label: 'FULL', bg: '#FEE2E2', color: '#DC2626' },
} as const;

interface SeatBadgeProps {
  taken: number;
  capacity: number;
  small?: boolean;
}

export function SeatBadge({ taken, capacity, small }: SeatBadgeProps) {
  const status = getSeatStatus(taken, capacity);
  const { label, bg, color } = STATUS_MAP[status];

  return (
    <span
      style={{
        background: bg,
        color,
        borderRadius: 8,
        padding: small ? '2px 6px' : '4px 10px',
        fontSize: small ? 10 : 12,
        fontWeight: 600,
        fontFamily: 'Inter, sans-serif',
        whiteSpace: 'nowrap',
        letterSpacing: '0.02em',
      }}
    >
      {label}
    </span>
  );
}
