import { useState } from 'react';
import { COLORS } from '../constants';
import { DEFAULT_ROUTES as ROUTES, DEFAULT_STOPS as ALL_STOPS } from '../data/mockData';

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 26,
        borderRadius: 13,
        background: checked ? COLORS.primary : '#D1D5DB',
        border: 'none', padding: 3, cursor: 'pointer',
        display: 'flex', alignItems: 'center',
        justifyContent: checked ? 'flex-end' : 'flex-start',
        transition: 'background 0.2s',
        flexShrink: 0,
      }}
    >
      <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.2)' }} />
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 10px' }}>
        {title}
      </p>
      <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

function Row({ label, desc, control }: { label: string; desc?: string; control: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: `1px solid ${COLORS.border}` }}>
      <div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textPrimary, margin: 0 }}>{label}</p>
        {desc && <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: '2px 0 0' }}>{desc}</p>}
      </div>
      {control}
    </div>
  );
}

function LastRow({ label, desc, control }: { label: string; desc?: string; control: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px' }}>
      <div>
        <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textPrimary, margin: 0 }}>{label}</p>
        {desc && <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: '2px 0 0' }}>{desc}</p>}
      </div>
      {control}
    </div>
  );
}

export function PengaturanView() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showBusSpeed, setShowBusSpeed] = useState(true);
  const [showSeatCount, setShowSeatCount] = useState(true);
  const [clusterMarkers, setClusterMarkers] = useState(false);
  const [notifSound, setNotifSound] = useState(true);
  const [notifVibrate, setNotifVibrate] = useState(true);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.surface2 }}>
      {/* Header */}
      <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 20, color: COLORS.textPrimary, margin: 0 }}>Pengaturan</p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>Konfigurasi tampilan dan perilaku aplikasi</p>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 32, maxWidth: 640 }}>
        <Section title="Peta">
          <Row
            label="Auto Refresh Posisi Bus"
            desc="Perbarui posisi bus secara otomatis setiap 5 detik"
            control={<Toggle checked={autoRefresh} onChange={setAutoRefresh} />}
          />
          <Row
            label="Tampilkan Kecepatan Bus"
            desc="Tampilkan kecepatan km/h pada info bus"
            control={<Toggle checked={showBusSpeed} onChange={setShowBusSpeed} />}
          />
          <Row
            label="Tampilkan Jumlah Kursi"
            desc="Tampilkan status ketersediaan kursi"
            control={<Toggle checked={showSeatCount} onChange={setShowSeatCount} />}
          />
          <LastRow
            label="Kluster Marker"
            desc="Gabungkan marker yang berdekatan saat zoom jauh"
            control={<Toggle checked={clusterMarkers} onChange={setClusterMarkers} />}
          />
        </Section>

        <Section title="Notifikasi">
          <Row
            label="Suara Notifikasi"
            control={<Toggle checked={notifSound} onChange={setNotifSound} />}
          />
          <LastRow
            label="Getar"
            control={<Toggle checked={notifVibrate} onChange={setNotifVibrate} />}
          />
        </Section>

        <Section title="Tentang Aplikasi">
          {[
            { label: 'Versi', value: '1.0.0 (Pilot)' },
            { label: 'Lingkungan', value: 'UIN Syarif Hidayatullah Jakarta' },
            { label: 'Total Rute', value: `${ROUTES.length} rute` },
            { label: 'Total Halte', value: `${ALL_STOPS.length} halte` },
            { label: 'Periode Pilot', value: 'Juni 2026' },
          ].map(({ label, value }, i, arr) => (
            <div
              key={label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '13px 20px',
                borderBottom: i < arr.length - 1 ? `1px solid ${COLORS.border}` : 'none',
              }}
            >
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textPrimary }}>{label}</span>
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textSecondary }}>{value}</span>
            </div>
          ))}
        </Section>
      </div>
    </div>
  );
}
