import z from "zod/v4";
import { Decimal, JsonValue } from "@prisma/client/runtime/client";

export const addHotelSchema = z.object({
    name: z.string(),
    description: z.string().optional(),
    city: z.string(),
    country: z.string(),
    amenities: z.array(z.string()).optional()
})

export const addRoomSchema = z.object({
    roomNumber: z.string(),
    roomType: z.string(),
    pricePerNight: z.number(),
    maxOccupancy: z.number()
})

export type AddHotel = z.infer<typeof addHotelSchema>
export type AddRoom = z.infer<typeof addRoomSchema>

export type GetHotelById = ({
    id: string;
    name: string;
    description: string | null;
    city: string;
    country: string;
    amenities: JsonValue;
    rating: Decimal;
    totalReviews: number;
    ownerId: string;
} & {
    rooms: {
        id: string;
        roomNumber: string;
        roomType: string;
        pricePerNight: Decimal;
        maxOccupancy: number;
    }[] | null
})
