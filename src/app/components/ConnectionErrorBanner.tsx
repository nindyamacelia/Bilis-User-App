import { AlertTriangleIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { COLORS } from '../constants';

export function ConnectionErrorBanner() {
  return (
    <motion.div
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -80, opacity: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      style={{
        position: 'absolute',
        top: 80,
        left: 24,
        right: 'auto',
        background: COLORS.surface,
        borderRadius: 12,
        borderLeft: `4px solid ${COLORS.warning}`,
        border: `1px solid ${COLORS.border}`,
        borderLeftWidth: 4,
        borderLeftColor: COLORS.warning,
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        zIndex: 20,
        boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
      }}
    >
      <AlertTriangleIcon size={16} color={COLORS.warning} style={{ flexShrink: 0 }} />
      <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textPrimary }}>
        Reconnecting to server…
      </span>
    </motion.div>
  );
}
