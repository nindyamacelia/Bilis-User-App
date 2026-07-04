import { useState } from 'react';
import { Plus, MapPin, Trash2, X, ChevronDown, ChevronUp, Map, Pencil, Star } from 'lucide-react';
import { COLORS } from '../constants';
import { MapStopPicker } from './MapStopPicker';
import type { PickedStop } from './MapStopPicker';
import type { Route, Stop } from '../types';

interface RoutesViewProps {
  buses: import('../types').BusState[];
  routes: Route[];
  onAddRoute: (r: Route) => void;
  onUpdateRoute: (r: Route) => void;
  onDeleteRoute: (id: string) => void;
  onSetDefault: (r: Route) => void;
}

const PRESET_COLORS = [
  '#F97316', '#EF4444', '#3B82F6', '#10B981',
  '#8B5CF6', '#EC4899', '#F59E0B', '#06B6D4',
  '#14B8A6', '#6366F1',
];

interface RouteFormState {
  name: string;
  color: string;
  stops: PickedStop[];
}

// ── Shared modal (add + edit) ────────────────────────────────────────────────

function RouteModal({
  initial,
  onClose,
  onSave,
}: {
  initial?: Route;
  onClose: () => void;
  onSave: (r: Route) => void;
}) {
  const [form, setForm] = useState<RouteFormState>(() => {
    if (initial) {
      return {
        name: initial.name,
        color: initial.color,
        stops: initial.stops.map(s => ({ id: s.id, name: s.name, lat: s.lat, lng: s.lng })),
      };
    }
    return { name: '', color: PRESET_COLORS[2], stops: [] };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showMapPicker, setShowMapPicker] = useState(false);

  const isEdit = !!initial;

  const handlePickerConfirm = (stops: PickedStop[]) => {
    setForm(f => ({ ...f, stops }));
    setErrors(e => ({ ...e, stops: '' }));
    setShowMapPicker(false);
  };

  const removeStop = (id: string) => setForm(f => ({ ...f, stops: f.stops.filter(s => s.id !== id) }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Nama rute wajib diisi';
    if (form.stops.length < 2) e.stops = 'Rute membutuhkan minimal 2 halte';
    return e;
  };

  const handleSave = () => {
    const e = validate();
    if (Object.keys(e).length > 0) { setErrors(e); return; }

    const routeId = initial?.id ?? `route-${Date.now()}`;
    const stops: Stop[] = form.stops.map((s, i) => ({
      id: s.id.startsWith(routeId) ? s.id : `${routeId}-stop-${i}`,
      name: s.name.trim(),
      lat: s.lat,
      lng: s.lng,
      routeIds: [routeId],
      estimatedSecondsToNext: i < form.stops.length - 1 ? 60 : 0,
    }));

    onSave({
      id: routeId,
      name: form.name.trim(),
      fullName: `${form.name.trim()} — ${stops[0]?.name ?? ''} → ${stops[stops.length - 1]?.name ?? ''}`,
      color: form.color,
      stops,
      waypoints: stops.map(s => ({ lat: s.lat, lng: s.lng })),
    });
    onClose();
  };

  if (showMapPicker) {
    return (
      <MapStopPicker
        routeColor={form.color}
        initialStops={form.stops}
        onConfirm={handlePickerConfirm}
        onClose={() => setShowMapPicker(false)}
      />
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.35)' }}>
      <div style={{ background: COLORS.surface, borderRadius: 18, width: '100%', maxWidth: 520, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.18)', overflow: 'hidden' }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 18, color: COLORS.textPrimary, margin: 0 }}>
              {isEdit ? 'Edit Rute' : 'Tambah Rute Baru'}
            </p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textSecondary, margin: 0 }}>
              {isEdit ? 'Ubah nama, warna, atau halte' : 'Isi nama, pilih warna, dan tentukan halte'}
            </p>
          </div>
          <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: 10, border: `1px solid ${COLORS.border}`, background: COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={16} color={COLORS.textSecondary} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }}>
          {/* Name */}
          <div style={{ marginBottom: 20 }}>
            <label style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, display: 'block', marginBottom: 6 }}>Nama Rute</label>
            <input
              value={form.name}
              onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setErrors(err => ({ ...err, name: '' })); }}
              placeholder="Contoh: BILIS UIN"
              style={{ width: '100%', height: 40, borderRadius: 10, border: `1px solid ${errors.name ? COLORS.danger : COLORS.border}`, padding: '0 12px', fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textPrimary, background: COLORS.surface, outline: 'none', boxSizing: 'border-box' }}
            />
            {errors.name && <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.danger, margin: '4px 0 0' }}>{errors.name}</p>}
          </div>

          {/* Color */}
          <div style={{ marginBottom: 24 }}>
            <label style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, display: 'block', marginBottom: 8 }}>Warna Rute</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setForm(f => ({ ...f, color: c }))}
                  style={{ width: 32, height: 32, borderRadius: '50%', background: c, border: form.color === c ? `3px solid ${COLORS.textPrimary}` : '3px solid transparent', cursor: 'pointer', outline: 'none', flexShrink: 0, boxShadow: form.color === c ? '0 0 0 2px white inset' : 'none' }}
                />
              ))}
            </div>
          </div>

          {/* Stops */}
          <div>
            <label style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 600, color: COLORS.textPrimary, display: 'block', marginBottom: 10 }}>
              Halte ({form.stops.length})
            </label>
            <button onClick={() => setShowMapPicker(true)}
              style={{ width: '100%', height: 52, borderRadius: 12, border: `1.5px dashed ${errors.stops ? COLORS.danger : COLORS.primary}`, background: errors.stops ? '#FEF2F2' : COLORS.primaryLight, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: form.stops.length > 0 ? 12 : 0 }}>
              <Map size={18} color={errors.stops ? COLORS.danger : COLORS.primary} />
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: errors.stops ? COLORS.danger : COLORS.primary }}>
                {form.stops.length === 0 ? 'Pilih Halte dari Peta' : 'Edit Halte di Peta'}
              </span>
            </button>
            {errors.stops && <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.danger, margin: '4px 0 8px' }}>{errors.stops}</p>}

            {form.stops.length > 0 && (
              <div style={{ background: COLORS.surface2, borderRadius: 12, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
                {form.stops.map((stop, idx) => (
                  <div key={stop.id} style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: idx < form.stops.length - 1 ? `1px solid ${COLORS.border}` : 'none', background: idx % 2 === 0 ? COLORS.surface : COLORS.surface2 }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: form.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 10, color: 'white' }}>{idx + 1}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, fontWeight: 500, color: COLORS.textPrimary, margin: 0 }}>{stop.name}</p>
                      <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, margin: 0, fontVariantNumeric: 'tabular-nums' }}>
                        {stop.lat.toFixed(5)}, {stop.lng.toFixed(5)}
                      </p>
                    </div>
                    <button onClick={() => removeStop(stop.id)} style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${COLORS.border}`, background: COLORS.surface, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Trash2 size={12} color={COLORS.danger} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: '16px 24px', borderTop: `1px solid ${COLORS.border}`, display: 'flex', gap: 10, flexShrink: 0 }}>
          <button onClick={onClose} style={{ flex: 1, height: 42, borderRadius: 10, border: `1px solid ${COLORS.border}`, background: COLORS.surface, cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: COLORS.textSecondary }}>
            Batal
          </button>
          <button onClick={handleSave} style={{ flex: 2, height: 42, borderRadius: 10, border: 'none', background: COLORS.primary, cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: 'white' }}>
            {isEdit ? 'Simpan Perubahan' : 'Simpan Rute'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Route Card ───────────────────────────────────────────────────────────────

function ExportModal({ route, onClose }: { route: Route; onClose: () => void }) {
  const json = JSON.stringify(route, null, 2);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = json;
      ta.style.cssText = 'position:fixed;top:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.4)' }}>
      <div style={{ background: COLORS.surface, borderRadius: 16, width: '100%', maxWidth: 560, maxHeight: '80vh', display: 'flex', flexDirection: 'column', boxShadow: '0 20px 60px rgba(0,0,0,0.2)', overflow: 'hidden' }}>
        <div style={{ padding: '18px 24px', borderBottom: `1px solid ${COLORS.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 16, color: COLORS.textPrimary, margin: 0 }}>Export Data Rute</p>
            <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>Salin JSON ini lalu kirim ke chat untuk dijadikan default permanen</p>
          </div>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={15} color={COLORS.textSecondary} />
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: 11.5, color: COLORS.textPrimary, background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 10, padding: 16, whiteSpace: 'pre-wrap', wordBreak: 'break-all', lineHeight: 1.6 }}>
            {json}
          </pre>
        </div>
        <div style={{ padding: '14px 20px', borderTop: `1px solid ${COLORS.border}`, flexShrink: 0 }}>
          <button onClick={handleCopy} style={{ width: '100%', height: 42, borderRadius: 10, border: 'none', background: copied ? COLORS.success : COLORS.primary, cursor: 'pointer', fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: 'white', transition: 'background 0.2s' }}>
            {copied ? '✓ Tersalin! Paste ke chat' : 'Salin JSON'}
          </button>
        </div>
      </div>
    </div>
  );
}

function RouteCard({ route, isDefault, onSetDefault, onEdit, onDelete }: { route: Route; isDefault: boolean; onSetDefault: () => void; onEdit: () => void; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [showExport, setShowExport] = useState(false);

  return (
    <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 14, overflow: 'hidden', marginBottom: 16 }}>
      <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: `${route.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <div style={{ width: 15, height: 15, borderRadius: '50%', background: route.color }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 15, color: COLORS.textPrimary, margin: 0 }}>{route.name}</p>
            {isDefault && (
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 600, color: '#B45309', background: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: 6, padding: '1px 6px' }}>
                DEFAULT
              </span>
            )}
          </div>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>{route.stops.length} halte</p>
        </div>

        {/* Export */}
        <button
          onClick={() => setShowExport(true)}
          title="Export data rute"
          style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 2 }}
        >
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textSecondary, lineHeight: 1 }}>{'{ }'}</span>
        </button>
        {/* Set Default */}
        <button
          onClick={onSetDefault}
          title="Jadikan default"
          style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${isDefault ? '#FDE68A' : COLORS.border}`, background: isDefault ? '#FEF3C7' : COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 2 }}
        >
          <Star size={13} color={isDefault ? '#B45309' : COLORS.textSecondary} fill={isDefault ? '#B45309' : 'none'} />
        </button>
        {/* Edit */}
        <button onClick={onEdit} title="Edit rute" style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 2 }}>
          <Pencil size={13} color={COLORS.primary} />
        </button>
        {/* Delete */}
        <button onClick={onDelete} title="Hapus rute" style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 4 }}>
          <Trash2 size={13} color={COLORS.danger} />
        </button>
        {/* Expand */}
        <button onClick={() => setExpanded(e => !e)} style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${COLORS.border}`, background: COLORS.surface2, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {expanded ? <ChevronUp size={14} color={COLORS.textSecondary} /> : <ChevronDown size={14} color={COLORS.textSecondary} />}
        </button>
      </div>

      {showExport && <ExportModal route={route} onClose={() => setShowExport(false)} />}

      {expanded && (
        <div style={{ borderTop: `1px solid ${COLORS.border}` }}>
          <div style={{ padding: '8px 20px', background: COLORS.surface2, display: 'grid', gridTemplateColumns: '32px 1fr 110px 110px', gap: 8 }}>
            {['No.', 'Nama Halte', 'Latitude', 'Longitude'].map(h => (
              <p key={h} style={{ fontFamily: 'Inter, sans-serif', fontSize: 10, color: COLORS.textSecondary, textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>{h}</p>
            ))}
          </div>
          {route.stops.map((stop, idx) => (
            <div key={stop.id} style={{ padding: '11px 20px', display: 'grid', gridTemplateColumns: '32px 1fr 110px 110px', gap: 8, alignItems: 'center', borderTop: `1px solid ${COLORS.border}`, background: idx % 2 === 0 ? COLORS.surface : COLORS.surface2 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: route.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 10, color: 'white' }}>{idx + 1}</span>
              </div>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 13, color: COLORS.textPrimary, margin: 0, fontWeight: 500 }}>{stop.name}</p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, margin: 0, fontVariantNumeric: 'tabular-nums' }}>{stop.lat.toFixed(4)}</p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 11, color: COLORS.textSecondary, margin: 0, fontVariantNumeric: 'tabular-nums' }}>{stop.lng.toFixed(4)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main View ────────────────────────────────────────────────────────────────

export function RoutesView({ buses, routes, onAddRoute, onUpdateRoute, onDeleteRoute, onSetDefault }: RoutesViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);

  const defaultId = (() => {
    try {
      const d = localStorage.getItem('shuttle-custom-default');
      return d ? JSON.parse(d).id : routes[0]?.id ?? null;
    } catch { return routes[0]?.id ?? null; }
  })();

  const totalStops = routes.reduce((acc, r) => acc + r.stops.length, 0);
  const activeBuses = buses.filter(b => b.online && !b.signalLost).length;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.surface2 }}>
      {/* Header */}
      <div style={{ background: COLORS.surface, borderBottom: `1px solid ${COLORS.border}`, padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 20, color: COLORS.textPrimary, margin: 0 }}>Rute & Halte</p>
          <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>Kelola rute dan halte shuttle</p>
        </div>
        <button onClick={() => setShowAddModal(true)} style={{ height: 40, paddingInline: 18, borderRadius: 10, border: 'none', background: COLORS.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
          <Plus size={16} color="white" />
          <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: 'white' }}>Tambah Rute</span>
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 32 }}>
        {/* Stats */}
        <div style={{ display: 'flex', gap: 16, marginBottom: 28 }}>
          {[
            { label: 'Total Rute', value: routes.length, color: COLORS.primary },
            { label: 'Total Halte', value: totalStops, color: '#F97316' },
            { label: 'Bus Aktif', value: activeBuses, color: COLORS.success },
          ].map(stat => (
            <div key={stat.label} style={{ flex: 1, background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${stat.color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={16} color={stat.color} />
              </div>
              <div>
                <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 22, color: COLORS.textPrimary, margin: 0 }}>{stat.value}</p>
                <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 12, color: COLORS.textSecondary, margin: 0 }}>{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {routes.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 16 }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: COLORS.primaryLight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={32} color={COLORS.primary} />
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 700, fontSize: 18, color: COLORS.textPrimary, margin: '0 0 6px' }}>Belum Ada Rute</p>
              <p style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, color: COLORS.textSecondary, margin: 0 }}>Tambahkan rute baru untuk mulai mengelola jalur shuttle.</p>
            </div>
            <button onClick={() => setShowAddModal(true)} style={{ height: 42, paddingInline: 24, borderRadius: 10, border: 'none', background: COLORS.primary, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7 }}>
              <Plus size={16} color="white" />
              <span style={{ fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 600, color: 'white' }}>Tambah Rute Pertama</span>
            </button>
          </div>
        )}

        {/* Route list */}
        {routes.map(route => (
          <RouteCard
            key={route.id}
            route={route}
            isDefault={route.id === defaultId}
            onSetDefault={() => onSetDefault(route)}
            onEdit={() => setEditingRoute(route)}
            onDelete={() => onDeleteRoute(route.id)}
          />
        ))}
      </div>

      {/* Add modal */}
      {showAddModal && (
        <RouteModal
          onClose={() => setShowAddModal(false)}
          onSave={onAddRoute}
        />
      )}

      {/* Edit modal */}
      {editingRoute && (
        <RouteModal
          initial={editingRoute}
          onClose={() => setEditingRoute(null)}
          onSave={updated => { onUpdateRoute(updated); setEditingRoute(null); }}
        />
      )}
    </div>
  );
}
