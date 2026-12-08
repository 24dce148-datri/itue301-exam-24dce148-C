
const mongoose = require("mongoose");

const slots = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
];

const validateAppointment = (req, res, next) => {
    const { doctorId, date, timeSlot, visitType } = req.body;

    if (!mongoose.isValidObjectId(doctorId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid doctor ID"
        });
    }

    if (!date || isNaN(Date.parse(date))) {
        return res.status(400).json({
            success: false,
            message: "Valid date is required"
        });
    }

    const appointmentDate = new Date(date);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        appointmentDate.toISOString().slice(0, 10) !== date) {
        return res.status(400).json({
            success: false,
            message: "Invalid date format"
        });
    }

    const today = new Date().toISOString().slice(0, 10);

    if (date < today) {
        return res.status(400).json({
            success: false,
            message: "Past dates are not allowed"
        });
    }

    if (!slots.includes(timeSlot)) {
        return res.status(400).json({
            success: false,
            message: "Invalid time slot"
        });
    }

    if (!["in-person", "video"].includes(visitType)) {
        return res.status(400).json({
            success: false,
            message: "Invalid visit type"
        });
    }

    next();
};

module.exports = validateAppointment;
