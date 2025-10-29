import React, { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Polyline, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import "./App.css";

const vehicleIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/3097/3097144.png",
  iconSize: [40, 40],      
  iconAnchor: [20, 20],    
  popupAnchor: [0, -20]    
});


function App() {
  const [route, setRoute] = useState([]);
  const [index, setIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState("");
  const markerRef = useRef();

  // Fetch route data
  useEffect(() => {
    const loadRoute = async () => {
      try {
        const res = await fetch(`${process.env.PUBLIC_URL}/dummy-route.json`);
        if (!res.ok) throw new Error("File not found");
        const data = await res.json();
        setRoute(data);
        setStatus("✅ Loaded route from public/dummy-route.json");
      } catch (err) {
        console.error(err);
        setStatus("⚠️ Using fallback route (file missing)");
        setRoute([
          { lat: 17.385, lng: 78.486 },
          { lat: 17.387, lng: 78.488 },
          { lat: 17.389, lng: 78.49 },
        ]);
      }
    };
    loadRoute();
  }, []);

  // Animate movement
  useEffect(() => {
    if (!isPlaying || route.length === 0) return;
    if (index >= route.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setInterval(() => {
      setIndex((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, index, route]);

  const handlePlay = () => setIsPlaying(true);
  const handlePause = () => setIsPlaying(false);
  const handleReset = () => {
    setIndex(0);
    setIsPlaying(false);
  };

  const current = route[index];

  return (
    <div className="app">
      <h2>🚗 Vehicle Movement on Map</h2>
      <p className="status">{status}</p>

      <div className="controls">
        <button onClick={handlePlay} disabled={isPlaying}>▶ Play</button>
        <button onClick={handlePause} disabled={!isPlaying}>⏸ Pause</button>
        <button onClick={handleReset}>🔁 Reset</button>
      </div>

      <div className="map-container">
        {route.length > 0 && (
          <MapContainer
            center={[route[0].lat, route[0].lng]}
            zoom={14}
            scrollWheelZoom={true}
            style={{ height: "500px", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Polyline positions={route.map((p) => [p.lat, p.lng])} color="blue" />
            {current && (
              <Marker
                position={[current.lat, current.lng]}
                icon={vehicleIcon}
                ref={markerRef}
              >
                <Popup>Vehicle is here</Popup>
              </Marker>
            )}
          </MapContainer>
        )}
      </div>
    </div>
  );
}

export default App;
