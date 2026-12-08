import "dotenv/config";
import mongoose from "mongoose";
import Doctor from "./models/Doctor.js";

const doctors = [
  {
    name: "Dr. Ananya Shah",
    specialization: "Cardiology",
    consultationFee: 900,
    isAvailable: true,
  },
  {
    name: "Dr. Rohan Mehta",
    specialization: "Dermatology",
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: "Dr. Kiran Joshi",
    specialization: "Neurology",
    consultationFee: 1200,
    isAvailable: false,
  },
  {
    name: "Dr. Neha Patel",
    specialization: "Pediatrics",
    consultationFee: 600,
    isAvailable: true,
  },
];

async function seedDoctors() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required to seed doctors");
  }

  await mongoose.connect(process.env.MONGO_URI);

  // Upserting by name makes repeat runs update doctors instead of duplicating them.
  for (const doctor of doctors) {
    await Doctor.updateOne(
      { name: doctor.name },
      { $set: doctor },
      { upsert: true },
    );
  }

  console.log("Doctors seeded successfully");
}

try {
  await seedDoctors();
} catch (error) {
  console.error("Doctor seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
