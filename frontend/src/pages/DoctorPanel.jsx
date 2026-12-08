
import { useAuth } from "../context/AuthContext";

function DoctorPanel() {
    const { user } = useAuth();

    return (
        <div className="page-container">
            <h1>Doctor Panel</h1>

            <h2>Welcome, {user?.name}</h2>

            <div className="appointment-card">
                <h3>Appointment Management</h3>
                <p>Doctor tools are loaded successfully.</p>
                <p>Use the appointment API to update patient status.</p>
            </div>
        </div>
    );
}

export default DoctorPanel;
