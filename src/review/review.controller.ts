import type { Request, Response } from "express";
import { addReviewSchema } from "./review.validation.js";
import { getBookingByIdService } from "../booking/booking.service.js";
import { author } from "../lib/globalTypes.js";
import { addReviewService, findExistingReviewService } from "./review.service.js";

export const addReviewController = async (req: Request, res: Response): Promise<any> => {

    const { bookingId, rating, comment } = req.body
    const author: author = res.locals.author
    const todaysDate = new Date()

    const validation = addReviewSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            "success": false,
            "data": null,
            "error": "INVALID_REQUEST"
        })
    }
    
    try {
        const getBookingDetail = await getBookingByIdService(bookingId);
        if (!getBookingDetail) {
            return res.status(404).json({
                "success": false,
                "data": null,
                "error": "BOOKING_NOT_FOUND"
            })
        }
        if (getBookingDetail.user_id != author.id) {
            return res.status(403).json({
                "success": false,
                "data": null,
                "error": "FORBIDDEN"
            })
        }
        if (getBookingDetail.status == "cancelled") {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "BOOKING_NOT_ELIGIBLE"
            })
        }
        if (new Date(getBookingDetail.check_out_date) > todaysDate) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "BOOKING_NOT_ELIGIBLE"
            })
        }
        const findReviews = await findExistingReviewService(bookingId)
        if (findReviews) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "ALREADY_REVIEWED"
            })
        }
        const addReview = await addReviewService(bookingId, rating, comment, author)
        return res.status(201).json({
            "success": true,
            data: addReview,
            "error": null
        })
    } catch (error) {
        return res.status(500).json({
            "success": false,
            "data": null,
            "error": "INTERNAL_SERVER_ERROR"
        })
    }

}