import express from "express"
import authMiddleware from "../middleware/authMiddleware.js";
import checkRole from "../middleware/checkRole.js";
import { addReviewController } from "./review.controller.js";

const reviewRouter = express.Router();

reviewRouter.post("/", authMiddleware, checkRole("customer"), addReviewController);

export default reviewRouter