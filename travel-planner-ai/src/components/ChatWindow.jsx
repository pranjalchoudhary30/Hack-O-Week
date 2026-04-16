import React, { useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import ItineraryCard from './ItineraryCard';
import { useChatSimulation } from '../hooks/useChatSimulation';

export default function ChatWindow({ activeTab }) {
  const { messages, isTyping, handleSendMessage } = useChatSimulation(activeTab);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  return (
    <div className="chat-window">
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <React.Fragment key={index}>
            {msg.content && <ChatMessage message={msg} />}
            {msg.itinerary && msg.data && (
              <div style={{ display: 'flex', justifyContent: 'flex-start', width: '100%', marginLeft: '52px' }}>
                <ItineraryCard data={msg.data} />
              </div>
            )}
          </React.Fragment>
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
        {/* Extra padding to prevent scrolling underneath the input */}
        <div style={{ height: '40px', flexShrink: 0 }}></div>
      </div>
      
      <MessageInput onSend={handleSendMessage} disabled={isTyping} />
    </div>
  );
}
