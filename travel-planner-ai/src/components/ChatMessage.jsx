import React from 'react';

const ChatMessage = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      width: '100%',
    }} className="animate-fade-in">
      {/* Avatar for AI */}
      {!isUser && (
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, rgba(0,240,255,0.2) 0%, rgba(138,43,226,0.2) 100%)',
          border: '1px solid var(--accent-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: '16px',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '18px' }}>🤖</span>
        </div>
      )}

      {/* Message Bubble */}
      <div style={{
        maxWidth: '75%',
        padding: '16px 20px',
        borderRadius: '20px',
        borderTopRightRadius: isUser ? '4px' : '20px',
        borderTopLeftRadius: !isUser ? '4px' : '20px',
        background: isUser ? 'var(--user-msg-bg)' : 'var(--ai-msg-bg)',
        border: `1px solid ${isUser ? 'rgba(0,240,255,0.15)' : 'var(--glass-border)'}`,
        color: isUser ? '#fff' : 'var(--text-main)',
        fontSize: '15.5px',
        lineHeight: '1.6',
        letterSpacing: '0.2px'
      }}>
        {message.content}
      </div>
    </div>
  );
};

export default ChatMessage;
