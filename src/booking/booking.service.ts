import { Booking_Status, Bookings, Rooms } from "../../generated/prisma/client.js";
import { author } from "../lib/globalTypes.js";
import { prisma } from "../lib/prisma.js";

export const getRoomDetailService = async (roomId: string): Promise<Rooms | null> => {
    const room = await prisma.rooms.findUnique({
        where: {
            id: roomId
        }
    })
    return room
}

export const getBookingAvailabilityService = async (roomId: string, checkInDate: Date, checkOutDate: Date): Promise<Bookings[] | null> => {
    const booking = await prisma.bookings.findMany({
        where: {
            AND: [
                {
                    room_id: roomId,
                },
                {
                    status : {
                        not: "cancelled"
                    }
                },
                {
                    OR: [
                        {
                            check_in_date: {
                                lt: checkInDate
                            },
                            check_out_date: {
                                gt: checkInDate
                            }
                        },
                        {
                            check_in_date: {
                                lt: checkOutDate,
                            },
                            check_out_date: {
                                gt: checkOutDate
                            }
                        },
                        {
                            check_in_date: {
                                gt: checkInDate,
                            },

                            check_out_date: {
                                lt: checkOutDate
                            }
                        },
                        {
                            check_in_date: {
                                equals: checkInDate
                            },
                            check_out_date: {
                                equals: checkOutDate
                            }
                        }
                    ]
                }
            ]
        }
    })
    return booking
}

export const addBookingService = async (roomId: string, checkInDate: Date, checkOutDate: Date, guests: number, totalPrice: number, author: author, hotelId: string): Promise<any> => {
    const booking = await prisma.bookings.create({
        data: {
            user_id: author.id,
            hotel_id: hotelId,
            room_id: roomId,
            check_in_date: checkInDate,
            check_out_date: checkOutDate,
            guests: guests,
            total_price: totalPrice
        }
    })
    const formattedBooking = {
        id: booking.id,
        userId: booking.user_id,
        roomId: booking.room_id,
        hotelId: booking.hotel_id,
        checkInDate: booking.check_in_date,
        checkOutDate: booking.check_out_date,
        guests: Number(booking.guests),
        totalPrice: Number(booking.total_price),
        status: booking.status,
        bookingDate: booking.booking_date
    }
    return formattedBooking
}

export const getBookingsService = async (author: author, booking_status: Booking_Status): Promise<any> => {
    const bookings = await prisma.bookings.findMany({
        where: {
            AND: [
                {
                    user_id: author.id
                },
                booking_status ? {
                    status: booking_status
                } : {}
            ]
        },
        include: {
            hotel: {
                select: {
                    name: true,
                }
            },
            rooms: {
                select: {
                    room_number: true,
                    room_type: true
                }
            }
        }
    })
    const formattedBookings = bookings.map((booking) => {
        return {
            id: booking.id,
            roomId: booking.room_id,
            hotelId: booking.hotel_id,
            hotelName: booking.hotel.name,
            roomNumber: booking.rooms.room_number,
            roomType: booking.rooms.room_type,
            checkInDate: booking.check_in_date,
            checkOutDate: booking.check_out_date,
            guests: Number(booking.guests),
            totalPrice: Number(booking.total_price),
            status: booking.status,
            bookingDate: booking.booking_date
        }
    })
    return formattedBookings
}

export const getBookingByIdService = async (booking_id: string): Promise<Bookings | null> => {
    const booking = await prisma.bookings.findUnique({
        where: {
            id: booking_id
        }
    })
    return booking
}

export const cancelBookingService = async (booking_id: string): Promise<any> => {
    const booking = await prisma.bookings.update({
        where: {
            id: booking_id
        },
        data: {
            status: "cancelled",
            cancelled_at: new Date()
        }
    })
    const formattedBooking = {
        id: booking.id,
        status: booking.status,
        cancelledAt: booking.cancelled_at
    }
    return formattedBooking
}