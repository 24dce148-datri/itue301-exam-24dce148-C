
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <nav className="navbar">
            <Link to="/" className="logo">MediSlot</Link>

            {user && (
                <div className="nav-links">
                    {user.role === "doctor" && (
                        <Link to="/doctor">Doctor Panel</Link>
                    )}

                    {user.role === "patient" && (
                        <>
                            <Link to="/book">Book Appointment</Link>
                            <Link to="/my-appointments">My Appointments</Link>
                        </>
                    )}

                    <button onClick={handleLogout}>Logout</button>
                </div>
            )}
        </nav>
    );
}

export default NavBar;
