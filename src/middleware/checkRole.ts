import { NextFunction, Request, RequestHandler, Response } from "express";

const checkRole = (role: "customer" | "owner"): RequestHandler => {
    return async (req: Request, res: Response, next: NextFunction): Promise<any> => {
        try {
            const author = res.locals.author;
            if (author.role !== role) {
                return res.status(403).json({
                    "success": false,
                    "data": null,
                    "error": "FORBIDDEN"
                })
            }
            next()
        } catch (error) {
            return res.status(500).json({
                "success": false,
                "data": null,
                "error": "INTERNAL_SERVER_ERROR"
            });
        }
    };
};

export default checkRole;
