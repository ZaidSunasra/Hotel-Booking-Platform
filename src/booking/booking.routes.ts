import express from "express"
import authMiddleware from "../middleware/authMiddleware.js";
import checkRole from "../middleware/checkRole.js";
import { addBookingContoller, cancelBookingController, getBookingsController } from "./booking.controller.js";

const bookingRouter = express.Router();

bookingRouter.post("/", authMiddleware, checkRole("customer"), addBookingContoller)
bookingRouter.get("/", authMiddleware, checkRole("customer"), getBookingsController)
bookingRouter.put("/:bookingId/cancel", authMiddleware, checkRole("customer"), cancelBookingController)

export default bookingRouter