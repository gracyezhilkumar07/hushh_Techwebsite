import { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, ShieldOff } from 'lucide-react';

interface PrivacyShieldProps {
  email: string;
  phone: string;
}

const REDACTED = '••••••••••••';

const ZKBadge = () => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '2px 8px',
      borderRadius: '20px',
      background: 'linear-gradient(135deg, #34C759 0%, #30B14C 100%)',
      color: '#fff',
      fontSize: '10px',
      fontWeight: 700,
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}
  >
    <ShieldCheck size={10} strokeWidth={2.5} />
    Zero-Knowledge Verified
  </span>
);

interface FieldRowProps {
  label: string;
  value: string;
  shielded: boolean;
}

const FieldRow = ({ label, value, shielded }: FieldRowProps) => (
  <div className="flex items-center justify-between py-3 border-b border-white/20 last:border-0">
    <span
      style={{
        fontSize: '13px',
        fontWeight: 600,
        color: 'var(--ios-text-secondary)',
      }}
    >
      {label}
    </span>

    <div className="flex items-center gap-2">
      <motion.span
        key={shielded ? 'redacted' : 'visible'}
        initial={{ opacity: 0, filter: 'blur(4px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.25 }}
        style={{
          fontSize: '13px',
          color: shielded ? 'var(--ios-text-secondary)' : 'inherit',
          letterSpacing: shielded ? '0.08em' : 'normal',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {shielded ? REDACTED : value}
      </motion.span>

      {shielded && <ZKBadge />}
    </div>
  </div>
);

// iOS-style pill toggle
interface PillToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

const PillToggle = ({ enabled, onToggle }: PillToggleProps) => (
  <button
    role="switch"
    aria-checked={enabled}
    onClick={onToggle}
    style={{
      position: 'relative',
      width: '44px',
      height: '26px',
      borderRadius: '13px',
      background: enabled ? '#34C759' : '#E5E5EA',
      border: 'none',
      cursor: 'pointer',
      padding: 0,
      flexShrink: 0,
      transition: 'background 0.25s ease',
    }}
  >
    <motion.span
      layout
      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
      style={{
        position: 'absolute',
        top: '3px',
        left: enabled ? '21px' : '3px',
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        background: '#fff',
        boxShadow: '0 1px 4px rgba(0,0,0,0.22)',
      }}
    />
  </button>
);

export function PrivacyShield({ email, phone }: PrivacyShieldProps) {
  const [shielded, setShielded] = useState(false);

  return (
    <div
      style={{
        background: 'var(--ios-glass)',
        backdropFilter: 'blur(20px) saturate(180%)',
        WebkitBackdropFilter: 'blur(20px) saturate(180%)',
        border: '1px solid rgba(255, 255, 255, 0.35)',
        borderRadius: '16px',
        padding: '16px 20px',
        width: '100%',
        maxWidth: '480px',
      }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <motion.span
            animate={{ rotate: shielded ? 0 : -15, scale: shielded ? 1.1 : 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            style={{ display: 'flex', color: shielded ? '#34C759' : '#8E8E93' }}
          >
            {shielded ? <ShieldCheck size={18} strokeWidth={2} /> : <ShieldOff size={18} strokeWidth={2} />}
          </motion.span>

          <div>
            <p
              style={{
                fontSize: '15px',
                fontWeight: 700,
                margin: 0,
                color: 'inherit',
              }}
            >
              Privacy Shield
            </p>
            <p
              style={{
                fontSize: '11px',
                margin: 0,
                color: 'var(--ios-text-secondary)',
              }}
            >
              {shielded ? 'Sensitive data is hidden' : 'Sensitive data is visible'}
            </p>
          </div>
        </div>

        <PillToggle enabled={shielded} onToggle={() => setShielded((v) => !v)} />
      </div>

      {/* Divider */}
      <div style={{ height: '1px', background: 'rgba(0,0,0,0.08)', margin: '12px 0' }} />

      {/* Fields */}
      <FieldRow label="Email" value={email} shielded={shielded} />
      <FieldRow label="Phone" value={phone} shielded={shielded} />
    </div>
  );
}
