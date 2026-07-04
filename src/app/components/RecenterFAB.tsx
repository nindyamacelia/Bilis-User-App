import { LocateIcon } from 'lucide-react';
import { COLORS } from '../constants';

export function RecenterFAB({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        position: 'absolute',
        bottom: 48,
        right: 20,
        width: 52,
        height: 52,
        borderRadius: '50%',
        background: COLORS.surface,
        border: `1px solid ${COLORS.border}`,
        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        zIndex: 10,
        padding: 0,
      }}
    >
      <LocateIcon size={24} color={COLORS.primary} />
    </button>
  );
}
