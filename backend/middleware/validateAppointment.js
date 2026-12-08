import mongoose from "mongoose";

const TIME_SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "12:00", "12:30"];
const VISIT_TYPES = ["in-person", "video"];

// Checks the POST body and returns 400 BEFORE any database call
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: "doctorId must be a valid id" });
  }

  // Must look like YYYY-MM-DD and be a real calendar date
  const looksLikeDate = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const parsed = looksLikeDate ? new Date(date) : null;
  if (!parsed || isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    return res.status(400).json({ success: false, message: "date must be a valid date (YYYY-MM-DD)" });
  }

  // Today in YYYY-MM-DD (local time); string comparison works for this format
  const today = new Date().toLocaleDateString("en-CA");
  if (date < today) {
    return res.status(400).json({ success: false, message: "date cannot be in the past" });
  }

  if (!TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: `timeSlot must be one of: ${TIME_SLOTS.join(", ")}` });
  }

  if (!VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: "visitType must be in-person or video" });
  }

  next();
}

export default validateAppointment;