
const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", async (data) => {
    try {
        console.log("[REMINDER] start", new Date().toISOString());

        console.log(
            "Appointment:",
            data.appointmentNo,
            "Doctor:",
            data.doctorName,
            "Date:",
            data.date,
            "Time:",
            data.timeSlot
        );

        await new Promise(resolve => setTimeout(resolve, 2000));

        console.log("[REMINDER] done", new Date().toISOString());
    } catch (error) {
        console.error("Reminder error:", error.message);
    }
});
