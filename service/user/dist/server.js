import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./db/db.js";
import userRoutes from "./routes/user.routes.js";
import cookieparser from "cookie-parser";
import { v2 as cloudinary } from 'cloudinary';
import cors from "cors";
dotenv.config();
cloudinary.config({
    cloud_name: process.env.Cloudeinary_CLOUD_NAME,
    api_key: process.env.Cloudeinary_API_KEY,
    api_secret: process.env.Cloudeinary_API_SECRET
});
const app = express();
const PORT = process.env.PORT || "3000";
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieparser());
app.use(cors());
connectDB(process.env.MONGO_URI)
    .then(() => {
    app.use("/api/v1", userRoutes);
    app.listen(PORT, () => {
        console.log(`User Service is running on port ${PORT}`);
    });
})
    .catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
    ;
});
//# sourceMappingURL=server.js.map