import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }

    if (mongoose.connection.readyState === 2) {
      return mongoose.connection.asPromise();
    }

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not defined in environment variables");
    }

    if (globalThis.__edyellMongooseConnection) {
      return globalThis.__edyellMongooseConnection;
    }

    const connectionPromise = mongoose
      .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
      })
      .then((connection) => {
        console.log("MongoDB Connected Successfully");
        return connection;
      })
      .finally(() => {
        if (globalThis.__edyellMongooseConnection === connectionPromise) {
          delete globalThis.__edyellMongooseConnection;
        }
      });

    globalThis.__edyellMongooseConnection = connectionPromise;
    return connectionPromise;
  } catch (error) {
    console.error("MongoDB Connection Error:", error);

    throw error;
  }
};