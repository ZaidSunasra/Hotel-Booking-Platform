import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken"

const authMiddleware = async (req: Request, res: Response, next: NextFunction): Promise<any> => {
    try {
        const bearer = req.headers.authorization
        const token = bearer?.split(" ")[1]
        if (!token) {
            return res.status(401).json({
                "success": false,
                "data": null,
                "error": "UNAUTHORIZED"
            })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
            id: string, name: string, role: "owner" | "customer", email: string
        }
        res.locals.author = {
            id: decoded.id,
            name: decoded.name,
            role: decoded.role,
            email: decoded.email
        }
        next()
    } catch (error) {
        return res.status(500).json({
            "success": false,
            "data": null,
            "error": "INTERNAL_SERVER_ERROR"
        });
    }
}

export default authMiddleware 