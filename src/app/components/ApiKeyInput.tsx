import { useState } from 'react';
import { BusIcon, Key } from 'lucide-react';
import { COLORS } from '../constants';

interface ApiKeyInputProps {
  onSubmit: (key: string) => void;
}

export function ApiKeyInput({ onSubmit }: ApiKeyInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: COLORS.surface,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          background: COLORS.primaryLight,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        <BusIcon size={32} color={COLORS.primary} />
      </div>

      <p
        style={{
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontWeight: 700,
          fontSize: 22,
          color: COLORS.textPrimary,
          margin: '0 0 8px',
          textAlign: 'center',
        }}
      >
        Bilis Tracker
      </p>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 14,
          color: COLORS.textSecondary,
          margin: '0 0 32px',
          textAlign: 'center',
          lineHeight: 1.5,
        }}
      >
        Enter your Google Maps API key to load the campus map.
      </p>

      <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ position: 'relative' }}>
          <Key
            size={16}
            color={COLORS.textSecondary}
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            value={value}
            onChange={e => setValue(e.target.value)}
            placeholder="AIzaSy..."
            style={{
              width: '100%',
              padding: '12px 12px 12px 36px',
              borderRadius: 10,
              border: `1px solid ${COLORS.border}`,
              fontFamily: 'Inter, sans-serif',
              fontSize: 14,
              color: COLORS.textPrimary,
              outline: 'none',
              background: COLORS.surface2,
              boxSizing: 'border-box',
            }}
          />
        </div>

        <button
          type="submit"
          disabled={!value.trim()}
          style={{
            background: value.trim() ? COLORS.primary : COLORS.textDisabled,
            color: 'white',
            border: 'none',
            borderRadius: 10,
            padding: '14px',
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontWeight: 600,
            fontSize: 15,
            cursor: value.trim() ? 'pointer' : 'not-allowed',
            transition: 'background 0.15s',
          }}
        >
          Load Map
        </button>
      </form>

      <p
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 12,
          color: COLORS.textDisabled,
          marginTop: 20,
          textAlign: 'center',
          lineHeight: 1.5,
        }}
      >
        Get a free key at console.cloud.google.com → Maps JavaScript API
      </p>
    </div>
  );
}
