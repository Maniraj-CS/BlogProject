import type { NextFunction, Request, Response } from "express";
interface IUser {
    _id: string;
    name: string;
    email: string;
    image: string;
    instagram: string;
    facebook: string;
    bio: string;
}
export interface AuthRequest extends Request {
    user?: IUser;
}
export declare const isAuth: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
export {};
//# sourceMappingURL=isAuth.middlewares.d.ts.map