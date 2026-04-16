import React from 'react';

const TypingIndicator = () => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      marginBottom: '20px',
      marginLeft: '52px' // Align with AI text, offset avatar
    }} className="animate-fade-in">
      <div style={{
        padding: '12px 16px',
        borderRadius: '20px',
        borderTopLeftRadius: '4px',
        background: 'var(--ai-msg-bg)',
        border: '1px solid var(--glass-border)',
        display: 'flex',
        gap: '6px'
      }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: '6px',
              height: '6px',
              backgroundColor: 'var(--accent-color)',
              borderRadius: '50%',
              animation: `bounce 1.4s infinite ease-in-out both`,
              animationDelay: `${i * 0.16}s`,
              boxShadow: '0 0 6px var(--accent-glow)'
            }}
          />
        ))}
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); opacity: 0.3; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}} />
    </div>
  );
};

export default TypingIndicator;
