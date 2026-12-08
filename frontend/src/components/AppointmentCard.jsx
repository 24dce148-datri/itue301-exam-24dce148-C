
const colors = {
    booked: "blue",
    "checked-in": "teal",
    "in-consultation": "orange",
    completed: "green",
    cancelled: "grey"
};

function AppointmentCard({
    appointmentNo,
    doctorName,
    date,
    timeSlot,
    visitType,
    status,
    fee,
    onCancel
}) {
    const formattedDate = date
        ? new Date(date).toLocaleDateString("en-GB", {
            timeZone: "UTC"
        })
        : "";

    return (
        <div className="appointment-card">
            <h3>{appointmentNo}</h3>

            <p><b>Doctor:</b> {doctorName}</p>
            <p><b>Date:</b> {formattedDate}</p>
            <p><b>Time:</b> {timeSlot}</p>
            <p><b>Visit:</b> {visitType}</p>
            <p><b>Fee:</b> ₹{fee}</p>

            {visitType === "video" && (
                <span className="video-tag">VIDEO</span>
            )}

            <span
                className="status-badge"
                style={{ backgroundColor: colors[status] || "grey" }}
            >
                {status}
            </span>

            {status === "booked" && (
                <button
                    className="cancel-btn"
                    onClick={() => onCancel(appointmentNo)}
                >
                    Cancel
                </button>
            )}
        </div>
    );
}

export default AppointmentCard;
