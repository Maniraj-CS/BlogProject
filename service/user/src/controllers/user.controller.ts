import type { Request, Response } from "express";
import User from "../model/user.model.js";
import jwt from "jsonwebtoken";
import TryCatch from "../utils/TryCatch.utils.js";
import type { AuthenticatedRequest } from "../middleware/isAuth.middleware.js";
import getBuffer from "../utils/datauri.utils.js";
import { v2 as cloudinary } from 'cloudinary';


export const loginUser = async (req: Request, res: Response) => {
    try {

        const { email, name, image } = req.body;

        if (!email || !name) {
            return res.status(400).json({ message: "Email and Name are required" });
        }

        let user = await User.findOne({ email });

        if (!user) {
            await User.create({ email, name, image });
            return res.status(201).json({ message: "User created successfully" });
        }

        const token = jwt.sign({ user }, process.env.JWT_SECRET as string, { expiresIn: '5d' });

        return res.status(200).json({ message: "User logged in successfully", token });

    } catch (error: unknown) {
        if (error instanceof Error) {
            return res.status(500).json({ message: error.message });
        } else {
            return res.status(500).json({ message: "Internal Server Error" });
        }
    }
}

export const myProfile = TryCatch(async (req: AuthenticatedRequest, res) => {
    const user = req.user;

    return res.status(200).json({ user })
});

export const getUserProfile = TryCatch(async (req: Request, res) => {

    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user })
});


export const updateUserProfile = TryCatch(async (req: AuthenticatedRequest, res) => {

    const { name, instagram, facebook, bio } = req.body;

    const user = await User.findByIdAndUpdate(req.user?._id, {
        name, instagram, facebook, bio
    }, { new: true }); 
/**
 * The { new: true } option in findByIdAndUpdate tells MongoDB to return the modified document
 * rather than the original document. Without this option, the method would return the document
 * as it was before the update was applied.
 * 
 * Example:
 * - Without { new: true }: Returns old user data
 * - With { new: true }: Returns updated user data
 */

    const token = jwt.sign({ user }, process.env.JWT_SECRET as string, { expiresIn: '5d' });
    
    return res.status(200).json({ message: "Profile updated successfully", user, token })
});

export const updateProfilePiture = TryCatch(async (req: AuthenticatedRequest, res) => {
    const file = req.file;
    if (!file) {
        return res.status(400).json({ message: "No file uploaded" });
    }

    // Further implementation for uploading to Cloudinary and updating user profile picture goes here

     const fileBuffer = getBuffer(file);

     if(!fileBuffer || !fileBuffer.content) {
        return res.status(500).json({ message: "Error processing file" });
     }

    const cloud = await cloudinary.uploader.upload(fileBuffer.content , {
        folder: "blogs",
    });

    const user = await User.findByIdAndUpdate(req.user?._id, {
        image: cloud.secure_url
    }, { new: true });

     const token = jwt.sign({ user }, process.env.JWT_SECRET as string, { expiresIn: '5d' });

    return res.status(200).json({ message: "Profile picture updated successfully", user, token });
});




