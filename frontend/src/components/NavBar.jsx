
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {
    const { token, role, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="navbar">
            <h2>SwiftParcel</h2>

            {token && (
                <div className="nav-links">
                    <Link to="/book">Book Parcel</Link>
                    <Link to="/my-parcels">My Parcels</Link>

                    {role === "agent" && (
                        <Link to="/agent">Agent Panel</Link>
                    )}

                    <button onClick={handleLogout}>Logout</button>
                </div>
            )}
        </nav>
    );
};

export default NavBar;
