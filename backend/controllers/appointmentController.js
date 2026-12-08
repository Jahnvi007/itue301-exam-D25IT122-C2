import mongoose from "mongoose";
import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import appointmentEvents from "../events/appointmentEvents.js";

// Each status moves to exactly one next status
const NEXT_STATUS = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed",
};

// In-person = full fee. Video = 80%, rounded to the nearest rupee
function calculateFee(consultationFee, visitType) {
  return visitType === "video" ? Math.round(consultationFee * 0.8) : consultationFee;
}

function generateAppointmentNo() {
  const randomDigits = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");
  return `MS${Date.now()}${randomDigits}`;
}

const BOOKING_DOCTOR_FIELDS = "name specialization consultationFee";

// POST /api/v1/appointments  (patient)
export async function bookAppointment(req, res) {
  const { doctorId, date, timeSlot, visitType } = req.body; // already validated

  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    return res.status(400).json({ success: false, message: "Doctor not found" });
  }
  if (!doctor.isAvailable) {
    return res.status(400).json({ success: false, message: "This doctor is not available right now" });
  }

  // Duplicate check: same doctor + date + slot that is not cancelled
  const appointmentDate = new Date(date);
  const slotTaken = await Appointment.findOne({
    doctorId,
    date: appointmentDate,
    timeSlot,
    status: { $ne: "cancelled" },
  });
  if (slotTaken) {
    return res.status(409).json({ success: false, message: "This time slot is already booked for the selected doctor" });
  }

  const appointment = await Appointment.create({
    appointmentNo: generateAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date: appointmentDate,
    timeSlot,
    visitType,
    fee: calculateFee(doctor.consultationFee, visitType),
  });

  await appointment.populate("doctorId", BOOKING_DOCTOR_FIELDS);

  // Emit after saving and populating; the reminder listener runs in the background.
  appointmentEvents.emit("appointment-booked", {
    appointmentNo: appointment.appointmentNo,
    doctorName: appointment.doctorId.name,
    date: appointment.date.toISOString().slice(0, 10),
    timeSlot: appointment.timeSlot,
  });

  res.status(201).json({ success: true, appointmentNo: appointment.appointmentNo, appointment });
}

// GET /api/v1/appointments/my  (patient)
export async function getMyAppointments(req, res) {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .populate("doctorId", "name specialization")
    .sort({ date: -1, timeSlot: 1 });

  res.status(200).json({ success: true, count: appointments.length, appointments });
}

// PATCH /api/v1/appointments/:id/cancel  (owner only)
export async function cancelAppointment(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid appointment id" });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  // Ownership check: only the patient who booked it may cancel
  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: "You can only cancel your own appointments" });
  }

  if (appointment.status !== "booked") {
    return res.status(400).json({ success: false, message: "Only booked appointments can be cancelled" });
  }

  appointment.status = "cancelled";
  await appointment.save();
  await appointment.populate("doctorId", "name specialization"); // so the card still shows the doctor name

  res.status(200).json({ success: true, appointment });
}

// PATCH /api/v1/appointments/:id/status  (doctor): moves to the next status
export async function updateStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid appointment id" });
  }

  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    return res.status(404).json({ success: false, message: "Appointment not found" });
  }

  const nextStatus = NEXT_STATUS[appointment.status];
  if (!nextStatus) {
    return res.status(400).json({ success: false, message: `Cannot move an appointment that is ${appointment.status}` });
  }

  const hasRequestedStatus =
    req.body && Object.prototype.hasOwnProperty.call(req.body, "status");
  if (hasRequestedStatus && req.body.status !== nextStatus) {
    return res.status(400).json({
      success: false,
      message: "backward or skipped move",
    });
  }

  appointment.status = nextStatus;
  await appointment.save();
  await appointment.populate("doctorId", "name specialization");

  res.status(200).json({ success: true, appointment });
}