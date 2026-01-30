import { reviews } from "../../generated/prisma/client.js";
import { author } from "../lib/globalTypes.js";
import { prisma } from "../lib/prisma.js";

export const findExistingReviewService = async (bookingId: string): Promise<reviews | null> => {
    const review = await prisma.reviews.findFirst({
        where: {
            booking_id: bookingId
        }
    })
    return review
}

export const addReviewService = async (bookingId: string, rating: number, comment: string, author: author): Promise<any> => {
    const addReview = await prisma.$transaction(async tx => {
        const bookingDetails = await tx.bookings.findUnique({
            where: {
                id: bookingId
            }
        })
        const hotelDetails = await tx.hotels.findUnique({
            where: {
                id: bookingDetails?.hotel_id
            }
        })
        const reviewDetail = await tx.reviews.create({
            data: {
                booking_id: bookingId,
                rating: rating,
                comment: comment,
                user_id: author.id,
                hotel_id: bookingDetails?.hotel_id as string
            }
        })
        if (hotelDetails) {
            const updatedRating = ((Number(hotelDetails?.rating) * hotelDetails?.total_reviews) + rating) / (hotelDetails?.total_reviews + 1)
            await tx.hotels.update({
                where: {
                    id: hotelDetails.id
                },
                data: {
                    rating: updatedRating,
                    total_reviews : hotelDetails.total_reviews + 1
                }
            })
        }
        return reviewDetail
    })
    const formattedReview = {
        id: addReview.id,
        userId: addReview.user_id,
        hotelId: addReview.hotel_id,
        bookingId: addReview.booking_id,
        rating: addReview.rating,
        comment: addReview.comment,
        createdAt: addReview.created_at
    }
    return formattedReview
}