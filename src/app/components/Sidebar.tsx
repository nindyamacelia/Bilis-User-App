import { BusIcon, Map, Route, CalendarClock, Settings, Bell } from 'lucide-react';
import { COLORS } from '../constants';

export type AppView = 'map' | 'routes' | 'jadwal' | 'notifikasi' | 'pengaturan';

interface NavItem {
  id: AppView;
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'map',         label: 'Peta Live',     icon: <Map size={18} /> },
  { id: 'routes',      label: 'Rute & Halte',  icon: <Route size={18} /> },
  { id: 'jadwal',      label: 'Jadwal',        icon: <CalendarClock size={18} /> },
  { id: 'notifikasi',  label: 'Notifikasi',    icon: <Bell size={18} /> },
];

interface SidebarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
}

export function Sidebar({ activeView, onChangeView }: SidebarProps) {
  return (
    <div
      style={{
        width: 220,
        flexShrink: 0,
        height: '100vh',
        background: COLORS.surface,
        borderRight: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 40,
      }}
    >
      {/* Brand */}
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 20px',
          borderBottom: `1px solid ${COLORS.border}`,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: COLORS.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <BusIcon size={18} color="white" />
        </div>
        <div>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, color: COLORS.textPrimary, margin: 0, lineHeight: 1.2 }}>
            Bilis Tracker
          </p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: COLORS.textSecondary, margin: 0, lineHeight: 1 }}>
            UIN Syarif Hidayatullah
          </p>
        </div>
      </div>

      {/* Nav */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: COLORS.textDisabled, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '4px 10px 8px' }}>
          Menu
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {NAV_ITEMS.map(item => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeView(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: 'none',
                  background: active ? COLORS.primaryLight : 'transparent',
                  color: active ? COLORS.primary : COLORS.textSecondary,
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: active ? 600 : 400,
                  fontSize: 13,
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  transition: 'background 0.15s, color 0.15s',
                }}
              >
                <span style={{ color: active ? COLORS.primary : COLORS.textSecondary, flexShrink: 0 }}>
                  {item.icon}
                </span>
                {item.label}
                {item.id === 'map' && (
                  <span
                    style={{
                      marginLeft: 'auto',
                      width: 7, height: 7,
                      borderRadius: '50%',
                      background: COLORS.success,
                      flexShrink: 0,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom — Settings */}
      <div style={{ padding: '10px 10px 16px', borderTop: `1px solid ${COLORS.border}` }}>
        <button
          onClick={() => onChangeView('pengaturan')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 12px',
            borderRadius: 8,
            border: 'none',
            background: activeView === 'pengaturan' ? COLORS.primaryLight : 'transparent',
            color: activeView === 'pengaturan' ? COLORS.primary : COLORS.textSecondary,
            fontFamily: 'Inter, sans-serif',
            fontWeight: activeView === 'pengaturan' ? 600 : 400,
            fontSize: 13,
            cursor: 'pointer',
            width: '100%',
            textAlign: 'left',
            transition: 'background 0.15s',
          }}
        >
          <Settings size={18} color={activeView === 'pengaturan' ? COLORS.primary : COLORS.textSecondary} />
          Pengaturan
        </button>

        <div style={{ marginTop: 12, padding: '0 4px' }}>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: COLORS.textDisabled, margin: 0, lineHeight: 1.6 }}>
            Pilot v1.0 · Juni 2026<br />
            UIN Jakarta
          </p>
        </div>
      </div>
    </div>
  );
}
