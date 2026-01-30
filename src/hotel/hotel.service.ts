import { Hotels, Rooms } from "../../generated/prisma/client.js";
import { author } from "../lib/globalTypes.js";
import { prisma } from "../lib/prisma.js";
import { AddHotel, AddRoom, GetHotelById } from "./hotel.validation.js";

export const addHotelService = async ({ name, description, city, country, amenities }: AddHotel, author: author): Promise<Hotels> => {
    const hotel = await prisma.hotels.create({
        data: {
            name: name,
            description: description ?? null,
            city: city,
            country: country,
            amenities: amenities ?? [],
            owner_id: author.id
        }
    })
    return hotel
}

export const doesRoomExist = async (hotel_id: string, room_number: string): Promise<Rooms | null> => {
    const room = await prisma.rooms.findFirst({
        where: {
            hotel_id: hotel_id,
            room_number: room_number
        }
    })
    return room;
}

export const doesHotelExist = async (hotel_id: string): Promise<Hotels | null> => {
    const hotel = await prisma.hotels.findFirst({
        where: {
            id: hotel_id
        }
    })
    return hotel
}

export const addRoomService = async ({ roomNumber, roomType, pricePerNight, maxOccupancy }: AddRoom, hotel_id: string): Promise<Rooms> => {
    const room = await prisma.rooms.create({
        data: {
            hotel_id: hotel_id,
            room_number: roomNumber,
            room_type: roomType,
            price_per_night: pricePerNight,
            max_occupancy: maxOccupancy
        }
    })
    return room
}

export const getHotelsService = async (city: string, country: string, minPrice: string, maxPrice: string, minRating: string): Promise<any> => {
    const hotels = await prisma.hotels.findMany({
        where: {
            AND: [
                city ? {

                    city: { contains: city, mode: "insensitive" },

                } : {},
                country ? {
                    country: { contains: country, mode: "insensitive" }
                } : {},
                minRating ? {
                    rating: {
                        gte: minRating
                    }
                } : {},
                maxPrice ? {
                    rooms: {
                        some: {
                            price_per_night: {
                                lte: maxPrice
                            }
                        }
                    }
                } : {},
                minPrice ? {
                    rooms: {
                        some: {
                            price_per_night: {
                                gte: minPrice,
                            }
                        }
                    }
                } : {},
            ]
        },
        select: {
            id: true,
            name: true,
            description: true,
            city: true,
            country: true,
            amenities: true,
            rating: true,
            total_reviews: true,
            rooms: maxPrice || minPrice ? {
                where: {
                    price_per_night: {
                        gte: minPrice || undefined,
                        lte: maxPrice || undefined
                    }
                }
            } : true
        }
    });
    const formattedHotels = hotels.map((hotel) => {
        const prices = hotel.rooms.map(
            (room) => Number(room.price_per_night)
        );
        if (hotel.rooms.length) {
            return {
                id: hotel.id,
                name: hotel.name,
                description: hotel.description,
                city: hotel.city,
                country: hotel.country,
                amenities: hotel.amenities,
                rating: hotel.rating,
                totalReviews: hotel.total_reviews,
                minPricePerNight: Math.min(...prices),
            }
        }
    });
    return formattedHotels.filter((hotel) => hotel != null)
}

export const getHotelByIdService = async (hotel_id: string): Promise<GetHotelById | null> => {
    const hotel = await prisma.hotels.findUnique({
        where: {
            id: hotel_id
        },
        select: {
            id: true,
            owner_id: true,
            name: true,
            description: true,
            city: true,
            country: true,
            amenities: true,
            rating: true,
            total_reviews: true,
            rooms: {
                select: {
                    id: true,
                    room_number: true,
                    room_type: true,
                    price_per_night: true,
                    max_occupancy: true
                }
            }
        }
    })
    if (hotel) {
        const formattedHotel = {
            id: hotel?.id,
            ownerId: hotel?.owner_id,
            name: hotel?.name,
            description: hotel?.description,
            city: hotel?.city,
            country: hotel?.country,
            amenities: hotel?.amenities,
            rating: hotel?.rating,
            totalReviews: hotel?.total_reviews,
            rooms: hotel?.rooms.map((room) => {
                return {
                    id: room.id,
                    roomNumber: room.room_number,
                    roomType: room.room_type,
                    pricePerNight: room.price_per_night,
                    maxOccupancy: room.max_occupancy
                }
            })
        }
        return formattedHotel
    }
    return hotel
}