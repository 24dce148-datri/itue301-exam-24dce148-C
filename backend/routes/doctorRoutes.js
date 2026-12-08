
const express = require("express");
const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

const NodeCache = require("node-cache");
const doctorCache = new NodeCache({ stdTTL: 60 });

router.get("/", async (req, res, next) => {
    try {
        const cached = doctorCache.get("doctors:all");

        if (cached) {
            res.set("X-Cache", "HIT");

            return res.json({
                success: true,
                doctors: cached
            });
        }

        const doctors = await Doctor.find();

        doctorCache.set("doctors:all", doctors);

        res.set("X-Cache", "MISS");

        res.json({
            success: true,
            doctors
        });
    } catch (error) {
        next(error);
    }
});

router.patch("/:id",
    authGuard,
    authorize("doctor"),
    async (req, res, next) => {
        try {
            const doctor = await Doctor.findById(req.params.id);

            if (!doctor) {
                return res.status(404).json({
                    success: false,
                    message: "Doctor not found"
                });
            }

            doctor.isAvailable = !doctor.isAvailable;
            await doctor.save();

            doctorCache.del("doctors:all");

            res.json({
                success: true,
                message: "Availability updated",
                doctor
            });
        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;
