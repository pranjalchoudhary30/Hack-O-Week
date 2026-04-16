import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { TILE_BASE, MAP_LAYERS } from '../utils';

// Fix leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => { map.setView(center, zoom); }, [center, zoom, map]);
  return null;
}

function OWMLayer({ apiKey, layer }) {
  const map = useMap();
  const layerRef = useRef(null);

  useEffect(() => {
    if (!apiKey || apiKey === 'DEMO') return;
    if (layerRef.current) map.removeLayer(layerRef.current);
    layerRef.current = L.tileLayer(
      `${TILE_BASE}/${layer}/{z}/{x}/{y}.png?appid=${apiKey}`,
      { opacity: 0.7, maxZoom: 19 }
    ).addTo(map);
    return () => { if (layerRef.current) map.removeLayer(layerRef.current); };
  }, [apiKey, layer, map]);

  return null;
}

function CustomMarker({ weather }) {
  const cityIcon = L.divIcon({
    html: `<div style="
      width:40px;height:40px;border-radius:50%;
      background:rgba(59,130,246,0.9);
      border:3px solid white;
      display:flex;align-items:center;justify-content:center;
      font-size:14px;font-weight:800;color:white;
      box-shadow:0 0 20px rgba(59,130,246,0.8),0 0 40px rgba(6,182,212,0.4);">
      ${Math.round(parseFloat((weather.main.temp - 273.15).toFixed(0)))}°
    </div>`,
    className: '',
    iconSize: [40, 40], iconAnchor: [20, 20],
  });

  return (
    <Marker position={[weather.coord.lat, weather.coord.lon]} icon={cityIcon}>
      <Popup>
        <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem', fontWeight: 700 }}>
          <b>{weather.name}, {weather.sys?.country}</b><br />
          🌡️ {(weather.main.temp - 273.15).toFixed(1)}°C<br />
          {weather.weather[0].description}
        </div>
      </Popup>
    </Marker>
  );
}

export default function WeatherMap({ weather, apiKey }) {
  const [activeLayer, setActiveLayer] = useState('temp_new');

  if (!weather) return null;
  const center = [weather.coord.lat, weather.coord.lon];

  return (
    <div className="glass-card col-span-2">
      <div className="card-title"><div className="card-title-dot" />🗺️ Live Weather Map</div>
      <div className="map-layer-tabs">
        {MAP_LAYERS.map(l => (
          <button
            key={l.id}
            className={`map-layer-btn${activeLayer === l.id ? ' active' : ''}`}
            onClick={() => setActiveLayer(l.id)}
          >{l.label}</button>
        ))}
      </div>
      <div className="map-container">
        <MapContainer
          center={center}
          zoom={7}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
          attributionControl={false}
        >
          <ChangeView center={center} zoom={7} />
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            subdomains="abcd"
            maxZoom={19}
          />
          {apiKey && apiKey !== 'DEMO' && <OWMLayer apiKey={apiKey} layer={activeLayer} />}
          <CustomMarker weather={weather} />
        </MapContainer>
      </div>
    </div>
  );
}
