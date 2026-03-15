import { useEffect, useState } from "react";
import axios from "axios";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import api from "../api/api";

type FoundChild = {
  id?: number | string;
  approxAge: number | string;
  foundLocation: string;
  latitude: number | string;
  longitude: number | string;
  photoUrl?: string;
};

type MissingChild = {
  id?: number | string;
  name?: string;
  age?: number | string;
  location?: string;
  lastSeenLocation?: string;
  latitude: number | string;
  longitude: number | string;
};

type ReverseGeocodeResponse = {
  latitude: number;
  longitude: number;
  displayName: string;
};

const DEFAULT_COORDS = { lat: 11.0168, lng: 76.9558 };

const selectedIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const missingIcon = L.divIcon({
  html: '<div style="width:14px;height:14px;background:#ff5c5c;border:2px solid white;border-radius:999px;"></div>',
  className: "",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

const foundIcon = L.divIcon({
  html: '<div style="width:14px;height:14px;background:#33d17a;border:2px solid white;border-radius:999px;"></div>',
  className: "",
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

function LocationPicker({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });

  return null;
}

export default function FoundChildren() {
  const [age, setAge] = useState("");
  const [location, setLocation] = useState("");
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number }>(DEFAULT_COORDS);
  const [foundChildren, setFoundChildren] = useState<FoundChild[]>([]);
  const [missingChildren, setMissingChildren] = useState<MissingChild[]>([]);
  const [loading, setLoading] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);

  const fetchFoundChildren = async () => {
    const response = await api.get<FoundChild[]>("/api/found");
    setFoundChildren(Array.isArray(response.data) ? response.data : []);
  };

  const fetchMissingChildren = async () => {
    try {
      const response = await api.get<MissingChild[]>("/api/missing");
      setMissingChildren(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.warn("Failed to fetch missing children for map", error);
      setMissingChildren([]);
    }
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setResolvingAddress(true);
      const response = await api.get<ReverseGeocodeResponse>(`/api/geocode/reverse?lat=${lat}&lon=${lng}`);
      if (response.data?.displayName) {
        setLocation(response.data.displayName);
      }
    } catch (error) {
      console.warn("Reverse geocoding failed", error);
    } finally {
      setResolvingAddress(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await fetchFoundChildren();
      } catch (error) {
        console.error("Failed to load found children", error);
        if (axios.isAxiosError(error)) {
          const status = error.response?.status;
          alert(`Failed to load found children (${status ?? "network error"}).`);
        } else {
          alert("Failed to load found children.");
        }
      } finally {
        setLoading(false);
      }

      await fetchMissingChildren();
    };

    loadData();
  }, []);

  const compressImage = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      return file;
    }

    const imageUrl = URL.createObjectURL(file);

    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Image load failed"));
        img.src = imageUrl;
      });

      const maxDimension = 1280;
      const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;

      const context = canvas.getContext("2d");
      if (!context) {
        return file;
      }

      context.drawImage(image, 0, 0, width, height);

      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.8);
      });

      if (!blob) {
        return file;
      }

      return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", {
        type: "image/jpeg",
      });
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!age || !location) {
      alert("Please fill Approximate Age and Location Description.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("approxAge", age);
      formData.append("foundLocation", location);
      formData.append("latitude", String(coords.lat));
      formData.append("longitude", String(coords.lng));
      if (selectedPhoto) {
        formData.append("photo", selectedPhoto);
      }

      await api.post("/api/found", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Found child report submitted successfully.");

      setAge("");
      setLocation("");
      setSelectedPhoto(null);
      setCoords(DEFAULT_COORDS);

      await fetchFoundChildren();
    } catch (error) {
      console.error("Failed to submit found child report", error);
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        alert(`Failed to submit found child report (${status ?? "network error"}).`);
      } else {
        alert("Failed to submit found child report.");
      }
    }
  };

  const toNumber = (value: number | string | undefined) => Number(value);

  return (
    <div
      style={{
        padding: "40px",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "900px",
          background: "#0f1e2d",
          padding: "30px",
          borderRadius: "14px",
          boxShadow: "0 0 20px rgba(0,0,0,0.4)",
          color: "white",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>Found Child Report</h2>

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Approximate Age"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            style={inputStyle}
          />

          <input
            placeholder="Location Description"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            style={inputStyle}
          />
          {resolvingAddress ? (
            <p style={{ marginTop: "-8px", marginBottom: "10px", color: "#9dd6ff" }}>
              Resolving selected location address...
            </p>
          ) : null}

          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const file = e.target.files?.[0] ?? null;
              if (!file) {
                setSelectedPhoto(null);
                return;
              }

              try {
                setProcessingPhoto(true);
                const compressed = await compressImage(file);
                setSelectedPhoto(compressed);
              } catch (error) {
                console.error("Image compression failed", error);
                setSelectedPhoto(file);
              } finally {
                setProcessingPhoto(false);
              }
            }}
            style={inputStyle}
          />

          {processingPhoto ? (
            <p style={{ marginTop: "-6px", marginBottom: "10px", color: "#9dd6ff" }}>
              Optimizing photo for upload...
            </p>
          ) : null}

          {selectedPhoto ? (
            <p style={{ marginTop: "-6px", marginBottom: "10px", color: "#9dd6ff" }}>
              Selected file: {selectedPhoto.name} ({(selectedPhoto.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          ) : null}

          <div
            style={{
              height: "350px",
              marginTop: "20px",
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid #2a3d56",
            }}
          >
            <MapContainer center={coords} zoom={13} style={{ height: "100%", width: "100%" }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationPicker
                onPick={(lat, lng) => {
                  setCoords({ lat, lng });
                  void reverseGeocode(lat, lng);
                }}
              />

              <Marker position={coords} icon={selectedIcon}>
                <Popup>
                  <strong>Selected Location</strong>
                  <br />
                  {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                </Popup>
              </Marker>

              {missingChildren
                .filter((child) => Number.isFinite(toNumber(child.latitude)) && Number.isFinite(toNumber(child.longitude)))
                .map((child) => {
                  const key = `missing-${child.id ?? `${child.latitude}-${child.longitude}`}`;
                  const pos = { lat: toNumber(child.latitude), lng: toNumber(child.longitude) };
                  return (
                    <Marker key={key} position={pos} icon={missingIcon}>
                      <Popup>
                        <strong>{child.name ?? "Missing Child"}</strong>
                        <br />
                        Age: {child.age ?? "N/A"}
                        <br />
                        {child.lastSeenLocation ?? child.location ?? "N/A"}
                      </Popup>
                    </Marker>
                  );
                })}

              {foundChildren
                .filter((child) => Number.isFinite(toNumber(child.latitude)) && Number.isFinite(toNumber(child.longitude)))
                .map((child) => {
                  const key = `found-${child.id ?? `${child.latitude}-${child.longitude}`}`;
                  const pos = { lat: toNumber(child.latitude), lng: toNumber(child.longitude) };
                  return (
                    <Marker key={key} position={pos} icon={foundIcon}>
                      <Popup>
                        <strong>Found Child</strong>
                        <br />
                        Approx Age: {child.approxAge}
                        <br />
                        {child.foundLocation}
                      </Popup>
                    </Marker>
                  );
                })}
            </MapContainer>
          </div>

          <p style={{ marginTop: "12px", color: "#00ff9c" }}>
            Selected: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
          </p>

          <button
            type="submit"
            style={{
              width: "100%",
              marginTop: "20px",
              background: "#f5a000",
              border: "none",
              padding: "14px",
              borderRadius: "10px",
              fontWeight: "bold",
              cursor: "pointer",
              fontSize: "16px",
            }}
          >
            Submit Found Report
          </button>
        </form>

        <div style={{ marginTop: "28px" }}>
          <h3 style={{ marginBottom: "12px" }}>Found Children Records</h3>
          {loading ? (
            <p>Loading found children...</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#1a2b41" }}>
                    <th style={tableHeaderStyle}>ID</th>
                    <th style={tableHeaderStyle}>Approx Age</th>
                    <th style={tableHeaderStyle}>Found Location</th>
                    <th style={tableHeaderStyle}>Latitude</th>
                    <th style={tableHeaderStyle}>Longitude</th>
                    <th style={tableHeaderStyle}>Photo URL</th>
                  </tr>
                </thead>
                <tbody>
                  {foundChildren.length === 0 ? (
                    <tr>
                      <td style={tableCellStyle} colSpan={6}>
                        No found children records available.
                      </td>
                    </tr>
                  ) : (
                    foundChildren.map((child, index) => (
                      <tr key={child.id ?? index} style={{ borderTop: "1px solid #2a3d56" }}>
                        <td style={tableCellStyle}>{child.id ?? "-"}</td>
                        <td style={tableCellStyle}>{child.approxAge}</td>
                        <td style={tableCellStyle}>{child.foundLocation}</td>
                        <td style={tableCellStyle}>{child.latitude}</td>
                        <td style={tableCellStyle}>{child.longitude}</td>
                        <td style={tableCellStyle}>
                          {child.photoUrl ? (
                            <a href={child.photoUrl} target="_blank" rel="noreferrer" style={{ color: "#9dd6ff" }}>
                              Open
                            </a>
                          ) : (
                            "-"
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "12px",
  borderRadius: "8px",
  border: "none",
  background: "#1f2f44",
  color: "white",
};

const tableHeaderStyle = {
  textAlign: "left" as const,
  padding: "10px",
  color: "#c9d8e8",
  fontWeight: 700,
};

const tableCellStyle = {
  padding: "10px",
  color: "#ffffff",
};
