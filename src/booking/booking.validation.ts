import z from "zod/v4";

export const addBookingSchema = z.object({
    roomId: z.string(),
    checkInDate: z.coerce.date(),
    checkOutDate: z.coerce.date(),
    guests: z.number()
})

export type AddBooking = z.infer<typeof addBookingSchema>