import { motion } from 'motion/react';
import { BusIcon } from 'lucide-react';
import { COLORS } from '../constants';

export function EmptyStateCard() {
  return (
    <motion.div
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.92, opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        background: COLORS.surface,
        borderRadius: 20,
        border: `1px solid ${COLORS.border}`,
        padding: '40px 48px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        zIndex: 15,
        boxShadow: '0 8px 32px rgba(0,0,0,0.10)',
        textAlign: 'center',
        minWidth: 320,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          background: COLORS.primaryLight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <BusIcon size={32} color={COLORS.primary} />
      </div>

      <p
        style={{
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontWeight: 700,
          fontSize: 20,
          color: COLORS.textPrimary,
          margin: 0,
        }}
      >
        Tidak ada bus beroperasi
      </p>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 14,
          color: COLORS.textSecondary,
          lineHeight: 1.6,
          margin: 0,
          maxWidth: 280,
        }}
      >
        Layanan shuttle biasanya aktif pada hari kerja, pukul 07.00–16.00 WIB.
      </p>
    </motion.div>
  );
}
