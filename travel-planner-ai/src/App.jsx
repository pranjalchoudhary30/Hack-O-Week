import React, { useState } from 'react';
import { Compass, Sparkles, Map, MapPin } from 'lucide-react';
import './App.css';
import ChatWindow from './components/ChatWindow';

function App() {
  const [activeTab, setActiveTab] = useState('new');

  return (
    <div className="app-container">
      <aside className="sidebar glass-panel">
        <div className="sidebar-header">
          <h1>
            <Compass size={32} color="var(--accent-color)" strokeWidth={1.5} />
            VoyageAI
          </h1>
        </div>
        <div className="sidebar-content">
          <h3 style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '16px', letterSpacing: '1.5px', fontWeight: 600 }}>
            Your Journeys
          </h3>
          <div 
            className={`history-item ${activeTab === 'new' ? 'active' : ''}`}
            onClick={() => setActiveTab('new')}
          >
            <Sparkles size={16} />
            New Planning Session
          </div>
          <div 
            className={`history-item ${activeTab === 'tokyo' ? 'active' : ''}`}
            onClick={() => setActiveTab('tokyo')}
          >
            <MapPin size={16} />
            Tokyo Spring Tour
          </div>
          <div 
            className={`history-item ${activeTab === 'alps' ? 'active' : ''}`}
            onClick={() => setActiveTab('alps')}
          >
            <Map size={16} />
            Alps Ski Trip
          </div>
        </div>
      </aside>
      
      <main className="main-chat-area glass-panel">
        <header className="chat-header">
          <div className="chat-header-indicator"></div>
          <h2>AI Planning Assistant</h2>
        </header>
        <ChatWindow activeTab={activeTab} />
      </main>
    </div>
  );
}

export default App;
