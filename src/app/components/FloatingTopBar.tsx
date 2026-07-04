import { motion } from 'motion/react';
import { LocateFixed, Settings2, PenLine } from 'lucide-react';
import { COLORS } from '../constants';

interface FloatingTopBarProps {
  busCount: number;
  onOpenRoutes: () => void;
  onRecenter: () => void;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  noBuses: boolean;
  connectionError: boolean;
  signalLostBusId: string | null;
  onToggleNoBuses: () => void;
  onToggleConnectionError: () => void;
  onToggleSignalLost: () => void;
  onShowNotification: () => void;
}

export function FloatingTopBar({
  busCount,
  onOpenRoutes,
  onRecenter,
  isEditMode,
  onToggleEditMode,
  noBuses,
  connectionError,
  signalLostBusId,
  onToggleNoBuses,
  onToggleConnectionError,
  onToggleSignalLost,
  onShowNotification,
}: FloatingTopBarProps) {
  const active = busCount > 0;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0, left: 0, right: 0,
        height: 64,
        background: isEditMode ? 'rgba(29,78,216,0.97)' : 'rgba(255,255,255,0.96)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${isEditMode ? 'rgba(255,255,255,0.15)' : COLORS.border}`,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 20,
        paddingRight: 20,
        zIndex: 20,
        gap: 16,
        transition: 'background 0.3s',
      }}
    >
      {/* Live status */}
      {!isEditMode ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          {active ? (
            <>
              <motion.div
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS.success }}
              />
              <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13, color: COLORS.textPrimary }}>
                {busCount} bus aktif
              </span>
            </>
          ) : (
            <>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS.textDisabled }} />
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textSecondary }}>
                Tidak ada bus
              </span>
            </>
          )}
        </div>
      ) : (
        <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: 'rgba(255,255,255,0.85)' }}>
          Klik pada peta untuk menambah halte
        </span>
      )}

      <div style={{ flex: 1 }} />

      {/* Demo controls */}
      {!isEditMode && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: '5px 10px', flexShrink: 0 }}>
          <Settings2 size={13} color={COLORS.textSecondary} />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, marginRight: 4 }}>Demo:</span>
          {[
            { label: 'Tanpa Bus',     active: noBuses,          onClick: onToggleNoBuses,         color: COLORS.textSecondary },
            { label: 'Koneksi Error', active: connectionError,   onClick: onToggleConnectionError, color: COLORS.warning },
            { label: 'Sinyal Hilang', active: !!signalLostBusId, onClick: onToggleSignalLost,      color: COLORS.textDisabled },
            { label: 'Notifikasi',    active: false,             onClick: onShowNotification,      color: COLORS.primary },
          ].map(btn => (
            <button
              key={btn.label}
              onClick={btn.onClick}
              style={{
                padding: '3px 9px', borderRadius: 6,
                border: `1px solid ${btn.active ? btn.color : COLORS.border}`,
                background: btn.active ? `${btn.color}18` : 'white',
                color: btn.active ? btn.color : COLORS.textSecondary,
                fontFamily: 'Inter, sans-serif', fontSize: 11,
                fontWeight: btn.active ? 600 : 400,
                cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.15s',
              }}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {!isEditMode && <div style={{ width: 1, height: 32, background: COLORS.border, flexShrink: 0 }} />}

      {/* Semua Rute */}
      {!isEditMode && (
        <button
          onClick={onOpenRoutes}
          style={{
            padding: '7px 16px', borderRadius: 8,
            border: `1.5px solid ${COLORS.primary}`,
            background: COLORS.primaryLight, color: COLORS.primary,
            fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13,
            cursor: 'pointer', flexShrink: 0,
          }}
        >
          Semua Rute
        </button>
      )}

      {/* Edit Rute toggle */}
      <button
        onClick={onToggleEditMode}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '7px 14px', borderRadius: 8,
          border: `1.5px solid ${isEditMode ? 'rgba(255,255,255,0.5)' : '#1d4ed8'}`,
          background: isEditMode ? 'rgba(255,255,255,0.15)' : '#EFF6FF',
          color: isEditMode ? 'white' : '#1d4ed8',
          fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13,
          cursor: 'pointer', flexShrink: 0, transition: 'all 0.2s',
        }}
      >
        <PenLine size={14} />
        {isEditMode ? 'Selesai' : 'Edit Rute'}
      </button>

      {/* Recenter */}
      <button
        onClick={onRecenter}
        style={{
          width: 36, height: 36, borderRadius: 8,
          border: `1px solid ${isEditMode ? 'rgba(255,255,255,0.3)' : COLORS.border}`,
          background: isEditMode ? 'rgba(255,255,255,0.1)' : 'white',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flexShrink: 0,
        }}
      >
        <LocateFixed size={17} color={isEditMode ? 'rgba(255,255,255,0.8)' : COLORS.primary} />
      </button>
    </div>
  );
}
