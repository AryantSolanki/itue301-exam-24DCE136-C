
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../api";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

const MyParcelsPage = () => {
    const [parcels, setParcels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;

        const fetchParcels = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get("/api/v1/parcels/my", {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (isMounted) {
                    const fetchedParcels =
                        response.data.parcels ||
                        response.data.data ||
                        (Array.isArray(response.data) ? response.data : []);
                    setParcels(fetchedParcels);
                }
            } catch (requestError) {
                if (!isMounted) return;

                if (requestError.response?.status === 401) {
                    logout();
                    navigate("/");
                    return;
                }

                setError("Unable to load your parcels. Please try again.");
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchParcels();

        return () => {
            isMounted = false;
        };
    }, [token, logout, navigate]);

    const handleCancel = async (parcelId) => {
        const selectedParcel = parcels.find(
            (parcel) => (parcel._id || parcel.id) === parcelId
        );

        if (!selectedParcel || selectedParcel.status !== "booked") {
            return;
        }

        try {
            const response = await api.patch(
                `/api/v1/parcels/${parcelId}/cancel`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const updatedParcel =
                response.data.parcel ||
                response.data.updatedParcel ||
                response.data.data ||
                response.data;

            setParcels((currentParcels) =>
                currentParcels.map((parcel) =>
                    (parcel._id || parcel.id) === parcelId
                        ? { ...parcel, ...updatedParcel }
                        : parcel
                )
            );
            setError("");
        } catch (requestError) {
            if (requestError.response?.status === 401) {
                logout();
                navigate("/");
                return;
            }

            setError("Unable to cancel the parcel. Please try again.");
        }
    };

    const filteredParcels =
        statusFilter === "All"
            ? parcels
            : parcels.filter((parcel) => parcel.status === statusFilter);

    return (
        <div className="container">
            <h2>My Parcels</h2>

            <label htmlFor="status-filter">Filter by status</label>
            <select
                id="status-filter"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
            >
                <option value="All">All</option>
                <option value="booked">booked</option>
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
                <option value="cancelled">cancelled</option>
            </select>

            {loading && <p>Loading your parcels...</p>}
            {error && <p>{error}</p>}

            {!loading && !error && filteredParcels.length === 0 && (
                <p>No parcels found.</p>
            )}

            {!loading &&
                filteredParcels.map((parcel) => (
                    <ParcelCard
                        key={parcel._id || parcel.id || parcel.trackingId}
                        parcelId={parcel._id || parcel.id}
                        trackingId={parcel.trackingId}
                        destinationCity={parcel.destinationCity}
                        weightKg={parcel.weightKg}
                        serviceType={parcel.serviceType}
                        status={parcel.status}
                        charge={parcel.charge}
                        onCancel={handleCancel}
                    />
                ))}
        </div>
    );
};

export default MyParcelsPage;
