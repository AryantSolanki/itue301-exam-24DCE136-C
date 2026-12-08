
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api";
import { useAuth } from "../context/AuthContext";

const BookParcelPage = () => {
    const [originHub, setOriginHub] = useState("");
    const [destinationCity, setDestinationCity] = useState("");
    const [weightKg, setWeightKg] = useState("");
    const [serviceType, setServiceType] = useState("standard");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [trackingId, setTrackingId] = useState("");

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    // Calculate estimate during render
    const weight = Number(weightKg);

    const estimate = weight > 0
        ? Math.round(
            (50 + 20 * weight) *
            (serviceType === "express" ? 1.5 : 1)
        )
        : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setTrackingId("");

        try {
            const response = await api.post(
                "/api/v1/parcels",
                {
                    originHub,
                    destinationCity,
                    weightKg: Number(weightKg),
                    serviceType
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const parcel =
                response.data.parcel ||
                response.data.data ||
                response.data;

            setTrackingId(
                parcel.trackingId || response.data.trackingId || ""
            );
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                logout();
                navigate("/");
                return;
            }

            setError(
                requestError.response?.data?.message ||
                "Unable to book the parcel. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <h2>Book Parcel</h2>

            <form onSubmit={handleSubmit}>
                <label>Origin Hub</label>
                <input
                    type="text"
                    value={originHub}
                    onChange={(e) => setOriginHub(e.target.value)}
                    placeholder="Enter origin hub"
                    required
                />

                <label>Destination City</label>
                <input
                    type="text"
                    value={destinationCity}
                    onChange={(e) => setDestinationCity(e.target.value)}
                    placeholder="Enter destination city"
                    required
                />

                <label>Weight (kg)</label>
                <input
                    type="number"
                    min="0.1"
                    max="30"
                    step="0.1"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    placeholder="Enter weight"
                    required
                />

                <label>Service Type</label>
                <select
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                >
                    <option value="standard">Standard</option>
                    <option value="express">Express</option>
                </select>

                <h3>Estimated charge: ₹{estimate}</h3>

                <button type="submit" disabled={loading}>
                    {loading ? "Booking..." : "Book Parcel"}
                </button>

                {error && <p>{error}</p>}
                {trackingId && (
                    <p>Tracking ID: {trackingId}</p>
                )}
            </form>
        </div>
    );
};

export default BookParcelPage;
