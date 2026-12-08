import express from "express";
import {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateStatus,
} from "../controllers/appointmentController.js";
import authGuard from "../middleware/authGuard.js";
import authorize from "../middleware/authorize.js";
import validateAppointment from "../middleware/validateAppointment.js";

const router = express.Router();

router.post("/", authGuard, authorize("patient"), validateAppointment, bookAppointment);
router.get("/my", authGuard, authorize("patient"), getMyAppointments);
router.patch("/:id/cancel", authGuard, cancelAppointment); // ownership is checked in the controller
router.patch("/:id/status", authGuard, authorize("doctor"), updateStatus);

export default router;