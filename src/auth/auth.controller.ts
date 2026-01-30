import type { Request, Response } from "express"
import { loginSchema, signupSchema } from "./auth.validation.js"
import { addUser, comparePassword, findExistingEmail, hashPassword } from "./auth.service.js";
import jwt from "jsonwebtoken"

export const signupController = async (req: Request, res: Response): Promise<any> => {

    const { name, email, password, phone, role } = req.body

    const validation = signupSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            "success": false,
            "data": null,
            "error": "INVALID_REQUEST"
        })
    }

    try {
        const user = await findExistingEmail(email)
        if (user) {
            return res.status(400).json({
                "success": false,
                "data": null,
                "error": "EMAIL_ALREADY_EXISTS"
            })
        }
        const hashedPassword = await hashPassword(password)
        const userDetails = await addUser({ name, email, password: hashedPassword, role, phone, })
        return res.status(201).json({
            "success": true,
            "data": {
                "id": userDetails.id,
                "name": userDetails.name,
                "email": userDetails.email,
                "role": userDetails.role,
                "phone": userDetails.phone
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

export const loginController = async (req: Request, res: Response): Promise<any> => {

    const { email, password } = req.body

    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
        return res.status(400).json({
            "success": false,
            "data": null,
            "error": "INVALID_REQUEST"
        })
    }

    try {
        const user = await findExistingEmail(email)
        if (!user) {
            return res.status(401).json({
                "success": false,
                "data": null,
                "error": "INVALID_CREDENTIALS"
            })
        }
        const verify = await comparePassword(password, user.password)
        if (!verify) {
            return res.status(401).json({
                "success": false,
                "data": null,
                "error": "INVALID_CREDENTIALS"
            })
        }
        const token = jwt.sign({
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
        },
            process.env.JWT_SECRET as string,
            { expiresIn: "1d" }
        );
        return res.status(200).json({
            "success": true,
            "data": {
                "token": token,
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "role": user.role
                }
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