
const mongoose = require("mongoose");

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

const appointmentSchema = new mongoose.Schema({
    appointmentNo: {
        type: String,
        required: true,
        unique: true
    },

    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    timeSlot: {
        type: String,
        enum: slots,
        required: true
    },

    visitType: {
        type: String,
        enum: ["in-person", "video"],
        default: "in-person"
    },

    fee: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: [
            "booked",
            "checked-in",
            "in-consultation",
            "completed",
            "cancelled"
        ],
        default: "booked"
    }

}, { timestamps: true });


appointmentSchema.index({
    doctorId: 1,
    date: 1,
    timeSlot: 1
});

appointmentSchema.index({
    patientId: 1,
    date: -1
});


// Prevent simultaneous active bookings for the same slot.
appointmentSchema.index(
    { doctorId: 1, date: 1, timeSlot: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: {
                $in: [
                    "booked",
                    "checked-in",
                    "in-consultation",
                    "completed"
                ]
            }
        }
    }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
