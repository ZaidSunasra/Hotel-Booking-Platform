import express from "express"
import authRouter from "./auth/auth.routes.js";
import hotelRouter from "./hotel/hotel.routes.js";
import bookingRouter from "./booking/booking.routes.js";
import reviewRouter from "./review/review.routes.js";

const mainRouter = express.Router();

mainRouter.use("/auth", authRouter)
mainRouter.use("/hotels", hotelRouter)
mainRouter.use("/bookings", bookingRouter)
mainRouter.use("/reviews", reviewRouter)

export default mainRouter