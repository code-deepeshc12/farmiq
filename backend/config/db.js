const mongoose = require("mongoose");
const User = require("../models/User");

async function ensureUserIndexes() {
  let indexes = [];
  try {
    indexes = await User.collection.indexes();
  } catch (error) {
    if (error.code !== 26 && error.codeName !== "NamespaceNotFound") {
      throw error;
    }
  }

  const phoneIndex = indexes.find((index) => index.key?.phone === 1);
  if (phoneIndex && (!phoneIndex.unique || !phoneIndex.sparse)) {
    await User.collection.dropIndex(phoneIndex.name);
  }

  await Promise.all([
    User.collection.createIndex({ email: 1 }, { unique: true }),
    User.collection.createIndex({ phone: 1 }, { unique: true, sparse: true }),
    User.collection.createIndex({ googleId: 1 }, { unique: true, sparse: true }),
  ]);
}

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
  await ensureUserIndexes();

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