import mongoose from "mongoose";    

export const connectDB = async (mongoURI: string) => {
  try {
    await mongoose.connect(mongoURI , {dbName:"user-service"});
    console.log("Connected to MongoDB");
  } catch (error : unknown) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
}