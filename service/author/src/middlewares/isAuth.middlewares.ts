import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

interface IUser  {
    _id : string;
   name : string;
   email : string;
   image: string;
   instagram: string;
   facebook: string;
   bio: string;
}

export interface AuthRequest extends Request {
    user?: IUser;
}


export const isAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {

    try {
          
          const authHeader = req.headers.authorization;
            if (!authHeader || !authHeader.startsWith("Bearer ")) {
                res.status(401).json({ message: "Authorization header missing" });
                return;
            }

            const token = authHeader.split(" ")[1];
            if (!token) {
                res.status(401).json({ message: "Token missing" });
                return;
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as jwt.JwtPayload;

            if(!decoded || !decoded.user){
                res.status(401).json({ message: "Invalid token" });
                return;
            }

            req.user = decoded.user;

        next();
        
    } catch (error : unknown) { 
        if (error instanceof Error) {
            res.status(401).json({ message: error.message });
        }   else{
            res.status(500).json({ message: "Middleware Problem" });
        }
    }
} 