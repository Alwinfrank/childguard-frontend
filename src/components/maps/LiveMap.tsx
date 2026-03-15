import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useState } from "react";

type LiveMapProps = {
  onLocationSelect: (lat: number, lng: number) => void;
  initialCenter?: { lat: number; lng: number };
  onLocationResolved?: (lat: number, lng: number) => void;
};

const defaultCenter = { lat: 11.0168, lng: 76.9558 };
const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapClickHandler({
  onLocationSelect,
  selectedPosition,
}: {
  onLocationSelect: (lat: number, lng: number) => void;
  selectedPosition: { lat: number; lng: number };
}) {
  useMapEvents({
    click(event) {
      onLocationSelect(event.latlng.lat, event.latlng.lng);
    },
  });

  return (
    <Marker position={selectedPosition} icon={markerIcon}>
      <Popup>
        <strong>Selected Location</strong>
        <br />
        {selectedPosition.lat.toFixed(5)}, {selectedPosition.lng.toFixed(5)}
      </Popup>
    </Marker>
  );
}

export default function LiveMap({ onLocationSelect, initialCenter = defaultCenter }: LiveMapProps) {
  const [selectedPosition, setSelectedPosition] = useState(initialCenter);

  return (
    <div style={{ borderRadius: "12px", overflow: "hidden", marginTop: "10px" }}>
      <MapContainer center={selectedPosition} zoom={13} style={{ height: "300px", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapClickHandler
          selectedPosition={selectedPosition}
          onLocationSelect={(lat, lng) => {
            setSelectedPosition({ lat, lng });
            onLocationSelect(lat, lng);
          }}
        />
      </MapContainer>
    </div>
  );
}
