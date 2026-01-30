import express from "express"
import authMiddleware from "../middleware/authMiddleware.js";
import { addHotelController, addRoomContoller, getHotelByIdController, getHotelsController } from "./hotel.controller.js";
import checkRole from "../middleware/checkRole.js";

const hotelRouter = express.Router();

hotelRouter.post("/", authMiddleware, checkRole("owner"), addHotelController)
hotelRouter.post("/:hotelId/rooms", authMiddleware, checkRole("owner"), addRoomContoller)
hotelRouter.get("/", authMiddleware, getHotelsController)
hotelRouter.get("/:hotelId", authMiddleware, getHotelByIdController)

export default hotelRouter