
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const User = require("./models/User");
const Doctor = require("./models/Doctor");

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const doctors = [
            {
                name: "Dr. Rahul Shah",
                specialization: "Cardiologist",
                consultationFee: 500,
                isAvailable: true
            },
            {
                name: "Dr. Priya Patel",
                specialization: "Dermatologist",
                consultationFee: 700,
                isAvailable: true
            },
            {
                name: "Dr. Amit Mehta",
                specialization: "Neurologist",
                consultationFee: 900,
                isAvailable: false
            }
        ];

        const savedDoctors = await Promise.all(
            doctors.map(doctor => Doctor.findOneAndUpdate(
                {
                    name: doctor.name,
                    specialization: doctor.specialization
                },
                { $setOnInsert: doctor },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            ))
        );

        const email = "doctor@medislot.com";
        const password = await bcrypt.hash("Doctor@123", 10);

        await User.findOneAndUpdate(
            { email },
            {
                name: "Dr. Rahul Shah",
                email,
                password,
                phone: "9876543210",
                role: "doctor"
            },
            { upsert: true, new: true, runValidators: true }
        );

        console.log("Doctors added successfully");
        console.log("Doctor login: doctor@medislot.com");
        console.log("Doctor password: Doctor@123");

        console.log(savedDoctors);

        await mongoose.disconnect();
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

seedData();
