import { EventEmitter } from "node:events";

class AppointmentEvents extends EventEmitter {}

const appointmentEvents = new AppointmentEvents();

// EventEmitter treats an unhandled "error" event as a process crash.
appointmentEvents.on("error", (error) => {
  console.error("Appointment event error:", error);
});

export default appointmentEvents;
