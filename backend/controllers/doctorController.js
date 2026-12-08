import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";

// GET /api/v1/doctors  (public). Caching is added in Task 5
export async function getDoctors(req, res) {
  const doctors = await Doctor.find().sort({ name: 1 });
  res.status(200).json({ success: true, count: doctors.length, doctors });
}

// PATCH /api/v1/doctors/:id  (doctor only): toggles isAvailable
export async function toggleAvailability(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid doctor id" });
  }

  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({ success: false, message: "Doctor not found" });
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();

  res.status(200).json({ success: true, doctor });
}