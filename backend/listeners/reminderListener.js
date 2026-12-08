import appointmentEvents from "../events/appointmentEvents.js";

appointmentEvents.on("appointment-booked", async (data) => {
  try {
    const startedAt = new Date().toISOString();
    console.log(
      `[REMINDER] start ${startedAt} appointmentNo=${data.appointmentNo} doctor=${data.doctorName} date=${data.date} slot=${data.timeSlot}`,
    );

    // Simulate sending a reminder without delaying the booking response.
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const completedAt = new Date().toISOString();
    console.log(
      `[REMINDER] done ${completedAt} appointmentNo=${data.appointmentNo}`,
    );
  } catch (error) {
    console.error("Appointment reminder failed:", error);
  }
});
