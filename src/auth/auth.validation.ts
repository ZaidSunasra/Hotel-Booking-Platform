import z from "zod/v4"

export const signupSchema = z.object({
    name : z.string(),
    email : z.email(),
    password : z.string(),
    role : z.enum(["customer", "owner"]).optional(),
    phone: z.string().optional()
})

export const loginSchema = z.object({
    email : z.email(),
    password : z.string(),
})

export type Signup = z.infer<typeof signupSchema>
export type Login = z.infer<typeof loginSchema>