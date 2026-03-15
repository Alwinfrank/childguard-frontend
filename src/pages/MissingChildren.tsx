import { useState } from "react";
import api from "../api/api";
import LiveMap from "../components/maps/LiveMap";
import axios from "axios";

type ReverseGeocodeResponse = {
  latitude: number;
  longitude: number;
  displayName: string;
};

export default function MissingChildren() {
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [lastSeenLocation, setLastSeenLocation] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [parentIdType, setParentIdType] = useState("");
  const [parentIdNumber, setParentIdNumber] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [parentIdProof, setParentIdProof] = useState<File | null>(null);
  const [coords, setCoords] = useState({ lat: 11.0168, lng: 76.9558 });
  const [submitting, setSubmitting] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      setResolvingAddress(true);
      const response = await api.get<ReverseGeocodeResponse>(`/api/geocode/reverse?lat=${lat}&lon=${lng}`);
      if (response.data?.displayName) {
        setLastSeenLocation(response.data.displayName);
      }
    } catch (error) {
      console.warn("Reverse geocoding failed", error);
    } finally {
      setResolvingAddress(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !age || !lastSeenLocation || !photo) {
      alert("Please fill required fields and choose child photograph.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("name", name);
      formData.append("age", age);
      formData.append("lastSeenLocation", lastSeenLocation);
      formData.append("latitude", String(coords.lat));
      formData.append("longitude", String(coords.lng));
      formData.append("photo", photo);

      if (parentName) formData.append("parentName", parentName);
      if (parentPhone) formData.append("parentPhone", parentPhone);
      if (parentIdType) formData.append("parentIdType", parentIdType);
      if (parentIdNumber) formData.append("parentIdNumber", parentIdNumber);

      if (parentIdProof) {
        formData.append("parentIdProof", parentIdProof.name);
      }

      await api.post("/api/missing", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Missing Child Report Submitted");
      setName("");
      setAge("");
      setLastSeenLocation("");
      setParentName("");
      setParentPhone("");
      setParentIdType("");
      setParentIdNumber("");
      setPhoto(null);
      setParentIdProof(null);
      setCoords({ lat: 11.0168, lng: 76.9558 });
    } catch (error) {
      console.error("Failed to submit missing child report", error);
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        alert(`Failed to submit missing report (${status ?? "network error"}).`);
      } else {
        alert("Failed to submit missing report.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center mt-12 px-6">
      <div className="w-full max-w-3xl bg-gray-900 border border-gray-800 rounded-2xl p-10 shadow-xl">
        <h2 className="text-2xl font-bold text-white mb-8">
          Missing Child Report
        </h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-gray-400 mb-2">
              Child Photograph *
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">Child Name *</label>
            <input
              value={name}
              placeholder="Enter child name"
              onChange={(e) => setName(e.target.value)}
              className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full focus:ring-2 focus:ring-orange-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">Age *</label>
            <input
              value={age}
              placeholder="Enter age"
              onChange={(e) => setAge(e.target.value)}
              className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full focus:ring-2 focus:ring-orange-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">Last Seen Location *</label>
            <input
              value={lastSeenLocation}
              placeholder="Enter last seen location"
              onChange={(e) => setLastSeenLocation(e.target.value)}
              className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full focus:ring-2 focus:ring-orange-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-gray-400 mb-2">
              Select Last Seen Location on Map *
            </label>
            <LiveMap
              onLocationSelect={(lat: number, lng: number) => {
                setCoords({ lat, lng });
                void reverseGeocode(lat, lng);
              }}
              initialCenter={coords}
            />
            {resolvingAddress ? (
              <p className="text-sm text-sky-300 mt-2">
                Resolving selected location address...
              </p>
            ) : null}
            <p className="text-sm text-gray-400 mt-2">
              Selected: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </p>
          </div>

          <div className="pt-6 border-t border-gray-800">
            <h3 className="text-orange-400 font-semibold mb-6">
              Parent / Guardian Details (Optional)
            </h3>

            <div className="space-y-6">
              <div>
                <label className="block text-gray-400 mb-2">Parent Name</label>
                <input
                  value={parentName}
                  placeholder="Enter parent name"
                  onChange={(e) => setParentName(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-2">Parent Phone</label>
                <input
                  value={parentPhone}
                  placeholder="Enter parent phone"
                  onChange={(e) => setParentPhone(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-2">Parent ID Type</label>
                <input
                  value={parentIdType}
                  placeholder="Aadhaar / Passport / Voter ID"
                  onChange={(e) => setParentIdType(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-2">Parent ID Number</label>
                <input
                  value={parentIdNumber}
                  placeholder="Enter ID number"
                  onChange={(e) => setParentIdNumber(e.target.value)}
                  className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full focus:ring-2 focus:ring-orange-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-gray-400 mb-2">Upload Parent ID Proof</label>
                <input
                  type="file"
                  onChange={(e) => setParentIdProof(e.target.files?.[0] ?? null)}
                  className="bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 w-full"
                />
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-black font-semibold py-4 rounded-lg transition"
            >
              {submitting ? "Submitting..." : "Submit Missing Report"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
