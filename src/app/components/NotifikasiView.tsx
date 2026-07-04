import { useState } from 'react';
import { Bell, BellOff, Info } from 'lucide-react';
import { DEFAULT_STOPS as ALL_STOPS, DEFAULT_ROUTES as ROUTES } from '../data/mockData';
import { COLORS } from '../constants';

export function NotifikasiView() {
  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [notifiedStops, setNotifiedStops] = useState<Set<string>>(new Set(['stop-1', 'stop-7']));

  const toggle = (stopId: string) => {
    setNotifiedStops(prev => {
      const next = new Set(prev);
      if (next.has(stopId)) next.delete(stopId);
      else next.add(stopId);
      return next;
    });
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.surface2 }}>
      {/* Header */}
      <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 20, color: COLORS.textPrimary, margin: 0 }}>Notifikasi</p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>Atur notifikasi kedatangan bus per halte</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 32 }}>
        {/* Global toggle */}
        <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 14, padding: '20px 24px', marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: globalEnabled ? COLORS.primaryLight : COLORS.surface2, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {globalEnabled ? <Bell size={20} color={COLORS.primary} /> : <BellOff size={20} color={COLORS.textDisabled} />}
              </div>
              <div>
                <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 600, fontSize: 15, color: COLORS.textPrimary, margin: 0 }}>Notifikasi Push</p>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>
                  {globalEnabled ? 'Aktif — notifikasi akan tampil' : 'Nonaktif'}
                </p>
              </div>
            </div>
            <Toggle checked={globalEnabled} onChange={setGlobalEnabled} />
          </div>
        </div>

        {/* Info */}
        <div style={{ display: 'flex', gap: 8, background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 10, padding: '10px 14px', marginBottom: 24 }}>
          <Info size={14} color="#F97316" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#9A3412', margin: 0, lineHeight: 1.5 }}>
            Notifikasi akan dikirim <b>2 menit sebelum bus tiba</b> di halte yang dipilih.
          </p>
        </div>

        {/* Per-stop toggles */}
        {ROUTES.map(route => (
          <div key={route.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 14, marginBottom: 20, overflow: 'hidden' }}>
            <div style={{ padding: '14px 20px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 10, background: COLORS.surface2 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: route.color }} />
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 14, color: COLORS.textPrimary, margin: 0 }}>{route.name}</p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>
                — {route.stops.length} halte
              </p>
            </div>
            {route.stops.map((stop, idx) => (
              <div
                key={stop.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '13px 20px',
                  borderBottom: idx < route.stops.length - 1 ? `1px solid ${COLORS.border}` : 'none',
                  opacity: globalEnabled ? 1 : 0.45,
                }}
              >
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: route.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginRight: 12 }}>
                  <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 10, color: 'white' }}>{idx + 1}</span>
                </div>
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textPrimary, flex: 1 }}>{stop.name}</span>
                <Toggle
                  checked={notifiedStops.has(stop.id) && globalEnabled}
                  onChange={() => { if (globalEnabled) toggle(stop.id); }}
                  small
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, small }: { checked: boolean; onChange: (v: boolean) => void; small?: boolean }) {
  const w = small ? 38 : 44;
  const h = small ? 22 : 26;
  const d = small ? 16 : 20;
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: w, height: h,
        borderRadius: h / 2,
        background: checked ? COLORS.primary : '#D1D5DB',
        border: 'none',
        padding: 3,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: checked ? 'flex-end' : 'flex-start',
        transition: 'background 0.2s',
        flexShrink: 0,
      }}
    >
      <div style={{ width: d, height: d, borderRadius: '50%', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.2)', transition: 'transform 0.2s' }} />
    </button>
  );
}
