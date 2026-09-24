
import mongoose from "mongoose";
import { User } from "./models/User.js";

export async function connectDb(uri, options = {}) {
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    ...options,
  });

  await User.init();
}

export const disconnectDb = () => mongoose.disconnect();