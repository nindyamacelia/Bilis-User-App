import { COLORS } from '../constants';

interface DemoControlsProps {
  noBuses: boolean;
  connectionError: boolean;
  signalLostBusId: string | null;
  onToggleNoBuses: () => void;
  onToggleConnectionError: () => void;
  onToggleSignalLost: () => void;
  onShowNotification: () => void;
}

interface BtnProps {
  label: string;
  active?: boolean;
  onClick: () => void;
  color?: string;
}

function Btn({ label, active, onClick, color }: BtnProps) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '8px 14px',
        borderRadius: 8,
        border: `1.5px solid ${active ? (color ?? COLORS.primary) : COLORS.border}`,
        background: active ? (color ? `${color}15` : COLORS.primaryLight) : 'white',
        color: active ? (color ?? COLORS.primary) : COLORS.textSecondary,
        fontFamily: 'Inter, sans-serif',
        fontWeight: 500,
        fontSize: 13,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        transition: 'all 0.15s',
      }}
    >
      {label}
    </button>
  );
}

export function DemoControls({
  noBuses,
  connectionError,
  signalLostBusId,
  onToggleNoBuses,
  onToggleConnectionError,
  onToggleSignalLost,
  onShowNotification,
}: DemoControlsProps) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 16,
        padding: '20px',
        border: `1px solid ${COLORS.border}`,
        boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        width: 220,
        flexShrink: 0,
      }}
    >
      <div>
        <p
          style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontWeight: 700,
            fontSize: 14,
            color: COLORS.textPrimary,
            margin: '0 0 4px',
          }}
        >
          Demo Controls
        </p>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>
          Toggle app states for pilot testing
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
          Map State
        </p>
        <Btn
          label={noBuses ? '▶ Buses Active' : '⏸ No Buses'}
          active={noBuses}
          onClick={onToggleNoBuses}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
          Error States
        </p>
        <Btn
          label={connectionError ? '✓ Reconnecting Banner' : 'Connection Error'}
          active={connectionError}
          onClick={onToggleConnectionError}
          color={COLORS.warning}
        />
        <Btn
          label={signalLostBusId ? '✓ Signal Lost (Bus 1)' : 'Signal Lost (Bus 1)'}
          active={!!signalLostBusId}
          onClick={onToggleSignalLost}
          color={COLORS.textDisabled}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em', margin: 0 }}>
          Notifications
        </p>
        <Btn label="Show Push Notification" onClick={onShowNotification} />
      </div>

      <div style={{ borderTop: `1px solid ${COLORS.border}`, paddingTop: 12 }}>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textDisabled, margin: 0, lineHeight: 1.5 }}>
          Tap bus markers or stop dots on the map to open info sheets. Tap the top bar to see all routes.
        </p>
      </div>
    </div>
  );
}
