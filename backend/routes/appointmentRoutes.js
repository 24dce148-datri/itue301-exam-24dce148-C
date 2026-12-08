
const express = require("express");
const mongoose = require("mongoose");

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

const appointmentEvents = require("../events/appointmentEvents");

const router = express.Router();

router.use(authGuard);

// Book appointment
router.post(
    "/",
    authorize("patient"),
    validateAppointment,
    async (req, res, next) => {
        try {
            const { doctorId, date, timeSlot, visitType } = req.body;

            const doctor = await Doctor.findById(doctorId);

            if (!doctor || !doctor.isAvailable) {
                return res.status(400).json({
                    success: false,
                    message: "Doctor does not exist or is unavailable"
                });
            }

            const appointmentDate = new Date(date + "T00:00:00.000Z");

            const existing = await Appointment.findOne({
                doctorId,
                date: appointmentDate,
                timeSlot,
                status: { $ne: "cancelled" }
            });

            if (existing) {
                return res.status(409).json({
                    success: false,
                    message: "This time slot is already booked"
                });
            }

            const fee = visitType === "video"
                ? Math.round(doctor.consultationFee * 0.8)
                : doctor.consultationFee;

            const appointmentNo =
                "MS" + Date.now() + Math.floor(100 + Math.random() * 900);

            const appointment = await Appointment.create({
                appointmentNo,
                patientId: req.user.id,
                doctorId,
                date: appointmentDate,
                timeSlot,
                visitType,
                fee,
                status: "booked"
            });

            // Emit background event without waiting
            appointmentEvents.emit("appointment-booked", {
                appointmentNo,
                doctorName: doctor.name,
                date,
                timeSlot
            });

            res.status(201).json({
                success: true,
                message: "Appointment booked successfully",
                appointment
            });
        } catch (error) {
            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "This time slot is already booked"
                });
            }

            next(error);
        }
    }
);

// My appointments
router.get(
    "/my",
    authorize("patient"),
    async (req, res, next) => {
        try {
            const appointments = await Appointment.find({
                patientId: req.user.id
            })
                .populate("doctorId", "name specialization")
                .sort({ date: -1 });

            res.json({
                success: true,
                appointments
            });
        } catch (error) {
            next(error);
        }
    }
);

// Cancel appointment
router.patch(
    "/:id/cancel",
    authorize("patient"),
    async (req, res, next) => {
        try {
            const appointment = await Appointment.findById(req.params.id);

            if (!appointment) {
                return res.status(404).json({
                    success: false,
                    message: "Appointment not found"
                });
            }

            if (appointment.patientId.toString() !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "You cannot cancel another patient's appointment"
                });
            }

            if (appointment.status !== "booked") {
                return res.status(400).json({
                    success: false,
                    message: "Only booked appointments can be cancelled"
                });
            }

            appointment.status = "cancelled";
            await appointment.save();

            res.json({
                success: true,
                message: "Appointment cancelled",
                appointment
            });
        } catch (error) {
            next(error);
        }
    }
);

// Update appointment status
router.patch(
    "/:id/status",
    authorize("doctor"),
    async (req, res, next) => {
        try {
            const appointment = await Appointment.findById(req.params.id);

            if (!appointment) {
                return res.status(404).json({
                    success: false,
                    message: "Appointment not found"
                });
            }

            const order = [
                "booked",
                "checked-in",
                "in-consultation",
                "completed"
            ];

            const currentIndex = order.indexOf(appointment.status);
            const newIndex = order.indexOf(req.body.status);

            if (newIndex !== currentIndex + 1) {
                return res.status(400).json({
                    success: false,
                    message: "Appointment status must move forward one step"
                });
            }

            appointment.status = req.body.status;
            await appointment.save();

            res.json({
                success: true,
                message: "Appointment status updated",
                appointment
            });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
