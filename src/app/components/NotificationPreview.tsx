import { motion } from 'motion/react';
import { BusIcon, X } from 'lucide-react';
import { COLORS } from '../constants';

export interface NotifData {
  routeName: string;
  stopName: string;
  etaSeconds: number;
}

interface NotificationPreviewProps {
  notification?: NotifData;
  onDismiss: () => void;
}

export function NotificationPreview({ notification, onDismiss }: NotificationPreviewProps) {
  const etaMins = notification ? Math.ceil(notification.etaSeconds / 60) : 2;
  const title = notification
    ? `${notification.routeName} mendekat! 🚌`
    : 'Bus akan tiba segera 🚌';
  const body = notification
    ? `${etaMins <= 1 ? 'Kurang dari 1 menit' : `${etaMins} menit`} lagi tiba di ${notification.stopName}.`
    : 'Route A 2 menit lagi tiba di Halte Utama.';

  return (
    <motion.div
      initial={{ y: -120, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -120, opacity: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      style={{
        position: 'absolute',
        top: 80,
        right: 24,
        width: 360,
        background: 'rgba(22,22,28,0.96)',
        borderRadius: 16,
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        zIndex: 50,
        boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div style={{ width: 36, height: 36, borderRadius: 10, background: COLORS.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <BusIcon size={20} color="white" />
      </div>

      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
          <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 11, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Shuttle Tracker · Sekarang
          </span>
          <button onClick={onDismiss} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', lineHeight: 1 }}>
            <X size={14} color="rgba(255,255,255,0.4)" />
          </button>
        </div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14, color: 'white', margin: '0 0 2px' }}>{title}</p>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.72)', margin: 0, lineHeight: 1.4 }}>{body}</p>
      </div>
    </motion.div>
  );
}
