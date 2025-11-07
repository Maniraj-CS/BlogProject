import mongoose from "mongoose";

export interface IUser extends mongoose.Document {
   name : string;
   email : string;
   image: string;
   instagram: string;
   facebook: string;
   bio: string;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: { type: String, required: false },
    instagram: { type: String, required: false },
    facebook: { type: String, required: false },
    bio: { type: String, required: false },
  },
  { timestamps: true }
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;