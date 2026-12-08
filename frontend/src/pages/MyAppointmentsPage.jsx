
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import AppointmentCard from "../components/AppointmentCard";

const API = import.meta.env.VITE_API_URL;

function MyAppointmentsPage() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [status, setStatus] = useState("All");
    const [type, setType] = useState("All");

    useEffect(() => {
        const getAppointments = async () => {
            try {
                const response = await fetch(
                    `${API}/appointments/my`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (response.status === 401) {
                    logout();
                    navigate("/");
                    return;
                }

                if (!response.ok) {
                    throw new Error(data.message);
                }

                setAppointments(data.appointments);
            } catch (err) {
                setError(
                    "Unable to load your appointments. Please try again."
                );
            } finally {
                setLoading(false);
            }
        };

        getAppointments();
    }, [token]);

    const handleCancel = async (appointmentNo) => {
        const appointment = appointments.find(
            item => item.appointmentNo === appointmentNo
        );

        if (!appointment) return;

        try {
            const response = await fetch(
                `${API}/appointments/${appointment._id}/cancel`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                logout();
                navigate("/");
                return;
            }

            if (!response.ok) {
                throw new Error(data.message);
            }

            setAppointments(previous =>
                previous.map(item =>
                    item._id === appointment._id
                        ? data.appointment
                        : item
                )
            );
        } catch (err) {
            alert(err.message);
        }
    };

    const filteredAppointments = appointments.filter(item => {
        return (
            (status === "All" || item.status === status) &&
            (type === "All" || item.visitType === type)
        );
    });

    if (loading) return <h2>Loading appointments...</h2>;

    if (error) return <p className="error">{error}</p>;

    return (
        <div className="page-container">
            <h1>My Appointments</h1>

            <div className="filters">
                <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                >
                    <option>All</option>
                    <option value="booked">Booked</option>
                    <option value="checked-in">Checked-in</option>
                    <option value="in-consultation">In-consultation</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>

                <select
                    value={type}
                    onChange={e => setType(e.target.value)}
                >
                    <option>All</option>
                    <option value="in-person">In-person</option>
                    <option value="video">Video</option>
                </select>
            </div>

            <div className="appointments-list">
                {filteredAppointments.length === 0
                    ? <p>No appointments found.</p>
                    : filteredAppointments.map(item => (
                        <AppointmentCard
                            key={item._id}
                            appointmentNo={item.appointmentNo}
                            doctorName={item.doctorId?.name || "Doctor"}
                            date={item.date}
                            timeSlot={item.timeSlot}
                            visitType={item.visitType}
                            status={item.status}
                            fee={item.fee}
                            onCancel={handleCancel}
                        />
                    ))
                }
            </div>
        </div>
    );
}

export default MyAppointmentsPage;
