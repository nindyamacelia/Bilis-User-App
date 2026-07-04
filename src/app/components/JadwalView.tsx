import { Clock, Info } from 'lucide-react';
import { DEFAULT_ROUTES as ROUTES } from '../data/mockData';
import { COLORS } from '../constants';

// Generate departure times from 07:00 to 16:00 every 20 minutes
function generateSchedule(startHour: number, endHour: number, intervalMin: number) {
  const times: string[] = [];
  let h = startHour, m = 0;
  while (h < endHour || (h === endHour && m === 0)) {
    times.push(`${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`);
    m += intervalMin;
    if (m >= 60) { h += Math.floor(m / 60); m = m % 60; }
  }
  return times;
}

const SCHEDULE = generateSchedule(7, 16, 20);

function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

function timeToMinutes(t: string) {
  const [h, m] = t.split('.').map(Number);
  return h * 60 + m;
}

export function JadwalView() {
  const now = nowMinutes();

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.surface2 }}>
      {/* Header */}
      <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 20, color: COLORS.textPrimary, margin: 0 }}>Jadwal</p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>Jam operasional & frekuensi keberangkatan</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 8, padding: '8px 14px' }}>
          <Clock size={14} color={COLORS.primary} />
          <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 13, color: COLORS.primary }}>
            {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
          </span>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 32 }}>
        {/* Info banner */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: COLORS.primaryLight, border: `1px solid #BFDBFE`, borderRadius: 10, padding: '12px 16px', marginBottom: 28 }}>
          <Info size={16} color={COLORS.primary} style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: '#1e3a8a', margin: 0, lineHeight: 1.6 }}>
            Shuttle beroperasi <b>Senin–Jumat, 07.00–16.00 WIB</b> dengan interval keberangkatan setiap <b>20 menit</b>. Jadwal dapat berubah pada hari libur akademik.
          </p>
        </div>

        {ROUTES.map(route => (
          <div key={route.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 14, marginBottom: 24, overflow: 'hidden' }}>
            {/* Route label */}
            <div style={{ padding: '16px 24px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${route.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: route.color }} />
              </div>
              <div>
                <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, color: COLORS.textPrimary, margin: 0 }}>{route.name}</p>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>
                  {route.stops[0]?.name} → {route.stops[route.stops.length - 1]?.name}
                </p>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 6, padding: '3px 10px' }}>
                  07.00–16.00
                </span>
                <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 600, color: COLORS.primary, background: COLORS.primaryLight, borderRadius: 6, padding: '3px 10px' }}>
                  Tiap 20 menit
                </span>
              </div>
            </div>

            {/* Time grid */}
            <div style={{ padding: '16px 24px' }}>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 12px' }}>
                Jadwal Keberangkatan dari {route.stops[0]?.name}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {SCHEDULE.map(time => {
                  const tMin = timeToMinutes(time);
                  const isPast = tMin < now;
                  const isNext = tMin >= now && tMin < now + 20;
                  return (
                    <div
                      key={time}
                      style={{
                        padding: '6px 14px',
                        borderRadius: 8,
                        fontFamily: 'Inter, sans-serif',
                        fontWeight: isNext ? 700 : 400,
                        fontSize: 13,
                        fontVariantNumeric: 'tabular-nums',
                        background: isNext ? route.color : isPast ? COLORS.surface2 : COLORS.surface,
                        color: isNext ? 'white' : isPast ? COLORS.textDisabled : COLORS.textPrimary,
                        border: `1px solid ${isNext ? route.color : COLORS.border}`,
                        position: 'relative',
                      }}
                    >
                      {time}
                      {isNext && (
                        <span style={{ position: 'absolute', top: -5, right: -5, width: 10, height: 10, borderRadius: '50%', background: COLORS.success, border: '2px solid white' }} />
                      )}
                    </div>
                  );
                })}
              </div>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, margin: '12px 0 0' }}>
                <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: COLORS.success, marginRight: 5 }} />
                Keberangkatan berikutnya
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
