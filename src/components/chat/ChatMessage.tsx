import { DecisionReceipt } from './DecisionReceipt';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
}

export function ChatMessage({ role, content }: ChatMessageProps) {
  const isAI = role === 'assistant';

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isAI ? 'flex-start' : 'flex-end',
        marginBottom: '12px',
      }}
    >
      <div style={{ maxWidth: '75%' }}>
        <div
          style={{
            padding: '10px 14px',
            borderRadius: isAI ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
            background: isAI ? 'var(--ios-glass)' : '#2B8CEE',
            backdropFilter: isAI ? 'blur(20px) saturate(180%)' : undefined,
            WebkitBackdropFilter: isAI ? 'blur(20px) saturate(180%)' : undefined,
            border: isAI ? '1px solid rgba(255, 255, 255, 0.35)' : 'none',
            color: isAI ? 'inherit' : '#ffffff',
            fontSize: '14px',
            lineHeight: 1.6,
          }}
        >
          {content}
        </div>

        {isAI && <DecisionReceipt />}
      </div>
    </div>
  );
}
