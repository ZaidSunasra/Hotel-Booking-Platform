import z from "zod/v4";

export const addReviewSchema = z.object({
    bookingId: z.string(),
    rating: z.number().max(5).min(1),
    comment: z.string()
})

export type AddReview = z.infer<typeof addReviewSchema>