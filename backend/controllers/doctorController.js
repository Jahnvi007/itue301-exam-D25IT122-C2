import mongoose from "mongoose";
import Doctor from "../models/Doctor.js";
import cache from "../cache.js";

// GET /api/v1/doctors (public), with results cached briefly between requests.
export async function getDoctors(req, res) {
  const cachedDoctors = cache.get("doctors:all");
  if (cachedDoctors) {
    res.set("X-Cache", "HIT");
    return res.status(200).json({
      success: true,
      count: cachedDoctors.length,
      doctors: cachedDoctors,
    });
  }

  const doctors = await Doctor.find().sort({ name: 1 });
  cache.set("doctors:all", doctors);
  res.set("X-Cache", "MISS");
  return res.status(200).json({ success: true, count: doctors.length, doctors });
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
  cache.del("doctors:all");

  res.status(200).json({ success: true, doctor });
}