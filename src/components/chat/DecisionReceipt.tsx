import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const RECEIPT_ITEMS = [
  { label: 'Source', value: 'Local Vault' },
  { label: 'Logic', value: 'Contextual Analysis' },
  { label: 'Privacy', value: 'Zero-Knowledge Verified' },
] as const;

export function DecisionReceipt() {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ marginTop: '6px' }}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Collapse decision receipt' : 'Expand decision receipt'}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '3px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--ios-text-secondary)',
          fontSize: '11px',
          padding: '2px 4px',
          borderRadius: '6px',
        }}
      >
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          style={{ display: 'flex' }}
        >
          <ChevronDown size={12} />
        </motion.span>
        Kai's receipt
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="receipt"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            style={{ overflow: 'hidden' }}
          >
            <div
              style={{
                marginTop: '6px',
                padding: '10px 12px',
                borderRadius: '10px',
                background: 'var(--ios-glass)',
                backdropFilter: 'blur(20px) saturate(180%)',
                WebkitBackdropFilter: 'blur(20px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                gap: '7px',
              }}
            >
              {RECEIPT_ITEMS.map(({ label, value }) => (
                <div
                  key={label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '11px',
                    color: 'var(--ios-text-secondary)',
                    lineHeight: 1.4,
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{label}</span>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
