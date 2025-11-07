import mongoose from "mongoose";
export const connectDB = async (mongoURI) => {
    try {
        await mongoose.connect(mongoURI, { dbName: "user-service" });
        console.log("Connected to MongoDB");
    }
    catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1);
    }
};
//# sourceMappingURL=db.js.map