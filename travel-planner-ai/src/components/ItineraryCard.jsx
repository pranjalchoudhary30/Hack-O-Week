import React from 'react';
import { Calendar, Wallet, MapPin, Tag } from 'lucide-react';

export default function ItineraryCard({ data }) {
  if (!data) return null;

  return (
    <div style={{
      width: '100%',
      maxWidth: '550px',
      background: 'rgba(20, 22, 30, 0.4)',
      border: '1px solid var(--accent-color)',
      borderRadius: '16px',
      padding: '24px',
      marginTop: '8px',
      boxShadow: '0 8px 32px rgba(0, 240, 255, 0.05)'
    }} className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '20px' }}>
        <div>
          <h3 style={{ fontSize: '22px', color: '#fff', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin color="var(--accent-color)" size={22} />
            {data.destination}
          </h3>
          <span style={{ display: 'inline-block', padding: '4px 12px', background: 'rgba(138,43,226,0.2)', borderRadius: '100px', color: '#d0b0ff', fontSize: '13px', fontWeight: '500' }}>
            {data.theme}
          </span>
        </div>
        <div style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', marginBottom: '6px', fontSize: '14px' }}>
            <Calendar size={14} color="var(--text-main)" /> {data.days} Days
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end', fontSize: '14px' }}>
            <Wallet size={14} color="var(--text-main)" /> Est. {data.budget}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {data.schedule.map((day, idx) => (
          <div key={idx} style={{ paddingLeft: '16px', borderLeft: '2px solid rgba(0,240,255,0.3)' }}>
            <h4 style={{ color: 'var(--accent-color)', marginBottom: '10px', fontSize: '16px' }}>
              Day {day.day}: {day.title}
            </h4>
            <ul style={{ listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {day.activities.map((act, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14.5px', color: 'var(--text-main)', lineHeight: '1.4' }}>
                  <Tag size={14} color="var(--text-muted)" style={{ marginTop: '3px', flexShrink: 0 }} /> 
                  {act}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
