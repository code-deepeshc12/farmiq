const mongoose = require("mongoose");

async function connectDB() {
  const mongoURI =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017/farmiq";

  if (process.env.NODE_ENV === "production" && !process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required in production");
  }

  mongoose.set("strictQuery", true);

  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  });

  console.log(`MongoDB connected: ${mongoose.connection.host}`);
  return mongoose.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  console.log("MongoDB disconnected");
}

mongoose.connection.on("disconnected", () => {
  if (process.env.NODE_ENV !== "test") {
    console.warn("MongoDB connection disconnected");
  }
});

mongoose.connection.on("error", (error) => {
  console.error(`MongoDB connection error: ${error.message}`);
});

module.exports = connectDB;
module.exports.connectDB = connectDB;
module.exports.disconnectDB = disconnectDB;