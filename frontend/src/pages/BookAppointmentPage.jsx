
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

const slots = [
    "09:00", "09:30",
    "10:00", "10:30",
    "11:00", "11:30",
    "12:00", "12:30",
    "13:00", "13:30",
    "14:00", "14:30",
    "15:00", "15:30",
    "16:00", "16:30",
    "17:00", "17:30",
    "18:00", "18:30"
];

function BookAppointmentPage() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [doctors, setDoctors] = useState([]);
    const [doctorId, setDoctorId] = useState("");
    const [date, setDate] = useState("");
    const [timeSlot, setTimeSlot] = useState("09:00");
    const [visitType, setVisitType] = useState("in-person");
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const getDoctors = async () => {
            try {
                const response = await fetch(`${API}/doctors`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to load doctors");
                }

                setDoctors(data.doctors);
            } catch (error) {
                setMessage(error.message);
            } finally {
                setLoading(false);
            }
        };

        getDoctors();
    }, []);

    const selectedDoctor = doctors.find(
        doctor => doctor._id === doctorId
    );

    const payableFee = selectedDoctor
        ? visitType === "video"
            ? Math.round(selectedDoctor.consultationFee * 0.8)
            : selectedDoctor.consultationFee
        : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(`${API}/appointments`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({
                    doctorId,
                    date,
                    timeSlot,
                    visitType
                })
            });

            const data = await response.json();

            if (response.status === 401) {
                logout();
                navigate("/");
                return;
            }

            if (!response.ok) {
                throw new Error(
                    data.message || "Appointment booking failed"
                );
            }

            setMessage(
                `Appointment booked successfully! Number: ${data.appointment.appointmentNo}`
            );

        } catch (error) {
            setMessage(error.message);
        }
    };

    if (loading) {
        return <p>Loading doctors...</p>;
    }

    return (
        <div className="page-container">

            <h1>Book Appointment</h1>

            <form className="booking-form" onSubmit={handleSubmit}>

                <label>Select Doctor</label>

                <select
                    value={doctorId}
                    onChange={e => setDoctorId(e.target.value)}
                    required
                >
                    <option value="">Choose Doctor</option>

                    {doctors.map(doctor => (
                        <option
                            key={doctor._id}
                            value={doctor._id}
                            disabled={!doctor.isAvailable}
                        >
                            {doctor.name} - {doctor.specialization}
                            {!doctor.isAvailable ? " (Unavailable)" : ""}
                        </option>
                    ))}
                </select>

                <label>Appointment Date</label>

                <input
                    type="date"
                    min={new Date().toISOString().slice(0, 10)}
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    required
                />

                <label>Time Slot</label>

                <select
                    value={timeSlot}
                    onChange={e => setTimeSlot(e.target.value)}
                    required
                >
                    {slots.map(slot => (
                        <option key={slot} value={slot}>
                            {new Date(
                                `2000-01-01T${slot}:00`
                            ).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true
                            })}
                        </option>
                    ))}
                </select>

                <label>Visit Type</label>

                <select
                    value={visitType}
                    onChange={e => setVisitType(e.target.value)}
                >
                    <option value="in-person">In Person</option>
                    <option value="video">Video</option>
                </select>

                <h3>Payable Fee: ₹{payableFee}</h3>

                <button disabled={!selectedDoctor}>
                    Book Appointment
                </button>

            </form>

            {message && (
                <p className="message">{message}</p>
            )}

        </div>
    );
}

export default BookAppointmentPage;
