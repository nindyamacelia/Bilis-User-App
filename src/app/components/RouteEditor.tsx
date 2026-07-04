import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Undo2, Copy, Check, X, MapPin, Info } from 'lucide-react';
import { useState } from 'react';
import { COLORS } from '../constants';

interface EditStop {
  lat: number;
  lng: number;
}

interface RouteEditorProps {
  stops: EditStop[];
  onUndo: () => void;
  onClear: () => void;
  onDeleteStop: (index: number) => void;
  onClose: () => void;
}

export function RouteEditor({ stops, onUndo, onClear, onDeleteStop, onClose }: RouteEditorProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (stops.length === 0) return;

    const waypointLines = stops
      .map((s, i) => `  { lat: ${s.lat.toFixed(6)}, lng: ${s.lng.toFixed(6)} }, // Stop ${i + 1}`)
      .join('\n');

    const stopLines = stops
      .map(
        (s, i) =>
          `  {\n    id: 'stop-${i + 1}',\n    name: 'Halte ${i + 1}',\n    lat: ${s.lat.toFixed(6)}, lng: ${s.lng.toFixed(6)},\n    routeIds: ['route-a'],\n    estimatedSecondsToNext: 90,\n  },`
      )
      .join('\n');

    const output = `// Waypoints (paste into ROUTE_A_WAYPOINTS)\n[\n${waypointLines}\n]\n\n// Stops (paste into ALL_STOPS)\n[\n${stopLines}\n]`;

    try {
      const ta = document.createElement('textarea');
      ta.value = output;
      ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <motion.div
      initial={{ x: '-100%' }}
      animate={{ x: 0 }}
      exit={{ x: '-100%' }}
      transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
      style={{
        position: 'absolute',
        top: 64,
        left: 0,
        bottom: 0,
        width: 340,
        background: COLORS.surface,
        borderRight: `1px solid ${COLORS.border}`,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 30,
        boxShadow: '4px 0 24px rgba(0,0,0,0.10)',
      }}
    >
      {/* Header */}
      <div style={{ padding: '20px 20px 14px', borderBottom: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#1d4ed8' }} />
            <span style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 16, color: COLORS.textPrimary }}>
              Edit Rute
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: COLORS.surface2,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 8,
              width: 30,
              height: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={14} color={COLORS.textSecondary} />
          </button>
        </div>

        {/* Instruction */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            background: '#EFF6FF',
            border: '1px solid #BFDBFE',
            borderRadius: 8,
            padding: '8px 10px',
          }}
        >
          <Info size={14} color="#1d4ed8" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: '#1e3a8a', margin: 0, lineHeight: 1.5 }}>
            <b>Klik peta</b> untuk tambah halte &nbsp;·&nbsp; <b>Klik halte di peta</b> atau <b>ikon 🗑</b> untuk hapus
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div style={{ padding: '10px 20px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {stops.length} halte
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={onUndo}
              disabled={stops.length === 0}
              title="Hapus halte terakhir"
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '4px 10px', borderRadius: 6,
                border: `1px solid ${COLORS.border}`,
                background: stops.length === 0 ? COLORS.surface2 : 'white',
                color: stops.length === 0 ? COLORS.textDisabled : COLORS.textSecondary,
                fontFamily: 'Inter, sans-serif', fontSize: 11,
                cursor: stops.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <Undo2 size={12} /> Undo
            </button>
            <button
              onClick={onClear}
              disabled={stops.length === 0}
              title="Hapus semua halte"
              style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '4px 10px', borderRadius: 6,
                border: `1px solid ${stops.length > 0 ? '#FCA5A5' : COLORS.border}`,
                background: stops.length === 0 ? COLORS.surface2 : '#FEF2F2',
                color: stops.length === 0 ? COLORS.textDisabled : COLORS.danger,
                fontFamily: 'Inter, sans-serif', fontSize: 11,
                cursor: stops.length === 0 ? 'not-allowed' : 'pointer',
              }}
            >
              <Trash2 size={12} /> Hapus Semua
            </button>
          </div>
        </div>
      </div>

      {/* Stop list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 20px' }}>
        {stops.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, height: 160 }}>
            <MapPin size={32} color={COLORS.textDisabled} />
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textDisabled, margin: 0, textAlign: 'center' }}>
              Belum ada halte.<br />Klik pada peta untuk mulai.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <AnimatePresence initial={false}>
              {stops.map((stop, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -16, height: 0 }}
                  animate={{ opacity: 1, x: 0, height: 'auto' }}
                  exit={{ opacity: 0, x: -16, height: 0 }}
                  transition={{ duration: 0.18 }}
                  style={{ overflow: 'hidden' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 10px',
                      background: idx === stops.length - 1 ? '#EFF6FF' : COLORS.surface2,
                      borderRadius: 8,
                      border: `1px solid ${idx === stops.length - 1 ? '#BFDBFE' : COLORS.border}`,
                    }}
                  >
                    {/* Number badge */}
                    <div
                      style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: '#1d4ed8',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 11, color: 'white' }}>
                        {idx + 1}
                      </span>
                    </div>

                    {/* Coords */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, margin: 0, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {stop.lat.toFixed(6)}, {stop.lng.toFixed(6)}
                      </p>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => onDeleteStop(idx)}
                      title={`Hapus halte ${idx + 1}`}
                      style={{
                        width: 24, height: 24, borderRadius: 6,
                        border: '1px solid #FCA5A5',
                        background: '#FEF2F2',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', flexShrink: 0, padding: 0,
                        transition: 'background 0.15s',
                      }}
                    >
                      <Trash2 size={11} color={COLORS.danger} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        style={{
          padding: '12px 20px 20px',
          borderTop: `1px solid ${COLORS.border}`,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
        }}
      >
        {stops.length > 0 && (
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, margin: 0 }}>
            {stops.length} halte ditandai
          </p>
        )}
        <button
          onClick={handleCopy}
          disabled={stops.length === 0}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            padding: '10px 0', borderRadius: 10, border: 'none',
            background: stops.length === 0 ? COLORS.surface2 : (copied ? COLORS.success : '#1d4ed8'),
            color: stops.length === 0 ? COLORS.textDisabled : 'white',
            fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 14,
            cursor: stops.length === 0 ? 'not-allowed' : 'pointer',
            transition: 'background 0.2s',
          }}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
          {copied ? 'Tersalin!' : 'Salin Koordinat'}
        </button>
      </div>
    </motion.div>
  );
}
