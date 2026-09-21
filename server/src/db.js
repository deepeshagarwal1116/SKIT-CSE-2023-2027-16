import mongoose from "mongoose";
import { User } from "./models/User.js";
import { Progress } from "./models/Progress.js";
import { TrackerEntry } from "./models/TrackerEntry.js";

export async function connectDb(uri, options = {}) {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000, ...options });
  // Make sure the unique indexes exist before we accept requests.
  await Promise.all([User.init(), Progress.init(), TrackerEntry.init()]);
}

export const disconnectDb = () => mongoose.disconnect();
