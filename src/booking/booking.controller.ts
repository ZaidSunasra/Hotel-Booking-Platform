import type { Request, Response } from "express";
import { addBookingSchema } from "./booking.validation.js";
import { addBookingService, cancelBookingService, getBookingAvailabilityService, getBookingByIdService, getBookingsService, getRoomDetailService } from "./booking.service.js";
import { Booking_Status } from "../../generated/prisma/enums.js";

export const addBookingContoller = async (req: Request, res: Response): Promise<any> => {

    const { roomId, checkInDate, checkOutDate, guests } = req.body
    const author = res.locals.author

    const validation = addBookingSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            "success": false,
            "data": null,
            "error": "INVALID_REQUEST"
        })
    }

    try {
        const check_in_date = new Date(checkInDate)
        const check_out_date = new Date(checkOutDate)
        if (check_in_date > check_out_date) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "INVALID_REQUEST"
            })
        }
        const todaysDate = new Date();
        if (check_in_date < todaysDate) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "INVALID_DATES"
            })
        }
        const getRoomDetail = await getRoomDetailService(roomId)
        if (!getRoomDetail) {
            return res.status(404).json({
                "success": false,
                "data": null,
                "error": "ROOM_NOT_FOUND"
            })
        }
        if (getRoomDetail.max_occupancy < guests) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "INVALID_CAPACITY"
            })
        }
        const checkBookingAvailability = await getBookingAvailabilityService(roomId, check_in_date, check_out_date)
        if (checkBookingAvailability?.length != 0) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "ROOM_NOT_AVAILABLE"
            })
        }
        const nights = (Number(check_out_date) - Number(check_in_date)) / (24 * 60 * 60 * 1000)
        const totalPrice = nights * Number(getRoomDetail.price_per_night)
        const bookRoom = await addBookingService(roomId, check_in_date, check_out_date, guests, totalPrice, author, getRoomDetail.hotel_id)
        return res.status(201).json({
            success: true,
            data: bookRoom,
            error: null
        })
    } catch (error) {
        return res.status(500).json({
            "success": false,
            "data": null,
            "error": "INTERNAL_SERVER_ERROR"
        })
    }

}

export const getBookingsController = async (req: Request, res: Response): Promise<any> => {

    const author = res.locals.author;
    const status = req.query.status as Booking_Status

    try {
        const bookings = await getBookingsService(author, status)
        return res.status(200).json({
            success: true,
            data: bookings,
            error: null
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            "success": false,
            "data": null,
            "error": "INTERNAL_SERVER_ERROR"
        })
    }

}

export const cancelBookingController = async (req: Request, res: Response): Promise<any> => {

    const booking_id = req.params.bookingId as string;
    const author = res.locals.author

    try {
        const booking = await getBookingByIdService(booking_id);
        if (!booking) {
            return res.status(404).json({
                "success": false,
                "data": null,
                "error": "BOOKING_NOT_FOUND"
            })
        }
        if (booking.status == "cancelled") {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "ALREADY_CANCELLED"
            })
        }
        if (booking.user_id != author.id) {
            return res.status(403).json({
                "success": false,
                "data": null,
                "error": "FORBIDDEN"
            })
        }
        const todaysDate = new Date()
        const hoursToCheckInDate = (Number(booking.check_in_date) - Number(todaysDate)) / (1000 * 60 * 60)
        if (hoursToCheckInDate < 24) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "CANCELLATION_DEADLINE_PASSED"
            })
        }
        const cancelConfirmation = await cancelBookingService(booking_id)
        return res.status(200).json({
            success: true,
            data: cancelConfirmation,
            error: null
        })
    } catch (error) {
        return res.status(500).json({
            "success": false,
            "data": null,
            "error": "INTERNAL_SERVER_ERROR"
        })
    }
    
}