import { Request, Response } from "express";
import { addHotelSchema, addRoomSchema } from "./hotel.validation.js";
import { addHotelService, addRoomService, doesHotelExist, doesRoomExist, getHotelByIdService, getHotelsService } from "./hotel.service.js";

export const addHotelController = async (req: Request, res: Response): Promise<any> => {

    const { name, description, city, country, amenities } = req.body
    const author = res.locals.author

    const validation = addHotelSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            "success": false,
            "data": null,
            "error": "INVALID_REQUEST"
        })
    }

    try {
        const hotel = await addHotelService({ name, description, city, country, amenities }, author)
        return res.status(201).json({
            success: true,
            data: {
                id: hotel.id,
                ownerId: hotel.owner_id,
                name: hotel.name,
                description: hotel.description,
                city: hotel.city,
                country: hotel.country,
                amenities: hotel.amenities,
                rating: Number(hotel.rating),
                totalReviews: Number(hotel.total_reviews)
            },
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

export const addRoomContoller = async (req: Request, res: Response): Promise<any> => {

    const { roomNumber, roomType, pricePerNight, maxOccupancy } = req.body
    const hotel_id = req.params.hotelId as string

    const validation = addRoomSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            "success": false,
            "data": null,
            "error": "INVALID_REQUEST"
        })
    }

    try {
        const checkHotel = await doesHotelExist(hotel_id)
        if (!checkHotel) {
            return res.status(404).json({
                "success": false,
                "data": null,
                "error": "HOTEL_NOT_FOUND"
            })
        }
        const checkRoom = await doesRoomExist(hotel_id, roomNumber)
        if (checkRoom) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "ROOM_ALREADY_EXISTS"
            })
        }
        const roomDetail = await addRoomService({ roomNumber, roomType, pricePerNight, maxOccupancy }, hotel_id);
        return res.status(201).json({
            "success": true,
            "data": {
                "id": roomDetail.id,
                "hotelId": roomDetail.hotel_id,
                "roomNumber": roomDetail.room_number,
                "roomType": roomDetail.room_type,
                "pricePerNight": Number(roomDetail.price_per_night),
                "maxOccupancy": Number(roomDetail.max_occupancy),
            },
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

export const getHotelsController = async (req: Request, res: Response): Promise<any> => {

    const city = req.query.city as string
    const country = req.query.country as string
    const minPrice = req.query.minPrice as string
    const maxPrice = req.query.maxPrice as string
    const minRating = req.query.minRating as string

    try {
        const hotels = await getHotelsService(city, country, minPrice, maxPrice, minRating)
        return res.status(200).json({
            success: true,
            data: hotels,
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

export const getHotelByIdController = async (req: Request, res: Response): Promise<any> => {

    const hotel_id = req.params.hotelId as string;

    try {
        const checkHotel = await doesHotelExist(hotel_id)
        if (!checkHotel) {
            return res.status(404).json({
                "success": false,
                "data": null,
                "error": "HOTEL_NOT_FOUND"
            })
        }
        const hotel = await getHotelByIdService(hotel_id);
        return res.status(200).json({
            success: true,
            data: hotel,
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