import React, { useState } from 'react';
import { Send } from 'lucide-react';

const MessageInput = ({ onSend, disabled }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !disabled) {
      onSend(text);
      setText('');
    }
  };

  return (
    <div className="input-area">
      <form 
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          alignItems: 'center',
          background: 'rgba(20, 22, 30, 0.8)',
          border: '1px solid var(--glass-border)',
          borderRadius: '24px',
          padding: '8px 8px 8px 24px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
        }}
        className="glass-panel"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={disabled ? "AI is thinking..." : "Type your message..."}
          disabled={disabled}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-main)',
            fontSize: '16px',
            fontFamily: 'inherit',
          }}
        />
        <button 
          type="submit" 
          disabled={!text.trim() || disabled}
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: text.trim() && !disabled ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
            color: text.trim() && !disabled ? '#000' : 'var(--text-muted)',
            transition: 'all 0.3s ease'
          }}
        >
          <Send size={20} strokeWidth={2.5} style={{ transform: 'translateX(1px) translateY(1px)' }}/>
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
