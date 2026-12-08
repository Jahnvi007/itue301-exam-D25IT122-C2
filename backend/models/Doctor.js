import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    specialization: { type: String, required: true, trim: true },
    consultationFee: {
      type: Number,
      required: true,
      min: [100, "Consultation fee must be at least 100"],
      max: [5000, "Consultation fee cannot be more than 5000"],
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);